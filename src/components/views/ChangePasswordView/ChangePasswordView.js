'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './ChangePasswordView.css';

export function ChangePasswordView() {
  const { user, navigate, goBack, openAuthModal, showToast } = useApp();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="cp-page">
        <SubPageHeader
          title="Change Password"
          onBack={() => goBack('accountSettings')}
          backLabel="Back to Account Settings"
        />
        <div className="cp-container">
          <div className="cp-empty">
            <div className="cp-empty__title">Sign in required</div>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="cp-empty__btn"
            >
              Login / Register
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!current) {
      setError('Please enter your current password.');
      return;
    }
    if (next.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (next !== confirm) {
      setError('New password and confirm password do not match.');
      return;
    }
    setError('');
    setCurrent('');
    setNext('');
    setConfirm('');
    showToast(
      'Password Updated',
      'Your account password has been changed successfully.',
      'success'
    );
    navigate('accountSettings');
  };

  return (
    <div className="cp-page">
      <SubPageHeader
        title="Change Password"
        onBack={() => goBack('accountSettings')}
        backLabel="Back to Account Settings"
      />

      <form onSubmit={handleSubmit} className="cp-container">
        <div className="cp-card">
          <div>
            <label className="cp-label">Current Password</label>
            <div className="cp-input-wrap">
              <input
                type={showCur ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                placeholder="Enter current password"
                className="cp-input"
              />
              <button
                type="button"
                onClick={() => setShowCur((v) => !v)}
                aria-label={showCur ? 'Hide password' : 'Show password'}
                className="cp-eye"
              >
                {showCur ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="cp-label">New Password</label>
            <div className="cp-input-wrap">
              <input
                type={showNext ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                placeholder="Minimum 6 characters"
                className="cp-input"
              />
              <button
                type="button"
                onClick={() => setShowNext((v) => !v)}
                aria-label={showNext ? 'Hide password' : 'Show password'}
                className="cp-eye"
              >
                {showNext ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="cp-label">Confirm New Password</label>
            <div className="cp-input-wrap">
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter new password"
                className="cp-input"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                className="cp-eye"
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <div className="cp-error">{error}</div>}
        </div>

        <div className="cp-actions">
          <button
            type="button"
            onClick={() => navigate('accountSettings')}
            className="cp-btn-cancel"
          >
            Cancel
          </button>
          <button type="submit" className="cp-btn-submit">
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
