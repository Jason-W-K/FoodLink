
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartHandshake, UserPlus } from 'lucide-react';

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export default function Register() {
  const navigate = useNavigate();

 const [formData, setFormData] = useState({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: '',
  organisationName: '',
  organisationAddress: ''
});

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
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
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    if (!formData.role) {
      setError('Please select your account type.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_ORIGIN}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: formData.role,
          organisationName: formData.organisationName.trim(),
          organisationAddress: formData.organisationAddress.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setSuccess(
        data.message || 'Your account has been created successfully.'
      );

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        organisationName: '',
        organisationAddress: ''
      });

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

        <div className="auth-brand">
          <span className="auth-brand-icon">
            <HeartHandshake size={28} />
          </span>

          <span>
            Food<span>Link</span>
          </span>
        </div>

        <div className="auth-heading">
          <span className="auth-icon">
            <UserPlus size={23} />
          </span>

          <h1>Create your account</h1>

          <p>
            Join FoodLink and help make food redistribution possible.
          </p>
        </div>

        {error && (
          <div className="auth-message auth-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-message auth-success" role="status">
            {success}
            <p>
              You can now <Link to="/login">sign in</Link> to your account.
            </p>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="auth-form">

            <div className="form-group">
              <label htmlFor="name">Full name</label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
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
              <label htmlFor="role">What best describes you?</label>

              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="">Select account type</option>
                <option value="donor">Food Donor</option>
                <option value="recipient">Food Recipient</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="organisationName">
                Organisation name
                <span className="optional-label"> (Optional)</span>
              </label>

              <input
                id="organisationName"
                name="organisationName"
                type="text"
                placeholder="Your organisation or business"
                value={formData.organisationName}
                onChange={handleChange}
                maxLength={150}
              />
            </div>

            {formData.role === 'recipient' && (
  <div className="form-group">
    <label htmlFor="organisationAddress">
      Organisation delivery address
    </label>

    <textarea
      id="organisationAddress"
      name="organisationAddress"
      placeholder="Enter the full address where food donations should be delivered"
      value={formData.organisationAddress}
      onChange={handleChange}
      maxLength={300}
      required
      rows={3}
    />
  </div>
)}

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Enter your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

          </form>
        )}

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </p>

        <p className="auth-footer">
          Together, we can reduce food waste and fight hunger.
        </p>

      </div>

    </main>
  );
}
