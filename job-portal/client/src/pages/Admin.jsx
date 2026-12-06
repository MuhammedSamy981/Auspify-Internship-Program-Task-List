import { useState } from 'react';
import { api } from '../api.js';
import { Tag, useLoad } from '../helpers.jsx';
import Loader from '../components/Loader.jsx';

export default function Admin() {
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('jobs');
  const [stats] = useLoad('/admin/stats', [tab]);
  const [jobs, loadJ] = useLoad('/admin/jobs');
  const [users, loadU] = useLoad('/admin/users');
  const setStatus = async (id, status) => {
    setBusy(true);
    await api(`/admin/jobs/${id}/status`, { method: 'PATCH', body: { status } });
    loadJ();
    setBusy(false);
  };

  if (!stats || !jobs || !users || busy) return <Loader text="Loading data…" />;

  return <>
    <h1>Admin</h1>
    {stats && <div className="stats">
      {Object.entries(stats).map(([k, v]) => <div className="card" key={k}>
        <b>{v}</b>{k}
      </div>)}
    </div>}
    <div className="tabs">
      {['jobs', 'users'].map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
    </div>
    {tab === 'jobs' && jobs?.map(j => <div className="card row" key={j._id}>
      <div className="grow">
        <b>{j.title}</b>
        <div className="mute">{j.company} · {j.employer?.email}</div>
      </div><Tag s={j.status} />
      {j.status !== 'approved' && <button onClick={() => setStatus(j._id, 'approved')}>Approve</button>}
      {j.status !== 'rejected' && <button className="alt" onClick={() => setStatus(j._id, 'rejected')}>Reject</button>}
      <button className="bad" onClick={async () => {
        setBusy(true);
        setTab("users");
        if (confirm('Delete job and its applications?')) {
          await api('/admin/jobs/' + j._id, { method: 'DELETE' });
          loadJ();
        }
        setTab("jobs");
        setBusy(false);
      }}>Delete</button>
    </div>)}
    {tab === 'users' && users?.map(u => <div className="card row" key={u._id}>
      <div className="grow">
        <b>{u.name}</b>
        <div className="mute">{u.email} · {u.role}</div>
      </div>
      {u.blocked && <Tag s="rejected" />}
      {u.role !== 'admin' && <>
        <button className="alt" onClick={async () => {
          setBusy(true);
          setTab("jobs");
          await api(`/admin/users/${u._id}/block`, { method: 'PATCH' });
          loadU();
          setTab("users");
          setBusy(false);
        }}>{u.blocked ? 'Unblock' : 'Block'}</button>
        <button className="bad" onClick={async () => {
          setBusy(true);
          setTab("jobs");
          if (confirm('Delete user and their data?')) {
            await api('/admin/users/' + u._id, { method: 'DELETE' });
            loadU();
          }
          setTab("users");
          setBusy(false);
        }} >Delete</button>
      </>
      }
    </div>
    )}
  </>;
}
