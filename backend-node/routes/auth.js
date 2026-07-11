import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import db from '../config/database.js';
import { supabaseAdmin } from '../config/supabase.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const data = req.body;
    const error = validateRequired(data, ['name', 'email', 'mobile', 'password', 'confirmPassword']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return jsonResponse(res, { success: false, message: 'Invalid email address' }, 400);
    }
    if (data.password !== data.confirmPassword) {
      return jsonResponse(res, { success: false, message: 'Passwords do not match' }, 400);
    }
    if (data.password.length < 6) {
      return jsonResponse(res, { success: false, message: 'Password must be at least 6 characters' }, 400);
    }

    const { data: existing } = await db.from('users').select('id').eq('email', data.email).maybeSingle();
    if (existing) {
      return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
    }

    const otp = generateOtp();

    // Create Supabase auth user (email_confirm: false → requires email confirmation)
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: false,
      user_metadata: { name: data.name, mobile: data.mobile, role: 'user' },
    });

    if (createError) {
      console.error('Supabase create user error:', createError);
      if (createError.message?.includes('already exists') || createError.status === 409) {
        return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
      }
      return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
    }

    if (!newUser?.user?.id) {
      return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
    }

    // Create user in users table with matching ID
    const { error: insertErr } = await db.from('users').insert({
      name: data.name,
      email: data.email,
      mobile: data.mobile,
      password: await bcrypt.hash(data.password, 12),
      role: 'user',
      is_verified: 0,
      verify_token: otp,
    });
    if (insertErr) {
      console.error('User table insert failed:', insertErr.message);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id).catch(() => {});
      return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
    }

    try {
      sendEmail({
        to: data.email,
        subject: 'Your Aurum Jewels Verification Code',
        template: 'verification-otp',
        data: { name: data.name, otp },
      }).catch(e => console.error('Email send failed:', e.message));
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, {
      success: true,
      message: 'Account created successfully. Please check your email for the verification code.',
      email: data.email,
    });
  } catch (err) {
    console.error('Register error:', err);
    return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
  }
});

