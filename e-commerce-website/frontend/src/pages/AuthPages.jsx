import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FieldError } from './Checkout';

function useAuthForm(initial, action) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      await action(form);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return { form, set, errors, message, busy, submit };
}

export function Login() {
  const { login } = useAuth();
  const f = useAuthForm({ email: '', password: '' }, (v) => login(v.email, v.password));

  return (
    <form className="panel form narrow" onSubmit={f.submit}>
      <h1>Log in</h1>
      {f.message && <p className="alert">{f.message}</p>}
      <label className="field">
        <span>Email</span>
        <input type="email" value={f.form.email} onChange={f.set('email')} required autoComplete="email" />
        <FieldError errors={f.errors} name="email" />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" value={f.form.password} onChange={f.set('password')} required autoComplete="current-password" />
      </label>
      <button className="btn btn-primary" disabled={f.busy}>{f.busy ? 'Signing in…' : 'Log in'}</button>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
      <p className="hint">Demo: customer@example.com / admin@example.com — password “password”</p>
    </form>
  );
}

export function Register() {
  const { register } = useAuth();
  const f = useAuthForm(
    { name: '', email: '', password: '', password_confirmation: '' },
    (v) => register(v)
  );

  return (
    <form className="panel form narrow" onSubmit={f.submit}>
      <h1>Create account</h1>
      {f.message && <p className="alert">{f.message}</p>}
      <label className="field">
        <span>Name</span>
        <input value={f.form.name} onChange={f.set('name')} required autoComplete="name" />
        <FieldError errors={f.errors} name="name" />
      </label>
      <label className="field">
        <span>Email</span>
        <input type="email" value={f.form.email} onChange={f.set('email')} required autoComplete="email" />
        <FieldError errors={f.errors} name="email" />
      </label>
      <label className="field">
        <span>Password (min 8 characters)</span>
        <input type="password" minLength={8} value={f.form.password} onChange={f.set('password')} required autoComplete="new-password" />
        <FieldError errors={f.errors} name="password" />
      </label>
      <label className="field">
        <span>Confirm password</span>
        <input type="password" value={f.form.password_confirmation} onChange={f.set('password_confirmation')} required autoComplete="new-password" />
      </label>
      <button className="btn btn-primary" disabled={f.busy}>{f.busy ? 'Creating…' : 'Sign up'}</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
