
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartHandshake, LogIn } from 'lucide-react';

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_ORIGIN}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      if (!data.token || !data.user) {
        throw new Error('The server returned an incomplete login response.');
      }

      // Save authenticated session.
      localStorage.setItem('foodlink_token', data.token);
      localStorage.setItem('foodlink_user', JSON.stringify(data.user));

      // Immediately update the Navbar.
      window.dispatchEvent(new Event('foodlink-auth-change'));

      // Open dashboard after successful authentication.
      navigate('/dashboard');

    } catch (err) {
      setError(
        err.message || 'Unable to connect to FoodLink. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

      <div className="auth-card">

        {/* BRAND */}
        <div className="auth-brand">
          <span className="auth-brand-icon">
            <HeartHandshake size={28} />
          </span>

          <span>
            Food<span>Link</span>
          </span>
        </div>

        {/* HEADING */}
        <div className="auth-heading">
          <span className="auth-icon">
            <LogIn size={23} />
          </span>

          <h1>Welcome back</h1>

          <p>
            Sign in to continue making a difference with FoodLink.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="auth-message auth-error" role="alert">
            {error}
          </div>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit} className="auth-form">

          <div className="form-group">
            <label htmlFor="login-email">
              Email address
            </label>

            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">
              Password
            </label>

            <input
              id="login-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

        </form>

        {/* REGISTER LINK */}
        <p className="auth-switch">
          Don't have an account?{' '}
          <Link to="/register">Create an account</Link>
        </p>

        <p className="auth-footer">
          Together, we can reduce food waste and fight hunger.
        </p>

      </div>

    </main>
  );
}
