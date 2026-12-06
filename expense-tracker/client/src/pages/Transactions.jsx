import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { money, fmtDate } from '../utils.js';
import TransactionForm from '../components/TransactionForm.jsx';

const emptyFilters = { type: '', category: '', from: '', to: '', search: '' };

export default function Transactions() {
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [editing, setEditing] = useState(null); // null | 'new' | transaction
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.listTransactions({ ...filters, page, limit: 10 }));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  // Debounce so typing in search doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: e.target.value }));
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    try {
      await api.deleteTransaction(t._id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const allCategories = [...categories.income, ...categories.expense];

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Transactions</h1>
          <p className="muted">{data.total} record{data.total === 1 ? '' : 's'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          + Add transaction
        </button>
      </header>

      <div className="card filters">
        <input placeholder="Search title…" value={filters.search} onChange={setFilter('search')} />
        <select value={filters.type} onChange={setFilter('type')}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filters.category} onChange={setFilter('category')}>
          <option value="">All categories</option>
          {allCategories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input type="date" value={filters.from} onChange={setFilter('from')} aria-label="From date" />
        <input type="date" value={filters.to} onChange={setFilter('to')} aria-label="To date" />
        <button
          className="btn btn-ghost"
          onClick={() => {
            setFilters(emptyFilters);
            setPage(1);
          }}
        >
          Clear
        </button>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th className="num">Amount</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.items.map((t) => (
              <tr key={t._id}>
                <td>{fmtDate(t.date)}</td>
                <td>
                  {t.title}
                  {t.note && <div className="muted small">{t.note}</div>}
                </td>
                <td>
                  <span className={'pill ' + t.type}>{t.category}</span>
                </td>
                <td className={'num ' + (t.type === 'income' ? 'pos' : 'neg')}>
                  {t.type === 'income' ? '+' : '−'}
                  {money(t.amount)}
                </td>
                <td className="actions">
                  <button className="link" onClick={() => setEditing(t)}>
                    Edit
                  </button>
                  <button className="link danger" onClick={() => remove(t)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && data.items.length === 0 && (
              <tr>
                <td colSpan={5} className="muted center pad">
                  No transactions match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </button>
        <span className="muted">
          Page {data.page || page} of {data.pages}
        </span>
        <button className="btn btn-ghost" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>{editing === 'new' ? 'Add transaction' : 'Edit transaction'}</h2>
            <TransactionForm
              initial={editing === 'new' ? null : editing}
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                load();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
