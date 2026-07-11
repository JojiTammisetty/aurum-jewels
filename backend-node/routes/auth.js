import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import Parse from '../config/parse.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const toJSON = (obj) => {
  if (!obj) return null;
  return { id: obj.id, ...obj.attributes };
};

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

    const existing = await findUserByEmail(data.email);
    if (existing) {
      return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
    }

    const otp = generateOtp();
    const hashedPassword = await bcrypt.hash(data.password, 12);

    const Users = Parse.Object.extend('Users');
    const user = new Users();
    user.set('name', data.name);
    user.set('email', data.email);
    user.set('mobile', data.mobile);
    user.set('password', hashedPassword);
    user.set('role', 'user');
    user.set('is_verified', 0);
    user.set('verify_token', otp);
    await user.save(null, { useMasterKey: true });

    const emailResult = await sendEmail({
      to: data.email,
      subject: 'Your Aurum Jewels Verification Code',
      template: 'verification-otp',
      data: { name: data.name, otp },
    }).catch(e => {
      console.error('Email send failed:', e.message);
      return { success: false, delivered: false };
    });

    return jsonResponse(res, {
      success: true,
      message: emailResult?.delivered
        ? 'Account created successfully. Please check your email for the verification code.'
        : 'Account created. Email delivery failed — use this code to verify.',
      email: data.email,
      ...(emailResult && !emailResult.delivered ? { otp } : {}),
    });
  } catch (err) {
    console.error('Register error:', err);
    return jsonResponse(res, { success: false, message: 'Registration failed. Please try again.' }, 500);
  }
});

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const { name, email, mobile } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const existing = await findUserByEmail(email);
    const otp = generateOtp();

    if (!existing) {
      const Users = Parse.Object.extend('Users');
      const user = new Users();
      user.set('name', name || email.split('@')[0]);
      user.set('email', email);
      user.set('mobile', mobile || '');
      user.set('password', '');
      user.set('verify_token', otp);
      user.set('is_verified', 0);
      user.set('role', 'user');
      await user.save(null, { useMasterKey: true });
    } else {
      if (existing.get('is_verified')) {
        return jsonResponse(res, { success: true, message: 'Email already verified' });
      }
      existing.set('verify_token', otp);
      if (name) existing.set('name', name);
      if (mobile) existing.set('mobile', mobile);
      await existing.save(null, { useMasterKey: true });
    }

    const emailResult = await sendEmail({
      to: email,
      subject: 'Your Aurum Jewels Verification Code',
      template: 'verification-otp',
      data: { name: name || email.split('@')[0], otp },
    }).catch(e => {
      console.error('Email send failed:', e.message);
      return { success: false, delivered: false };
    });

    return jsonResponse(res, {
      success: true,
      message: emailResult?.delivered
        ? 'Verification code sent to your email.'
        : 'Email delivery failed — use this code to verify.',
      ...(emailResult && !emailResult.delivered ? { otp } : {}),
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to send verification code.' }, 500);
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return jsonResponse(res, { success: false, message: 'Email and OTP are required' }, 400);
    }

    const query = new Parse.Query('Users');
    query.equalTo('email', email);
    const user = await query.first({ useMasterKey: true });

    if (!user) {
      return jsonResponse(res, { success: false, message: 'Invalid verification code' }, 400);
    }

    if (user.get('is_verified')) {
      const token = jwt.sign(
        { id: user.id, name: user.get('name'), email: user.get('email'), role: user.get('role') || 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      return jsonResponse(res, {
        success: true,
        message: 'Email already verified. Welcome to Aurum Jewels.',
        token,
        user: { id: user.id, name: user.get('name'), email: user.get('email'), mobile: user.get('mobile'), role: user.get('role') || 'user' },
      });
    }

    if (user.get('verify_token') !== otp) {
      return jsonResponse(res, { success: false, message: 'Invalid verification code' }, 400);
    }

    user.set('is_verified', 1);
    user.unset('verify_token');
    await user.save(null, { useMasterKey: true });

    const token = jwt.sign(
      { id: user.id, name: user.get('name'), email: user.get('email'), role: user.get('role') || 'user' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return jsonResponse(res, {
      success: true,
      message: 'Email verified successfully. Welcome to Aurum Jewels.',
      token,
      user: { id: user.id, name: user.get('name'), email: user.get('email'), mobile: user.get('mobile'), role: user.get('role') || 'user' },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return jsonResponse(res, { success: false, message: 'Verification failed.' }, 500);
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const query = new Parse.Query('Users');
    query.equalTo('email', email);
    query.equalTo('is_verified', 0);
    const user = await query.first({ useMasterKey: true });

    if (!user) {
      return jsonResponse(res, { success: false, message: 'No unverified account found with this email' }, 404);
    }

    const otp = generateOtp();
    user.set('verify_token', otp);
    await user.save(null, { useMasterKey: true });

    const emailResult = await sendEmail({
      to: email,
      subject: 'Your Aurum Jewels Verification Code',
      template: 'verification-otp',
      data: { name: user.get('name') || email.split('@')[0], otp },
    }).catch(e => {
      console.error('Email send failed:', e.message);
      return { success: false, delivered: false };
    });

    return jsonResponse(res, {
      success: true,
      message: emailResult?.delivered
        ? 'A new verification code has been sent to your email.'
        : 'Email delivery failed — use this code to verify.',
      ...(emailResult && !emailResult.delivered ? { otp } : {}),
    });
  } catch (err) {
    console.error('Resend OTP error:', err);
    return jsonResponse(res, { success: false, message: 'Failed to resend verification code.' }, 500);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const data = req.body;
    const error = validateRequired(data, ['email', 'password']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const user = await findUserByEmail(data.email);
    if (!user) {
      return jsonResponse(res, { success: false, message: 'Invalid email or password' }, 401);
    }

    const valid = await bcrypt.compare(data.password, user.get('password'));
    if (!valid) {
      return jsonResponse(res, { success: false, message: 'Invalid email or password' }, 401);
    }

    if (!user.get('is_verified')) {
      return jsonResponse(res, { success: false, message: 'Please verify your email before signing in' }, 403);
    }

    const rememberMe = data.rememberMe || false;
    const expiresIn = rememberMe ? '30d' : '7d';
    const token = jwt.sign(
      { id: user.id, name: user.get('name'), email: user.get('email'), role: user.get('role') || 'user' },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    return jsonResponse(res, {
      success: true,
      message: 'Signed in successfully',
      token,
      user: { id: user.id, name: user.get('name'), email: user.get('email'), mobile: user.get('mobile'), role: user.get('role') || 'user' },
    });
  } catch (err) {
    console.error('Login error:', err);
    return jsonResponse(res, { success: false, message: 'Login failed.' }, 500);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const user = await findUserByEmail(email);
    if (!user) {
      return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000).toISOString();

    user.set('reset_token', resetToken);
    user.set('reset_expires', resetExpires);
    await user.save(null, { useMasterKey: true });

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth?reset=${resetToken}`;

    sendEmail({
      to: email,
      subject: 'Reset Your Aurum Jewels Password',
      template: 'password-reset',
      data: { name: user.get('name'), resetUrl },
    }).catch(e => console.error('Email send failed:', e.message));

    return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return jsonResponse(res, { success: false, message: 'Could not process password reset.' }, 500);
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

    const query = new Parse.Query('Users');
    query.equalTo('reset_token', token);
    query.greaterThan('reset_expires', new Date().toISOString());
    const user = await query.first({ useMasterKey: true });

    if (!user) {
      return jsonResponse(res, { success: false, message: 'Invalid or expired reset token' }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    user.set('password', hashedPassword);
    user.unset('reset_token');
    user.unset('reset_expires');
    await user.save(null, { useMasterKey: true });

    return jsonResponse(res, { success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return jsonResponse(res, { success: false, message: 'Password reset failed.' }, 500);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  return jsonResponse(res, { success: true, user: req.user });
});

async function findUserByEmail(email) {
  const query = new Parse.Query('Users');
  query.equalTo('email', email);
  return await query.first({ useMasterKey: true });
}

export default router;
