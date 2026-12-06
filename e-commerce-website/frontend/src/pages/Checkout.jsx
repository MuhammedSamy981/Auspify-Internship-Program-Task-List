import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function FieldError({ errors, name }) {
  return errors?.[name] ? <small className="field-error">{errors[name][0]}</small> : null;
}

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address || '',
    shipping_city: '',
    shipping_country: '',
    payment_method: 'cod',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (cart.items.length === 0) {
    return (
      <div className="empty">
        <h1>Nothing to check out</h1>
        <Link className="btn btn-primary" to="/">Browse products</Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      const r = await api('/orders', { method: 'POST', body: form });
      await refresh();
      navigate(`/orders/${r.data.id}`, { state: { placed: true } });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.errors?.cart?.[0] || err.message);
      if (err.errors?.cart) refresh();
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={form[name]} onChange={set(name)} required {...props} />
      <FieldError errors={errors} name={name} />
    </label>
  );

  return (
    <>
      <h1>Checkout</h1>
      <div className="cart-layout">
        <form className="panel form" onSubmit={submit}>
          <h2>Shipping details</h2>
          {message && <p className="alert">{message}</p>}
          {field('shipping_name', 'Full name')}
          {field('shipping_phone', 'Phone', { type: 'tel' })}
          {field('shipping_address', 'Street address')}
          <div className="two-col">
            {field('shipping_city', 'City')}
            {field('shipping_country', 'Country')}
          </div>
          <label className="field">
            <span>Order notes (optional)</span>
            <textarea rows="3" value={form.notes} onChange={set('notes')} />
          </label>

          <h2>Payment</h2>
          <label className="check">
            <input type="radio" checked readOnly /> Cash on delivery
          </label>

          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Placing order…' : `Place order · ${money(cart.subtotal)}`}
          </button>
        </form>

        <aside className="summary">
          <h2>Your items</h2>
          <ul className="mini-list">
            {cart.items.map((i) => (
              <li key={i.id}>
                <span>{i.quantity} × {i.product.name}</span>
                <span>{money(i.line_total)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-total"><span>Total</span><strong>{money(cart.subtotal)}</strong></p>
        </aside>
      </div>
    </>
  );
}
