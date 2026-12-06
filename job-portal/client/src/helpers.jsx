import { useEffect, useState } from 'react';
import { api } from './api.js';

export const Tag = ({ s }) => <span className={'tag ' + s}>{s}</span>;
export const money = j => j.salaryMin || j.salaryMax ? `$${j.salaryMin || 0}–${j.salaryMax || '?'}` : 'Salary not listed';
export function useLoad(path, deps = []) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api(path).then(setData).catch(e => setErr(e.message));
  useEffect(() => { load(); }, [path, ...deps]);
  return [data, load, err];
}