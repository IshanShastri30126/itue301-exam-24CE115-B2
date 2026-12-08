import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import TypingText from './TypingText';
import { BrandLogo } from './VectorArt';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  const navItems = (
    <>
      <Link to="/" className={isActive('/')} onClick={() => setMenuOpen(false)}>
        Home
      </Link>
      {token && role === 'admin' && (
        <Link to="/admin" className={isActive('/admin')} onClick={() => setMenuOpen(false)}>
          Admin Console
        </Link>
      )}
      {token && role === 'agent' && (
        <Link to="/agent" className={isActive('/agent')} onClick={() => setMenuOpen(false)}>
          Agent Panel
        </Link>
      )}
      {token && role === 'customer' && (
        <>
          <Link to="/book" className={isActive('/book')} onClick={() => setMenuOpen(false)}>
            Book Parcel
          </Link>
          <Link
            to="/my-parcels"
            className={isActive('/my-parcels')}
            onClick={() => setMenuOpen(false)}
          >
            Parcel Tracker
          </Link>
        </>
      )}
      {token && (
        <Link to="/profile" className={isActive('/profile')} onClick={() => setMenuOpen(false)}>
          Profile
        </Link>
      )}
    </>
  );

  const themeIcon =
    theme === 'light' ? (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="5" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    );

  return (
    <div className="navbar-wrap">
      <header className={`navbar ${menuOpen ? 'drawer-open' : ''}`}>
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <BrandLogo size={36} />
            <TypingText
              text="SwiftParcel"
              className="nav-brand-typing"
              typingSpeed={95}
              loop={false}
            />
          </Link>

          {/* Desktop Nav */}
          <div className="nav-desktop">
            <nav className="nav-links">{navItems}</nav>

            <div className="nav-actions">
              <button
                type="button"
                onClick={toggleTheme}
                className="theme-toggle"
                style={{ borderRadius: '999px' }}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {themeIcon}
              </button>

              {!token ? (
                <Link
                  to="/login"
                  className="btn btn-primary btn-sm"
                  style={{ textDecoration: 'none', borderRadius: '999px', padding: '0.48rem 1.15rem' }}
                >
                  Login
                </Link>
              ) : (
                <>
                  <Link
                    to="/profile"
                    style={{
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      color: 'var(--text)',
                      textDecoration: 'none',
                    }}
                  >
                    {customer?.name}
                  </Link>
                  <span className="role-chip">{role}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm"
                    style={{ borderRadius: '999px' }}
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="nav-actions" style={{ display: 'flex' }}>
            <button
              type="button"
              onClick={toggleTheme}
              className="theme-toggle mobile-menu-btn"
              style={{ borderRadius: '999px' }}
              aria-label="Toggle theme"
            >
              {themeIcon}
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ borderRadius: '999px' }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            {navItems}
            {!token && (
              <Link
                to="/login"
                className="btn btn-primary btn-sm"
                style={{ textDecoration: 'none', marginTop: '0.35rem', borderRadius: '999px' }}
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
            )}
          </nav>
          {token && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '0.5rem',
                borderTop: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{customer?.name}</span>
                <span className="role-chip">{role}</span>
              </div>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