// POST /api/auth/register-supabase
router.post('/register-supabase', async (req, res) => {
  try {
    const data = req.body;
    const error = validateRequired(data, ['name', 'email', 'mobile', 'password']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return jsonResponse(res, { success: false, message: 'Invalid email address' }, 400);
    }
    if (data.password.length < 6) {
      return jsonResponse(res, { success: false, message: 'Password must be at least 6 characters' }, 400);
    }

    const { data: existing } = await db.from('users').select('id').eq('email', data.email).maybeSingle();
    if (existing) {
      return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
    }

    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { name: data.name, mobile: data.mobile, role: 'user' },
    });

    if (createError) {
      console.error('Supabase create user error:', createError);
      if (createError.message?.includes('already exists') || createError.status === 409) {
        return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
      }
      return jsonResponse(res, { success: false, message: 'Unable to create account. Please try again.' }, 500);
    }

    if (!newUser?.user?.id) {
      return jsonResponse(res, { success: false, message: 'Account creation incomplete. Please try again.' }, 500);
    }

    const otp = generateOtp();
    const hashedPassword = await bcrypt.hash(data.password, 12);

    const { error: dbErr } = await db.from('users').insert({
      name: data.name,
      email: data.email,
      mobile: data.mobile,
      password: hashedPassword,
      role: 'user',
      is_verified: 1,
      verify_token: otp,
    });
    if (dbErr) console.warn('User table insert failed, Supabase auth user created:', dbErr.message);

    try {
      sendEmail({
        to: data.email,
        subject: 'Your Aurum Jewels Verification Code',
        template: 'verification-otp',
        data: { name: data.name, otp },
      }).catch(e => console.error('Email send failed:', e.message));
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, {
      success: true,
      message: 'Account created! You can now sign in.',
      email: data.email,
      requiresVerification: false,
    });
  } catch (err) {
    console.error('Register Supabase error:', err);
    return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
  }
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const { name, email, mobile } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const { data: users } = await db.from('users').select('*').eq('email', email);

    if (!users || users.length === 0) {
      const otp = generateOtp();
      const { error: insertErr } = await db.from('users').insert({
        name: name || email.split('@')[0],
        email,
        mobile: mobile || '',
        password: '',
        verify_token: otp,
        is_verified: 0,
      });
      if (insertErr) throw insertErr;

      try {
        sendEmail({
          to: email,
          subject: 'Your Aurum Jewels Verification Code',
          template: 'verification-otp',
          data: { name: name || email.split('@')[0], otp },
        }).catch(e => console.error('Email send failed:', e.message));
      } catch (emailErr) {
        console.error('Email send failed:', emailErr.message);
      }
    } else {
      if (users[0].is_verified) {
        return jsonResponse(res, { success: true, message: 'Email already verified' });
      }
      const otp = generateOtp();
      const { error: updateErr } = await db.from('users').update({
        verify_token: otp,
        name: name || undefined,
        mobile: mobile || undefined,
      }).eq('id', users[0].id);
      if (updateErr) throw updateErr;

      try {
        sendEmail({
          to: email,
          subject: 'Your Aurum Jewels Verification Code',
          template: 'verification-otp',
          data: { name: name || users[0].name || email.split('@')[0], otp },
        }).catch(e => console.error('Email send failed:', e.message));
      } catch (emailErr) {
        console.error('Email send failed:', emailErr.message);
      }
    }

    return jsonResponse(res, { success: true, message: 'Verification code sent to your email.' });
  } catch (err) {
    console.error('Send OTP error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to send verification code. Please try again.' }, 500);
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return jsonResponse(res, { success: false, message: 'Email and OTP are required' }, 400);
    }

    // Check if user is already verified
    const { data: existingUsers } = await db.from('users').select('*').eq('email', email).maybeSingle();
    if (existingUsers && existingUsers.is_verified) {
      const token = jwt.sign(
        { id: existingUsers.id, name: existingUsers.name, email: existingUsers.email, role: existingUsers.role || 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return jsonResponse(res, {
        success: true,
        message: 'Email already verified. Welcome to Aurum Jewels.',
        token,
        user: { id: existingUsers.id, name: existingUsers.name, email: existingUsers.email, mobile: existingUsers.mobile, role: existingUsers.role || 'user' },
      });
    }

    const { data: users } = await db.from('users').select('*').eq('email', email).eq('verify_token', otp);

    if (!users || users.length === 0) {
      return jsonResponse(res, { success: false, message: 'Invalid verification code' }, 400);
    }

    const user = users[0];

    const createdAt = new Date(user.created_at + 'Z').getTime();
    if (Date.now() - createdAt > 30 * 60 * 1000) {
      return jsonResponse(res, { success: false, message: 'Verification code has expired. Please request a new one.' }, 400);
    }

    await db.from('users').update({ is_verified: 1, verify_token: null }).eq('id', user.id);

    // Confirm email in Supabase auth
    try {
      const { data: { users: supaUsers } } = await supabaseAdmin.auth.admin.listUsers();
      const supaUser = supaUsers?.find(u => u.email === user.email);
      if (supaUser) {
        await supabaseAdmin.auth.admin.updateUserById(supaUser.id, { email_confirm: true });
      }
    } catch (supErr) {
      console.error('Supabase confirm error:', supErr.message);
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role || 'user' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return jsonResponse(res, {
      success: true,
      message: 'Email verified successfully. Welcome to Aurum Jewels.',
      token,
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role || 'user' },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return jsonResponse(res, { success: false, message: 'Verification failed. Please try again.' }, 500);
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const { data: users } = await db.from('users').select('*').eq('email', email).eq('is_verified', 0);
    if (!users || users.length === 0) {
      return jsonResponse(res, { success: false, message: 'No unverified account found with this email' }, 404);
    }

    const otp = generateOtp();
    await db.from('users').update({ verify_token: otp }).eq('id', users[0].id);

    try {
      sendEmail({
        to: email,
        subject: 'Your Aurum Jewels Verification Code',
        template: 'verification-otp',
        data: { name: users[0].name, otp },
      }).catch(e => console.error('Email send failed:', e.message));
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'A new verification code has been sent to your email.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to resend verification code. Please try again.' }, 500);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const data = req.body;
    const error = validateRequired(data, ['email', 'password']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const { data: users } = await db.from('users').select('*').eq('email', data.email);
    if (!users || users.length === 0) {
      return jsonResponse(res, { success: false, message: 'Invalid email or password' }, 401);
    }

    const user = users[0];
    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) {
      return jsonResponse(res, { success: false, message: 'Invalid email or password' }, 401);
    }

    if (!user.is_verified) {
      return jsonResponse(res, { success: false, message: 'Please verify your email before signing in' }, 403);
    }

    const rememberMe = data.rememberMe || false;
    const expiresIn = rememberMe ? '30d' : '7d';
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role || 'user' },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    return jsonResponse(res, {
      success: true,
      message: 'Signed in successfully',
      token,
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role || 'user' },
    });
  } catch (err) {
    console.error('Login error:', err);
    return jsonResponse(res, { success: false, message: 'Login failed. Please try again.' }, 500);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const { data: users } = await db.from('users').select('*').eq('email', email);
    if (!users || users.length === 0) {
      return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000).toISOString();

    await db.from('users').update({ reset_token: resetToken, reset_expires: resetExpires }).eq('id', users[0].id);

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth?reset=${resetToken}`;

    try {
      sendEmail({
        to: email,
        subject: 'Reset Your Aurum Jewels Password',
        template: 'password-reset',
        data: { name: users[0].name, resetUrl },
      }).catch(e => console.error('Email send failed:', e.message));
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return jsonResponse(res, { success: false, message: 'Could not process password reset. Please try again.' }, 500);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;
    if (!token || !password) {
      return jsonResponse(res, { success: false, message: 'Token and password are required' }, 400);
    }
    if (password !== confirmPassword) {
      return jsonResponse(res, { success: false, message: 'Passwords do not match' }, 400);
    }
    if (password.length < 6) {
      return jsonResponse(res, { success: false, message: 'Password must be at least 6 characters' }, 400);
    }

    const { data: users } = await db.from('users').select('*').eq('reset_token', token).gt('reset_expires', new Date().toISOString());
    if (!users || users.length === 0) {
      return jsonResponse(res, { success: false, message: 'Invalid or expired reset token' }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await db.from('users').update({ password: hashedPassword, reset_token: null, reset_expires: null }).eq('id', users[0].id);

    return jsonResponse(res, { success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return jsonResponse(res, { success: false, message: 'Password reset failed. Please try again.' }, 500);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const { data: user } = await db.from('users').select('id, name, email, mobile, role, is_verified').eq('id', req.user.id).maybeSingle();
    if (!user) return jsonResponse(res, { success: false, message: 'User not found' }, 404);
    return jsonResponse(res, { success: true, user });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Failed to load user profile.' }, 500);
  }
});

export default router;
