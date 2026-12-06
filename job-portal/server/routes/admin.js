import { Router } from 'express';
import { User } from '../models/User.js';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { auth } from '../auth.js';
const r = Router();
r.use(auth('admin'));

r.get('/stats', async (_, res) => {
  const [users, employers, jobs, pending, applications] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'employer' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'pending' }),
    Application.countDocuments()]);
  res.json({ users, employers, jobs, pending, applications });
});

r.get('/users', async (_, res) => res.json(await User.find()
  .select('-password')
  .sort('-createdAt')
));

r.patch('/users/:id/block', async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u || u.role === 'admin')
    return res.status(400).json({ error: 'Cannot change this user' });
  u.blocked = !u.blocked;
  await u.save();
  res.json({ id: u._id, blocked: u.blocked });
});

r.delete('/users/:id', async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u || u.role === 'admin')
    return res.status(400).json({ error: 'Cannot delete this user' });
  const ids = (await Job.find({ employer: u._id }).select('_id')).map(j => j._id);
  await Promise.all([Application.deleteMany({
    $or: [{ seeker: u._id }, { job: { $in: ids } }]
  }),
  Job.deleteMany({ employer: u._id }),
  u.deleteOne()]);
  res.json({ ok: true });
});

r.get('/jobs', async (req, res) => res.json(await Job.find(req.query.status ? { status: req.query.status } : {})
  .populate('employer', 'name email')
  .sort('-createdAt')));
  
r.patch('/jobs/:id/status', async (req, res) => {
  if (!['approved', 'rejected', 'pending', 'closed'].includes(req.body.status))
    return res.status(400).json({ error: 'Invalid status' });
  res.json(await Job.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
});

r.delete('/jobs/:id', async (req, res) => {
  await Application.deleteMany({ job: req.params.id });
  await Job.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default r;
