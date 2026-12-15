import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Note: keep consistent with your other files ('react-router' or 'react-router-dom')
import './login-register.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      
      const response = await fetch('http://127.0.0.1:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        
        setError(data.error || 'Login failed. Please try again.');
        setLoading(false);
        return;
      }

      
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);

      // 2. Redirect to your products homepage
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
        <div className="col-12 col-sm-8 col-md-6 col-lg-4">
          <div className="login-card">
            
            {/* BRAND HEADER */}
            <div className="text-center mb-4">
              <span className="brand-badge mb-2 d-inline-block">IMASS</span>
              <h3 className="login-title mb-1">Welcome Back</h3>
              <p className="form-text mb-0">Sign in to manage your shop</p>
            </div>

            {/* ERROR ALERT */}
            {error && (
              <div className="alert alert-danger py-2 text-center" role="alert">
                {error}
              </div>
            )}

            {/* LOGIN FORM */}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label login-label" htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  className="form-control login-input"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label login-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  className="form-control login-input"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn login-btn w-100 mb-3"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>

              <div className="text-center">
                <Link to="/signup" className="signup-link">
                  New here? Create an account
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
