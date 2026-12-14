import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addVendorMember,
  getMyVendorProfile,
  getVendorMembers,
  removeVendorMember
} from '../../api/vendor.api';

export default function AddBusinessAccount() {
  const [vendor, setVendor] = useState(null);
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([getMyVendorProfile(), getVendorMembers()])
      .then(([vendorRes, membersRes]) => {
        if (!active) return;
        setVendor(vendorRes.data);
        setMembers(membersRes.data.members);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.error || 'Failed to load business account.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const res = await addVendorMember({ email, role });
      setMembers((currentMembers) => [...currentMembers, res.data.member]);
      setMessage(`${res.data.member.name} was added as ${res.data.member.role.replace('-', ' ')}.`);
      setEmail('');
      setRole('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add business account.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (member) => {
    if (!confirm(`Remove ${member.name} from this shop?`)) return;
    setError('');
    setMessage('');
    try {
      await removeVendorMember(member.id);
      setMembers((currentMembers) => currentMembers.filter((current) => current.id !== member.id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove shop member.');
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading business account...</p>;

  if (!vendor) {
    return <p role="alert" style={{ padding: '2rem', color: '#c0392b' }}>{error}</p>;
  }

  return (
    <main className="business-account-page">
      <div className="business-account-topline">
        <Link className="business-account-back" to="/vendor/dashboard">← Back to shop dashboard</Link>
      </div>

      <section className="business-account-hero">
        <div className="business-account-intro">
          <span className="business-account-eyebrow">Shop administration</span>
          <h1>Add a business account</h1>
          <p>Invite a colleague to help run your shop. Their access will match the role you choose.</p>
          <ol className="business-account-steps">
            <li>
              <span>1</span>
              <div><strong>Enter their marketplace email</strong><small>They need an existing account to join.</small></div>
            </li>
            <li>
              <span>2</span>
              <div><strong>Choose a business role</strong><small>Give access that fits the work they do.</small></div>
            </li>
            <li>
              <span>3</span>
              <div><strong>They can get started</strong><small>They’ll see the shop after signing in.</small></div>
            </li>
          </ol>
        </div>

        <div className="business-account-visual">
          <div className="business-account-visual-caption">
            <strong>Shared care, shared shop</strong>
            <span>Good teams keep a small shop running smoothly.</span>
          </div>
        </div>
      </section>

      <div className="business-account-content">
        <section className="business-account-panel">
          <div className="business-account-panel-heading">
            <h2>Account details</h2>
            <p>Use the email address the person already uses on Marketplace.</p>
          </div>
          <form className="business-account-form" onSubmit={handleAddMember}>
            <label>
              <span>Account email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
              />
            </label>
            <label>
              <span>Business role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)} required>
                <option value="" disabled>Choose a role</option>
                {vendor.membershipRole === 'owner' && <option value="co-owner">Co-owner</option>}
                <option value="manager">Manager</option>
              </select>
            </label>
            <p className="business-account-permissions">
              Co-owners can manage products, orders, and managers. Only the primary owner can add co-owners or manage
              Stripe payouts. Managers can manage products and fulfill orders. The other user can access the shop after
              refreshing or signing in again.
            </p>
            {error && <p className="business-account-error" role="alert">{error}</p>}
            {message && <p className="business-account-success" role="status">{message}</p>}
            <button type="submit" disabled={saving}>
              {saving ? 'Adding account...' : 'Add account'}
            </button>
          </form>
        </section>

        <section className="business-account-members">
          <div className="business-account-members-heading">
            <div>
              <h2>People with shop access</h2>
              <p>Everyone listed here can sign in to manage this shop.</p>
            </div>
            <span>{members.length} {members.length === 1 ? 'person' : 'people'}</span>
          </div>
          {members.map((member) => {
            const canRemove = member.role !== 'owner'
              && (vendor.membershipRole === 'owner' || member.role === 'manager');
            return (
              <div className="business-account-member" key={member.id}>
                <span className="business-account-member-avatar" aria-hidden="true">
                  {member.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
                <div className="business-account-member-details">
                  <strong>{member.name}</strong>
                  <p>{member.email}</p>
                </div>
                <span className="business-account-member-role">{member.role.replace('-', ' ')}</span>
                {canRemove && (
                  <button type="button" onClick={() => handleRemoveMember(member)}>
                    Remove
                  </button>
                )}
              </div>
            );
          })}
        </section>
      </div>

      <aside className="business-account-tip">
        <div className="business-account-tip-art" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div>
          <h2>Tip: keep your team small and focused</h2>
          <p>Give owner access only to people who set prices and shop settings. Managers can handle day-to-day products and orders without changing the shop’s details.</p>
          <small>Shop team permissions</small>
        </div>
      </aside>

      <footer className="business-account-footer">Marketplace · Help centre · Privacy · Terms</footer>
    </main>
  );
}
