import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { EmptyParcelsVector } from '../components/VectorArt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (role === 'agent') return;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (res.status === 403) {
          navigate('/agent', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch parcels');
        }

        const data = await res.json();
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, role, logout, navigate]);

  if (role === 'agent' || role === 'admin') {
    return <Navigate to={role === 'admin' ? '/admin' : '/agent'} replace />;
  }

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not cancel parcel.');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Derive filtered list at render time; keep full array in state
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesQuery =
      !normalizedQuery ||
      p.trackingId.toLowerCase().includes(normalizedQuery) ||
      p.destinationCity.toLowerCase().includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  });

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Parcel Tracker</h1>
          <p className="page-subtitle">
            Track your shipments in real time or cancel booked parcels.
          </p>
        </div>

        <div className="filter-bar">
          <input
            type="search"
            className="form-control"
            style={{ width: '215px' }}
            placeholder="Search tracking ID or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search parcels"
          />
          <label htmlFor="statusFilter" className="form-label" style={{ marginBottom: 0 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="form-control"
            style={{ width: 'auto', minWidth: '160px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && !error && parcels.length > 0 && (
        <div className="stats-strip">
          <div className="stat-pill">
            <span className="stat-label">Total Shipments</span>
            <span className="stat-value">{parcels.length}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Active In-Progress</span>
            <span className="stat-value" style={{ color: 'var(--primary)' }}>
              {activeCount}
            </span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Delivered</span>
            <span className="stat-value" style={{ color: 'var(--success)' }}>
              {deliveredCount}
            </span>
          </div>
        </div>
      )}

      {loading && (
        <div>
          <div className="loading-state" style={{ padding: '1rem 0 1.5rem' }}>
            <div className="spinner-primary" />
            <span>Loading your parcels…</span>
          </div>
          <div className="skeleton-grid">
            <div className="skeleton-card" />
            <div className="skeleton-card" />
            <div className="skeleton-card" />
          </div>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="glass-card loading-state">
          <EmptyParcelsVector />
          <p style={{ marginBottom: '1rem' }}>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'No parcels found matching your filter.'}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
              Book Your First Parcel
            </Link>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
