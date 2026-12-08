import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthShieldVector, HeroLogisticsVector } from '../components/VectorArt';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Interactive landing page rate calculator state
  const [calcWeight, setCalcWeight] = useState(2);
  const [calcService, setCalcService] = useState('express');
  const previewCharge = Math.round(
    (50 + 20 * calcWeight) * (calcService === 'express' ? 1.5 : 1)
  );

  const getHomeRoute = (userRole) => {
    if (userRole === 'admin') return '/admin';
    if (userRole === 'agent') return '/agent';
    return '/my-parcels';
  };

  if (token) {
    return <Navigate to={getHomeRoute(role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, phone, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      if (mode === 'register') {
        setSuccessMsg('Account created successfully. Please sign in.');
        setMode('login');
        setPassword('');
      } else {
        login(data.customer, data.token);
        navigate(getHomeRoute(data.customer.role));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-grid animate-in">
      {/* Interactive Hero & Vector Art */}
      <section>
        <div className="hero-pill">
          <span>⚡</span>
          <span>Real-Time Courier &amp; Hub Network</span>
        </div>

        <h1 className="hero-title">
          Ship Smarter Across <span>Regional Hubs</span>
        </h1>
        <p className="hero-desc">
          Book door-to-hub parcels in seconds, calculate transparent shipping rates live, and
          track every milestone from pickup to doorstep delivery.
        </p>

        <HeroLogisticsVector />

        {/* Interactive Rate Estimator Widget */}
        <div className="glass-card" style={{ marginTop: '1.25rem', padding: '1.15rem 1.3rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Interactive Rate Estimator: <span className="mono">{calcWeight} kg</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="30"
                step="0.5"
                value={calcWeight}
                onChange={(e) => setCalcWeight(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
                aria-label="Preview parcel weight"
              />
            </div>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${calcService === 'standard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCalcService('standard')}
              >
                Standard
              </button>
              <button
                type="button"
                className={`btn btn-sm ${calcService === 'express' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCalcService('express')}
              >
                Express
              </button>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span className="detail-label">Estimated Fare</span>
              <span className="mono" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
                ₹{previewCharge}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-features">
          <div className="feature-mini">
            <div className="feature-mini-title">Live 4-Stage Tracker</div>
            <div className="feature-mini-sub">Booked to Delivered visibility</div>
          </div>
          <div className="feature-mini">
            <div className="feature-mini-title">Cached Hub Status</div>
            <div className="feature-mini-sub">Sub-millisecond hub lookups</div>
          </div>
          <div className="feature-mini">
            <div className="feature-mini-title">Instant SMS Alerts</div>
            <div className="feature-mini-sub">Event-driven notifications</div>
          </div>
        </div>
      </section>

      {/* Glassmorphism Login & Register Card */}
      <section className="glass-card">
        <div className="auth-header-vector">
          <AuthShieldVector mode={mode} />
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="page-subtitle" style={{ marginTop: 0, fontSize: '0.86rem' }}>
              {mode === 'login'
                ? 'Sign in to access your shipments or agent console.'
                : 'Register as a SwiftParcel customer in seconds.'}
            </p>
          </div>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading && <span className="spinner" />}
            <span>
              {loading
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </span>
          </button>
        </form>
      </section>
    </div>
  );
}
