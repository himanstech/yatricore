'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { InlineLoader } from '@/components/Loaders/Loaders';
import { useApp } from '@/context/AppContext';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './ChangePasswordModal.css';

export function ChangePasswordModal() {
  const {
    user,
    changePasswordModalOpen,
    closeChangePasswordModal,
    openAuthModal,
    changeUserPassword,
  } = useApp();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useBodyScrollLock(changePasswordModalOpen);
  useModalHistory(changePasswordModalOpen, closeChangePasswordModal, 'changePassword');

  useEffect(() => {
    if (changePasswordModalOpen) {
      setCurrent('');
      setNext('');
      setConfirm('');
      setShowCur(false);
      setShowNext(false);
      setShowConfirm(false);
      setError('');
      setSubmitting(false);
    }
  }, [changePasswordModalOpen]);

  if (!changePasswordModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      closeChangePasswordModal();
      openAuthModal('login');
      return;
    }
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
    setSubmitting(true);
    const res = await changeUserPassword(current, next, confirm);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setCurrent('');
    setNext('');
    setConfirm('');
  };

  return (
    <div className="cp-modal-root" role="dialog" aria-modal="true">
      <div onClick={closeChangePasswordModal} className="cp-modal-backdrop">
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
          className="cp-modal-panel"
        >
          <div className="cp-modal-header">
            <div className="cp-modal-header__text">
              <h2 className="cp-modal-header__title">Change Password</h2>
              <p className="cp-modal-header__sub">
                Update your account password
              </p>
            </div>
            <button
              type="button"
              onClick={closeChangePasswordModal}
              aria-label="Close"
              className="cp-modal-close"
            >
              ✕
            </button>
          </div>

          <div className="cp-modal-body no-scrollbar">
            <div>
              <label className="cp-modal-label">Current Password</label>
              <div className="cp-modal-input-wrap">
                <input
                  type={showCur ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  placeholder="Enter current password"
                  className="cp-modal-input"
                />
                <button
                  type="button"
                  onClick={() => setShowCur((v) => !v)}
                  aria-label={showCur ? 'Hide password' : 'Show password'}
                  className="cp-modal-eye"
                >
                  {showCur ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="cp-modal-label">New Password</label>
              <div className="cp-modal-input-wrap">
                <input
                  type={showNext ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="cp-modal-input"
                />
                <button
                  type="button"
                  onClick={() => setShowNext((v) => !v)}
                  aria-label={showNext ? 'Hide password' : 'Show password'}
                  className="cp-modal-eye"
                >
                  {showNext ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="cp-modal-label">Confirm New Password</label>
              <div className="cp-modal-input-wrap">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter new password"
                  className="cp-modal-input"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  className="cp-modal-eye"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div className="cp-modal-error">{error}</div>}
          </div>

          <div className="cp-modal-footer">
            <button
              type="button"
              onClick={closeChangePasswordModal}
              className="cp-modal-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cp-modal-confirm"
            >
              {submitting ? <InlineLoader size={18} /> : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
