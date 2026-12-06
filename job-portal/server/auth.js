import jwt from 'jsonwebtoken';
import { User } from './models/User.js';

export const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
export const auth = (...roles) => async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    const user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id);
    if (!user || user.blocked) 
      return res.status(401).json({ error: 'Not allowed' });
    if (roles.length && !roles.includes(user.role)) 
      return res.status(403).json({ error: 'Forbidden' });
    req.user = user; 
    next();
  } 
  catch 
  { 
    res.status(401).json({ error: 'Please log in' }); 
  }
};
