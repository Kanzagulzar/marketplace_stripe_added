import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/AuthLayout';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const registeredUser = await register(form);
      navigate(registeredUser.role === 'vendor' ? '/vendor/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="A good place to start"
      heading="Find your kind of lovely."
      description="Join a community of independent sellers and curious shoppers, all in one thoughtful little marketplace."
      footer={<p className="auth-switch">Already have an account? <Link to="/login">Log in <span aria-hidden="true">→</span></Link></p>}
    >
      <div className="auth-heading">
        <span className="auth-eyebrow">Join the marketplace</span>
        <h2>Create an account</h2>
        <p>It only takes a moment to get started.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Full name</span>
          <input
            name="name"
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>
        <label className="auth-field">
          <span>Email address</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />
        </label>
        <label className="auth-field">
          <span>Account type</span>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="buyer">Shopper</option>
            <option value="vendor">Seller</option>
          </select>
        </label>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
          {!loading && <span aria-hidden="true">→</span>}
        </button>
      </form>
    </AuthLayout>
  );
}
