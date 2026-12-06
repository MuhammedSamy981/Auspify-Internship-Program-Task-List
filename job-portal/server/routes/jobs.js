import { Router } from 'express';
import { Job } from '../models/Job.js';
import { auth } from '../auth.js';
const r = Router();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const list = s => Array.isArray(s) ? s : (s || '').split(',').map(x => x.trim()).filter(Boolean);

r.get('/', async (req, res) => {
  const { q, location, type, category, minSalary, sort = 'new', page = 1, limit = 10 } = req.query;
  const f = { status: 'approved' };
  if (q)
    f.$or = ['title', 'description', 'company', 'skills'].map(k => ({ [k]: new RegExp(esc(q), 'i') }));
  if (location)
    f.location = new RegExp(esc(location), 'i');
  if (type)
    f.type = type;
  if (category)
    f.category = category;
  if (minSalary)
    f.salaryMax = { $gte: +minSalary };
  const s = sort === 'salary' ? { salaryMax: -1 } : { createdAt: -1 };
  const [jobs, total] = await Promise.all([Job.find(f).sort(s).skip((page - 1) * limit)
    .limit(+limit), Job.countDocuments(f)]);
  res.json({ jobs, total, pages: Math.ceil(total / limit) });
});

r.get('/mine', auth('employer'), async (req, res) => res.json(await Job.find({ employer: req.user._id }).sort('-createdAt')));

r.get('/:id', async (req, res) => {
  const j = await Job.findById(req.params.id);
  j ? res.json(j) : res.status(404).json({ error: 'Job not found' });
});

r.post('/', auth('employer'), async (req, res) => {
  const { title, description, location, type, category, salaryMin, salaryMax, skills } = req.body;
  if (!title || !description)
    return res.status(400).json({ error: 'Title and description are required' });
  res.status(201).json(await Job.create({
    title, description, location, type, category, salaryMin, salaryMax, skills: list(skills),
    company: req.user.company || req.user.name, employer: req.user._id
  }));
});

const own = async (req, res) => {
  const j = await Job.findById(req.params.id);
  if (!j || String(j.employer) !== String(req.user._id)) {
    res.status(404).json({ error: 'Job not found' });
    return null;
  }
  return j;
};

r.put('/:id', auth('employer'), async (req, res) => {
  const j = await own(req, res);
  if (!j) return;
  const { title, description, location, type, category, salaryMin, salaryMax, skills } = req.body;
  Object.assign(j, { title, description, location, type, category, salaryMin, salaryMax, skills: list(skills) });
  if (j.status === 'approved')
    j.status = 'pending'; // edits are re-reviewed
  res.json(await j.save());
});

r.patch('/:id/close', auth('employer'), async (req, res) => {
  const j = await own(req, res);
  if (j) {
    j.status = 'closed';
    res.json(await j.save());
  }
});

r.delete('/:id', auth('employer'), async (req, res) => {
  const j = await own(req, res);
  if (j) {
    await j.deleteOne();
    res.json({ ok: true });
  }
});

export default r;
