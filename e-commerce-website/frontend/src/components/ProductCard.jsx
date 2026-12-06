import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function ProductImage({ product, className = '' }) {
  return product.image_url ? (
    <img className={`product-img ${className}`} src={product.image_url} alt={product.name} loading="lazy" />
  ) : (
    <div className={`product-img placeholder ${className}`} aria-hidden="true">{product.name.charAt(0)}</div>
  );
}

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { add } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onAdd = async () => {
    if (!user) return navigate('/login', { state: { from: '/' } });
    setBusy(true);
    setError('');
    try {
      await add(product.id, 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="card">
      <Link to={`/products/${product.slug}`} className="card-media">
        <ProductImage product={product} />
        {!product.in_stock && <span className="tag tag-out">Sold out</span>}
      </Link>
      <div className="card-body">
        {product.category && <span className="eyebrow">{product.category.name}</span>}
        <h3 className="card-title"><Link to={`/products/${product.slug}`}>{product.name}</Link></h3>
        <div className="card-foot">
          <span className="price">{money(product.price)}</span>
          <button className="btn btn-primary btn-sm" disabled={!product.in_stock || busy} onClick={onAdd}>
            {product.in_stock ? 'Add to cart' : 'Unavailable'}
          </button>
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    </article>
  );
}
