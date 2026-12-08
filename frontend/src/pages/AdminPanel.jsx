import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { EmptyParcelsVector } from '../components/VectorArt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminPanel() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [financials, setFinancials] = useState(null);
  const [agentStats, setAgentStats] = useState([]);
  const [users, setUsers] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);

  // Add Agent form
  const [agentName, setAgentName] = useState('');
  const [agentEmail, setAgentEmail] = useState('');
  const [agentPhone, setAgentPhone] = useState('');
  const [agentPassword, setAgentPassword] = useState('');
  const [creatingAgent, setCreatingAgent] = useState(false);

  // Add Hub form
  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');
  const [creatingHub, setCreatingHub] = useState(false);

  // Password reset state per user
  const [passwordInputs, setPasswordInputs] = useState({});
  const [busyId, setBusyId] = useState(null);

  // Parcel & User filters
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [parcelStatusFilter, setParcelStatusFilter] = useState('All');
  const [parcelSearch, setParcelSearch] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/admin/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/v1/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (analyticsRes.status === 401 || usersRes.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const analyticsData = await analyticsRes.json();
      const usersData = await usersRes.json();

      if (!analyticsRes.ok) throw new Error(analyticsData.message || 'Failed to load analytics');
      if (!usersRes.ok) throw new Error(usersData.message || 'Failed to load users');

      setFinancials(analyticsData.financials);
      setAgentStats(analyticsData.agentStats || []);
      setHubs(analyticsData.hubs || []);
      setParcels(analyticsData.parcels || []);
      setUsers(usersData.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    if (role === 'admin') {
      loadAdminData();
    }
  }, [role, loadAdminData]);

  if (role !== 'admin') {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    setCreatingAgent(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/admin/agents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: agentName,
          email: agentEmail,
          phone: agentPhone,
          password: agentPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not create agent.');

      setFeedback(`Added new delivery agent: ${data.user.name} (${data.user.email})`);
      setAgentName('');
      setAgentEmail('');
      setAgentPhone('');
      setAgentPassword('');
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingAgent(false);
    }
  };

  const handleRemoveUser = async (userId) => {
    setFeedback('');
    setError('');
    setBusyId(userId);
    try {
      const res = await fetch(`${API_URL}/api/v1/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not remove user.');
      setFeedback(data.message);
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleResetPassword = async (userId) => {
    const newPassword = passwordInputs[userId];
    if (!newPassword || newPassword.length < 6) {
      setError('Enter a new password of at least 6 characters.');
      return;
    }
    setFeedback('');
    setError('');
    setBusyId(userId);
    try {
      const res = await fetch(`${API_URL}/api/v1/admin/users/${userId}/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Password reset failed.');
      setFeedback(data.message);
      setPasswordInputs((prev) => ({ ...prev, [userId]: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateHub = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    setCreatingHub(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: hubName,
          city: hubCity,
          pincode: hubPincode,
          isOperational: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not add location.');
      setFeedback(`Added new hub location: ${data.hub.name} (${data.hub.city})`);
      setHubName('');
      setHubCity('');
      setHubPincode('');
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingHub(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setFeedback('');
    setBusyId(hubId);
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
        setFeedback(
          `Hub ${data.hub.name} is now ${data.hub.isOperational ? 'Online' : 'Offline'}.`
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers =
    userRoleFilter === 'All' ? users : users.filter((u) => u.role === userRoleFilter);

  const query = parcelSearch.trim().toLowerCase();
  const filteredParcels = parcels.filter((p) => {
    const matchStatus = parcelStatusFilter === 'All' || p.status === parcelStatusFilter;
    const matchQuery =
      !query ||
      p.trackingId.toLowerCase().includes(query) ||
      p.destinationCity.toLowerCase().includes(query) ||
      (p.customerId?.name || '').toLowerCase().includes(query);
    return matchStatus && matchQuery;
  });

  const expressShare =
    financials && financials.totalRevenue > 0
      ? Math.round((financials.expressRevenue / financials.totalRevenue) * 100)
      : 0;

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Command Center</h1>
          <p className="page-subtitle">
            Manage agents, customer credentials, hub locations, financials, and system-wide shipments.
          </p>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={loadAdminData}>
          Refresh Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="tabs" style={{ gridTemplateColumns: 'repeat(4, minmax(120px, 1fr))', overflowX: 'auto' }}>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Financials &amp; Agents
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users &amp; Credentials
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'hubs' ? 'active' : ''}`}
          onClick={() => setActiveTab('hubs')}
        >
          Locations &amp; Hubs
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'parcels' ? 'active' : ''}`}
          onClick={() => setActiveTab('parcels')}
        >
          All Parcels ({parcels.length})
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      {loading ? (
        <div className="skeleton-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : (
        <>
          {/* TAB 1: FINANCIALS & AGENT PERFORMANCE */}
          {activeTab === 'overview' && financials && (
            <div className="animate-in">
              <div className="stats-strip">
                <div className="stat-pill">
                  <span className="stat-label">Net Revenue</span>
                  <span className="stat-value mono" style={{ color: 'var(--primary)' }}>
                    ₹{financials.totalRevenue}
                  </span>
                </div>
                <div className="stat-pill">
                  <span className="stat-label">Express Revenue</span>
                  <span className="stat-value mono" style={{ color: '#d97706' }}>
                    ₹{financials.expressRevenue}
                  </span>
                </div>
                <div className="stat-pill">
                  <span className="stat-label">Standard Revenue</span>
                  <span className="stat-value mono">₹{financials.standardRevenue}</span>
                </div>
                <div className="stat-pill">
                  <span className="stat-label">Avg Parcel Fare</span>
                  <span className="stat-value mono">₹{financials.avgOrderValue}</span>
                </div>
                <div className="stat-pill">
                  <span className="stat-label">Delivered / Active</span>
                  <span className="stat-value" style={{ color: 'var(--success)' }}>
                    {financials.deliveredCount} / {financials.activeCount}
                  </span>
                </div>
                <div className="stat-pill">
                  <span className="stat-label">Cancelled Value</span>
                  <span className="stat-value mono" style={{ color: 'var(--danger)' }}>
                    ₹{financials.cancelledValue}
                  </span>
                </div>
              </div>

              <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.95rem' }}>Revenue Mix (Express vs Standard)</strong>
                  <span className="mono" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {expressShare}% Express · {100 - expressShare}% Standard
                  </span>
                </div>
                <div
                  style={{
                    height: '12px',
                    borderRadius: '999px',
                    background: 'var(--surface-muted)',
                    overflow: 'hidden',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      width: `${expressShare}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #f59e0b, #2563eb)',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>

              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
                Agent-Wise Performance Track Record
              </h2>
              <div className="hubs-grid">
                {agentStats.map((a) => (
                  <div key={a.agentId} className="glass-card" style={{ padding: '1.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <strong>{a.name}</strong>
                      <span className="role-chip">AGENT</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                      {a.email}
                    </div>
                    <div className="parcel-details">
                      <div>
                        <span className="detail-label">Handled</span>
                        <span className="detail-value">{a.parcelsHandled}</span>
                      </div>
                      <div>
                        <span className="detail-label">Delivered</span>
                        <span className="detail-value" style={{ color: 'var(--success)' }}>
                          {a.deliveredCount}
                        </span>
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span className="detail-label">Revenue Handled</span>
                        <span className="detail-value mono" style={{ color: 'var(--primary)' }}>
                          ₹{a.revenueHandled}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: USERS & AGENTS + CREDENTIALS */}
          {activeTab === 'users' && (
            <div className="animate-in">
              <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '1rem' }}>
                  Add New Delivery Agent
                </h2>
                <form onSubmit={handleCreateAgent}>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="agName">
                        Agent Name
                      </label>
                      <input
                        id="agName"
                        type="text"
                        className="form-control"
                        value={agentName}
                        onChange={(e) => setAgentName(e.target.value)}
                        placeholder="Vikram Mehta"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="agEmail">
                        Agent Email
                      </label>
                      <input
                        id="agEmail"
                        type="email"
                        className="form-control"
                        value={agentEmail}
                        onChange={(e) => setAgentEmail(e.target.value)}
                        placeholder="vikram@swiftparcel.in"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="agPhone">
                        Phone
                      </label>
                      <input
                        id="agPhone"
                        type="tel"
                        className="form-control"
                        value={agentPhone}
                        onChange={(e) => setAgentPhone(e.target.value)}
                        placeholder="9876501234"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="agPass">
                        Initial Password
                      </label>
                      <input
                        id="agPass"
                        type="password"
                        className="form-control"
                        value={agentPassword}
                        onChange={(e) => setAgentPassword(e.target.value)}
                        minLength={6}
                        placeholder="Minimum 6 characters"
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={creatingAgent}>
                    {creatingAgent && <span className="spinner" />}
                    <span>{creatingAgent ? 'Adding Agent...' : 'Add Agent Account'}</span>
                  </button>
                </form>
              </div>

              <div className="page-header" style={{ marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  All Accounts ({filteredUsers.length})
                </h2>
                <select
                  className="form-control"
                  style={{ width: 'auto', minWidth: '150px' }}
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                >
                  <option value="All">All Roles</option>
                  <option value="agent">Agents</option>
                  <option value="customer">Customers</option>
                  <option value="admin">Admins</option>
                </select>
              </div>

              <div className="parcels-grid">
                {filteredUsers.map((u) => {
                  const isSelf = u._id === customer?.id;
                  return (
                    <div key={u._id} className="glass-card" style={{ padding: '1.2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <strong>{u.name}</strong>
                        <span className="role-chip">{u.role}</span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                        {u.email} {u.phone ? `· ${u.phone}` : ''}
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="New password (6+ chars)"
                          value={passwordInputs[u._id] || ''}
                          onChange={(e) =>
                            setPasswordInputs((prev) => ({ ...prev, [u._id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={busyId === u._id}
                          onClick={() => handleResetPassword(u._id)}
                        >
                          Reset
                        </button>
                      </div>

                      {!isSelf && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm btn-full"
                          disabled={busyId === u._id}
                          onClick={() => handleRemoveUser(u._id)}
                        >
                          Remove {u.role}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: LOCATIONS & HUBS */}
          {activeTab === 'hubs' && (
            <div className="animate-in">
              <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '1rem' }}>
                  Add New Hub Location
                </h2>
                <form onSubmit={handleCreateHub}>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="hubName">
                        Hub Name
                      </label>
                      <input
                        id="hubName"
                        type="text"
                        className="form-control"
                        value={hubName}
                        onChange={(e) => setHubName(e.target.value)}
                        placeholder="Gandhinagar Tech Hub"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="hubCity">
                        City
                      </label>
                      <input
                        id="hubCity"
                        type="text"
                        className="form-control"
                        value={hubCity}
                        onChange={(e) => setHubCity(e.target.value)}
                        placeholder="Gandhinagar"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group" style={{ maxWidth: '240px' }}>
                    <label className="form-label" htmlFor="hubPin">
                      6-Digit Pincode
                    </label>
                    <input
                      id="hubPin"
                      type="text"
                      pattern="\d{6}"
                      className="form-control"
                      value={hubPincode}
                      onChange={(e) => setHubPincode(e.target.value)}
                      placeholder="382010"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={creatingHub}>
                    {creatingHub && <span className="spinner" />}
                    <span>{creatingHub ? 'Adding Hub...' : 'Add Location'}</span>
                  </button>
                </form>
              </div>

              <div className="hubs-grid">
                {hubs.map((h) => (
                  <div key={h._id} className="hub-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{h.name}</strong>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                        <span className={`status-dot ${h.isOperational ? 'online' : 'offline'}`} />
                        {h.isOperational ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {h.city} · <span className="mono">{h.pincode}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-full"
                      disabled={busyId === h._id}
                      onClick={() => handleToggleHub(h._id)}
                    >
                      Set {h.isOperational ? 'Offline' : 'Operational'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ALL PARCELS TRACKER */}
          {activeTab === 'parcels' && (
            <div className="animate-in">
              <div className="filter-bar" style={{ marginBottom: '1.25rem' }}>
                <input
                  type="search"
                  className="form-control"
                  style={{ maxWidth: '280px' }}
                  placeholder="Search tracking ID, city, or customer..."
                  value={parcelSearch}
                  onChange={(e) => setParcelSearch(e.target.value)}
                />
                <select
                  className="form-control"
                  style={{ width: 'auto', minWidth: '160px' }}
                  value={parcelStatusFilter}
                  onChange={(e) => setParcelStatusFilter(e.target.value)}
                >
                  {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>

              {filteredParcels.length === 0 ? (
                <div className="glass-card loading-state">
                  <EmptyParcelsVector />
                  <p>No parcels match your current filter.</p>
                </div>
              ) : (
                <div className="parcels-grid">
                  {filteredParcels.map((p) => (
                    <div key={p._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <ParcelCard
                        trackingId={p.trackingId}
                        destinationCity={p.destinationCity}
                        weightKg={p.weightKg}
                        serviceType={p.serviceType}
                        status={p.status}
                        charge={p.charge}
                        originHub={p.originHubId}
                        onCancel={() => {}}
                      />
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', paddingLeft: '0.4rem' }}>
                        Customer: <strong>{p.customerId?.name || 'N/A'}</strong>
                        {p.updatedByAgentId?.name && ` · Handled by: ${p.updatedByAgentId.name}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
