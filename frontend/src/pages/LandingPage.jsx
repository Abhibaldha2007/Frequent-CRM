import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import './LandingPage.css';

const LandingPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    company: '',
    potential_value: '',
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const res = await API.post('/public/lead', {
        ...formData,
        api_key: 'crm_secret_key_123',
        source: 'Website Waiting List',
      });

      if (res.data.status === 'success') {
        setStatus({ type: 'success', message: 'DATA TRANSMITTED.' });
        setFormData({ first_name: '', last_name: '', email: '', company: '', potential_value: '' });
        setTimeout(() => {
          setShowModal(false);
          setStatus({ type: '', message: '' });
        }, 2500);
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: 'ERROR: ' + (err.response?.data?.message || 'TRANSMISSION FAILED.'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-wrapper">
      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg sticky-top">
        <div className="container">
          <a className="navbar-brand" href="#">FrequentCRM</a>
          <div className="d-flex align-items-center gap-3">
            <a className="nav-link d-none d-md-block" href="#features">Features</a>
            <Link to="/login" className="btn-neo">LOGIN</Link>
            <button className="btn-neo btn-primary-neo" onClick={() => setShowModal(true)}>
              GET ACCESS
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-5 mb-lg-0">
              <div className="d-inline-block bg-black text-white px-2 py-1 mb-3 fw-bold small">v2.0 BETA</div>
              <h1 className="hero-title">
                STOP LOSING <span style={{ background: 'var(--c-yellow)', padding: '0 10px' }}>REVENUE</span> TO CHAOS.
              </h1>
              <p className="lead fw-bold mb-4" style={{ maxWidth: '450px', fontFamily: 'Space Mono' }}>
                The brutishly simple CRM. We are currently accepting partners for our private beta.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <button className="btn-neo btn-primary-neo btn-lg" onClick={() => setShowModal(true)}>
                  JOIN WAITING LIST
                </button>
                <a href="#features" className="btn-neo btn-lg">HOW IT WORKS</a>
              </div>
              <div className="mt-4 small fw-bold">
                <i className="bi bi-check-lg text-success"></i> INSTANT INTEGRATION
                <span className="mx-2">•</span>
                <i className="bi bi-check-lg text-success"></i> DATA OWNERSHIP
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-img-container">
                <div style={{ borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ width: '100px', height: '20px', background: '#000' }}></div>
                  <div style={{ width: '20px', height: '20px', background: 'var(--c-red)', borderRadius: '50%', border: '2px solid #000' }}></div>
                </div>
                <div className="row g-2">
                  <div className="col-4">
                    <div style={{ height: '150px', border: '2px solid #000', background: '#fff', boxShadow: '4px 4px 0 #000' }}></div>
                  </div>
                  <div className="col-8">
                    <div style={{ height: '150px', border: '2px solid #000', background: '#fff', boxShadow: '4px 4px 0 #000', display: 'flex', alignItems: 'end', justifyContent: 'space-around', paddingBottom: '10px' }}>
                      <div style={{ width: '15%', height: '40%', background: '#000' }}></div>
                      <div style={{ width: '15%', height: '60%', background: '#000' }}></div>
                      <div style={{ width: '15%', height: '30%', background: '#000' }}></div>
                      <div style={{ width: '15%', height: '80%', background: 'var(--c-purple)' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee-container">
        <div className="marquee-content">
          MANAGE LEADS • CLOSE DEALS • TRACK REVENUE • NO NONSENSE • MANAGE LEADS • CLOSE DEALS • TRACK REVENUE • NO NONSENSE • MANAGE LEADS • CLOSE DEALS • TRACK REVENUE • NO NONSENSE •
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="py-5" style={{ borderBottom: 'var(--border-thick)' }}>
        <div className="container py-5">
          <div className="row mb-5">
            <div className="col-lg-8">
              <h2 className="display-4 fw-bold">EVERYTHING YOU NEED.<br />NOTHING YOU DON'T.</h2>
            </div>
          </div>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="feature-card">
                <div className="icon-box"><i className="bi bi-kanban"></i></div>
                <h4>Visual Pipeline</h4>
                <p>Drag and drop deals like a boss. See exactly where your money is stuck.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <div className="icon-box"><i className="bi bi-graph-up-arrow"></i></div>
                <h4>Brutal Analytics</h4>
                <p>Honest charts. Revenue trends. No vanity metrics, just cold hard numbers.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <div className="icon-box"><i className="bi bi-code-square"></i></div>
                <h4>Web-to-Lead</h4>
                <p>Generate a form, paste the HTML, and watch leads fly directly into your pipeline.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-5 bg-black text-white">
        <div className="container text-center">
          <div className="row">
            <div className="col-md-4 mb-4 mb-md-0">
              <h2 className="display-2 fw-bold text-decoration-underline" style={{ color: 'var(--c-green)' }}>$4M+</h2>
              <p className="h5 mt-2">REVENUE TRACKED</p>
            </div>
            <div className="col-md-4 mb-4 mb-md-0">
              <h2 className="display-2 fw-bold text-decoration-underline" style={{ color: 'var(--c-purple)' }}>15k+</h2>
              <p className="h5 mt-2">DEALS CLOSED</p>
            </div>
            <div className="col-md-4">
              <h2 className="display-2 fw-bold text-decoration-underline" style={{ color: 'var(--c-yellow)' }}>99%</h2>
              <p className="h5 mt-2">UPTIME</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-5 bg-white">
        <div className="container text-center py-5">
          <h2 className="display-3 fw-bold mb-4">READY TO CLOSE?</h2>
          <p className="lead mb-5 fw-bold">Join 1,000+ sales reps who stopped organizing and started selling.</p>
          <button className="btn-neo btn-primary-neo btn-lg px-5 py-3 fs-4" onClick={() => setShowModal(true)}>
            GET STARTED NOW
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="container">
          <div className="row">
            <div className="col-md-4 mb-4">
              <h4 className="mb-3">FrequentCRM</h4>
              <p className="small text-secondary">
                Built for speed. Designed for sales.<br />
                &copy; 2026 Thai Jashe Group.
              </p>
            </div>
            <div className="col-md-4 offset-md-4">
              <h5 className="mb-3 text-white">Don't miss out</h5>
              <button className="btn-neo border-0 bg-white text-dark py-2 w-100" onClick={() => setShowModal(true)}>
                JOIN WAITING LIST
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* WAITING LIST MODAL */}
      {showModal && (
        <div className="neo-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="neo-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="neo-modal-header">
              <h5 className="m-0 fw-bold" style={{ fontFamily: 'Space Mono' }}>// INITIALIZE_SEQUENCE</h5>
              <button className="btn-close" onClick={() => setShowModal(false)}></button>
            </div>
            <div className="p-4">
              <p className="fw-bold mb-4">Complete the form to request access to the autonomous engine.</p>

              <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                  <div className="col">
                    <label className="small fw-bold mb-1">First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="JANE"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    />
                  </div>
                  <div className="col">
                    <label className="small fw-bold mb-1">Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="DOE"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="small fw-bold mb-1">Work Email</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="JANE@CORP.NET"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="small fw-bold mb-1">Company</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="ACME INC"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>

                <div className="mb-4">
                  <label className="small fw-bold mb-1">Estimated Budget ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="50000"
                    value={formData.potential_value}
                    onChange={(e) => setFormData({ ...formData, potential_value: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn-neo btn-primary-neo w-100 py-3" disabled={loading}>
                  {loading ? 'TRANSMITTING...' : 'REQUEST ACCESS >>'}
                </button>

                {status.type === 'success' && (
                  <div className="mt-3 p-3 text-center fw-bold" style={{ background: '#4ade80', border: '2px solid #000', boxShadow: '4px 4px 0 #000' }}>
                    <i className="bi bi-check-square-fill me-1"></i> {status.message}
                  </div>
                )}
                {status.type === 'error' && (
                  <div className="mt-3 p-3 text-center text-white fw-bold" style={{ background: '#ff4d4d', border: '2px solid #000', boxShadow: '4px 4px 0 #000' }}>
                    <i className="bi bi-x-octagon-fill me-1"></i> {status.message}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;