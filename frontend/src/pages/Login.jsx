import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'ACCESS DENIED: INVALID CREDENTIALS.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="brand-header">
          <i className="bi bi-box-seam-fill mb-2 d-block"></i>
          <h4 className="brand-font m-0">FrequentCRM</h4>
          <small className="text-muted fw-bold">INTERNAL CONSOLE</small>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label>Operator ID</label>
            <input
              type="email"
              className="form-control"
              required
              placeholder="user@sarder.inc"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label>Access Key</label>
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="showPass"
                checked={showPass}
                onChange={() => setShowPass(!showPass)}
              />
              <label
                className="form-check-label small fw-bold"
                htmlFor="showPass"
                style={{ fontSize: '0.75rem', paddingTop: '2px' }}
              >
                SHOW KEY
              </label>
            </div>
            <Link to="/forgot-password" className="forgot-link">
              Lost Key?
            </Link>
          </div>

          <button type="submit" className="btn btn-neo" disabled={loading}>
            {loading ? 'Initializing...' : 'Initialize Session'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;