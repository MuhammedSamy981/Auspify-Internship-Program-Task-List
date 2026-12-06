import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { FieldError } from './Checkout';

export default function Account() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    address: user.address || '',
  });
  const [pErrors, setPErrors] = useState({});
  const [pMsg, setPMsg] = useState(null);

  const [pw, setPw] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [wErrors, setWErrors] = useState({});
  const [wMsg, setWMsg] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    setPErrors({});
    setPMsg(null);
    try {
      const r = await api('/user', { method: 'PUT', body: profile });
      setUser(r.data);
      setPMsg({ ok: true, text: 'Profile saved.' });
    } catch (err) {
      setPErrors(err.errors || {});
      setPMsg({ ok: false, text: err.message });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setWErrors({});
    setWMsg(null);
    try {
      await api('/user/password', { method: 'PUT', body: pw });
      setPw({ current_password: '', password: '', password_confirmation: '' });
      setWMsg({ ok: true, text: 'Password updated. Other devices were signed out.' });
    } catch (err) {
      setWErrors(err.errors || {});
      setWMsg({ ok: false, text: err.message });
    }
  };

  return (
    <>
      <h1>My account</h1>
      <div className="two-panels">
        <form className="panel form" onSubmit={saveProfile}>
          <h2>Profile</h2>
          {pMsg && <p className={pMsg.ok ? 'alert success' : 'alert'}>{pMsg.text}</p>}
          {[['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['address', 'Address']].map(([k, label]) => (
            <label className="field" key={k}>
              <span>{label}</span>
              <input
                type={k === 'email' ? 'email' : 'text'}
                value={profile[k]}
                onChange={(e) => setProfile({ ...profile, [k]: e.target.value })}
                required={k === 'name' || k === 'email'}
              />
              <FieldError errors={pErrors} name={k} />
            </label>
          ))}
          <button className="btn btn-primary">Save changes</button>
        </form>

        <form className="panel form" onSubmit={savePassword}>
          <h2>Change password</h2>
          {wMsg && <p className={wMsg.ok ? 'alert success' : 'alert'}>{wMsg.text}</p>}
          <label className="field">
            <span>Current password</span>
            <input type="password" value={pw.current_password} required autoComplete="current-password"
              onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
            <FieldError errors={wErrors} name="current_password" />
          </label>
          <label className="field">
            <span>New password</span>
            <input type="password" minLength={8} value={pw.password} required autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, password: e.target.value })} />
            <FieldError errors={wErrors} name="password" />
          </label>
          <label className="field">
            <span>Confirm new password</span>
            <input type="password" value={pw.password_confirmation} required autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} />
          </label>
          <button className="btn btn-primary">Update password</button>
        </form>
      </div>
    </>
  );
}
