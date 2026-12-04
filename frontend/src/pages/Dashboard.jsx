import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import API from '../api/axios';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const BACKEND_URL = 'http://localhost:5000';

  // --- ROLE PRIORITY HIERARCHY (1st: Super Admin, 2nd: Admin, 3rd: Manager, 4th: Sales Rep) ---
  const isSuperAdmin = currentUser.role === 'super_admin'; // 1st Priority (Power 100)
  const isAdmin = currentUser.role === 'admin';            // 2nd Priority (Power 80)
  const isManager = currentUser.role === 'manager';        // 3rd Priority (Power 50)
  const isSalesRep = currentUser.role === 'sales_rep';     // 4th Priority (Power 10)
  const hasAdminAccess = isSuperAdmin || isAdmin;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data States
  const [stats, setStats] = useState({ totalCustomers: 0, totalRevenue: 0, totalProfit: 0, pendingTasks: 0 });
  const [dealsByStage, setDealsByStage] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [archivedItems, setArchivedItems] = useState({ customers: [], deals: [], products: [], tasks: [] });
  const [products, setProducts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [roles, setRoles] = useState([]);

  // Calendar & Drag-Drop States
  const [calDate, setCalDate] = useState(new Date());
  const [draggedDealId, setDraggedDealId] = useState(null);

  // Global Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ customers: [], deals: [], tasks: [], products: [] });

  // Modals State
  const [modalType, setModalType] = useState(null);
  const [formData, setFormData] = useState({});
  const [notesData, setNotesData] = useState({ related_to: '', related_id: '', list: [], text: '' });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [dashRes, custRes, dealRes, prodRes, taskRes, userRes, roleRes, archRes] = await Promise.all([
        API.get('/dashboard'),
        API.get('/customers'),
        API.get('/deals'),
        API.get('/products'),
        API.get('/tasks'),
        API.get('/extra/users'),
        API.get('/extra/roles'),
        API.get('/extra/archived-items'),
      ]);

      setStats(dashRes.data.stats);
      setDealsByStage(dashRes.data.dealsByStage || []);
      setCustomers(custRes.data);
      setDeals(dealRes.data);
      setProducts(prodRes.data);
      setTasks(taskRes.data);
      setTeam(userRes.data);
      setRoles(roleRes.data);
      setArchivedItems(archRes.data || { customers: [], deals: [], products: [], tasks: [] });
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSearch = async (e) => {
    if (e.key === 'Enter' && searchQuery.trim().length > 1) {
      setActiveTab('search');
      const res = await API.get(`/extra/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResults(res.data);
    }
  };

  // Create & Edit Form Submissions
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'customer') await API.post('/customers', formData);
      if (modalType === 'editCustomer') await API.put(`/customers/${formData._id}`, formData);
      if (modalType === 'deal') await API.post('/deals', formData);
      if (modalType === 'product') await API.post('/products', formData);
      if (modalType === 'editProduct') await API.put(`/products/${formData._id}`, formData);
      if (modalType === 'task') await API.post('/tasks', formData);
      if (modalType === 'editTask') await API.put(`/tasks/${formData._id}`, formData);
      if (modalType === 'user') await API.post('/auth/register', formData);
      if (modalType === 'role') await API.post('/extra/roles', formData);
      if (modalType === 'editRole') await API.put(`/extra/roles/${formData._id}`, formData);
      if (modalType === 'userRole') await API.put(`/extra/users/${formData._id}/role`, { role: formData.role });

      setModalType(null);
      setFormData({});
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving record');
    }
  };

  const handleDelete = async (endpoint, id) => {
    if (!window.confirm('CONFIRM DELETE?')) return;
    try {
      if (endpoint === 'users') await API.delete(`/extra/users/${id}`);
      else if (endpoint === 'roles') await API.delete(`/extra/roles/${id}`);
      else await API.delete(`/${endpoint}/${id}`);
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Permission Denied');
    }
  };

  const handleRestoreItem = async (type, id) => {
    await API.put(`/extra/restore/${type}/${id}`);
    fetchAllData();
  };

  const handleToggleRole = async (role) => {
    try {
      await API.put(`/extra/roles/${role._id}`, { is_active: !role.is_active });
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Super Admin Only');
    }
  };

  const handleStageChange = async (dealId, newStage) => {
    await API.put(`/deals/${dealId}`, { stage: newStage });
    fetchAllData();
  };

  const openNotesModal = async (related_to, related_id) => {
    const res = await API.get(`/notes/${related_to}/${related_id}`);
    setNotesData({ related_to, related_id, list: res.data, text: '' });
    setModalType('notes');
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!notesData.text.trim()) return;
    const res = await API.post('/notes', {
      related_to: notesData.related_to,
      related_id: notesData.related_id,
      note: notesData.text,
    });
    setNotesData({ ...notesData, list: [res.data, ...notesData.list], text: '' });
  };

  // CSV Export Helper
  const exportCSV = (type) => {
    const rows = type === 'customers' ? customers : deals;
    if (!rows.length) return alert('No data to export');
    const headers = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object');
    const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? '')).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${type}.csv`;
    a.click();
  };

  // Calendar Helper
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calDays = Array.from({ length: firstDay + daysInMonth }, (_, i) => (i < firstDay ? null : i - firstDay + 1));

  // Charts Data
  const doughnutData = {
    labels: dealsByStage.map((s) => s._id),
    datasets: [{ data: dealsByStage.map((s) => s.count), backgroundColor: ['#000', '#666', '#ccc', '#b084fc', '#fff'], borderColor: '#000', borderWidth: 3 }],
  };

  const lineData = {
    labels: dealsByStage.map((s) => s._id),
    datasets: [{ label: 'REVENUE ($)', data: dealsByStage.map((s) => s.totalValue), borderColor: '#000', backgroundColor: '#000', borderWidth: 3, pointRadius: 5 }],
  };

  return (
    <div className="crm-layout">
      {/* SIDEBAR (Strict Role Priority Menu) */}
      <div className={`crm-sidebar ${sidebarOpen ? 'active' : ''}`}>
        <h4>
          <i className="bi bi-box-seam-fill"></i> FrequentCRM
          <i className="bi bi-x-lg d-lg-none ms-auto" style={{ cursor: 'pointer' }} onClick={() => setSidebarOpen(false)}></i>
        </h4>

        {[
          { id: 'dashboard', icon: 'bi-grid-fill', label: 'Dashboard' },
          { id: 'customers', icon: 'bi-people-fill', label: 'Customers' },
          { id: 'sales', icon: 'bi-bar-chart-fill', label: 'Pipeline' },
          { id: 'products', icon: 'bi-box-fill', label: 'Products' },
          { id: 'tasks', icon: 'bi-check-square-fill', label: 'Tasks' },
          { id: 'calendar', icon: 'bi-calendar-event-fill', label: 'Calendar' },
          ...(!isSalesRep ? [{ id: 'team', icon: 'bi-person-badge-fill', label: 'Team' }] : []),
          ...(isSuperAdmin ? [{ id: 'roles', icon: 'bi-shield-fill', label: 'Roles' }] : []),
          ...(hasAdminAccess ? [{ id: 'archive', icon: 'bi-archive-fill', label: 'Archive' }] : []),
        ].map((item) => (
          <div
            key={item.id}
            className={`crm-nav-link ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(item.id);
              setSidebarOpen(false);
            }}
          >
            <i className={`bi ${item.icon}`}></i> {item.label}
          </div>
        ))}

        <div className="mt-auto p-3">
          <button onClick={handleLogout} className="btn btn-outline-primary w-100">LOGOUT</button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="crm-main">
        {/* TOP BAR */}
        <div className="top-bar">
          <div className="d-flex align-items-center">
            <button className="btn btn-sm d-lg-none me-3" onClick={() => setSidebarOpen(true)}>
              <i className="bi bi-list fs-4"></i>
            </button>
            <h2 className="m-0 fs-4">{activeTab === 'sales' ? 'SALES' : activeTab.toUpperCase()}</h2>
          </div>

          <div className="search-container">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3"></i>
            <input
              type="text"
              className="search-input ps-5"
              placeholder="Search database..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyUp={handleSearch}
            />
          </div>

          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-outline-primary position-relative px-2 py-1" onClick={() => setActiveTab('tasks')}>
              <i className="bi bi-bell-fill"></i>
              {stats.pendingTasks > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger text-white border-0">
                  {stats.pendingTasks}
                </span>
              )}
            </button>

            <Link to="/profile" className="text-decoration-none text-dark d-flex align-items-center gap-2">
              {currentUser.avatar ? (
                <img src={`${BACKEND_URL}/${currentUser.avatar}`} alt="User" className="rounded-circle border border-2 border-dark" style={{ width: '38px', height: '38px', objectFit: 'cover' }} />
              ) : (
                <div className="d-flex align-items-center justify-content-center border border-2 border-dark bg-white rounded-circle" style={{ width: '38px', height: '38px', fontWeight: 700 }}>
                  {currentUser.full_name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="d-none d-md-block">
                <div className="fw-bold small lh-1">{currentUser.full_name}</div>
                <small className="text-muted" style={{ fontSize: '0.65rem' }}>
                  {currentUser.role?.replace('_', ' ').toUpperCase()}
                </small>
              </div>
            </Link>
          </div>
        </div>

        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="row mb-4">
              <div className="col-md-6">
                <div className="card-neo card-hover" onClick={() => setActiveTab('customers')}>
                  <div className="text-muted fw-bold small">TOTAL CUSTOMERS</div>
                  <div className="stat-value">{stats.totalCustomers}</div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card-neo card-hover" onClick={() => setActiveTab('sales')}>
                  <div className="text-muted fw-bold small">REVENUE (CLOSED)</div>
                  <div className="stat-value text-success">${stats.totalRevenue?.toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-lg-8 mb-4">
                <div className="card-neo h-100">
                  <h5 className="mb-4">Revenue Trend</h5>
                  <div style={{ height: '280px' }}><Line data={lineData} options={{ responsive: true, maintainAspectRatio: false }} /></div>
                </div>
              </div>
              <div className="col-lg-4 mb-4">
                <div className="card-neo h-100">
                  <h5 className="mb-4">Pipeline Ratio</h5>
                  <div style={{ height: '280px' }}><Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} /></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. GLOBAL SEARCH */}
        {activeTab === 'search' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4><i className="bi bi-search me-2"></i>RESULTS FOR: <span className="border border-dark px-2 bg-light text-primary">{searchQuery.toUpperCase()}</span></h4>
              <button className="btn btn-sm btn-outline-danger" onClick={() => { setSearchQuery(''); setActiveTab('dashboard'); }}>CLEAR & EXIT</button>
            </div>
            <div className="row g-4">
              <div className="col-md-6">
                <div className="card-neo h-100">
                  <h5 className="border-bottom border-dark pb-2 mb-3">CUSTOMERS</h5>
                  {searchResults.customers.length === 0 ? <p className="text-muted small">No matches found.</p> : searchResults.customers.map((c) => (
                    <div key={c._id} className="p-2 border border-dark mb-2 bg-light rounded d-flex justify-content-between align-items-center">
                      <div><b>{c.first_name} {c.last_name}</b><div className="small text-muted">{c.company}</div></div>
                      <Link to={`/customer/${c._id}`} className="btn btn-sm btn-dark">VIEW</Link>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <div className="card-neo h-100">
                  <h5 className="border-bottom border-dark pb-2 mb-3">DEALS</h5>
                  {searchResults.deals.length === 0 ? <p className="text-muted small">No matches found.</p> : searchResults.deals.map((d) => (
                    <div key={d._id} className="p-2 border border-dark mb-2 bg-light rounded d-flex justify-content-between align-items-center">
                      <div><b>{d.title}</b><div><span className="badge bg-white text-dark border border-dark">{d.stage}</span></div></div>
                      <span className="fw-bold text-success">${d.value?.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <div className="card-neo h-100">
                  <h5 className="border-bottom border-dark pb-2 mb-3">TASKS</h5>
                  {searchResults.tasks.length === 0 ? <p className="text-muted small">No matches found.</p> : searchResults.tasks.map((t) => (
                    <div key={t._id} className="p-2 border border-dark mb-2 bg-light rounded d-flex justify-content-between align-items-center">
                      <div><b>{t.title}</b><div className="small text-muted">Due: {t.due_date?.slice(0, 10)}</div></div>
                      <span className="badge bg-warning text-dark border border-dark">{t.status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <div className="card-neo h-100">
                  <h5 className="border-bottom border-dark pb-2 mb-3">PRODUCTS</h5>
                  {searchResults.products.length === 0 ? <p className="text-muted small">No matches found.</p> : searchResults.products.map((p) => (
                    <div key={p._id} className="p-2 border border-dark mb-2 bg-light rounded d-flex justify-content-between">
                      <b>{p.name}</b><b>${p.price}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. CUSTOMERS */}
        {activeTab === 'customers' && (
          <div>
            <div className="d-flex justify-content-end mb-3 gap-2">
              <button className="btn btn-outline-primary" onClick={() => setModalType('webform')}><i className="bi bi-code-slash"></i> FORM</button>
              <button className="btn btn-outline-primary" onClick={() => exportCSV('customers')}>CSV</button>
              <button className="btn btn-primary" onClick={() => { setFormData({ status: 'Lead' }); setModalType('customer'); }}>NEW CUSTOMER</button>
            </div>
            <div className="card-neo p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Score</th><th>Status</th><th>Owner</th><th>Action</th></tr></thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c._id}>
                        <td><Link to={`/customer/${c._id}`} className="fw-bold text-dark text-decoration-none">{c.first_name} {c.last_name}</Link></td>
                        <td>{c.company || '-'}</td>
                        <td>{c.email}</td>
                        <td><span className={`badge ${c.score > 50 ? 'bg-success' : 'bg-warning'} border border-dark text-dark`}>{c.score || 0}</span></td>
                        <td><span className="badge bg-white text-dark border border-dark">{c.status}</span></td>
                        <td className="small text-muted">{c.assigned_to?.full_name || '-'}</td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setFormData(c); setModalType('editCustomer'); }}><i className="bi bi-pencil-fill"></i></button>
                            <button className="btn btn-sm btn-outline-primary" onClick={() => openNotesModal('Customer', c._id)}><i className="bi bi-chat-fill"></i></button>
                            {!isSalesRep && (
                              <button className="btn btn-sm btn-outline-primary text-danger" onClick={() => handleDelete('customers', c._id)}>X</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. PIPELINE (Drag & Drop Only + Added By User) */}
        {activeTab === 'sales' && (
          <div>
            <div className="d-flex justify-content-end mb-3 gap-2">
              <button className="btn btn-outline-primary" onClick={() => exportCSV('deals')}>EXPORT</button>
              <button className="btn btn-primary" onClick={() => { setFormData({ stage: 'Lead' }); setModalType('deal'); }}>NEW DEAL</button>
            </div>
            <div className="row">
              {['Lead', 'Proposal', 'Negotiation', 'Closed'].map((stage) => {
                const stageDeals = deals.filter((d) => d.stage === stage);
                const total = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);
                return (
                  <div
                    key={stage}
                    className="col-12 col-md-6 col-xl-3 mb-3"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={async (e) => {
                      e.preventDefault();
                      if (draggedDealId) {
                        await handleStageChange(draggedDealId, stage);
                        setDraggedDealId(null);
                      }
                    }}
                  >
                    <h6 className="text-uppercase fw-bold border-bottom border-dark pb-2 mb-2">{stage}</h6>
                    <div className="d-flex justify-content-between small fw-bold mb-2">
                      <span>{stageDeals.length} DEALS</span><span>${total.toLocaleString()}</span>
                    </div>
                    <div className="pipeline-col">
                      {stageDeals.map((deal) => (
                        <div
                          key={deal._id}
                          draggable
                          onDragStart={() => setDraggedDealId(deal._id)}
                          onDragEnd={() => setDraggedDealId(null)}
                          className="pipeline-card"
                          style={{ cursor: 'grab', opacity: draggedDealId === deal._id ? 0.5 : 1 }}
                        >
                          {!isSalesRep && (
                            <i
                              className="bi bi-x-lg float-end text-danger"
                              style={{ cursor: 'pointer' }}
                              onClick={() => handleDelete('deals', deal._id)}
                            ></i>
                          )}
                          <div className="fw-bold text-uppercase pe-3">{deal.title}</div>
                          <div className="text-success fw-bold mt-1 fs-5">${deal.value?.toLocaleString()}</div>
                          <div className="small text-muted mt-1">
                            <i className="bi bi-person-plus-fill me-1"></i> Added by: <b>{deal.created_by?.full_name || 'System'}</b>
                          </div>
                          <div className="d-flex justify-content-between mt-2 pt-2 border-top border-dark">
                            <small className="text-muted"><i className="bi bi-person-fill"></i> {deal.customer_id?.company || 'Unknown'}</small>
                            <small className="text-primary fw-bold" style={{ cursor: 'pointer' }} onClick={() => openNotesModal('Deal', deal._id)}>NOTES</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. PRODUCTS */}
        {activeTab === 'products' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4>CATALOG</h4>
              <button className="btn btn-primary" onClick={() => { setFormData({ type: 'Service' }); setModalType('product'); }}>ADD ITEM</button>
            </div>
            <div className="card-neo p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead><tr><th>Name</th><th>Type</th><th>Price</th><th>Desc</th><th>Action</th></tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td className="fw-bold">{p.name}</td>
                        <td><span className="badge bg-white text-dark border border-dark">{p.type}</span></td>
                        <td className="text-success fw-bold">${Number(p.price).toFixed(2)}</td>
                        <td>{p.description || '-'}</td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setFormData(p); setModalType('editProduct'); }}><i className="bi bi-pencil-fill"></i></button>
                            {!isSalesRep && (
                              <button className="btn btn-sm btn-outline-primary text-danger" onClick={() => handleDelete('products', p._id)}>X</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. TASKS */}
        {activeTab === 'tasks' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4>TASKS</h4>
              <button className="btn btn-primary" onClick={() => { setFormData({}); setModalType('task'); }}>NEW TASK</button>
            </div>
            <div className="card-neo p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead><tr><th>Task</th><th>Due</th><th>Owner</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {tasks.map((t) => (
                      <tr key={t._id}>
                        <td>
                          <div className="fw-bold">{t.title}</div>
                          <small className="text-muted">{t.description}</small>
                        </td>
                        <td>{t.due_date ? t.due_date.slice(0, 10) : '-'}</td>
                        <td>{t.assigned_to?.full_name || '-'}</td>
                        <td><span className="badge bg-white text-dark border border-dark">{t.status.toUpperCase()}</span></td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => alert(`TASK: ${t.title}\nDESC: ${t.description || 'None'}\nSTATUS: ${t.status}`)}><i className="bi bi-eye-fill"></i></button>
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setFormData({ ...t, due_date: t.due_date?.slice(0, 10), assigned_to: t.assigned_to?._id }); setModalType('editTask'); }}><i className="bi bi-pencil-fill"></i></button>
                            {!isSalesRep && (
                              <button className="btn btn-sm btn-outline-primary text-danger" onClick={() => handleDelete('tasks', t._id)}><i className="bi bi-trash-fill"></i></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 7. CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="card-neo">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-dark" onClick={() => setCalDate(new Date(year, month - 1, 1))}>&lt;</button>
                <button className="btn btn-sm btn-dark" onClick={() => setCalDate(new Date(year, month + 1, 1))}>&gt;</button>
                <button className="btn btn-sm btn-outline-dark" onClick={() => setCalDate(new Date())}>TODAY</button>
              </div>
              <h4 className="m-0">{calDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h4>
              <span className="badge bg-dark text-white px-3 py-2">MONTH</span>
            </div>

            <div className="table-responsive">
              <table className="table table-bordered border-dark mb-0" style={{ tableLayout: 'fixed' }}>
                <thead>
                  <tr className="text-center">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <th key={d}>{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.ceil(calDays.length / 7) }).map((_, weekIdx) => (
                    <tr key={weekIdx} style={{ height: '100px' }}>
                      {calDays.slice(weekIdx * 7, weekIdx * 7 + 7).map((day, dIdx) => {
                        const dateStr = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';
                        const dayTasks = day ? tasks.filter((t) => t.due_date && t.due_date.startsWith(dateStr)) : [];
                        return (
                          <td key={dIdx} className="align-top p-2">
                            {day && (
                              <>
                                <div className="text-end small fw-bold text-primary mb-1">{day}</div>
                                {dayTasks.map((t) => (
                                  <div key={t._id} className="border border-dark bg-light px-1 py-0 small text-truncate mb-1" style={{ fontSize: '0.75rem' }}>
                                    {t.title}
                                  </div>
                                ))}
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. TEAM ROSTER (Strict Hierarchy Controls) */}
        {activeTab === 'team' && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4>TEAM ROSTER</h4>
              <button className="btn btn-outline-primary" onClick={() => { setFormData({ role: 'sales_rep' }); setModalType('user'); }}>
                <i className="bi bi-person-plus-fill me-1"></i> ADD MEMBER
              </button>
            </div>
            <div className="row">
              {team.map((u) => {
                const canManageUser =
                  u._id !== currentUser.id &&
                  (isSuperAdmin ||
                    (isAdmin && (u.role === 'manager' || u.role === 'sales_rep')) ||
                    (isManager && u.role === 'sales_rep'));

                return (
                  <div key={u._id} className="col-md-4 mb-4">
                    <div className="card-neo text-center p-4 h-100">
                      <div className="mx-auto mb-3 d-flex align-items-center justify-content-center border border-2 border-dark bg-white rounded-circle overflow-hidden" style={{ width: '75px', height: '75px', fontSize: '1.4rem', fontWeight: 700 }}>
                        {u.avatar ? <img src={`${BACKEND_URL}/${u.avatar}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.full_name?.slice(0, 2).toUpperCase()}
                      </div>
                      <h5 className="fw-bold text-uppercase mb-1">{u.full_name}</h5>
                      <div className="text-muted small mb-2">{u.email}</div>
                      <div className="mb-3">
                        <span
                          className={`badge ${
                            u.role === 'super_admin'
                              ? 'bg-danger text-white'
                              : u.role === 'admin'
                              ? 'bg-dark text-white'
                              : u.role === 'manager'
                              ? 'bg-warning text-dark'
                              : 'bg-white text-dark'
                          } border border-dark px-3 py-1`}
                        >
                          {u.role?.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>

                      {canManageUser && (
                        <div className="d-flex gap-2 mt-3">
                          {hasAdminAccess && (
                            <button className="btn btn-sm btn-outline-primary w-50" onClick={() => { setFormData(u); setModalType('userRole'); }}>
                              <i className="bi bi-shield-lock me-1"></i> ROLE
                            </button>
                          )}
                          <button
                            className={`btn btn-sm btn-outline-primary text-danger ${hasAdminAccess ? 'w-50' : 'w-100'}`}
                            onClick={() => handleDelete('users', u._id)}
                          >
                            REMOVE ACCESS
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 9. ROLES MANAGEMENT (1st Priority: Super Admin Only) */}
        {activeTab === 'roles' && isSuperAdmin && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4><i className="bi bi-shield-fill me-2"></i>SYSTEM ROLES</h4>
              <button className="btn btn-primary" onClick={() => { setFormData({ power: 70 }); setModalType('role'); }}>NEW ROLE</button>
            </div>
            <div className="card-neo p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Role Name</th><th>System Key</th><th>Status</th><th>Modification</th></tr></thead>
                  <tbody>
                    {roles.map((r) => (
                      <tr key={r._id}>
                        <td className="fw-bold">{r.name}</td>
                        <td><span className="badge bg-white text-dark border border-dark">Power: {r.power}</span></td>
                        <td>
                          <div className="form-check form-switch">
                            <input className="form-check-input" type="checkbox" checked={r.is_active} onChange={() => handleToggleRole(r)} />
                          </div>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button className="btn btn-sm btn-outline-primary" onClick={() => { setFormData(r); setModalType('editRole'); }}>EDIT</button>
                            {r.power < 100 && (
                              <button className="btn btn-sm btn-outline-primary text-danger" onClick={() => handleDelete('roles', r._id)}>DELETE</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 10. ARCHIVE & RESTORE (Customers, Deals, Products & Tasks) */}
        {activeTab === 'archive' && hasAdminAccess && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4><i className="bi bi-trash3 me-2"></i>SYSTEM ARCHIVE</h4>
              <span className="badge bg-warning text-dark border border-dark px-3 py-2 fw-bold">ADMIN ACCESS ONLY</span>
            </div>

            {/* ARCHIVED CUSTOMERS */}
            <h6 className="fw-bold mb-2">ARCHIVED CUSTOMERS</h6>
            <div className="card-neo p-0 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Archived Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {(archivedItems.customers || []).length === 0 ? (
                      <tr><td colSpan="5" className="text-center text-muted py-3">NO ARCHIVED CUSTOMERS</td></tr>
                    ) : archivedItems.customers.map((c) => (
                      <tr key={c._id}>
                        <td className="fw-bold">{c.first_name} {c.last_name}</td>
                        <td>{c.company || '-'}</td>
                        <td>{c.email}</td>
                        <td className="small text-muted">{new Date(c.deleted_at).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-sm bg-success text-white fw-bold" onClick={() => handleRestoreItem('customers', c._id)}>
                            <i className="bi bi-arrow-counterclockwise me-1"></i> RESTORE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ARCHIVED DEALS */}
            <h6 className="fw-bold mb-2">ARCHIVED DEALS</h6>
            <div className="card-neo p-0 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Deal Title</th><th>Value</th><th>Client</th><th>Archived Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {(archivedItems.deals || []).length === 0 ? (
                      <tr><td colSpan="5" className="text-center text-muted py-3">NO ARCHIVED DEALS</td></tr>
                    ) : archivedItems.deals.map((d) => (
                      <tr key={d._id}>
                        <td><div className="fw-bold">{d.title}</div><small className="text-muted">{d.stage}</small></td>
                        <td>${d.value?.toLocaleString()}</td>
                        <td>{d.customer_id?.company || 'Unknown'}</td>
                        <td className="small text-muted">{new Date(d.deleted_at).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-sm bg-success text-white fw-bold" onClick={() => handleRestoreItem('deals', d._id)}>
                            <i className="bi bi-arrow-counterclockwise me-1"></i> RESTORE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ARCHIVED PRODUCTS */}
            <h6 className="fw-bold mb-2">ARCHIVED PRODUCTS</h6>
            <div className="card-neo p-0 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Product Name</th><th>Type</th><th>Price</th><th>Archived Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {(archivedItems.products || []).length === 0 ? (
                      <tr><td colSpan="5" className="text-center text-muted py-3">NO ARCHIVED PRODUCTS</td></tr>
                    ) : archivedItems.products.map((p) => (
                      <tr key={p._id}>
                        <td className="fw-bold">{p.name}</td>
                        <td>{p.type}</td>
                        <td className="text-success fw-bold">${Number(p.price).toFixed(2)}</td>
                        <td className="small text-muted">{new Date(p.deleted_at).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-sm bg-success text-white fw-bold" onClick={() => handleRestoreItem('products', p._id)}>
                            <i className="bi bi-arrow-counterclockwise me-1"></i> RESTORE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ARCHIVED TASKS */}
            <h6 className="fw-bold mb-2">ARCHIVED TASKS</h6>
            <div className="card-neo p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead><tr><th>Task Subject</th><th>Owner</th><th>Due Date</th><th>Archived Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {(archivedItems.tasks || []).length === 0 ? (
                      <tr><td colSpan="5" className="text-center text-muted py-3">NO ARCHIVED TASKS</td></tr>
                    ) : archivedItems.tasks.map((t) => (
                      <tr key={t._id}>
                        <td className="fw-bold">{t.title}</td>
                        <td>{t.assigned_to?.full_name || '-'}</td>
                        <td>{t.due_date ? t.due_date.slice(0, 10) : '-'}</td>
                        <td className="small text-muted">{new Date(t.deleted_at).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-sm bg-success text-white fw-bold" onClick={() => handleRestoreItem('tasks', t._id)}>
                            <i className="bi bi-arrow-counterclockwise me-1"></i> RESTORE
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      {modalType && (
        <div className="neo-modal-overlay" onClick={() => setModalType(null)}>
          <div className="neo-modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center border-bottom border-dark pb-2 mb-3">
              <h5 className="m-0 text-uppercase">{modalType.replace(/([A-Z])/g, ' $1')}</h5>
              <button className="btn-close" onClick={() => setModalType(null)}></button>
            </div>

            {modalType === 'webform' ? (
              <div>
                <p className="small fw-bold">COPY THIS WEB-TO-LEAD CODE:</p>
                <textarea className="form-control border-dark bg-light" rows="6" readOnly value={`<form action="http://localhost:5000/api/public/lead" method="POST">\n  <input type="hidden" name="api_key" value="crm_secret_key_123" />\n  <input name="first_name" placeholder="First Name" required />\n  <input name="last_name" placeholder="Last Name" required />\n  <input name="email" type="email" placeholder="Email" required />\n  <button type="submit">Submit</button>\n</form>`} />
              </div>
            ) : modalType === 'notes' ? (
              <div>
                <div className="border border-dark p-2 mb-3" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {notesData.list.length === 0 && <p className="text-muted text-center m-0">NO NOTES</p>}
                  {notesData.list.map((n) => (
                    <div key={n._id} className="border-bottom py-2">
                      <div dangerouslySetInnerHTML={{ __html: n.note }} />
                      <small className="text-muted">{n.created_by?.full_name} • {new Date(n.created_at).toLocaleString()}</small>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddNote} className="d-flex gap-2">
                  <input type="text" className="form-control border-dark" placeholder="Type a note..." value={notesData.text} onChange={(e) => setNotesData({ ...notesData, text: e.target.value })} required />
                  <button type="submit" className="btn btn-primary">SEND</button>
                </form>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit}>
                {(modalType === 'customer' || modalType === 'editCustomer') && (
                  <>
                    <div className="row mb-2">
                      <div className="col"><input className="form-control border-dark" placeholder="First Name" required value={formData.first_name || ''} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} /></div>
                      <div className="col"><input className="form-control border-dark" placeholder="Last Name" required value={formData.last_name || ''} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} /></div>
                    </div>
                    <input type="email" className="form-control border-dark mb-2" placeholder="Email" required value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    <input className="form-control border-dark mb-2" placeholder="Company" value={formData.company || ''} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
                    <input type="number" className="form-control border-dark mb-2" placeholder="Est. Value ($)" value={formData.potential_value || ''} onChange={(e) => setFormData({ ...formData, potential_value: e.target.value })} />
                    <select className="form-select border-dark mb-2" value={formData.status || 'Lead'} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                      <option value="Lead">Lead</option><option value="Active">Active</option><option value="Inactive">Inactive</option>
                    </select>
                    <input className="form-control border-dark mb-3" placeholder="Source (e.g. Website)" value={formData.source || ''} onChange={(e) => setFormData({ ...formData, source: e.target.value })} />
                  </>
                )}

                {modalType === 'deal' && (
                  <>
                    <select className="form-select border-dark mb-2" required onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}>
                      <option value="">SELECT CLIENT...</option>
                      {customers.map((c) => <option key={c._id} value={c._id}>{c.first_name} {c.last_name} ({c.company})</option>)}
                    </select>
                    <input className="form-control border-dark mb-2" placeholder="Deal Title" required value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                    <input type="number" className="form-control border-dark mb-2" placeholder="Value ($)" required value={formData.value || ''} onChange={(e) => setFormData({ ...formData, value: e.target.value })} />
                    <div className="row mb-3">
                      <div className="col">
                        <select className="form-select border-dark" value={formData.stage || 'Lead'} onChange={(e) => setFormData({ ...formData, stage: e.target.value })}>
                          <option value="Lead">Lead</option><option value="Proposal">Proposal</option><option value="Negotiation">Negotiation</option><option value="Closed">Closed</option>
                        </select>
                      </div>
                      <div className="col"><input type="date" className="form-control border-dark" value={formData.due_date || ''} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} /></div>
                    </div>
                  </>
                )}

                {(modalType === 'product' || modalType === 'editProduct') && (
                  <>
                    <input className="form-control border-dark mb-2" placeholder="Name" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    <div className="row mb-2">
                      <div className="col">
                        <select className="form-select border-dark" value={formData.type || 'Service'} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                          <option value="Service">Service</option><option value="Product">Product</option>
                        </select>
                      </div>
                      <div className="col"><input type="number" className="form-control border-dark" placeholder="Price" required value={formData.price || ''} onChange={(e) => setFormData({ ...formData, price: e.target.value })} /></div>
                      <div className="col"><input type="number" className="form-control border-dark" placeholder="Cost" value={formData.cost || ''} onChange={(e) => setFormData({ ...formData, cost: e.target.value })} /></div>
                    </div>
                    <textarea className="form-control border-dark mb-3" placeholder="Description" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
                  </>
                )}

                {(modalType === 'task' || modalType === 'editTask') && (
                  <>
                    <input className="form-control border-dark mb-2" placeholder="Subject" required value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                    <textarea className="form-control border-dark mb-2" placeholder="Description" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
                    <div className="row mb-3">
                      <div className="col"><input type="date" className="form-control border-dark" required value={formData.due_date || ''} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} /></div>
                      <div className="col">
                        <select className="form-select border-dark" value={formData.assigned_to || ''} onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}>
                          <option value="">Assign To</option>
                          {team.map((u) => <option key={u._id} value={u._id}>{u.full_name}</option>)}
                        </select>
                      </div>
                    </div>
                    {modalType === 'editTask' && (
                      <select className="form-select border-dark mb-3" value={formData.status || 'Pending'} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                        <option value="Pending">PENDING</option><option value="In Progress">IN PROGRESS</option><option value="Completed">COMPLETED</option>
                      </select>
                    )}
                  </>
                )}

                {modalType === 'user' && (
                  <>
                    <input className="form-control border-dark mb-2" placeholder="Full Name" required onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} />
                    <input type="email" className="form-control border-dark mb-2" placeholder="Email" required onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    <input type="password" className="form-control border-dark mb-2" placeholder="Password" required onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                    <label className="small fw-bold mb-1">ASSIGN PRIORITY ROLE</label>
                    <select className="form-select border-dark mb-3" onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                      <option value="sales_rep">Sales Rep (4th Priority - Power: 10)</option>
                      <option value="manager">Manager (3rd Priority - Power: 50)</option>
                      {hasAdminAccess && <option value="admin">Admin (2nd Priority - Power: 80)</option>}
                      {isSuperAdmin && <option value="super_admin">Super Admin (1st Priority - Power: 100)</option>}
                    </select>
                  </>
                )}

                {modalType === 'userRole' && (
                  <>
                    <label className="small fw-bold mb-1">SELECT PRIORITY LEVEL</label>
                    <select className="form-select border-dark mb-3" value={formData.role || 'sales_rep'} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                      {isSuperAdmin && <option value="super_admin">1. Super Admin (Power: 100)</option>}
                      {hasAdminAccess && <option value="admin">2. Admin (Power: 80)</option>}
                      <option value="manager">3. Manager (Power: 50)</option>
                      <option value="sales_rep">4. Sales Rep (Power: 10)</option>
                    </select>
                  </>
                )}

                {(modalType === 'role' || modalType === 'editRole') && (
                  <>
                    <label className="small fw-bold mb-1">ROLE NAME</label>
                    <input className="form-control border-dark mb-3" placeholder="e.g. Supervisor" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    <label className="small fw-bold mb-1">AUTHORITY LEVEL (POWER)</label>
                    <select className="form-select border-dark mb-3" value={formData.power || 70} onChange={(e) => setFormData({ ...formData, power: Number(e.target.value) })}>
                      <option value={90}>90 (Below Super Admin)</option>
                      <option value={70}>70 (Below Admin)</option>
                      <option value={40}>40 (Below Manager)</option>
                      <option value={10}>10 (Sales Rep Level)</option>
                    </select>
                  </>
                )}

                <button type="submit" className="btn btn-primary w-100">SAVE</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;