import jwt from 'jsonwebtoken';
import db from '../config/database.js';
import { supabaseAdmin } from '../config/supabase.js';

const findUserByEmail = async (email) => {
  const { data } = await db.from('users').select('*').eq('email', email).maybeSingle();
  return data;
};

const findUserById = async (id) => {
  const { data } = await db.from('users').select('*').eq('id', id).maybeSingle();
  return data;
};

const ensureUserExists = async (supabaseUser) => {
  let user = await findUserByEmail(supabaseUser.email);
  if (!user) {
    const { error } = await db.from('users').insert({
      name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
      email: supabaseUser.email,
      mobile: supabaseUser.user_metadata?.mobile || '',
      password: '',
      role: supabaseUser.user_metadata?.role || 'user',
      is_verified: 1,
    });
    if (error) console.warn('Failed to create user record:', error.message);
    user = await findUserByEmail(supabaseUser.email);
  }
  return user;
};

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const token = header.split(' ')[1];

  // Try custom JWT first
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(decoded.id);
    if (user) {
      req.user = user;
      return next();
    }
  } catch { /* fall through to Supabase verification */ }

  // Try Supabase JWT
  try {
    const { data: { user: supabaseUser }, error } = await supabaseAdmin.auth.getUser(token);
    if (!error && supabaseUser) {
      const user = await ensureUserExists(supabaseUser);
      if (user) {
        req.user = user;
        return next();
      }
    }
  } catch { /* fall through */ }

  return res.status(401).json({ success: false, message: 'Invalid or expired token' });
};

export const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await findUserById(decoded.id);
      if (user) { req.user = user; return next(); }
    } catch { /* try Supabase */ }
    try {
      const { data: { user: supabaseUser } } = await supabaseAdmin.auth.getUser(token);
      if (supabaseUser) {
        const user = await ensureUserExists(supabaseUser);
        if (user) req.user = user;
      }
    } catch { /* ignore */ }
  }
  next();
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};
