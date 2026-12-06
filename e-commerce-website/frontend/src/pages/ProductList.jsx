import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import useFetch from '../components/useFetch';

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name A–Z'],
];

export default function ProductList() {
  const [sp, setSp] = useSearchParams();
  const search = sp.get('search') || '';
  const category = sp.get('category') || '';
  const sort = sp.get('sort') || 'newest';
  const inStock = sp.get('in_stock') === '1';
  const page = Number(sp.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const update = (changes) => {
    const next = new URLSearchParams(sp);
    Object.entries({ page: undefined, ...changes }).forEach(([k, v]) => {
      if (v === undefined || v === '' || v === false) next.delete(k);
      else next.set(k, v === true ? '1' : v);
    });
    setSp(next);
  };

  const categories = useFetch('/categories', undefined, []);
  const products = useFetch(
    '/products',
    { search, category, sort, in_stock: inStock, page, per_page: 12 },
    [search, category, sort, inStock, page]
  );

  const list = products.data?.data || [];
  const filtered = search || category || inStock;

  return (
    <>
      <section className="hero">
        <h1>Find something you'll love</h1>
        <p>Browse the catalogue, add to your cart and check out in minutes.</p>
        <form
          className="search"
          onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() }); }}
          role="search"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>
      </section>

      <div className="layout">
        <aside className="filters" aria-label="Filters">
          <h2>Categories</h2>
          <ul className="chips">
            <li>
              <button className={!category ? 'chip active' : 'chip'} onClick={() => update({ category: '' })}>
                All
              </button>
            </li>
            {(categories.data?.data || []).map((c) => (
              <li key={c.id}>
                <button
                  className={category === c.slug ? 'chip active' : 'chip'}
                  onClick={() => update({ category: c.slug })}
                >
                  {c.name} <small>{c.products_count}</small>
                </button>
              </li>
            ))}
          </ul>

          <label className="check">
            <input type="checkbox" checked={inStock} onChange={(e) => update({ in_stock: e.target.checked })} />
            In stock only
          </label>

          <label className="field">
            <span>Sort by</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>

          {filtered && (
            <button className="btn btn-ghost" onClick={() => setSp({})}>Clear filters</button>
          )}
        </aside>

        <section aria-live="polite">
          {products.error && <p className="alert">{products.error}</p>}
          {products.loading && !products.data && <p className="page-note">Loading products…</p>}

          {!products.loading && !products.error && list.length === 0 && (
            <p className="page-note">No products match your filters.</p>
          )}

          <div className={products.loading ? 'grid dim' : 'grid'}>
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>

          <Pagination meta={products.data?.meta} onPage={(p) => update({ page: p })} />
        </section>
      </div>
    </>
  );
}
