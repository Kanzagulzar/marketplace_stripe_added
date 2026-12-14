import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getVendorBySlug, getVendorBySlugForAdmin } from '../../api/vendor.api';
import { getProducts } from '../../api/product.api';
import { useAuth } from '../../context/AuthContext';

const ALL_CATEGORIES = 'All Products';

function StorefrontImage({ className, src, alt, children }) {
  return (
    <div className={className}>
      <img className="storefront-image-main" src={src} alt={alt} />
      {children}
    </div>
  );
}

export default function VendorStorefront() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const categories = Array.from(new Map(
    products
      .map((product) => product.category?.trim())
      .filter((category) => category && category.toLocaleLowerCase() !== ALL_CATEGORIES.toLocaleLowerCase())
      .map((category) => [category.toLocaleLowerCase(), category])
  ).values()).sort((a, b) => a.localeCompare(b));
  const selectedCategory = [ALL_CATEGORIES, ...categories].includes(activeCategory)
    ? activeCategory
    : ALL_CATEGORIES;
  const visibleProducts = selectedCategory === ALL_CATEGORIES
    ? products
    : products.filter((product) => product.category?.trim().toLocaleLowerCase() === selectedCategory.toLocaleLowerCase());
  const featuredProduct = visibleProducts[0];

  useEffect(() => {
    const loadVendor = user.role === 'admin' ? getVendorBySlugForAdmin : getVendorBySlug;
    loadVendor(slug)
      .then((res) => {
        setVendor(res.data);
        return getProducts({ vendor: res.data._id });
      })
      .then((res) => setProducts(res.data))
      .catch(() => setError('Store not found'))
      .finally(() => setLoading(false));
  }, [slug, user.role]);

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;
  if (error) return <p style={{ padding: '2rem', color: '#c0392b' }}>{error}</p>;

  return (
    <main className="storefront-page">
      <header className="storefront-masthead">
        <div className="storefront-masthead-copy">
          <span className="eyebrow">Independent business</span>
          <h1>{vendor.storeName}</h1>
          <p className="storefront-intro">A considered collection, chosen and offered by a trusted marketplace seller.</p>
        </div>
        <div className="storefront-masthead-meta">
          {vendor.rating > 0 && <span className="storefront-rating">★ {vendor.rating.toFixed(1)} average rating</span>}
          <span>/{vendor.storeSlug}</span>
        </div>
      </header>

      <nav className="storefront-categories" aria-label="Product categories">
        {[ALL_CATEGORIES, ...categories].map((category) => (
          <button
            type="button"
            className={`storefront-category-tab${selectedCategory === category ? ' is-active' : ''}`}
            aria-pressed={selectedCategory === category}
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {visibleProducts.length === 0 ? (
        <p className="storefront-empty-state">No products listed yet.</p>
      ) : (
        <>
          {featuredProduct && (
            <section className="storefront-featured">
              <div className="storefront-featured-copy">
                <span className="storefront-featured-eyebrow">
                  Featured from {vendor.storeName}
                </span>
                <h2>{featuredProduct.title}</h2>
                {featuredProduct.description && <p>{featuredProduct.description}</p>}
                <div className="storefront-featured-actions">
                  <strong>${(featuredProduct.price / 100).toFixed(2)}</strong>
                  <Link to={`/products/${featuredProduct._id}`} className="storefront-featured-link">
                    View product <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              {featuredProduct.images?.[0] ? (
                <StorefrontImage
                  className="storefront-featured-image"
                  src={featuredProduct.images[0]}
                  alt={featuredProduct.title}
                />
              ) : (
                <div className="storefront-featured-image">
                  <div className="storefront-featured-placeholder" aria-hidden="true" />
                </div>
              )}
            </section>
          )}

          <div className="storefront-products-heading">
            <h2>Products</h2>
            <span>{visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}</span>
          </div>
          <section className="storefront-product-grid" aria-label="Products">
            {visibleProducts.map((product) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className="storefront-product-card"
              >
                {product.images?.[0] ? (
                  <StorefrontImage
                    className="storefront-product-image"
                    src={product.images[0]}
                    alt={product.title}
                  >
                    {product.category?.trim() && (
                      <span className="storefront-product-category">{product.category.trim()}</span>
                    )}
                  </StorefrontImage>
                ) : (
                  <div className="storefront-product-image">
                    <div className="storefront-image-placeholder" aria-hidden="true" />
                    {product.category?.trim() && (
                      <span className="storefront-product-category">{product.category.trim()}</span>
                    )}
                  </div>
                )}
                <div className="storefront-product-info">
                  <h3>{product.title}</h3>
                  {product.description && <p className="storefront-product-description">{product.description}</p>}
                  <div className="storefront-product-meta">
                    <strong>${(product.price / 100).toFixed(2)}</strong>
                    <span>View item <span aria-hidden="true">→</span></span>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
