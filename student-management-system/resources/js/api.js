const BASE = '/api';

async function request(path, options = {}) {
    const res = await fetch(`${BASE}${path}`, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        ...options,
    });

    if (res.status === 204) return null;

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const error = new Error(data.message || 'Request failed');
        error.status = res.status;
        error.errors = data.errors || {};
        throw error;
    }

    return data;
}

export const api = {
    list: (params = {}) => {
        const qs = new URLSearchParams(
            Object.entries(params).filter(([, v]) => v !== '' && v != null)
        ).toString();
        return request(`/students${qs ? `?${qs}` : ''}`);
    },
    stats: () => request('/students/stats'),
    create: (payload) => request('/students', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/students/${id}`, { method: 'DELETE' }),
};
