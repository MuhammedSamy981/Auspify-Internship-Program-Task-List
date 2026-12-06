export default function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  const { current_page: page, last_page: last } = meta;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>← Previous</button>
      <span>Page {page} of {last}</span>
      <button className="btn btn-ghost" disabled={page >= last} onClick={() => onPage(page + 1)}>Next →</button>
    </nav>
  );
}
