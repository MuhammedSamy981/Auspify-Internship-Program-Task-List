import { useState } from 'react';
import { Tag, useLoad } from '../helpers.jsx';
import { api } from '../api.js';
import Applicants from '../pages/Applicants.jsx';
import Profile from '../pages/Profile.jsx';
import Loader from '../components/Loader.jsx';

export default function Employer() {
  const [busy, setBusy] = useState(false);
  const [jobs, load] = useLoad('/jobs/mine');
  const [open, setOpen] = useState(null);
  const [f, setF] = useState({ type: 'full-time' });
  const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const post = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/jobs', { method: 'POST', body: f });
      setF({ type: 'full-time' });
      setErr('');
      load();
    }
    catch (x) {
      setErr(x.message);
    }
    finally {
      setBusy(false);
    }
  };

  return <>
    <h1>Hiring dashboard</h1>
    <form className="form wide card" onSubmit={post}>
      <h2 className="full">Post a job</h2>
      <input placeholder="Job title" value={f.title || ''} onChange={set('title')} required />
      <input placeholder="Location" value={f.location || ''} onChange={set('location')} />
      <select value={f.type} onChange={set('type')}>
        {['full-time', 'part-time', 'contract', 'internship', 'remote'].map(t => <option key={t}>{t}</option>)}
      </select>
      <input placeholder="Category (e.g. Engineering)" value={f.category || ''} onChange={set('category')} />
      <input type="number" placeholder="Salary min" value={f.salaryMin || ''} onChange={set('salaryMin')} />
      <input type="number" placeholder="Salary max" value={f.salaryMax || ''} onChange={set('salaryMax')} />
      <input className="full" placeholder="Skills, comma separated" value={f.skills || ''} onChange={set('skills')} />
      <textarea className="full" placeholder="Description" value={f.description || ''} onChange={set('description')} required />
      {err && <div className="err full">{err}</div>}
      <button className="full" disabled={busy}>
        {busy ? 'Submitting...' : 'Submit for review'}
      </button>
    </form>
    <h2>My jobs</h2>
    {!jobs || busy ? <Loader text="Loading jobs…" /> : jobs?.map(j => <div className="card" key={j._id}>
      <div className="row">
        <b className="grow">{j.title}</b>
        <Tag s={j.status} />
        <button className="alt" onClick={() => setOpen(open === j._id ? null : j._id)}>Applicants</button>
        {j.status !== 'closed' && <button className="alt" onClick={async () => {
          setBusy(true);
          try {

            await api(`/jobs/${j._id}/close`, { method: 'PATCH' });
            load();
          }
          finally {
            setBusy(false);
          }
        }}>Close</button>}
        <button className="bad" onClick={async () => {
          if (confirm('Delete this job?')) {
            setBusy(true);
            try {
              await api('/jobs/' + j._id, { method: 'DELETE' });
              load();
            }
            finally {
              setBusy(false);
            }
          }
        }}>Delete</button></div>
      {open === j._id && <Applicants jobId={j._id} />}
    </div>
    )}
    <Profile />
  </>;
}