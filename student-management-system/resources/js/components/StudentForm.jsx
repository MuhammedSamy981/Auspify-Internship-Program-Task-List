import React, { useState } from 'react';

const EMPTY = {
    student_number: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    major: '',
    year: 1,
    gpa: '',
    status: 'active',
    address: '',
};

function Field({ label, error, children, wide }) {
    return (
        <label className={`field ${wide ? 'wide' : ''}`}>
            <span>{label}</span>
            {children}
            {error && <small className="error">{error[0]}</small>}
        </label>
    );
}

export default function StudentForm({ student, onSubmit, onCancel }) {
    const [values, setValues] = useState({ ...EMPTY, ...(student || {}) });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setErrors({});
        setFormError('');
        try {
            const payload = Object.fromEntries(
                Object.entries(values).map(([k, v]) => [k, v === '' ? null : v])
            );
            await onSubmit(payload);
        } catch (err) {
            if (err.status === 422) setErrors(err.errors);
            else setFormError(err.message);
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="form-grid">
            <Field label="Student number" error={errors.student_number}>
                <input value={values.student_number ?? ''} onChange={set('student_number')} required />
            </Field>
            <Field label="Email" error={errors.email}>
                <input type="email" value={values.email ?? ''} onChange={set('email')} required />
            </Field>
            <Field label="First name" error={errors.first_name}>
                <input value={values.first_name ?? ''} onChange={set('first_name')} required />
            </Field>
            <Field label="Last name" error={errors.last_name}>
                <input value={values.last_name ?? ''} onChange={set('last_name')} required />
            </Field>
            <Field label="Phone" error={errors.phone}>
                <input value={values.phone ?? ''} onChange={set('phone')} />
            </Field>
            <Field label="Date of birth" error={errors.date_of_birth}>
                <input type="date" value={values.date_of_birth ?? ''} onChange={set('date_of_birth')} />
            </Field>
            <Field label="Major" error={errors.major}>
                <input value={values.major ?? ''} onChange={set('major')} />
            </Field>
            <Field label="Year" error={errors.year}>
                <input type="number" min="1" max="8" value={values.year ?? 1} onChange={set('year')} required />
            </Field>
            <Field label="GPA (0–4)" error={errors.gpa}>
                <input type="number" step="0.01" min="0" max="4" value={values.gpa ?? ''} onChange={set('gpa')} />
            </Field>
            <Field label="Status" error={errors.status}>
                <select value={values.status} onChange={set('status')}>
                    <option value="active">Active</option>
                    <option value="graduated">Graduated</option>
                    <option value="suspended">Suspended</option>
                </select>
            </Field>
            <Field label="Address" error={errors.address} wide>
                <textarea rows="2" value={values.address ?? ''} onChange={set('address')} />
            </Field>

            {formError && <p className="error wide">{formError}</p>}

            <div className="form-actions wide">
                <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
                <button type="submit" className="btn primary" disabled={saving}>
                    {saving ? 'Saving…' : student ? 'Save changes' : 'Add student'}
                </button>
            </div>
        </form>
    );
}
