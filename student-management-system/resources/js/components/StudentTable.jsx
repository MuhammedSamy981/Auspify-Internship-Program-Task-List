import React from 'react';

const COLUMNS = [
    { key: 'student_number', label: 'ID' },
    { key: 'first_name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'major', label: 'Major' },
    { key: 'year', label: 'Year' },
    { key: 'gpa', label: 'GPA' },
    { key: 'status', label: 'Status' },
];

export default function StudentTable({ students, sort, dir, onSort, onEdit, onDelete, loading }) {
    return (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        {COLUMNS.map((c) => (
                            <th key={c.key} onClick={() => onSort(c.key)} className="sortable">
                                {c.label}
                                {sort === c.key && <span className="arrow">{dir === 'asc' ? ' ▲' : ' ▼'}</span>}
                            </th>
                        ))}
                        <th />
                    </tr>
                </thead>
                <tbody className={loading ? 'loading' : ''}>
                    {students.map((s) => (
                        <tr key={s.id}>
                            <td className="mono">{s.student_number}</td>
                            <td><strong>{s.full_name}</strong></td>
                            <td>{s.email}</td>
                            <td>{s.major || '—'}</td>
                            <td>{s.year}</td>
                            <td>{s.gpa ?? '—'}</td>
                            <td><span className={`badge ${s.status}`}>{s.status}</span></td>
                            <td className="row-actions">
                                <button className="btn small ghost" onClick={() => onEdit(s)}>Edit</button>
                                <button className="btn small danger" onClick={() => onDelete(s)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    {!loading && students.length === 0 && (
                        <tr><td colSpan={COLUMNS.length + 1} className="empty">No students found.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
