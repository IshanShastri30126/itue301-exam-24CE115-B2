import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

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
    return <Navigate to="/my-parcels" replace />;
  }

  const advanceStatus = async (parcelId) => {
    setMessage('');
    const res = await fetch(`${API_URL}/api/v1/parcels/${parcelId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
      setMessage(`Updated ${data.parcel.trackingId} to ${data.parcel.status}.`);
    } else {
      setMessage(data.message || 'Status update failed.');
    }
  };

  const toggleHub = async (hubId) => {
    setMessage('');
    const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setMessage(`Hub ${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Offline'} (cache invalidated).`);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Advance parcel delivery stages and manage regional hub availability.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Parcel Status Updates</h2>
        {loading ? (
          <p className="page-subtitle">Loading parcels...</p>
        ) : parcels.length === 0 ? (
          <p className="page-subtitle">No parcels in system yet for status updates.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((p) => {
                  const idx = FLOW.indexOf(p.status);
                  const nextStatus = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                  return (
                    <tr key={p._id}>
                      <td className="mono">{p.trackingId}</td>
                      <td>{p.destinationCity}</td>
                      <td>{p.status}</td>
                      <td>
                        {nextStatus ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => advanceStatus(p._id)}
                          >
                            Move to {nextStatus}
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                            Finalized
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Hub Operational Controls</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Hub Name</th>
                <th>City</th>
                <th>Status</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {hubs.map((h) => (
                <tr key={h._id}>
                  <td>{h.name}</td>
                  <td>{h.city}</td>
                  <td>{h.isOperational ? 'Operational' : 'Offline'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => toggleHub(h._id)}
                    >
                      Set {h.isOperational ? 'Offline' : 'Operational'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
