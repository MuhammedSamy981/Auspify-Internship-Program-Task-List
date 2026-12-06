import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../api';
import { useCart } from '../context/CartContext';
import { ProductImage } from '../components/ProductCard';

export default function Cart() {
  const { cart, setQuantity, remove, clear } = useCart();
  const [error, setError] = useState('');

  const guard = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="empty">
        <h1>Your cart is empty</h1>
        <p>Add a few things and they'll show up here.</p>
        <Link className="btn btn-primary" to="/">Continue shopping</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Shopping cart</h1>
      {error && <p className="alert">{error}</p>}
      <div className="cart-layout">
        <ul className="cart-list">
          {cart.items.map((item) => (
            <li key={item.id} className="cart-row">
              <ProductImage product={item.product} className="cart-img" />
              <div className="cart-info">
                <Link to={`/products/${item.product.slug}`}>{item.product.name}</Link>
                <span className="muted">{money(item.product.price)} each</span>
                <button className="link-btn" onClick={() => guard(() => remove(item.id))}>Remove</button>
              </div>
              <div className="stepper" role="group" aria-label={`Quantity for ${item.product.name}`}>
                <button
                  aria-label="Decrease"
                  disabled={item.quantity <= 1}
                  onClick={() => guard(() => setQuantity(item.id, item.quantity - 1))}
                >−</button>
                <span>{item.quantity}</span>
                <button
                  aria-label="Increase"
                  disabled={item.quantity >= item.product.stock}
                  onClick={() => guard(() => setQuantity(item.id, item.quantity + 1))}
                >+</button>
              </div>
              <strong className="line-total">{money(item.line_total)}</strong>
            </li>
          ))}
        </ul>

        <aside className="summary">
          <h2>Order summary</h2>
          <dl>
            <dt>Items</dt><dd>{cart.total_quantity}</dd>
            <dt>Subtotal</dt><dd>{money(cart.subtotal)}</dd>
            <dt>Shipping</dt><dd>Free</dd>
          </dl>
          <p className="summary-total"><span>Total</span><strong>{money(cart.subtotal)}</strong></p>
          <Link className="btn btn-primary btn-block" to="/checkout">Proceed to checkout</Link>
          <button className="btn btn-ghost btn-block" onClick={() => guard(clear)}>Empty cart</button>
        </aside>
      </div>
    </>
  );
}
