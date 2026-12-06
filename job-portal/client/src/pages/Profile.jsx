import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: user.name, bio: user.bio || '', skills: (user.skills || []).join(', '), company: user.company || '' });
  const [ok, setOk] = useState('');
  const save = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await api('/users/me', { method: 'PUT', body: f });
      updateUser(updated);
      setOk('Saved');
    }
    catch (err) {
      setOk(err.message);
    }
    finally {
      setBusy(false);
    }

  };
  return <>
    <h2>Profile</h2>
    <form className="form" onSubmit={save}>
      <input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
      {user.role === 'employer' ? <input placeholder="Company" value={f.company} onChange={e => setF({ ...f, company: e.target.value })} />
        : <input placeholder="Skills, comma separated" value={f.skills} onChange={e => setF({ ...f, skills: e.target.value })} />}
      <textarea placeholder="About you" value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} />
      <button disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      {ok}
    </form>
  </>;
}