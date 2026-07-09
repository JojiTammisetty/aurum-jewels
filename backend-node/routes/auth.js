import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import pool from '../config/database.js';
import { jsonResponse, validateRequired } from '../utils/helpers.js';
import { authenticate } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

const router = Router();

// Generate 6-digit OTP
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

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [data.email]);
    if (existing.length > 0) {
      return jsonResponse(res, { success: false, message: 'An account with this email already exists' }, 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await pool.query(
      'INSERT INTO users (name, email, mobile, password, verify_token, is_verified, created_at) VALUES (?, ?, ?, ?, ?, 0, NOW())',
      [data.name, data.email, data.mobile, hashedPassword, otp]
    );

    // Send OTP email
    try {
      await sendEmail({
        to: data.email,
        subject: 'Your Aurum Jewels Verification Code',
        template: 'verification-otp',
        data: { name: data.name, otp },
      });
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
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return jsonResponse(res, { success: false, message: 'Email and OTP are required' }, 400);
    }

    const [users] = await pool.query(
      'SELECT * FROM users WHERE email = ? AND verify_token = ?',
      [email, otp]
    );

    if (users.length === 0) {
      return jsonResponse(res, { success: false, message: 'Invalid verification code' }, 400);
    }

    const user = users[0];

    // Check OTP expiry (within 10 minutes of creation)
    const createdAt = new Date(user.created_at).getTime();
    const now = Date.now();
    if (now - createdAt > 10 * 60 * 1000) {
      return jsonResponse(res, { success: false, message: 'Verification code has expired. Please register again.' }, 400);
    }

    await pool.query(
      'UPDATE users SET is_verified = 1, verify_token = NULL WHERE id = ?',
      [user.id]
    );

    // Auto-login after verification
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
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND is_verified = 0', [email]);
    if (users.length === 0) {
      return jsonResponse(res, { success: false, message: 'No unverified account found with this email' }, 404);
    }

    const otp = generateOtp();
    await pool.query('UPDATE users SET verify_token = ? WHERE id = ?', [otp, users[0].id]);

    try {
      await sendEmail({
        to: email,
        subject: 'Your Aurum Jewels Verification Code',
        template: 'verification-otp',
        data: { name: users[0].name, otp },
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'A new verification code has been sent to your email.' });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const data = req.body;
    const error = validateRequired(data, ['email', 'password']);
    if (error) return jsonResponse(res, { success: false, message: error }, 400);

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [data.email]);
    if (users.length === 0) {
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
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return jsonResponse(res, { success: false, message: 'Email is required' }, 400);

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await pool.query('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?', [resetToken, resetExpires, users[0].id]);

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth?reset=${resetToken}`;
    console.log('');
    console.log('========================================');
    console.log(`  PASSWORD RESET LINK`);
    console.log(`  Email: ${email}`);
    console.log(`  URL:   ${resetUrl}`);
    console.log('========================================');
    console.log('');
    try {
      await sendEmail({
        to: email,
        subject: 'Reset Your Aurum Jewels Password',
        template: 'password-reset',
        data: { name: users[0].name, resetUrl },
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr.message);
    }

    return jsonResponse(res, { success: true, message: 'If the email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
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

    const [users] = await pool.query('SELECT * FROM users WHERE reset_token = ? AND reset_expires > NOW()', [token]);
    if (users.length === 0) {
      return jsonResponse(res, { success: false, message: 'Invalid or expired reset token' }, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await pool.query('UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?', [hashedPassword, users[0].id]);

    return jsonResponse(res, { success: true, message: 'Password reset successfully. You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, mobile, role, is_verified FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) return jsonResponse(res, { success: false, message: 'User not found' }, 404);
    return jsonResponse(res, { success: true, user: users[0] });
  } catch (err) {
    return jsonResponse(res, { success: false, message: 'Server error' }, 500);
  }
});

export default router;
