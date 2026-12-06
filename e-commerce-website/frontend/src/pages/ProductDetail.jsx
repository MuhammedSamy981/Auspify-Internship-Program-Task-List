import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductImage } from '../components/ProductCard';
import useFetch from '../components/useFetch';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(`/products/${slug}`, undefined, [slug]);
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return <p className="page-note">Loading…</p>;
  if (error) {
    return (
      <p className="page-note">
        Product not found. <Link to="/">Back to shop</Link>
      </p>
    );
  }

  const p = data.data;
  const max = Math.min(p.stock, 99);

  const onAdd = async () => {
    if (!user) return navigate('/login', { state: { from: `/products/${slug}` } });
    setBusy(true);
    setMsg('');
    try {
      await add(p.id, qty);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="detail">
      <p><Link to="/">← All products</Link></p>
      <div className="detail-grid">
        <ProductImage product={p} className="detail-img" />
        <div>
          {p.category && <span className="eyebrow">{p.category.name}</span>}
          <h1>{p.name}</h1>
          <p className="price price-lg">{money(p.price)}</p>
          <p className={p.in_stock ? 'stock ok' : 'stock out'}>
            {p.in_stock ? (p.stock <= 5 ? `Only ${p.stock} left` : 'In stock') : 'Out of stock'}
          </p>
          <p className="description">{p.description}</p>

          {p.in_stock && (
            <div className="buy-row">
              <label className="field qty">
                <span>Quantity</span>
                <input
                  type="number"
                  min="1"
                  max={max}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Math.min(max, Number(e.target.value) || 1)))}
                />
              </label>
              <button className="btn btn-primary" disabled={busy} onClick={onAdd}>Add to cart</button>
            </div>
          )}
          {msg && <p className="field-error">{msg}</p>}
        </div>
      </div>
    </article>
  );
}
