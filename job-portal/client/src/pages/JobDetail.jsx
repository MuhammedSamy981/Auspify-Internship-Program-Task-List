import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { money, useLoad } from '../helpers.jsx';
import { api } from '../api.js';
import Loader from '../components/Loader.jsx';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, , err] = useLoad('/jobs/' + id);
  const [f, setF] = useState({ coverLetter: '', resumeUrl: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const apply = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/applications', { method: 'POST', body: { ...f, jobId: id } });
      setMsg('Application sent. Track it in your dashboard.');
    }
    catch (x) {
      setMsg(x.message);
    }
    finally {
      setBusy(false);
    }
  };

  if (err)
    return <p className="err">{err}</p>;
  if (!job)
    return <Loader text="Loading job details…" />;

  return <>
    <h1>{job.title}</h1>
    <p className="mute">{job.company} · {job.location} · {job.type} · {money(job)}</p>
    <div className="card" style={{ whiteSpace: 'pre-wrap' }}>
      {job.description}
    </div>
    <div className="row">
      {job.skills?.map(s => <span className="tag" key={s}>{s}</span>)}
    </div>
    {user?.role === 'seeker' && job.status === 'approved' &&
      <form className="form" onSubmit={apply}>
        <h2>Apply</h2>
        <input placeholder="Resume link (https://…)" value={f.resumeUrl} onChange={e => setF({ ...f, resumeUrl: e.target.value })} />
        <textarea placeholder="Cover letter" value={f.coverLetter} onChange={e => setF({ ...f, coverLetter: e.target.value })} />
        <button disabled={busy}>{busy ? 'Sending…' : 'Send application'}</button>
        {msg && <div>{msg}</div>}
      </form>}
    {!user && <p><Link to="/login">Log in</Link> as a job seeker to apply.</p>}
  </>;
}
