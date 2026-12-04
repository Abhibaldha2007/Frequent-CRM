import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import './Dashboard.css';

const Profile = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [info, setInfo] = useState({ full_name: user.full_name || '', email: user.email || '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const BACKEND_URL = 'http://localhost:5000/';

  // Helper function: Right side floating toast mate
  const showToast = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: '', text: '' }), 3500);
  };

  // Upload Avatar
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const res = await API.post('/upload/user-avatar', fd);
      if (res.data.status === 'success') {
        const updated = { ...user, avatar: res.data.path };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
        showToast('success', 'AVATAR UPDATED!');
      }
    } catch (err) {
      showToast('danger', 'AVATAR UPLOAD FAILED');
    }
  };

  // Delete Avatar
  const handleAvatarDelete = async () => {
    if (!window.confirm('Remove profile photo?')) return;
    await API.delete('/upload/user-avatar');
    const updated = { ...user, avatar: null };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
    showToast('success', 'AVATAR REMOVED.');
  };

  // Update Info
  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/auth/update-profile', info);
      const updated = { ...user, ...res.data.user };
      setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
      showToast('success', res.data.message);
    } catch (err) {
      const saved = JSON.parse(localStorage.getItem('user') || '{}');
      setInfo({ full_name: saved.full_name || '', email: saved.email || '' });
      showToast('danger', err.response?.data?.message || 'UPDATE FAILED');
    }
  };

  // Change Password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      return showToast('danger', 'ERROR: PASSWORDS DO NOT MATCH.');
    }
    try {
      const res = await API.put('/auth/change-password', passwords);
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      showToast('success', res.data.message);
    } catch (err) {
      showToast('danger', err.response?.data?.message || 'PASSWORD CHANGE FAILED');
    }
  };

  return (
    <div className="crm-layout d-block py-5">
      {/* RIGHT SIDE FLOATING TOAST */}
      {msg.text && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            minWidth: '300px',
            background: msg.type === 'success' ? '#4ade80' : '#ff4d4d',
            color: msg.type === 'success' ? '#000' : '#fff',
            border: '3px solid #000',
            padding: '14px 18px',
            fontFamily: 'Space Mono, monospace',
            fontWeight: 700,
            boxShadow: '6px 6px 0 #000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <span>{msg.text}</span>
          <button
            type="button"
            className="btn-close"
            style={{ filter: msg.type === 'danger' ? 'invert(1)' : 'none' }}
            onClick={() => setMsg({ type: '', text: '' })}
          ></button>
        </div>
      )}

      <div className="container" style={{ maxWidth: '900px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom border-2 border-dark pb-3">
          <h3 className="m-0"><i className="bi bi-gear-fill me-2" style={{ color: '#b084fc' }}></i>USER CONFIG</h3>
          <Link to="/dashboard" className="btn btn-outline-primary"><i className="bi bi-arrow-left me-1"></i> DASHBOARD</Link>
        </div>

        {/* PROFILE PHOTO CARD */}
        <div className="card-neo d-flex flex-wrap align-items-center gap-4 mb-4">
          <div style={{ width: '80px', height: '80px', border: '2px solid #000', borderRadius: '50%', overflow: 'hidden' }}>
            {user.avatar ? (
              <img src={`${BACKEND_URL}${user.avatar}`} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div className="w-100 h-100 d-flex align-items-center justify-content-center fw-bold fs-3 bg-light">
                {user.full_name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-grow-1">
            <h5 className="fw-bold m-0">PROFILE PHOTO</h5>
            <small className="text-muted">Square image, max 2MB.</small>
          </div>
          <div className="d-flex gap-2">
            <label className="btn btn-primary m-0">
              UPLOAD <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
            </label>
            {user.avatar && (
              <button className="btn btn-danger" onClick={handleAvatarDelete}>
                <i className="bi bi-trash-fill"></i>
              </button>
            )}
          </div>
        </div>

        <div className="row g-4">
          {/* IDENTITY DATA */}
          <div className="col-md-6">
            <div className="card-neo p-0 overflow-hidden h-100">
              <div className="p-3 fw-bold font-monospace border-bottom border-2 border-dark" style={{ background: '#b084fc' }}>
                <i className="bi bi-person-badge me-2"></i> IDENTITY DATA
              </div>
              <form onSubmit={handleInfoSubmit} className="p-4">
                <div className="mb-3">
                  <label className="small fw-bold">FULL NAME</label>
                  <input className="form-control border-dark" required value={info.full_name} onChange={(e) => setInfo({ ...info, full_name: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="small fw-bold">EMAIL ADDRESS</label>
                  <input type="email" className="form-control border-dark" required value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} />
                </div>
                <div className="mb-4">
                  <label className="small fw-bold">ACCESS LEVEL</label>
                  <input className="form-control bg-light" value={(user.role || '').toUpperCase()} readOnly />
                </div>
                <button type="submit" className="btn btn-primary w-100">SAVE CHANGES</button>
              </form>
            </div>
          </div>

          {/* SECURITY KEY */}
          <div className="col-md-6">
            <div className="card-neo p-0 overflow-hidden h-100">
              <div className="p-3 fw-bold font-monospace text-white border-bottom border-2 border-dark" style={{ background: '#ff4d4d' }}>
                <i className="bi bi-shield-lock-fill me-2"></i> SECURITY KEY
              </div>
              <form onSubmit={handlePasswordSubmit} className="p-4">
                <div className="mb-3">
                  <label className="small fw-bold">CURRENT PASSWORD</label>
                  <input type="password" className="form-control border-dark" required value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="small fw-bold">NEW PASSWORD</label>
                  <input type="password" className="form-control border-dark" required minLength="6" value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} />
                </div>
                <div className="mb-4">
                  <label className="small fw-bold">CONFIRM NEW PASSWORD</label>
                  <input type="password" className="form-control border-dark" required value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary w-100">UPDATE KEY</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;