import { useState } from 'react';
import { useLoad } from '../helpers.jsx';
import { api } from '../api.js';
import Loader from '../components/Loader.jsx';

export default function Applicants({ jobId }) {
  const [busy, setBusy] = useState(false);
  const [apps, load, err] = useLoad('/applications/job/' + jobId);

  if (err) 
    return <p className="err">{err}</p>;
  if (!apps || busy)
    return <Loader text="Loading apps…" />;
  if (!apps.length)
    return <p className="mute">No applicants yet.</p>;

  return apps.map(a => <div key={a._id} className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 10, marginTop: 10 }}>
    <div className="grow">
      <b>{a.seeker.name}</b> <span className="mute">{a.seeker.email}</span>
      <div className="mute">{a.coverLetter}</div>
      {a.resumeUrl && <a href={a.resumeUrl} target="_blank" rel="noreferrer">Resume</a>}
    </div>
    <select value={a.status} onChange={async e => {
      setBusy(true);
      await api(`/applications/${a._id}/status`, { method: 'PATCH', body: { status: e.target.value } });
      load();
      setBusy(false);
    }}>
      {['applied', 'reviewed', 'shortlisted', 'rejected', 'hired'].map(s => <option key={s}>{s}</option>)}
    </select>
  </div>);
}

