export default function StatCard({ label, value, tone, hint }) {
  return (
    <div className="card stat">
      <div className="stat-label">{label}</div>
      <div className={'stat-value' + (tone ? ` ${tone}` : '')}>{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}
