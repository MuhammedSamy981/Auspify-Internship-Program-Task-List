import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { toInputDate } from '../utils.js';

const blank = () => ({
  type: 'expense',
  title: '',
  amount: '',
  category: '',
  date: toInputDate(),
  note: '',
});

export default function TransactionForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(blank());
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (initial) {
      setForm({
        type: initial.type,
        title: initial.title,
        amount: String(initial.amount),
        category: initial.category,
        date: toInputDate(initial.date),
        note: initial.note || '',
      });
    } else {
      setForm(blank());
    }
  }, [initial]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const setType = (type) =>
    setForm((f) => ({
      ...f,
      type,
      category: categories[type].includes(f.category) ? f.category : '',
    }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (initial) await api.updateTransaction(initial._id, payload);
      else await api.createTransaction(payload);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="segmented">
        {['expense', 'income'].map((t) => (
          <button
            type="button"
            key={t}
            className={form.type === t ? `seg active ${t}` : 'seg'}
            onClick={() => setType(t)}
          >
            {t === 'expense' ? 'Expense' : 'Income'}
          </button>
        ))}
      </div>

      <label>
        Title
        <input value={form.title} onChange={set('title')} required maxLength={120} placeholder="e.g. Groceries" />
      </label>

      <div className="row-2">
        <label>
          Amount
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={set('amount')}
            required
            placeholder="0.00"
          />
        </label>
        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} required />
        </label>
      </div>

      <label>
        Category
        <select value={form.category} onChange={set('category')} required>
          <option value="" disabled>
            Select a category
          </option>
          {categories[form.type].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Note (optional)
        <textarea rows={2} value={form.note} onChange={set('note')} maxLength={500} />
      </label>

      {error && <div className="alert">{error}</div>}

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  );
}
