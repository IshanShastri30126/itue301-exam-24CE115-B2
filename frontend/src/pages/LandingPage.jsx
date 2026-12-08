import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DepthText from '../components/DepthText';
import { HeroLogisticsVector } from '../components/VectorArt';

export default function LandingPage() {
  const { token, role } = useAuth();
  const [calcWeight, setCalcWeight] = useState(2);
  const [calcService, setCalcService] = useState('express');

  const previewCharge = Math.round(
    (50 + 20 * calcWeight) * (calcService === 'express' ? 1.5 : 1)
  );

  const dashboardPath =
    role === 'admin' ? '/admin' : role === 'agent' ? '/agent' : '/my-parcels';

  return (
    <div className="animate-in">
      <div className="landing-grid" style={{ paddingTop: '1.5rem' }}>
        {/* Left Hero with DepthText */}
        <section>
          <div className="hero-pill">
            <span>⚡</span>
            <span>Next-Gen Courier &amp; Hub Network</span>
          </div>

          <div style={{ margin: '0.25rem 0 1rem' }}>
            <DepthText
              text="SwiftParcel"
              layers={28}
              depth={2.2}
              depthColor="#4f46e5"
              gradientDepth={false}
              hoverPush={0.5}
              float={false}
              tilt={7.5}
              pointerTracking
              smoothing={0.14}
              perspective={900}
              autoOrbit
              orbitSpeed={0.35}
              fontSize="clamp(2.8rem, 7vw, 4.75rem)"
              fontWeight={900}
              shadow
              outline={false}
              intro
            />
          </div>

          <h1 className="hero-title" style={{ fontSize: 'clamp(1.45rem, 2.5vw, 2rem)', marginBottom: '0.85rem' }}>
            Ship Smarter Across <span>Regional Hubs</span>
          </h1>

          <p className="hero-desc">
            Book door-to-hub parcels in seconds, calculate transparent shipping rates live, and
            track every milestone from pickup to doorstep delivery.
          </p>

          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
            {token ? (
              <Link to={dashboardPath} className="btn btn-primary" style={{ textDecoration: 'none' }}>
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                  Login to Portal →
                </Link>
                <Link to="/login?mode=register" className="btn btn-outline" style={{ textDecoration: 'none' }}>
                  Create Customer Account
                </Link>
              </>
            )}
          </div>

          {/* Interactive Rate Estimator Widget */}
          <div className="glass-card" style={{ padding: '1.15rem 1.3rem' }}>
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
        </section>

        {/* Right Vector Showcase */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center' }}>
          <div className="glass-card" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <HeroLogisticsVector />
          </div>

          <div className="hero-features" style={{ marginTop: 0, width: '100%' }}>
            <div className="feature-mini">
              <div className="feature-mini-title">Live 4-Stage Tracker</div>
              <div className="feature-mini-sub">Booked to Delivered visibility</div>
            </div>
            <div className="feature-mini">
              <div className="feature-mini-title">Cached Hub Network</div>
              <div className="feature-mini-sub">Sub-millisecond hub lookups</div>
            </div>
            <div className="feature-mini">
              <div className="feature-mini-title">Role-Based Control</div>
              <div className="feature-mini-sub">Customer, Agent &amp; Admin</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
