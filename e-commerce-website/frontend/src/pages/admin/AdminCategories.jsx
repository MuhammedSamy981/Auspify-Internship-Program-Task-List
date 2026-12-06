import { useState } from 'react';
import { api } from '../../api';
import useFetch from '../../components/useFetch';
import AdminLayout from './AdminLayout';

export default function AdminCategories() {
  const { data, reload, error: loadError } = useFetch('/admin/categories');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const reset = () => { setName(''); setDescription(''); setEditId(null); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api(editId ? `/admin/categories/${editId}` : '/admin/categories', {
        method: editId ? 'PUT' : 'POST',
        body: { name, description: description || null },
      });
      reset();
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete “${c.name}”? Its products will become uncategorised.`)) return;
    setError('');
    try {
      await api(`/admin/categories/${c.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AdminLayout title="Categories">
      {(error || loadError) && <p className="alert">{error || loadError}</p>}
      <div className="two-panels">
        <form className="panel form" onSubmit={submit}>
          <h2>{editId ? 'Edit category' : 'New category'}</h2>
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div className="btn-row">
            <button className="btn btn-primary">{editId ? 'Save' : 'Add category'}</button>
            {editId && <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>

        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th className="num">Products</th><th /></tr></thead>
            <tbody>
              {(data?.data || []).map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="num">{c.products_count}</td>
                  <td className="actions">
                    <button className="link-btn" onClick={() => { setEditId(c.id); setName(c.name); setDescription(c.description || ''); }}>Edit</button>
                    <button className="link-btn danger" onClick={() => remove(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
