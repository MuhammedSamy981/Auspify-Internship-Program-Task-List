import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../api';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import useFetch from '../components/useFetch';

export default function Orders() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch('/orders', { page }, [page]);

  if (loading && !data) return <p className="page-note">Loading orders…</p>;
  if (error) return <p className="alert">{error}</p>;

  const orders = data.data;

  return (
    <>
      <h1>My orders</h1>
      {orders.length === 0 ? (
        <div className="empty">
          <p>You haven't placed any orders yet.</p>
          <Link className="btn btn-primary" to="/">Start shopping</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`}>#{o.id}</Link></td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="num">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={data.meta} onPage={setPage} />
    </>
  );
}
