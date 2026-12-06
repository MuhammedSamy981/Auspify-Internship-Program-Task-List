import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell,
} from 'recharts';
import { api } from '../api.js';
import { money, fmtDate, CHART_COLORS } from '../utils.js';
import StatCard from '../components/StatCard.jsx';
import TransactionForm from '../components/TransactionForm.jsx';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [byCat, setByCat] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, m, c, r] = await Promise.all([
        api.summary(),
        api.monthly({ months: 6 }),
        api.byCategory({ type: 'expense' }),
        api.recent({ limit: 6 }),
      ]);
      setSummary(s);
      setMonthly(m);
      setByCat(c);
      setRecent(r);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <div className="alert">{error}</div>;
  if (!summary) return <div className="muted">Loading dashboard…</div>;

  const empty = summary.transactionCount === 0;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Your finances at a glance</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add transaction
        </button>
      </header>

      <section className="stat-grid">
        <StatCard label="Balance" value={money(summary.balance)} tone={summary.balance < 0 ? 'neg' : ''} />
        <StatCard label="Total income" value={money(summary.income)} tone="pos" />
        <StatCard label="Total expenses" value={money(summary.expense)} tone="neg" />
        <StatCard
          label="Savings rate"
          value={`${summary.savingsRate}%`}
          hint={summary.income > 0 ? 'of income kept' : 'add income to see this'}
        />
      </section>

      {empty ? (
        <div className="card empty">
          <h2>No transactions yet</h2>
          <p className="muted">Add your first income or expense to see charts and summaries here.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Add your first transaction
          </button>
        </div>
      ) : (
        <>
          <section className="grid-2">
            <div className="card">
              <h2>Income vs expenses</h2>
              <p className="muted small">Last 6 months</p>
              <div className="chart">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={monthly}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tickLine={false} />
                    <YAxis tickLine={false} axisLine={false} width={55} />
                    <Tooltip formatter={(v) => money(v)} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#12a594" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expenses" fill="#e5484d" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h2>Spending by category</h2>
              <p className="muted small">All time</p>
              {byCat.length === 0 ? (
                <p className="muted">No expenses recorded.</p>
              ) : (
                <div className="chart">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={byCat} dataKey="total" nameKey="category" innerRadius={55} outerRadius={95} paddingAngle={2}>
                        {byCat.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Recent transactions</h2>
              <Link to="/transactions">View all</Link>
            </div>
            <ul className="tx-list">
              {recent.map((t) => (
                <li key={t._id}>
                  <div>
                    <div className="tx-title">{t.title}</div>
                    <div className="muted small">
                      {t.category} · {fmtDate(t.date)}
                    </div>
                  </div>
                  <div className={'tx-amount ' + (t.type === 'income' ? 'pos' : 'neg')}>
                    {t.type === 'income' ? '+' : '−'}
                    {money(t.amount)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <h2>Add transaction</h2>
            <TransactionForm
              onCancel={() => setShowForm(false)}
              onSaved={() => {
                setShowForm(false);
                load();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
