import { Fragment, useState } from 'react';
import { api, money } from '../../api';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import useFetch from '../../components/useFetch';
import AdminLayout from './AdminLayout';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const FINAL = ['delivered', 'cancelled'];

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  const { data, loading, error: loadError, reload } = useFetch(
    '/admin/orders',
    { page, status, search: query },
    [page, status, query]
  );

  const changeStatus = async (order, next) => {
    if (next === order.status) return;
    if (FINAL.includes(next) && !window.confirm(`Mark order #${order.id} as ${next}? This cannot be undone.`)) return;
    setError('');
    try {
      await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: { status: next } });
      reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <AdminLayout title="Orders">
      <div className="toolbar">
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <form className="search inline" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order #, name or email…" aria-label="Search orders" />
          <button className="btn btn-ghost">Search</button>
        </form>
      </div>

      {(error || loadError) && <p className="alert">{error || loadError}</p>}
      {loading && !data && <p className="page-note">Loading…</p>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Date</th><th className="num">Total</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {(data?.data || []).map((o) => (
              <Fragment key={o.id}>
                <tr>
                  <td>
                    <button className="link-btn" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                      #{o.id}
                    </button>
                  </td>
                  <td>{o.customer?.name}<br /><small className="muted">{o.customer?.email}</small></td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="num">{money(o.total)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>
                    <select
                      value={o.status}
                      disabled={FINAL.includes(o.status)}
                      onChange={(e) => changeStatus(o, e.target.value)}
                      aria-label={`Change status of order ${o.id}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
                {open === o.id && (
                  <tr className="detail-row">
                    <td colSpan="6">
                      <strong>Ship to:</strong> {o.shipping_name}, {o.shipping_address}, {o.shipping_city}, {o.shipping_country} · {o.shipping_phone}
                      {o.notes && <p className="muted">Notes: {o.notes}</p>}
                      <ul className="mini-list">
                        {o.items.map((i) => (
                          <li key={i.id}><span>{i.quantity} × {i.product_name}</span><span>{money(i.line_total)}</span></li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {data && data.data.length === 0 && (
              <tr><td colSpan="6" className="page-note">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination meta={data?.meta} onPage={setPage} />
    </AdminLayout>
  );
}
