import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { sign, auth } from '../auth.js';
const r = Router();
const out = u => ({ id: u._id, name: u.name, email: u.email, role: u.role, company: u.company, skills: u.skills, bio: u.bio });
r.post('/register', async (req, res) => {
  const { name, email, password, role, company } = req.body;
  if (!name || !email || (password || '').length < 6) 
    return res.status(400).json({ error: 'Name, email and a 6+ character password are required' });
  if (await User.findOne({ email: email.toLowerCase() })) 
    return res.status(409).json({ error: 'Email already registered' });
  const u = await User.create({ name, email, company, role: role === 'employer' ? 'employer' : 
    'seeker', password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: out(u) });
});

r.post('/login', async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) 
    return res.status(401).json({ error: 'Wrong email or password' });
  if (u.blocked) 
    return res.status(403).json({ error: 'This account is blocked' });
  res.json({ token: sign(u), user: out(u) });
});

r.get('/me', auth(), (req, res) => res.json(out(req.user)));

r.put('/me', auth(), async (req, res) => {
  const { name, company, bio, skills } = req.body;
  Object.assign(req.user, { name, company, bio, skills: Array.isArray(skills) ? skills : (skills || '')
  .split(',').map(s => s.trim()).filter(Boolean) });
  await req.user.save(); res.json(out(req.user));
});
export default r;
