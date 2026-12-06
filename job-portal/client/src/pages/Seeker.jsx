import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, useLoad } from '../helpers.jsx';
import { api } from '../api.js';
import Profile from '../pages/Profile.jsx';
import Loader from '../components/Loader.jsx';

export default function Seeker() {
  const [apps, load] = useLoad('/applications/mine');
  const [busy, setBusy] = useState(false);
  const withdraw = async id => {
    setBusy(true);
    try {
      await api('/applications/' + id, { method: 'DELETE' }).catch(e => alert(e.message)); load();
    }
    finally {
      setBusy(false);
    }
  };


  return <>
    <h1>My applications</h1>
    {apps?.length === 0 && <p>You haven't applied yet. <Link to="/">Browse jobs</Link>.</p>}
    {!apps || busy ? <Loader text="Loading applications…" /> : apps?.map(a => <div className="card row" key={a._id}>
      <div className="grow">
        <Link to={'/jobs/' + a.job?._id}><b>{a.job?.title}</b></Link>
        <div className="mute">{a.job?.company}</div>
      </div>
      <Tag s={a.status} />
      {a.status === 'applied' && <button className="alt" onClick={() => withdraw(a._id)}>Withdraw</button>}
    </div>)}
    <Profile />
  </>;
}