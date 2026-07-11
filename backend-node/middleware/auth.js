import jwt from 'jsonwebtoken';
import Parse from '../config/parse.js';

const findUserByEmail = async (email) => {
  const query = new Parse.Query('Users');
  query.equalTo('email', email);
  return await query.first({ useMasterKey: true });
};

const findUserById = async (id) => {
  const query = new Parse.Query('Users');
  return await query.get(id, { useMasterKey: true });
};

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(decoded.id);
    if (user) {
      req.user = {
        id: user.id,
        name: user.get('name'),
        email: user.get('email'),
        mobile: user.get('mobile'),
        role: user.get('role') || 'user',
        is_verified: user.get('is_verified'),
      };
      return next();
    }
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  return res.status(401).json({ success: false, message: 'Invalid or expired token' });
};

export const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await findUserById(decoded.id);
      if (user) {
        req.user = {
          id: user.id,
          name: user.get('name'),
          email: user.get('email'),
          mobile: user.get('mobile'),
          role: user.get('role') || 'user',
          is_verified: user.get('is_verified'),
        };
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
