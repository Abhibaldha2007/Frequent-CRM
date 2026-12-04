import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import './Dashboard.css';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const BACKEND_URL = 'http://localhost:5000/';

  const [data, setData] = useState({ customer: null, deals: [], tasks: [], notes: [], files: [] });
  const [activeTab, setActiveTab] = useState('deals');
  const [noteText, setNoteText] = useState('');

  // Modals
  const [modal, setModal] = useState(null); // 'task' | 'email' | 'call'
  const [taskForm, setTaskForm] = useState({ title: '', due_date: '' });
  const [callForm, setCallForm] = useState({ outcome: 'Connected', notes: '' });
  const [emailForm, setEmailForm] = useState({ subject: '', body: '' });
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    loadCustomer360();
    API.get('/extra/email-templates').then((r) => setTemplates(r.data || []));
  }, [id]);

  const loadCustomer360 = async () => {
    try {
      const res = await API.get(`/extra/customer-360/${id}`);
      setData(res.data);
    } catch (err) {
      alert('Customer not found');
      navigate('/dashboard');
    }
  };

  // Upload Customer Avatar
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    await API.post(`/upload/customer-avatar/${id}`, fd);
    loadCustomer360();
  };

  // Upload Attachment File
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('related_to', 'Customer');
    fd.append('related_id', id);
    await API.post('/upload/file', fd);
    loadCustomer360();
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    await API.delete(`/upload/file/${fileId}`);
    loadCustomer360();
  };

  // Post Activity Note
  const handlePostNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await API.post('/notes', { related_to: 'Customer', related_id: id, note: noteText });
    setNoteText('');
    loadCustomer360();
  };

  // Log Phone Call
  const handleSaveCall = async (e) => {
    e.preventDefault();
    const formatted = `📞 <strong>Call Logged: ${callForm.outcome}</strong><br/>${callForm.notes}`;
    await API.post('/notes', { related_to: 'Customer', related_id: id, note: formatted, type: 'Call' });
    setCallForm({ outcome: 'Connected', notes: '' });
    setModal(null);
    loadCustomer360();
  };

  // Template Preview & Send Email
  const handleSelectTemplate = (tid) => {
    const tpl = templates.find((t) => t._id === tid);
    if (!tpl || !data.customer) return;
    const c = data.customer;
    const replaceVars = (str) =>
      str
        .replace(/{First_Name}/g, c.first_name || '')
        .replace(/{Last_Name}/g, c.last_name || '')
        .replace(/{Company}/g, c.company || '')
        .replace(/{Owner_Name}/g, currentUser.full_name || '');

    setEmailForm({ subject: replaceVars(tpl.subject), body: replaceVars(tpl.body) });
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    await API.post('/extra/send-email', { customer_id: id, ...emailForm });
    setModal(null);
    loadCustomer360();
  };

  // Create Task for Customer
  const handleCreateTask = async (e) => {
    e.preventDefault();
    await API.post('/tasks', { ...taskForm, related_to: 'Customer', related_id: id });
    setTaskForm({ title: '', due_date: '' });
    setModal(null);
    loadCustomer360();
  };

  // Change Deal Stage
  const handleDealStage = async (dealId, stage) => {
    await API.put(`/deals/${dealId}`, { stage });
    loadCustomer360();
  };

  // Delete Customer
  const handleDeleteCustomer = async () => {
    if (!window.confirm('⚠️ ARE YOU SURE? This will archive the customer.')) return;
    await API.delete(`/customers/${id}`);
    navigate('/dashboard');
  };

  if (!data.customer) return <div className="p-5 fw-bold font-monospace">LOADING FILE...</div>;
  const { customer: c, deals, tasks, notes, files } = data;

  return (
    <div className="crm-layout d-block p-4">
      {/* HEADER */}
      <div className="card-neo mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <Link to="/dashboard" className="btn btn-sm btn-outline-primary mb-3">
              <i className="bi bi-arrow-left me-1"></i> DASHBOARD
            </Link>
            <div className="d-flex align-items-center gap-3">
              <label style={{ cursor: 'pointer' }} title="Click to upload photo">
                <input type="file" hidden accept="image/*" onChange={handleAvatarUpload} />
                {c.avatar ? (
                  <img
                    src={`${BACKEND_URL}${c.avatar}`}
                    alt="Avatar"
                    className="rounded-circle border border-2 border-dark"
                    style={{ width: '70px', height: '70px', objectFit: 'cover', boxShadow: '4px 4px 0 #b084fc' }}
                  />
                ) : (
                  <div
                    className="rounded-circle border border-2 border-dark bg-white d-flex align-items-center justify-content-center fw-bold fs-4"
                    style={{ width: '70px', height: '70px', boxShadow: '4px 4px 0 #b084fc' }}
                  >
                    {(c.first_name?.[0] || '') + (c.last_name?.[0] || '')}
                  </div>
                )}
              </label>

              <div>
                <h2 className="m-0">{c.first_name} {c.last_name}</h2>
                <span className="badge bg-white text-dark border border-2 border-dark rounded-0 mt-1">
                  {c.company || 'UNKNOWN'}
                </span>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            {currentUser.role !== 'sales_rep' && (
              <button className="btn btn-danger" onClick={handleDeleteCustomer}>
                <i className="bi bi-trash-fill"></i>
              </button>
            )}
            <button className="btn btn-outline-primary" onClick={() => setModal('email')}>
              <i className="bi bi-envelope-fill me-1"></i> EMAIL
            </button>
            <button className="btn btn-primary" onClick={() => setModal('call')}>
              <i className="bi bi-telephone-fill me-1"></i> LOG CALL
            </button>
          </div>
        </div>

        {/* STATS ROW */}
        <div className="row mt-4 g-3">
          <div className="col-6 col-lg-2"><div className="p-2 border border-2 border-dark rounded"><small className="text-muted fw-bold">STATUS</small><div className="fw-bold">{c.status}</div></div></div>
          <div className="col-6 col-lg-2"><div className="p-2 border border-2 border-dark rounded"><small className="text-muted fw-bold">LEAD SCORE</small><div className="fw-bold text-primary">{c.score}</div></div></div>
          <div className="col-12 col-lg-4"><div className="p-2 border border-2 border-dark rounded"><small className="text-muted fw-bold">EMAIL</small><div className="fw-bold text-break">{c.email}</div></div></div>
          <div className="col-6 col-lg-2"><div className="p-2 border border-2 border-dark rounded"><small className="text-muted fw-bold">LIFETIME REV</small><div className="fw-bold text-success">${(c.ltv || 0).toLocaleString()}</div></div></div>
          <div className="col-6 col-lg-2"><div className="p-2 border border-2 border-dark rounded"><small className="text-muted fw-bold">NET PROFIT</small><div className="fw-bold text-success">${(c.total_profit || 0).toLocaleString()}</div></div></div>
        </div>
      </div>

      {/* BODY: LEFT TABS & RIGHT ACTIVITY FEED */}
      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="card-neo p-0 overflow-hidden">
            <div className="d-flex border-bottom border-2 border-dark bg-light p-2 gap-2">
              {['deals', 'tasks', 'files'].map((tab) => (
                <button
                  key={tab}
                  className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.toUpperCase()} ({data[tab]?.length || 0})
                </button>
              ))}
            </div>

            {/* DEALS TAB */}
            {activeTab === 'deals' && (
              <div className="table-responsive border-0">
                <table className="table">
                  <thead><tr><th>TITLE</th><th>VALUE</th><th>STAGE</th><th>PROFIT</th></tr></thead>
                  <tbody>
                    {deals.length === 0 && <tr><td colSpan="4" className="text-center text-muted">NO DEALS</td></tr>}
                    {deals.map((d) => (
                      <tr key={d._id}>
                        <td className="fw-bold">{d.title}</td>
                        <td>${d.value?.toLocaleString()}</td>
                        <td>
                          <select
                            className="form-select form-select-sm border-dark fw-bold"
                            value={d.stage}
                            onChange={(e) => handleDealStage(d._id, e.target.value)}
                          >
                            <option value="Lead">LEAD</option>
                            <option value="Proposal">PROPOSAL</option>
                            <option value="Negotiation">NEGOTIATION</option>
                            <option value="Closed">CLOSED</option>
                          </select>
                        </td>
                        <td className="text-success fw-bold">${d.profit?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TASKS TAB */}
            {activeTab === 'tasks' && (
              <div className="p-3">
                <div className="d-flex justify-content-between mb-3">
                  <h6 className="m-0">PENDING ACTIONS</h6>
                  <button className="btn btn-sm btn-primary" onClick={() => setModal('task')}>+ ADD TASK</button>
                </div>
                {tasks.map((t) => (
                  <div key={t._id} className="d-flex justify-content-between p-2 border border-dark mb-2 rounded">
                    <span><i className="bi bi-check-square me-2"></i>{t.title}</span>
                    <span className="badge bg-warning text-dark border border-dark">
                      {t.due_date ? new Date(t.due_date).toLocaleDateString() : '-'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* FILES TAB */}
            {activeTab === 'files' && (
              <div className="p-3">
                <div className="d-flex justify-content-between mb-3">
                  <h6 className="m-0">ATTACHMENTS</h6>
                  <label className="btn btn-sm btn-primary m-0">
                    UPLOAD FILE <input type="file" hidden onChange={handleFileUpload} />
                  </label>
                </div>
                {files.map((f) => (
                  <div key={f._id} className="d-flex justify-content-between align-items-center p-2 border border-2 border-dark mb-2 rounded">
                    <a href={`${BACKEND_URL}${f.filepath}`} target="_blank" rel="noreferrer" className="fw-bold text-dark text-decoration-none">
                      <i className="bi bi-file-earmark-text-fill me-2 text-primary"></i>{f.filename}
                    </a>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteFile(f._id)}>
                      <i className="bi bi-trash-fill"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: ACTIVITY LOG */}
        <div className="col-lg-4">
          <div className="card-neo p-0 overflow-hidden">
            <div className="p-3 bg-dark text-white fw-bold font-monospace">ACTIVITY LOG</div>
            <form onSubmit={handlePostNote} className="p-3 bg-light border-bottom border-2 border-dark">
              <textarea
                className="form-control border-dark mb-2"
                rows="3"
                placeholder="TYPE NOTE HERE..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              ></textarea>
              <button type="submit" className="btn btn-sm btn-primary w-100">POST ENTRY &gt;&gt;</button>
            </form>
            <div className="p-3" style={{ maxHeight: '450px', overflowY: 'auto' }}>
              {notes.map((n) => (
                <div key={n._id} className="p-3 border border-2 border-dark rounded mb-2 bg-white">
                  <div className="d-flex justify-content-between border-bottom border-dark pb-1 mb-2 small">
                    <strong>{n.created_by?.full_name || 'System'}</strong>
                    <span className="text-muted">{new Date(n.created_at).toLocaleDateString()}</span>
                  </div>
                  <div dangerouslySetInnerHTML={{ __html: n.note }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODALS */}
      {modal && (
        <div className="neo-modal-overlay" onClick={() => setModal(null)}>
          <div className="neo-modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between border-bottom border-dark pb-2 mb-3">
              <h5 className="m-0 text-uppercase">{modal}</h5>
              <button className="btn-close" onClick={() => setModal(null)}></button>
            </div>

            {modal === 'task' && (
              <form onSubmit={handleCreateTask}>
                <input className="form-control border-dark mb-2" placeholder="Task Subject" required onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
                <input type="date" className="form-control border-dark mb-3" required onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
                <button type="submit" className="btn btn-primary w-100">SAVE TASK</button>
              </form>
            )}

            {modal === 'call' && (
              <form onSubmit={handleSaveCall}>
                <select className="form-select border-dark mb-2" onChange={(e) => setCallForm({ ...callForm, outcome: e.target.value })}>
                  <option value="Connected">Connected</option>
                  <option value="Voicemail">Left Voicemail</option>
                  <option value="No Answer">No Answer</option>
                </select>
                <textarea className="form-control border-dark mb-3" rows="3" placeholder="Call Summary..." required onChange={(e) => setCallForm({ ...callForm, notes: e.target.value })}></textarea>
                <button type="submit" className="btn btn-primary w-100">SAVE LOG</button>
              </form>
            )}

            {modal === 'email' && (
              <form onSubmit={handleSendEmail}>
                <select className="form-select border-dark mb-2" onChange={(e) => handleSelectTemplate(e.target.value)}>
                  <option value="">-- SELECT TEMPLATE --</option>
                  {templates.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
                <input className="form-control border-dark mb-2" placeholder="Subject" required value={emailForm.subject} onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })} />
                <textarea className="form-control border-dark mb-3" rows="6" placeholder="Email Body..." required value={emailForm.body} onChange={(e) => setEmailForm({ ...emailForm, body: e.target.value })}></textarea>
                <button type="submit" className="btn btn-primary w-100">TRANSMIT &gt;&gt;</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetails;