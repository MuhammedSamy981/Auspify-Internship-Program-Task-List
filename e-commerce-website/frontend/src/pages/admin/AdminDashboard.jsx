import { money } from '../../api';
import useFetch from '../../components/useFetch';
import AdminLayout from './AdminLayout';

export default function AdminDashboard() {
  const { data, loading, error } = useFetch('/admin/stats');
  const s = data?.data;

  const tiles = s && [
    ['Revenue', money(s.revenue)],
    ['Orders', s.orders],
    ['Pending orders', s.pending_orders],
    ['Products', s.products],
    ['Low stock (≤ 5)', s.low_stock],
    ['Customers', s.customers],
  ];

  return (
    <AdminLayout title="Dashboard">
      {loading && <p className="page-note">Loading…</p>}
      {error && <p className="alert">{error}</p>}
      {tiles && (
        <div className="tiles">
          {tiles.map(([label, value]) => (
            <div className="tile" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
