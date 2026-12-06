import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money } from '../api';
import StatusBadge from '../components/StatusBadge';
import useFetch from '../components/useFetch';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { data, loading, error, reload } = useFetch(`/orders/${id}`, undefined, [id]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  if (loading && !data) return <p className="page-note">Loading…</p>;
  if (error) return <p className="page-note">Order not found. <Link to="/orders">My orders</Link></p>;

  const o = data.data;

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setBusy(true);
    setMessage('');
    try {
      await api(`/orders/${o.id}/cancel`, { method: 'POST' });
      reload();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <p><Link to="/orders">← My orders</Link></p>
      {location.state?.placed && (
        <p className="alert success">Thank you! Your order has been placed.</p>
      )}
      <div className="order-head">
        <h1>Order #{o.id}</h1>
        <StatusBadge status={o.status} />
      </div>
      <p className="muted">Placed {new Date(o.created_at).toLocaleString()}</p>
      {message && <p className="alert">{message}</p>}

      <div className="cart-layout">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Product</th><th className="num">Price</th><th className="num">Qty</th><th className="num">Total</th></tr></thead>
            <tbody>
              {o.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.product_name}</td>
                  <td className="num">{money(i.unit_price)}</td>
                  <td className="num">{i.quantity}</td>
                  <td className="num">{money(i.line_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan="3">Total</td><td className="num"><strong>{money(o.total)}</strong></td></tr></tfoot>
          </table>
        </div>

        <aside className="summary">
          <h2>Shipping to</h2>
          <address>
            {o.shipping_name}<br />
            {o.shipping_address}<br />
            {o.shipping_city}, {o.shipping_country}<br />
            {o.shipping_phone}
          </address>
          <p className="muted">Payment: Cash on delivery</p>
          {o.notes && <p className="muted">Notes: {o.notes}</p>}
          {o.can_cancel && (
            <button className="btn btn-danger btn-block" disabled={busy} onClick={cancel}>Cancel order</button>
          )}
        </aside>
      </div>
    </>
  );
}
