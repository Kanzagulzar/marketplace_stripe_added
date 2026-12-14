import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { createVendorProfile, getOnboardingLink } from '../../api/vendor.api';
import stripeConnectCountries from '../../../../shared/stripeConnectCountries.json';

export default function VendorOnboarding() {
  const { user, refreshUser } = useAuth();
  const [storeName, setStoreName] = useState('');
  const [country, setCountry] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isVendorAccount = user.hasVendorProfile;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await createVendorProfile({ storeName, country });
      await refreshUser();
      const linkRes = await getOnboardingLink();
      window.location.href = linkRes.data.url; // redirect to Stripe's hosted onboarding
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create store');
      setLoading(false);
    }
  };

  if (user.hasVendorProfile && user.vendorRole !== 'owner') {
    return (
      <div style={{ maxWidth: 380, margin: '3rem auto', padding: '0 1rem' }}>
        <p style={{ fontSize: 14, color: '#666' }}>You already have access to a shop. Store setup is managed by its owner.</p>
        <Link className="back-link" to="/vendor/dashboard">Go to shop dashboard</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 380, margin: '3rem auto', padding: '0 1rem' }}>
      <Link
        className="back-link"
        to={isVendorAccount ? '/vendor/dashboard' : '/'}
        style={{ fontSize: 13, color: '#185fa5' }}
      >
        {isVendorAccount ? '← Back to dashboard' : '← Back to shopping'}
      </Link>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: '1rem' }}>Set up your store</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input
          placeholder="Store name"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          required
          style={{ padding: 10, fontSize: 14 }}
        />
        <label htmlFor="business-country" style={{ fontSize: 13, color: '#666' }}>
          Country of residence or business registration
        </label>
        <select
          id="business-country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          required
          style={{ padding: 10, fontSize: 14 }}
        >
          <option value="">Select a country</option>
          {stripeConnectCountries.map(({ code, name }) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
        {error && <p style={{ fontSize: 13, color: '#c0392b' }}>{error}</p>}
        <button type="submit" disabled={loading} style={{ padding: 12, fontSize: 14 }}>
          {loading ? 'Redirecting to Stripe...' : 'Continue to payment setup'}
        </button>
      </form>
      <p style={{ fontSize: 12, color: '#999', marginTop: 12 }}>
        You'll be redirected to Stripe to verify your bank details, then brought back here.
      </p>
    </div>
  );
}
