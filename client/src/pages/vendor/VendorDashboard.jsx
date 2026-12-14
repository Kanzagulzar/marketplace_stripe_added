import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyProducts, deleteProduct } from '../../api/product.api';
import { getMyVendorProfile, getOnboardingLink } from '../../api/vendor.api';
import { groupProductsByCategory } from '../../utils/productCategories';

export default function VendorDashboard() {
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const productGroups = groupProductsByCategory(products);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const activeCategory = selectedCategory === 'all' || productGroups.some((group) => group.key === selectedCategory)
    ? selectedCategory
    : 'all';
  const visibleProducts = activeCategory === 'all'
    ? products
    : productGroups.find((group) => group.key === activeCategory)?.products || [];
  const visibleCategoryName = productGroups.find((group) => group.key === activeCategory)?.name;
  const canManageMembers = ['owner', 'co-owner'].includes(vendor?.membershipRole);

  const loadAll = useCallback(async () => {
    try {
      const vendorRes = await getMyVendorProfile();
      const vendorProfile = vendorRes.data;
      setVendor(vendorProfile);
      const productsRes = await getMyProducts();
      setProducts(productsRes.data);
      setDashboardError('');
    } catch (err) {
      if (err.response?.status === 404) {
        navigate('/vendor/onboarding');
        return;
      }
      setDashboardError(err.response?.data?.error || 'Failed to load your shop.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await deleteProduct(id);
    setLoading(true);
    loadAll();
  };

  const handleFinishStripeSetup = async () => {
    try {
      const res = await getOnboardingLink();
      window.location.href = res.data.url;
    } catch (err) {
      setDashboardError(err.response?.data?.error || 'Failed to open Stripe setup.');
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;
  if (!vendor) return <p role="alert" style={{ padding: '2rem' }}>{dashboardError || 'Shop profile unavailable.'}</p>;

  return (
    <main className="vendor-dashboard-page">
      <header className="vendor-dashboard-header">
        <div className="vendor-dashboard-heading">
          <span className="vendor-dashboard-eyebrow">Seller dashboard</span>
          <h1>{vendor.storeName}</h1>
          <p>/{vendor.storeSlug}</p>
        </div>
        <div className="vendor-dashboard-actions">
          {canManageMembers && (
            <Link className="button-link vendor-dashboard-secondary-action" to="/vendor/business-accounts">Add business account</Link>
          )}
          {vendor.status === 'approved' && (
            <Link className="button-link vendor-dashboard-primary-action" to="/vendor/products/new">+ New product</Link>
          )}
        </div>
      </header>

      {dashboardError && <p className="vendor-dashboard-error" role="alert">{dashboardError}</p>}
      {vendor.membershipRole === 'manager' && (
        <p className="vendor-dashboard-notice">You have manager access to this shop.</p>
      )}

      {vendor.status === 'pending' && (
        <div className="vendor-dashboard-alert vendor-dashboard-alert--pending">
          <p>Your store is pending admin approval. You can't list products yet.</p>
        </div>
      )}

      {vendor.status === 'suspended' && (
        <div className="vendor-dashboard-alert vendor-dashboard-alert--suspended">
          <p>Your store has been suspended.</p>
        </div>
      )}

      {vendor.membershipRole === 'owner' && vendor.status === 'approved' && !vendor.payoutsEnabled && (
        <div className="vendor-dashboard-alert vendor-dashboard-alert--pending">
          <div>
            <p>You need to finish Stripe setup before you can ship orders.</p>
            <button onClick={handleFinishStripeSetup}>Finish payment setup</button>
          </div>
        </div>
      )}

      {vendor.status === 'approved' && (
        <section className="vendor-dashboard-catalog" aria-label="Your products">
          <aside className="vendor-dashboard-sidebar">
            <h2>Categories</h2>
            <button
              type="button"
              className={`vendor-dashboard-category${activeCategory === 'all' ? ' is-active' : ''}`}
              aria-pressed={activeCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
            >
              All products
            </button>
            {productGroups.map((group) => (
              <button
                type="button"
                className={`vendor-dashboard-category${activeCategory === group.key ? ' is-active' : ''}`}
                aria-pressed={activeCategory === group.key}
                key={group.key}
                onClick={() => setSelectedCategory(group.key)}
              >
                {group.name}
              </button>
            ))}
          </aside>

          <div className="vendor-dashboard-products" id="vendor-product-list">
            {products.length === 0 ? (
              <p className="vendor-dashboard-empty">You haven't listed any products yet.</p>
            ) : (
              <section className="vendor-product-category">
                <h2 className="product-category-heading">{visibleCategoryName || 'Products'}</h2>
                <div className="vendor-dashboard-product-grid">
                  {visibleProducts.map((p) => (
                    <article className="vendor-dashboard-product-card" key={p._id}>
                      <div className="vendor-dashboard-product-image">
                        {p.images?.[0] ? (
                          <img src={p.images[0]} alt={p.title} />
                        ) : (
                          <div className="vendor-dashboard-image-placeholder" aria-hidden="true" />
                        )}
                      </div>
                      <div className="vendor-dashboard-product-info">
                        {p.category?.trim() && <span className="vendor-dashboard-product-category">{p.category.trim()}</span>}
                        <span className="vendor-dashboard-product-status">{p.status}</span>
                        <h3>{p.title}</h3>
                        <p className="vendor-dashboard-product-price">${(p.price / 100).toFixed(2)}</p>
                        <p className="vendor-dashboard-product-stock">{p.stock} in stock</p>
                        <div className="vendor-dashboard-product-actions">
                          <Link className="button-link" to={`/vendor/products/${p._id}/edit`}>Edit</Link>
                          <button className="button-danger" onClick={() => handleDelete(p._id)}>Delete</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
