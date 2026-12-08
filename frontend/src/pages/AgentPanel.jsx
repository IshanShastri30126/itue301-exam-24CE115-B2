import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EmptyParcelsVector } from '../components/VectorArt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_BADGE = {
  booked: { background: 'rgba(37, 99, 235, 0.14)', color: '#2563eb' },
  'in-transit': { background: 'rgba(234, 88, 12, 0.14)', color: '#ea580c' },
  'out-for-delivery': { background: 'rgba(147, 51, 234, 0.14)', color: '#9333ea' },
  delivered: { background: 'rgba(22, 163, 74, 0.14)', color: '#16a34a' },
  cancelled: { background: 'rgba(100, 116, 139, 0.14)', color: '#64748b' },
};

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    if (role !== 'agent') return;

    const loadAgentData = async () => {
      setLoading(true);
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch {
        setMessage('Failed to load agent operations data.');
      } finally {
        setLoading(false);
      }
    };

    loadAgentData();
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to={role === 'admin' ? '/admin' : '/my-parcels'} replace />;
  }

  const advanceStatus = async (parcelId) => {
    setMessage('');
    setBusyId(parcelId);
    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
        setMessage(`Updated ${data.parcel.trackingId} to "${data.parcel.status}".`);
      } else {
        setMessage(data.message || 'Status update failed.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const toggleHub = async (hubId) => {
    setMessage('');
    setBusyId(hubId);
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
        setMessage(
          `Hub ${data.hub.name} is now ${
            data.hub.isOperational ? 'Operational' : 'Offline'
          } (hub cache invalidated).`
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const filteredParcels =
    filterStatus === 'All' ? parcels : parcels.filter((p) => p.status === filterStatus);

  const inProgressCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Advance parcel delivery stages and manage regional hub availability.
          </p>
        </div>

        <div className="filter-bar">
          <label htmlFor="agentFilter" className="form-label" style={{ marginBottom: 0 }}>
            Filter:
          </label>
          <select
            id="agentFilter"
            className="form-control"
            style={{ width: 'auto', minWidth: '165px' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            {['All', ...FLOW, 'cancelled'].map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && (
        <div className="stats-strip">
          <div className="stat-pill">
            <span className="stat-label">Total Parcels</span>
            <span className="stat-value">{parcels.length}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Active Queue</span>
            <span className="stat-value" style={{ color: 'var(--primary)' }}>
              {inProgressCount}
            </span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Operational Hubs</span>
            <span className="stat-value" style={{ color: 'var(--success)' }}>
              {operationalHubsCount} / {hubs.length}
            </span>
          </div>
        </div>
      )}

      {message && <div className="alert alert-success">{message}</div>}

      <section style={{ marginBottom: '2.25rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
          Parcel Status Updates
        </h2>

        {loading ? (
          <div className="skeleton-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="glass-card loading-state">
            <EmptyParcelsVector />
            <p>No parcels in this view.</p>
          </div>
        ) : (
          <div className="parcels-grid">
            {filteredParcels.map((p) => {
              const idx = FLOW.indexOf(p.status);
              const nextStatus = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
              const badge = STATUS_BADGE[p.status] || STATUS_BADGE.booked;

              return (
                <article key={p._id} className="parcel-card">
                  <div className="parcel-card-top">
                    <div>
                      <span className="detail-label">Tracking ID</span>
                      <div className="parcel-tracking mono">{p.trackingId}</div>
                    </div>
                    <div className="parcel-badges">
                      {p.serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
                      <span className="status-pill" style={badge}>
                        {p.status}
                      </span>
                    </div>
                  </div>

                  <div className="tracker-route">
                    <span>{p.originHubId?.city || 'Hub'}</span>
                    <span className="route-arrow">──✈──</span>
                    <span>{p.destinationCity}</span>
                  </div>

                  <div className="parcel-details">
                    <div>
                      <span className="detail-label">Customer</span>
                      <span className="detail-value">{p.customerId?.name || 'Customer'}</span>
                    </div>
                    <div>
                      <span className="detail-label">Weight / Fare</span>
                      <span className="detail-value mono">
                        {p.weightKg}kg · ₹{p.charge}
                      </span>
                    </div>
                  </div>

                  <div className="parcel-card-footer">
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {nextStatus ? `Next: ${nextStatus}` : 'Workflow finalized'}
                    </span>
                    {nextStatus && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busyId === p._id}
                        onClick={() => advanceStatus(p._id)}
                      >
                        {busyId === p._id && <span className="spinner" />}
                        <span>Move to {nextStatus}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
          Hub Operational Controls
        </h2>
        <div className="hubs-grid">
          {hubs.map((h) => (
            <div key={h._id} className="hub-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.96rem' }}>{h.name}</strong>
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
                onClick={() => toggleHub(h._id)}
              >
                {busyId === h._id ? 'Updating...' : `Set ${h.isOperational ? 'Offline' : 'Operational'}`}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
