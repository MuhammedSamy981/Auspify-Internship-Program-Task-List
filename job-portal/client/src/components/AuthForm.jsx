import { useState } from 'react';
import { api } from '../api.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthForm({ mode }) {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ role: 'seeker' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      login(await api('/users/' + mode, { method: 'POST', body: f }));
      nav('/dashboard');
    }
    catch (x) {
      setErr(x.message);
    }
    finally {
      setBusy(false);
    }
  };

  return <form className="form" onSubmit={submit}>
    <h1>{mode === 'login' ? 'Log in' : 'Create your account'}</h1>
    {mode === 'register' && <>
      <input placeholder="Full name" onChange={set('name')} required />
      <select value={f.role} onChange={set('role')}>
        <option value="seeker">I'm looking for a job</option>
        <option value="employer">I'm hiring</option>
      </select>
      {f.role === 'employer' && <input placeholder="Company name" onChange={set('company')} />}
    </>}
    <input type="email" placeholder="Email" onChange={set('email')} required />
    <input type="password" placeholder="Password (6+ characters)" onChange={set('password')} required />
    {err && <div className="err">{err}</div>}<button disabled={busy}>{busy ? 'Processing…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
  </form>;
}