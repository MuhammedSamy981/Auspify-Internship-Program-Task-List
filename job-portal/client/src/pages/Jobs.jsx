import { Link } from 'react-router-dom';
import { useState } from 'react';
import { money, useLoad } from '../helpers.jsx';
import Loader from '../components/Loader.jsx';

export default function Jobs() {
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ q: '', location: '', type: '', category: '', minSalary: '', sort: 'new', page: 1 });
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const [data, , err] = useLoad('/jobs?' + qs);
  const set = k => e => {
    setBusy(true);
    try {
      setF({ ...f, [k]: e.target.value, page: 1 })
    }
    finally {
      setBusy(false);
    }
  }

  return <>
    <h1>Find your next role</h1>
    <div className="card row">
      <input className="grow" placeholder="Title, company or skill" value={f.q} onChange={set('q')} />
      <input placeholder="Location" value={f.location} onChange={set('location')} />
      <select value={f.type} onChange={set('type')}>
        <option value="">Any type</option>
        {['full-time', 'part-time', 'contract', 'internship', 'remote'].map(t => <option key={t}>{t}</option>)}
      </select>
      <input type="number" placeholder="Min salary" style={{ width: 120 }} value={f.minSalary} onChange={set('minSalary')} />
      <select value={f.sort} onChange={set('sort')}>
        <option value="new">Newest</option>
        <option value="salary">Highest salary</option>
      </select>
    </div>
    {err && <p className="err">{err}</p>}
    {data && <p className="mute">{data.total} jobs found</p>}
    {!data || busy ? <Loader text="Loading jobs…" /> : data?.jobs.map(j => <div className="card" key={j._id}>
      <div className="row">
        <Link to={'/jobs/' + j._id} className="grow">
          <b>{j.title}</b>
        </Link>
        <span className="tag">{j.type}</span>
      </div>
      <div className="mute">
        {j.company} · {j.location || 'Location flexible'} · {money(j)}
      </div>
    </div>
    )}
    {data && !data.jobs.length && <p>No jobs match these filters. Try removing one.</p>}
    {data?.pages > 1 && <div className="row">
      <button className="alt" disabled={f.page <= 1} onClick={() => {
        setBusy(true);
        try {
          setF({ ...f, page: f.page - 1 });
        }
        finally {
          setBusy(false);
        }
      }}>Previous</button>
      <span>Page {f.page} of {data.pages}</span>
      <button className="alt" disabled={f.page >= data.pages} onClick={() => {
        setBusy(true);
        try {
          setF({ ...f, page: f.page + 1 })
        }
        finally {
          setBusy(false);
        }
      }}>Next</button>
    </div>}
  </>;
}