import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function ProfilePage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [createdAt, setCreatedAt] = useState(customer?.createdAt || null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        const data = await res.json();
        if (res.ok && data.customer) {
          setName(data.customer.name || '');
          setPhone(data.customer.phone || '');
          setCreatedAt(data.customer.createdAt || null);
        }
      } catch {
        // fallback to context state
      }
    };
    fetchProfile();
  }, [token, logout, navigate]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update profile.');
      login(data.customer, token);
      setProfileMsg('Profile details updated successfully.');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    if (newPassword !== confirmPassword) {
      setPassErr('New password and confirmation do not match.');
      return;
    }
    setSavingPass(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change password.');
      setPassMsg('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassErr(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  const initials = (name || customer?.email || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="animate-in" style={{ maxWidth: '920px', margin: '0 auto' }}>
      <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, var(--primary), var(--primary-2))',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              fontWeight: 800,
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1 className="page-title" style={{ fontSize: '1.5rem' }}>
                {name || customer?.name}
              </h1>
              <span className="role-chip">{role}</span>
            </div>
            <p className="page-subtitle" style={{ marginTop: '0.15rem' }}>
              {customer?.email}
              {createdAt && ` · Member since ${new Date(createdAt).toLocaleDateString()}`}
            </p>
          </div>
        </div>
      </div>

      <div className="form-grid-2">
        <div className="glass-card">
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '1rem' }}>
            Account Information
          </h2>
          {profileErr && <div className="alert alert-error">{profileErr}</div>}
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}

          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label" htmlFor="profName">
                Full Name
              </label>
              <input
                id="profName"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profEmail">
                Email Address
              </label>
              <input
                id="profEmail"
                type="email"
                className="form-control"
                value={customer?.email || ''}
                disabled
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profPhone">
                Phone Number
              </label>
              <input
                id="profPhone"
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={savingProfile}>
              {savingProfile && <span className="spinner" />}
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </form>
        </div>

        <div className="glass-card">
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '1rem' }}>
            Change Password
          </h2>
          {passErr && <div className="alert alert-error">{passErr}</div>}
          {passMsg && <div className="alert alert-success">{passMsg}</div>}

          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label" htmlFor="curPass">
                Current Password
              </label>
              <input
                id="curPass"
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="newPass">
                New Password
              </label>
              <input
                id="newPass"
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confPass">
                Confirm New Password
              </label>
              <input
                id="confPass"
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={savingPass}>
              {savingPass && <span className="spinner" />}
              <span>{savingPass ? 'Updating Password...' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
