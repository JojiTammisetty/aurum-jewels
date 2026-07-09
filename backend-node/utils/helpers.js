import jwt from 'jsonwebtoken';

export const jsonResponse = (res, data, status = 200) => {
  res.status(status).json(data);
};

export const validateRequired = (data, fields) => {
  for (const field of fields) {
    if (!data[field] || String(data[field]).trim() === '') {
      return `Field '${field}' is required`;
    }
  }
  return null;
};

export const generateToken = (payload, rememberMe = false) => {
  const expiresIn = rememberMe
    ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
    : process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};
