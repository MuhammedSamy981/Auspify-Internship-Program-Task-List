export const money = (n = 0) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const toInputDate = (d = new Date()) => {
  const x = new Date(d);
  const off = x.getTimezoneOffset();
  return new Date(x.getTime() - off * 60000).toISOString().slice(0, 10);
};

// Fixed palette so a category keeps the same colour across every chart
export const CHART_COLORS = [
  '#4f6df5', '#12a594', '#e5484d', '#f5a524', '#8e4ec6',
  '#0090ff', '#e93d82', '#46a758', '#978365', '#6e56cf',
];
