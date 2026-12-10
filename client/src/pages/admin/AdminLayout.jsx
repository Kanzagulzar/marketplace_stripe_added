import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setLogoutError(err.response?.data?.error || 'Logout failed. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <header className="admin-header">
        <Link className="admin-header-brand" to="/admin">Admin dashboard</Link>
        <nav aria-label="Admin navigation">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/vendors">Vendor requests</NavLink>
          <NavLink to="/admin/disputes">Disputes</NavLink>
        </nav>
        <button onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out...' : 'Log out'}
        </button>
      </header>
      {logoutError && <p className="admin-header-error" role="alert">{logoutError}</p>}
      <Outlet />
    </>
  );
}
