import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import StudentForm from './components/StudentForm';
import StudentTable from './components/StudentTable';

function useDebounce(value, delay = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return debounced;
}

function Modal({ title, onClose, children }) {
    return (
        <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal" role="dialog" aria-modal="true">
                <header>
                    <h2>{title}</h2>
                    <button className="close" onClick={onClose} aria-label="Close">×</button>
                </header>
                {children}
            </div>
        </div>
    );
}

export default function StudentApp() {
    const [students, setStudents] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toast, setToast] = useState('');

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [sort, setSort] = useState('created_at');
    const [dir, setDir] = useState('desc');
    const [page, setPage] = useState(1);

    const [editing, setEditing] = useState(null); // null | {} (new) | student
    const [deleting, setDeleting] = useState(null);

    const debouncedSearch = useDebounce(search);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [list, s] = await Promise.all([
                api.list({ search: debouncedSearch, status, sort, dir, page, per_page: 10 }),
                api.stats(),
            ]);
            setStudents(list.data);
            setMeta({ current_page: list.current_page, last_page: list.last_page, total: list.total });
            setStats(s);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, status, sort, dir, page]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [debouncedSearch, status]);

    function flash(message) {
        setToast(message);
        setTimeout(() => setToast(''), 2500);
    }

    function handleSort(key) {
        if (key === sort) setDir(dir === 'asc' ? 'desc' : 'asc');
        else { setSort(key); setDir('asc'); }
    }

    async function handleSave(payload) {
        if (editing?.id) {
            await api.update(editing.id, payload);
            flash('Student updated');
        } else {
            await api.create(payload);
            flash('Student added');
        }
        setEditing(null);
        load();
    }

    async function confirmDelete() {
        try {
            await api.remove(deleting.id);
            flash('Student deleted');
            setDeleting(null);
            if (students.length === 1 && page > 1) setPage(page - 1);
            else load();
        } catch (e) {
            setError(e.message);
            setDeleting(null);
        }
    }

    return (
        <div className="container">
            <header className="top">
                <div>
                    <h1>Student Records</h1>
                    <p className="muted">Manage enrollment, academic standing and contact details.</p>
                </div>
                <button className="btn primary" onClick={() => setEditing({})}>+ Add student</button>
            </header>

            {stats && (
                <section className="stats">
                    <div className="card"><span>Total</span><strong>{stats.total}</strong></div>
                    <div className="card"><span>Active</span><strong>{stats.active}</strong></div>
                    <div className="card"><span>Graduated</span><strong>{stats.graduated}</strong></div>
                    <div className="card"><span>Suspended</span><strong>{stats.suspended}</strong></div>
                    <div className="card"><span>Average GPA</span><strong>{stats.average_gpa}</strong></div>
                </section>
            )}

            <section className="toolbar">
                <input
                    type="search"
                    placeholder="Search name, email, ID or major…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    <option value="active">Active</option>
                    <option value="graduated">Graduated</option>
                    <option value="suspended">Suspended</option>
                </select>
            </section>

            {error && <div className="alert">{error}</div>}

            <StudentTable
                students={students}
                sort={sort}
                dir={dir}
                loading={loading}
                onSort={handleSort}
                onEdit={setEditing}
                onDelete={setDeleting}
            />

            <footer className="pager">
                <span className="muted">{meta.total} student{meta.total === 1 ? '' : 's'}</span>
                <div>
                    <button className="btn small ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span className="page-info">Page {meta.current_page} of {meta.last_page}</span>
                    <button className="btn small ghost" disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            </footer>

            {editing && (
                <Modal title={editing.id ? 'Edit student' : 'Add student'} onClose={() => setEditing(null)}>
                    <StudentForm
                        student={editing.id ? editing : null}
                        onSubmit={handleSave}
                        onCancel={() => setEditing(null)}
                    />
                </Modal>
            )}

            {deleting && (
                <Modal title="Delete student" onClose={() => setDeleting(null)}>
                    <p>Delete <strong>{deleting.full_name}</strong> ({deleting.student_number})? This cannot be undone.</p>
                    <div className="form-actions">
                        <button className="btn ghost" onClick={() => setDeleting(null)}>Cancel</button>
                        <button className="btn danger solid" onClick={confirmDelete}>Delete</button>
                    </div>
                </Modal>
            )}

            {toast && <div className="toast">{toast}</div>}
        </div>
    );
}
