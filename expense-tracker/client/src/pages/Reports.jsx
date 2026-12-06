import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  BarChart, Bar, Cell,
} from 'recharts';
import { api } from '../api.js';
import { money, CHART_COLORS } from '../utils.js';
import StatCard from '../components/StatCard.jsx';

const RANGES = [
  { label: 'Last 3 months', months: 3 },
  { label: 'Last 6 months', months: 6 },
  { label: 'Last 12 months', months: 12 },
];

function rangeStart(months) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - (months - 1));
  return d.toISOString().slice(0, 10);
}

export default function Reports() {
  const [months, setMonths] = useState(6);
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [expenseCats, setExpenseCats] = useState([]);
  const [incomeCats, setIncomeCats] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const from = rangeStart(months);
    Promise.all([
      api.summary({ from }),
      api.monthly({ months }),
      api.byCategory({ type: 'expense', from }),
      api.byCategory({ type: 'income', from }),
    ])
      .then(([s, m, e, i]) => {
        setSummary(s);
        setMonthly(m.map((x) => ({ ...x, net: x.income - x.expense })));
        setExpenseCats(e);
        setIncomeCats(i);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, [months]);

  if (error) return <div className="alert">{error}</div>;
  if (!summary) return <div className="muted">Loading reports…</div>;

  const totalExp = expenseCats.reduce((a, c) => a + c.total, 0);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Reports</h1>
          <p className="muted">Summaries and trends over time</p>
        </div>
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {RANGES.map((r) => (
            <option key={r.months} value={r.months}>
              {r.label}
            </option>
          ))}
        </select>
      </header>

      <section className="stat-grid">
        <StatCard label="Income" value={money(summary.income)} tone="pos" />
        <StatCard label="Expenses" value={money(summary.expense)} tone="neg" />
        <StatCard label="Net" value={money(summary.balance)} tone={summary.balance < 0 ? 'neg' : 'pos'} />
        <StatCard label="Savings rate" value={`${summary.savingsRate}%`} />
      </section>

      <section className="card">
        <h2>Monthly trend</h2>
        <div className="chart">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} />
              <YAxis tickLine={false} axisLine={false} width={55} />
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
              <Line type="monotone" dataKey="income" name="Income" stroke="#12a594" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expense" name="Expenses" stroke="#e5484d" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="net" name="Net" stroke="#4f6df5" strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>Expenses by category</h2>
          {expenseCats.length === 0 ? (
            <p className="muted">No expenses in this period.</p>
          ) : (
            <>
              <div className="chart">
                <ResponsiveContainer width="100%" height={Math.max(200, expenseCats.length * 38)}>
                  <BarChart data={expenseCats} layout="vertical" margin={{ left: 10 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="category" tickLine={false} axisLine={false} width={95} />
                    <Tooltip formatter={(v) => money(v)} />
                    <Bar dataKey="total" name="Spent" radius={[0, 4, 4, 0]}>
                      {expenseCats.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <table className="mini">
                <tbody>
                  {expenseCats.map((c) => (
                    <tr key={c.category}>
                      <td>{c.category}</td>
                      <td className="num">{money(c.total)}</td>
                      <td className="num muted">{totalExp ? Math.round((c.total / totalExp) * 100) : 0}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        <div className="card">
          <h2>Income by source</h2>
          {incomeCats.length === 0 ? (
            <p className="muted">No income in this period.</p>
          ) : (
            <table className="mini">
              <tbody>
                {incomeCats.map((c) => (
                  <tr key={c.category}>
                    <td>{c.category}</td>
                    <td className="num pos">{money(c.total)}</td>
                    <td className="num muted">{c.count} entr{c.count === 1 ? 'y' : 'ies'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}
