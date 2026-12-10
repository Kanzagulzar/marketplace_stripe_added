import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listUsers } from '../../api/auth.api';
import { listVendors } from '../../api/vendor.api';

export default function AdminDashboard() {
  const [vendors, setVendors] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([listVendors(), listUsers()])
      .then(([vendorResponse, userResponse]) => {
        if (!active) return;
        setVendors(vendorResponse.data);
        setBuyers(userResponse.data.filter((user) => user.role === 'buyer'));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.error || 'Failed to load the admin dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;

  return (
    <main className="admin-page" style={{ maxWidth: 800, margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Admin dashboard</h1>
      </div>

      {error && <p role="alert" style={{ color: '#c0392b' }}>{error}</p>}

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: 16, fontWeight: 500 }}>Vendor shops ({vendors.length})</h2>
        {vendors.length === 0 ? (
          <p style={{ color: '#666' }}>No vendor shops yet.</p>
        ) : (
          <div style={{ border: '1px solid #e5e5e5', borderRadius: 10, overflow: 'hidden' }}>
            {vendors.map((vendor) => (
              <div
                key={vendor._id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '10px 14px', borderBottom: '1px solid #eee' }}
              >
                <div>
                  <Link to={`/store/${vendor.storeSlug}`}>{vendor.storeName}</Link>
                  <p style={{ fontSize: 12, color: '#999', margin: '3px 0 0' }}>
                    {vendor.userId?.name} · {vendor.userId?.email}
                  </p>
                </div>
                <span style={{ fontSize: 12, color: '#666' }}>{vendor.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 style={{ fontSize: 16, fontWeight: 500 }}>Buyers ({buyers.length})</h2>
        {buyers.length === 0 ? (
          <p style={{ color: '#666' }}>No buyers yet.</p>
        ) : (
          <div style={{ border: '1px solid #e5e5e5', borderRadius: 10, overflow: 'hidden' }}>
            {buyers.map((buyer) => (
              <div
                key={buyer._id}
                style={{ padding: '10px 14px', borderBottom: '1px solid #eee' }}
              >
                <p style={{ fontSize: 14, margin: 0 }}>{buyer.name}</p>
                <p style={{ fontSize: 12, color: '#999', margin: '3px 0 0' }}>{buyer.email}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
