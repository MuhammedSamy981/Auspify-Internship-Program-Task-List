import { Router } from 'express';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { auth } from '../auth.js';
const r = Router();

r.post('/', auth('seeker'), async (req, res) => {
  const job = await Job.findById(req.body.jobId);
  if (!job || job.status !== 'approved')
    return res.status(400).json({ error: 'This job is not open for applications' });
  try {
    res.status(201).json(await Application.create({ job: job._id, seeker: req.user._id, coverLetter: req.body.coverLetter, resumeUrl: req.body.resumeUrl }));
  }
  catch (e) {
    res.status(e.code === 11000 ? 409 : 500).json({ error: e.code === 11000 ? 'You already applied to this job' : 'Could not apply' });
  }
});

r.get('/mine', auth('seeker'), async (req, res) => res.json(await Application.find({ seeker: req.user._id })
.populate('job', 'title company location status')
.sort('-createdAt')));

r.get('/job/:jobId', auth('employer'), async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, employer: req.user._id });
  if (!job)
    return res.status(404).json({ error: 'Job not found' });
  res.json(await Application.find({ job: job._id })
  .populate('seeker', 'name email skills bio')
  .sort('-createdAt'));
});

r.patch('/:id/status', auth('employer'), async (req, res) => {
  const a = await Application.findById(req.params.id).populate('job');
  if (!a || String(a.job.employer) !== String(req.user._id))
    return res.status(404).json({ error: 'Application not found' });
  if (!Application.schema.path('status').enumValues.includes(req.body.status))
    return res.status(400).json({ error: 'Invalid status' });
  a.status = req.body.status; 
  await a.save(); 
  res.json(a);
});

r.delete('/:id', auth('seeker'), async (req, res) => {
  const a = await Application.findOneAndDelete({ _id: req.params.id, seeker: req.user._id, status: 'applied' });
  a ? res.json({ ok: true }) : res.status(400).json({ error: 'Only unreviewed applications can be withdrawn' });
});

export default r;
