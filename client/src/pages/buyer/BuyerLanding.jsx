import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProducts } from '../../api/product.api';

function groupProductsByShop(products) {
  const shops = new Map();

  for (const product of products) {
    const vendor = product.vendorId;
    const name = vendor?.storeName || vendor?.name || 'Marketplace';
    const key = vendor?._id?.toString() || name.trim().toLowerCase();
    const shop = shops.get(key);

    if (shop) {
      shop.products.push(product);
    } else {
      shops.set(key, { key, name, slug: vendor?.storeSlug, products: [product] });
    }
  }

  return Array.from(shops.values());
}

export default function BuyerLanding() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const shopGroups = groupProductsByShop(products);
  const heroProducts = shopGroups
    .slice(0, 3)
    .map((shop) => shop.products[0]);

  useEffect(() => {
    getProducts().then((res) => setProducts(res.data)).catch(() => setProducts([]));
  }, []);

  return (
    <main className="buyer-landing">
      <section className="landing-hero">
        <div className="landing-copy">
          <span className="eyebrow">Thoughtfully chosen</span>
          <p className="landing-greeting">Hello, {user.name}</p>
          <h1>Find pieces that make every day feel special.</h1>
          <p className="landing-description">
            Discover independent stores, practical favourites, and beautiful finds in one calm place.
          </p>
          <div className="landing-actions">
            <Link className="landing-cta" to="/products">Explore shops <span>→</span></Link>
            <Link className="landing-text-link" to="/orders">View my orders</Link>
          </div>
        </div>

        <div className="landing-visual" aria-label="Featured marketplace products">
          <div className="visual-label">New arrivals</div>
          {heroProducts[0]?.images?.[0] ? (
            <img className="visual-main" src={heroProducts[0].images[0]} alt={heroProducts[0].title} />
          ) : (
            <div className="visual-placeholder visual-main" />
          )}
          {heroProducts[1]?.images?.[0] ? (
            <img className="visual-small visual-small-top" src={heroProducts[1].images[0]} alt={heroProducts[1].title} />
          ) : (
            <div className="visual-placeholder visual-small visual-small-top" />
          )}
          {heroProducts[2]?.images?.[0] ? (
            <img className="visual-small visual-small-bottom" src={heroProducts[2].images[0]} alt={heroProducts[2].title} />
          ) : (
            <div className="visual-placeholder visual-small visual-small-bottom" />
          )}
          <div className="visual-note">Curated for your space</div>
        </div>
      </section>

      <section className="landing-feature-row">
        <div><span>01</span><p>Independent sellers</p></div>
        <div><span>02</span><p>Secure checkout</p></div>
        <div><span>03</span><p>Tracked orders</p></div>
      </section>

      <section className="landing-featured-section">
        <div className="landing-section-heading">
          <div>
            <span className="eyebrow">A little inspiration</span>
            <h2>Fresh finds from our sellers</h2>
          </div>
          <Link to="/products">See all products →</Link>
        </div>
        {shopGroups.length > 0 ? shopGroups.map((shop) => (
          <section className="landing-shop-group" key={shop.key}>
            <h3 className="landing-shop-heading">
              {shop.slug ? <Link to={`/store/${shop.slug}`}>{shop.name}</Link> : shop.name}
            </h3>
            <div className="landing-product-row">
              {shop.products.map((product) => (
                <Link className="landing-product-card" to={`/products/${product._id}`} key={product._id}>
                  <div className="landing-product-image">
                    {product.images?.[0] ? <img src={product.images[0]} alt={product.title} /> : <div className="visual-placeholder" />}
                  </div>
                  <p>{product.title}</p>
                  <span>${(product.price / 100).toFixed(2)}</span>
                </Link>
              ))}
            </div>
          </section>
        )) : (
            <p className="landing-empty-state">New products from our sellers will appear here soon.</p>
        )}
      </section>

      <section className="landing-assurance">
        <div>
          <span className="eyebrow">Made for easy shopping</span>
          <h2>Good finds, without the guesswork.</h2>
        </div>
        <div className="assurance-points">
          <p><strong>Trusted sellers</strong>Shop directly from approved marketplace stores.</p>
          <p><strong>Simple checkout</strong>Keep purchases organised in one secure place.</p>
          <p><strong>Order updates</strong>Follow each order from payment to delivery.</p>
        </div>
      </section>

      <section className="landing-closing">
        <span className="eyebrow">Your next favourite is waiting</span>
        <h2>Take a look around.</h2>
        <div className="landing-closing-actions">
          <Link className="landing-cta" to="/products">Start shopping <span>→</span></Link>
          {user.role === 'buyer' && !user.hasVendorProfile && (
            <Link className="landing-cta landing-cta-secondary" to="/vendor/onboarding">
              Become a seller <span>→</span>
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
