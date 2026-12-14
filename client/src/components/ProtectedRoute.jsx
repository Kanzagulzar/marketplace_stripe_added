import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles, allowedVendorRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;

  const hasAllowedRole = !allowedRoles
    || allowedRoles.includes(user.role)
    || (allowedRoles.includes('vendor') && user.hasVendorProfile);
  const hasAllowedVendorRole = !allowedVendorRoles
    || allowedVendorRoles.includes(user.vendorRole);

  if (!hasAllowedRole || !hasAllowedVendorRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}