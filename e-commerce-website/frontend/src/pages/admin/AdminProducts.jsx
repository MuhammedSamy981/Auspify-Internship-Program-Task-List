import { useState } from 'react';
import { api, money } from '../../api';
import Pagination from '../../components/Pagination';
import useFetch from '../../components/useFetch';
import { FieldError } from '../Checkout';
import AdminLayout from './AdminLayout';

const BLANK = { name: '', category_id: '', description: '', price: '', stock: '', image_url: '', is_active: true };

function ProductForm({ initial, categories, onSaved, onCancel }) {
  const [form, setForm] = useState({
    ...BLANK,
    ...initial,
    category_id: initial?.category_id ?? '',
    description: initial?.description ?? '',
    image_url: initial?.image_url ?? '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = !!initial?.id;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    const body = {
      ...form,
      category_id: form.category_id === '' ? null : Number(form.category_id),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
    };
    try {
      await api(editing ? `/admin/products/${initial.id}` : '/admin/products', {
        method: editing ? 'PUT' : 'POST',
        body,
      });
      onSaved();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>{editing ? `Edit “${initial.name}”` : 'New product'}</h2>
      {message && <p className="alert">{message}</p>}
      <label className="field">
        <span>Name</span>
        <input value={form.name} onChange={set('name')} required />
        <FieldError errors={errors} name="name" />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={form.category_id} onChange={set('category_id')}>
          <option value="">— None —</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <div className="two-col">
        <label className="field">
          <span>Price (USD)</span>
          <input type="number" step="0.01" min="0" value={form.price} onChange={set('price')} required />
          <FieldError errors={errors} name="price" />
        </label>
        <label className="field">
          <span>Stock</span>
          <input type="number" min="0" step="1" value={form.stock} onChange={set('stock')} required />
          <FieldError errors={errors} name="stock" />
        </label>
      </div>
      <label className="field">
        <span>Image URL</span>
        <input type="url" value={form.image_url} onChange={set('image_url')} placeholder="https://…" />
        <FieldError errors={errors} name="image_url" />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea rows="4" value={form.description} onChange={set('description')} />
      </label>
      <label className="check">
        <input type="checkbox" checked={form.is_active} onChange={set('is_active')} /> Visible in the shop
      </label>
      <div className="btn-row">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function AdminProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (new) | product
  const [error, setError] = useState('');

  const products = useFetch('/admin/products', { page, search: query }, [page, query]);
  const categories = useFetch('/admin/categories');

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? Past orders keep their line items.`)) return;
    setError('');
    try {
      await api(`/admin/products/${p.id}`, { method: 'DELETE' });
      products.reload();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <AdminLayout
      title="Products"
      actions={!editing && <button className="btn btn-primary" onClick={() => setEditing({})}>+ New product</button>}
    >
      {error && <p className="alert">{error}</p>}

      {editing ? (
        <ProductForm
          initial={editing}
          categories={categories.data?.data || []}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); products.reload(); }}
        />
      ) : (
        <>
          <form className="search inline" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name…" aria-label="Search products" />
            <button className="btn btn-ghost">Search</button>
          </form>

          {products.error && <p className="alert">{products.error}</p>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Category</th><th className="num">Price</th><th className="num">Stock</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {(products.data?.data || []).map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category?.name || '—'}</td>
                    <td className="num">{money(p.price)}</td>
                    <td className={`num ${p.stock <= 5 ? 'low' : ''}`}>{p.stock}</td>
                    <td><span className={p.is_active ? 'status status-delivered' : 'status status-cancelled'}>{p.is_active ? 'active' : 'hidden'}</span></td>
                    <td className="actions">
                      <button className="link-btn" onClick={() => setEditing(p)}>Edit</button>
                      <button className="link-btn danger" onClick={() => remove(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {products.data && products.data.data.length === 0 && (
                  <tr><td colSpan="6" className="page-note">No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination meta={products.data?.meta} onPage={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
