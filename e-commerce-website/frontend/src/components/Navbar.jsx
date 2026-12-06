import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">E-Commerce Website</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Shop</NavLink>
          {user && <NavLink to="/orders">Orders</NavLink>}
          {user?.is_admin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-right">
          {user && (
            <Link to="/cart" className="cart-link" aria-label={`Cart, ${cart.total_quantity} items`}>
              Cart
              {cart.total_quantity > 0 && <span className="badge">{cart.total_quantity}</span>}
            </Link>
          )}
          {user ? (
            <>
              <Link to="/account" className="muted-link">{user.name}</Link>
              <button className="btn btn-ghost" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="muted-link">Log in</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
