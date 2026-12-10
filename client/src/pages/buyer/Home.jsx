// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { useCart } from '../../context/CartContext';
// import { getProducts } from '../../api/product.api';

// export default function Home() {
//   const { user, logout } = useAuth();
//   const { items } = useCart();
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     getProducts()
//       .then((res) => setProducts(res.data))
//       .catch(() => setProducts([]))
//       .finally(() => setLoading(false));
//   }, []);

//   return (
//     <div style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
//         <div>
//           <h1 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Welcome, {user.name}</h1>
//           <p style={{ fontSize: 13, color: '#666', margin: 0 }}>Role: {user.role}</p>
//         </div>
//         <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
//           <Link to="/cart" style={{ fontSize: 14, color: '#185fa5' }}>
//             Cart {items.length > 0 && `(${items.reduce((sum, i) => sum + i.qty, 0)})`}
//           </Link>
//           <button onClick={logout} style={{ padding: '8px 16px', fontSize: 14 }}>Log out</button>
//         </div>
//       </div>

//       {user.role === 'vendor' && (
//         <Link to="/vendor/dashboard" style={{ fontSize: 14, color: '#185fa5' }}>Go to vendor dashboard</Link>
//       )}

//       {user.role === 'admin' && (
//   <Link to="/admin" style={{ fontSize: 14, color: '#185fa5' }}>Go to admin panel</Link>
// )}

//       <h2 style={{ fontSize: 16, fontWeight: 500, marginTop: '2rem', marginBottom: 12 }}>Products</h2>

//       {loading && <p style={{ fontSize: 14, color: '#666' }}>Loading products...</p>}
//       {!loading && products.length === 0 && <p style={{ fontSize: 14, color: '#666' }}>No products yet.</p>}

//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
//         {products.map((p) => (
//           <Link
//             key={p._id}
//             to={`/products/${p._id}`}
//             style={{ border: '1px solid #e5e5e5', borderRadius: 10, padding: 12, textDecoration: 'none', color: 'inherit' }}
//           >
//             <p style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px' }}>{p.title}</p>
//             <p style={{ fontSize: 13, color: '#666', margin: 0 }}>${(p.price / 100).toFixed(2)}</p>
//             <p style={{ fontSize: 12, color: '#999', margin: '4px 0 0' }}>Sold by {p.vendorId?.name}</p>
//           </Link>
//         ))}
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { listPublicVendors } from '../../api/vendor.api';

export default function Home() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    listPublicVendors()
      .then((res) => {
        if (active) setShops(res.data);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.error || 'Failed to load vendor shops.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="marketplace-page" style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <div className="marketplace-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Welcome, {user.name}</h1>
          <p style={{ fontSize: 13, color: '#666', margin: 0 }}>Role: {user.role}</p>
        </div>
        <div className="nav-actions" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link to="/" style={{ fontSize: 14, color: '#185fa5' }}>Home</Link>
          <Link to="/cart" style={{ fontSize: 14, color: '#185fa5' }}>
            Cart {items.length > 0 && `(${items.reduce((sum, i) => sum + i.qty, 0)})`}
          </Link>
          {user.role === 'buyer' && (
            <Link to="/orders" style={{ fontSize: 14, color: '#185fa5' }}>
              Orders
            </Link>
          )}
          <button onClick={logout} style={{ padding: '8px 16px', fontSize: 14 }}>Log out</button>
        </div>
      </div>

      {user.role === 'vendor' && (
        <Link to="/vendor/dashboard" style={{ fontSize: 14, color: '#185fa5' }}>Go to vendor dashboard</Link>
      )}

      {user.role === 'admin' && (
        <Link to="/admin" style={{ fontSize: 14, color: '#185fa5' }}>Go to admin panel</Link>
      )}

      <div className="section-heading">
        <div>
          <span className="eyebrow">Meet the sellers</span>
          <h2 style={{ fontSize: 16, fontWeight: 500, marginTop: '2rem', marginBottom: 12 }}>Vendor shops</h2>
        </div>
      </div>

      {loading && <p style={{ fontSize: 14, color: '#666' }}>Loading shops...</p>}
      {error && <p role="alert" style={{ fontSize: 14, color: '#c0392b' }}>{error}</p>}
      {!loading && !error && shops.length === 0 && (
        <p style={{ fontSize: 14, color: '#666' }}>No approved shops are available yet.</p>
      )}

      <div className="vendor-shop-grid">
        {shops.map((shop) => (
          <Link
            key={shop._id}
            to={`/store/${shop.storeSlug}`}
            className="vendor-shop-card"
          >
            <span className="vendor-shop-avatar" aria-hidden="true">
              {shop.storeName.charAt(0).toUpperCase()}
            </span>
            <div className="vendor-shop-info">
              <h3>{shop.storeName}</h3>
              {shop.userId?.name && <p>By {shop.userId.name}</p>}
              {shop.rating > 0 && <p className="vendor-shop-rating">★ {shop.rating.toFixed(1)}</p>}
              <span>Visit shop <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
