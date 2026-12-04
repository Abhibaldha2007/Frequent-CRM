import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card" style={{ maxWidth: '440px', borderRadius: '0px' }}>
        <div className="d-flex align-items-center gap-2 pb-3 mb-4 border-bottom border-2 border-dark">
          <i className="bi bi-shield-lock-fill fs-4"></i>
          <h5 className="brand-font m-0">RECOVERY PROTOCOL</h5>
        </div>

        {sent ? (
          <div className="alert alert-success">
            RESET SEQUENCE INITIATED. CHECK YOUR CORPORATE EMAIL.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label>CORPORATE EMAIL</label>
              <input
                type="email"
                className="form-control"
                style={{ borderRadius: '0px' }}
                placeholder="user@sarder.inc"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-neo mb-4" style={{ borderRadius: '0px', boxShadow: 'none' }}>
              INITIATE RESET SEQUENCE
            </button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="text-dark text-decoration-none small fw-bold font-monospace">
            &larr; RETURN TO LOGIN
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;