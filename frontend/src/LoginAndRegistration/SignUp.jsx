import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './login-register.css';

export default function SignUp() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { first_name, last_name, username, email, password, password2 } = formData;
    const lowerPass = password.toLowerCase();

    // 1. Check if passwords match
    if (password !== password2) {
      setError('Passwords do not match.');
      return;
    }

    // 2. Minimum 8 characters
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    // 3. Cannot be entirely numeric
    if (/^\d+$/.test(password)) {
      setError('Password cannot be entirely numeric.');
      return;
    }

    // 4. Must contain at least one uppercase AND one lowercase letter
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError('Password must contain a combination of uppercase and lowercase letters.');
      return;
    }

    // 5. Cannot resemble user attributes
    const emailPrefix = email.split('@')[0];
    const personalDetails = [first_name, last_name, username, emailPrefix];

    const isTooSimilar = personalDetails.some((detail) => {
      const cleanDetail = detail.trim().toLowerCase();
      return cleanDetail.length >= 3 && lowerPass.includes(cleanDetail);
    });

    if (isTooSimilar) {
      setError('Password cannot resemble your first name, second name, username, or email.');
      return;
    }

    // 6. Send POST request to Django SignupAPIView
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/signup/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // DRF returns field errors as an object, e.g. { username: ["A user with that username already exists."] }
        const firstErrorKey = Object.keys(data)[0];
        const errorMessage = Array.isArray(data[firstErrorKey])
          ? `${firstErrorKey}: ${data[firstErrorKey][0]}`
          : data.error || 'Registration failed. Please check your details.';

        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Save token & username just like Login.jsx so the user is logged in immediately
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);

      // Redirect to products page
      navigate('/viewproducts');
    } catch (err) {
      setError('Cannot connect to the server. Make sure Django is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid login-wrapper min-vh-100 d-flex align-items-center justify-content-center py-4">
      <div className="row justify-content-center w-100">
        <div className="col-12 col-sm-10 col-md-8 col-lg-5">
          <div className="login-card">
            {/* Brand / Header */}
            <div className="text-center mb-4">
              <span className="brand-badge mb-2 d-inline-block">IMASS</span>
              <h3 className="login-title mb-1">Create an Account</h3>
              <p className="form-text mb-0">Sign up to start managing your shop</p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="alert alert-danger py-2 fs-6" role="alert">
                {error}
              </div>
            )}

            {/* Sign Up Form */}
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label login-label" htmlFor="first_name">
                    First Name
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    className="form-control login-input"
                    type="text"
                    placeholder="First name"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label login-label" htmlFor="last_name">
                    Second Name
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    className="form-control login-input"
                    type="text"
                    placeholder="Second name"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label login-label" htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  className="form-control login-input"
                  type="text"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label login-label" htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  className="form-control login-input"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6">
                  <label className="form-label login-label" htmlFor="password">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    className="form-control login-input"
                    type="password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label login-label" htmlFor="password2">
                    Confirm Password
                  </label>
                  <input
                    id="password2"
                    name="password2"
                    className="form-control login-input"
                    type="password"
                    placeholder="Repeat password"
                    value={formData.password2}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn login-btn w-100 mb-3"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <div className="text-center">
                <Link to="/" className="signup-link">
                  Already have an account? Sign in
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
