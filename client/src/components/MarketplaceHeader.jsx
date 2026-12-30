import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function MarketplaceHeader() {
  const { user, logout } = useAuth();
  const { items } = useCart();

  if (!user) return null;

  const isVendor = user.role === 'vendor' || user.hasVendorProfile;
  const isShopper = user.role === 'buyer' || user.role === 'vendor' || user.hasVendorProfile;
  const cartCount = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <header className="marketplace-app-header">
      <Link className="brand" to={user.role === 'admin' ? '/admin' : '/'}>
        MARKETPLACE
      </Link>
      <nav aria-label="Main navigation">
        {isShopper && <Link to="/">Home</Link>}
        {isVendor && <Link to="/vendor/dashboard">Dashboard</Link>}
        {isShopper && <Link to="/products">Shops</Link>}
        {isVendor && <Link to="/vendor/orders">Sales orders</Link>}
        {isShopper && <Link to="/orders">{isVendor ? 'My orders' : 'Orders'}</Link>}
        {isShopper && <Link to="/cart">Cart{cartCount > 0 ? ` (${cartCount})` : ''}</Link>}
        {user.role === 'admin' && <Link to="/admin">Admin</Link>}
        <Link to="/profile">Profile</Link>
      </nav>
      <button onClick={logout}>Log out</button>
    </header>
  );
}
