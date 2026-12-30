import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { changePassword } from '../api/auth.api';
import { getMyVendorProfile } from '../api/vendor.api';
import { useAuth } from '../context/AuthContext';

function formatRole(role) {
  return role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User';
}

export default function Profile() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [vendorError, setVendorError] = useState('');
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user?.hasVendorProfile) return;

    getMyVendorProfile()
      .then((res) => setVendor(res.data))
      .catch((err) => setVendorError(err.response?.data?.error || 'Could not load your shop details.'));
  }, [user?.hasVendorProfile]);

  const handlePasswordChange = (event) => {
    setPasswords({ ...passwords, [event.target.name]: event.target.value });
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordSuccess('Your password has been updated.');
    } catch (err) {
      setPasswordError(err.response?.data?.error || 'Could not update your password. Please try again.');
    } finally {
      setSavingPassword(false);
    }
  };

  const address = user?.shippingAddress || {};
  const hasAddress = Object.values(address).some(Boolean);

  return (
    <>
      <main className="profile-page">
        <div className="profile-frame">
          <aside className="profile-sidebar" aria-label="Profile overview">
            <div className="profile-photo">
              <img src="/business-account-flatlay.jpg" alt="A still life of marketplace goods" />
            </div>
            <div className="profile-identity">
              <span className="profile-identity-avatar" aria-hidden="true">
                {user?.name?.trim().charAt(0).toUpperCase() || 'U'}
              </span>
              <div>
                <strong>{user?.name || 'Marketplace member'}</strong>
                <p>
                  {formatRole(user?.role)}
                  {vendor?.status ? ` · Shop ${vendor.status}` : ''}
                </p>
              </div>
            </div>
          </aside>

          <div className="profile-content">
            <header className="profile-heading">
              <div className="profile-heading-copy">
                <span className="profile-eyebrow">Your account</span>
                <h1>Profile</h1>
                <p>Manage your account details, shop information, shipping address and password.</p>
              </div>
            </header>

            <div className="profile-layout">
              <section className="profile-panel profile-account-panel" aria-labelledby="account-details-heading">
                <div className="profile-panel-heading">
                  <div>
                    <span className="profile-section-label">Personal information</span>
                    <h2 id="account-details-heading">Account details</h2>
                  </div>
                  <span className="profile-role">{formatRole(user?.role)}</span>
                </div>

                <dl className="profile-details">
                  <div>
                    <dt>Name</dt>
                    <dd>{user?.name || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt>Email address</dt>
                    <dd>{user?.email || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt>Account type</dt>
                    <dd>{formatRole(user?.role)}</dd>
                  </div>
                  {user?.vendorRole && (
                    <div>
                      <dt>Shop access</dt>
                      <dd>{formatRole(user.vendorRole)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Member since</dt>
                    <dd>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Not available'}</dd>
                  </div>
                </dl>
              </section>

              <section className="profile-panel profile-password-panel" aria-labelledby="password-heading">
                <div className="profile-panel-heading">
                  <div>
                    <span className="profile-section-label">Security</span>
                    <h2 id="password-heading">Change password</h2>
                    <p>Use at least 8 characters. You will stay signed in on this device.</p>
                  </div>
                </div>
                <form className="profile-password-form" onSubmit={handlePasswordSubmit}>
                  <label>
                    Current password
                    <input
                      type="password"
                      name="currentPassword"
                      autoComplete="current-password"
                      value={passwords.currentPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </label>
                  <label>
                    New password
                    <input
                      type="password"
                      name="newPassword"
                      autoComplete="new-password"
                      minLength={8}
                      value={passwords.newPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </label>
                  <label>
                    Confirm new password
                    <input
                      type="password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      minLength={8}
                      value={passwords.confirmPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </label>
                  {passwordError && <p className="profile-error" role="alert">{passwordError}</p>}
                  {passwordSuccess && <p className="profile-success" role="status">{passwordSuccess}</p>}
                  <button type="submit" disabled={savingPassword}>
                    {savingPassword ? 'Updating password…' : 'Update password'}
                  </button>
                </form>
              </section>

              {user?.hasVendorProfile && (
                <section className="profile-panel profile-shop-panel" aria-labelledby="shop-details-heading">
                  <div className="profile-panel-heading">
                    <div>
                      <span className="profile-section-label">Seller account</span>
                      <h2 id="shop-details-heading">Your shop</h2>
                    </div>
                    {vendor?.status && <span className="profile-shop-status">{vendor.status}</span>}
                  </div>
                  {vendorError ? (
                    <p className="profile-error" role="alert">{vendorError}</p>
                  ) : vendor ? (
                    <dl className="profile-details">
                      <div>
                        <dt>Shop name</dt>
                        <dd>{vendor.storeName}</dd>
                      </div>
                      <div>
                        <dt>Shop status</dt>
                        <dd className="profile-capitalize">{vendor.status}</dd>
                      </div>
                      {vendor.country && (
                        <div>
                          <dt>Country</dt>
                          <dd>{vendor.country}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Storefront</dt>
                        <dd><Link to={`/store/${vendor.storeSlug}`}>View your storefront</Link></dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="profile-muted">Loading shop details…</p>
                  )}
                  <Link className="profile-panel-link" to="/vendor/dashboard">Go to seller dashboard</Link>
                </section>
              )}

              <section className="profile-panel profile-shipping-panel" aria-labelledby="shipping-address-heading">
                <div className="profile-panel-heading">
                  <div>
                    <span className="profile-section-label">Delivery</span>
                    <h2 id="shipping-address-heading">Shipping address</h2>
                  </div>
                  {user?.role !== 'admin' && <Link className="profile-add-address" to="/checkout">+ Add address</Link>}
                </div>
                {hasAddress ? (
                  <address className="profile-address">
                    {address.line1 && <span>{address.line1}</span>}
                    {[address.city, address.postalCode].filter(Boolean).join(', ') && (
                      <span>{[address.city, address.postalCode].filter(Boolean).join(', ')}</span>
                    )}
                    {address.country && <span>{address.country}</span>}
                  </address>
                ) : (
                  <p className="profile-muted">No saved shipping address yet. You can add one here or during checkout.</p>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <footer className="profile-footer">
        Marketplace · Help centre · Privacy · Terms
      </footer>
    </>
  );
}
