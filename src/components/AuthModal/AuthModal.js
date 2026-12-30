'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { InlineLoader } from '@/components/Loaders/Loaders';
import { useApp } from '@/context/AppContext';
import { REMEMBER_EMAIL_KEY } from '@/lib/api';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './AuthModal.css';

export function AuthModal() {
  const {
    authModalOpen,
    authMode,
    openAuthModal,
    closeAuthModal,
    resetEmail,
    setResetEmail,
    loginUser,
    registerUser,
    forgotPasswordRequest,
    resetPasswordRequest,
  } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotInput, setForgotInput] = useState(resetEmail);
  const [otp, setOtp] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [resetError, setResetError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showAuthPw, setShowAuthPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  useBodyScrollLock(authModalOpen);
  useModalHistory(authModalOpen, closeAuthModal, 'auth');

  useEffect(() => {
    setForgotInput(resetEmail);
    setResetError('');
    setShowAuthPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    if (authModalOpen && authMode === 'login' && typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
        if (saved) {
          setEmail((prev) => prev || saved);
          setRememberMe(true);
        }
      } catch {}
    }
  }, [authMode, authModalOpen, resetEmail]);

  if (!authModalOpen) return null;

  const isReg = authMode === 'register';
  const isForgot = authMode === 'forgot';
  const isReset = authMode === 'reset';

  let headerTitle = 'Welcome Back';
  let headerSub = 'Sign in to continue your booking';
  if (isReg) {
    headerTitle = 'Create Account';
    headerSub = 'Join YatraCore to book trips & experiences';
  } else if (isForgot) {
    headerTitle = 'Forgot Password?';
    headerSub = 'Enter your email to receive a 6-digit OTP';
  } else if (isReset) {
    headerTitle = 'Reset Password';
    headerSub = `Enter the OTP sent to ${resetEmail}`;
  }

  const submitBtnLabel = isReg
    ? 'Create Account & Continue'
    : isForgot
      ? 'Send OTP'
      : isReset
        ? 'Reset Password'
        : 'Sign In & Continue';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResetError('');

    if (isForgot) {
      const trimmed = forgotInput.trim();
      if (!trimmed) return;
      setSubmitting(true);
      const res = await forgotPasswordRequest(trimmed);
      setSubmitting(false);
      if (!res.ok) {
        setResetError(res.error);
        return;
      }
      setResetEmail(trimmed);
      openAuthModal('reset');
      return;
    }

    if (isReset) {
      const trimmedOtp = otp.trim();
      if (!/^\d{6}$/.test(trimmedOtp)) {
        setResetError('Please enter a valid 6-digit OTP.');
        return;
      }
      if (newPw.length < 6) {
        setResetError('New password must be at least 6 characters long.');
        return;
      }
      if (newPw !== confirmPw) {
        setResetError('New password and confirm password do not match.');
        return;
      }
      setSubmitting(true);
      const res = await resetPasswordRequest(resetEmail || forgotInput.trim(), trimmedOtp, newPw);
      setSubmitting(false);
      if (!res.ok) {
        setResetError(res.error);
        return;
      }
      setOtp('');
      setNewPw('');
      setConfirmPw('');
      openAuthModal('login');
      return;
    }

    const trimmedEmail = email.trim();
    setSubmitting(true);
    const res = isReg
      ? await registerUser({
          fullName: name.trim(),
          email: trimmedEmail,
          phone: phone.trim(),
          password,
        })
      : await loginUser(trimmedEmail, password, rememberMe);
    setSubmitting(false);
    if (!res.ok) {
      setResetError(res.error);
      return;
    }
    if (!isReg && typeof window !== 'undefined') {
      try {
        if (rememberMe) window.localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
        else window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      } catch {}
    }
  };

  return (
    <div className="auth-modal-root">
      <div onClick={closeAuthModal} className="auth-modal-backdrop">
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
          className="auth-modal-panel fade-in"
        >
          <div className="auth-modal-header">
            <div className="auth-modal-header__text">
              <h2 className="auth-modal-header__title">{headerTitle}</h2>
              <p className="auth-modal-header__sub">{headerSub}</p>
            </div>
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close"
              className="auth-modal-close"
            >
              ✕
            </button>
          </div>

          {!isForgot && !isReset && (
            <div className="auth-modal-tabs-wrap">
              <div className="auth-modal-tabs">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className={`auth-modal-tab ${!isReg ? 'auth-modal-tab--active' : ''}`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className={`auth-modal-tab ${isReg ? 'auth-modal-tab--active' : ''}`}
                >
                  Register
                </button>
              </div>
            </div>
          )}

          <div className="auth-modal-body no-scrollbar">
            {isForgot ? (
              <div className="auth-field">
                <label className="auth-field__label">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  inputMode="email"
                  autoComplete="email"
                  value={forgotInput}
                  onChange={(e) => setForgotInput(e.target.value)}
                  placeholder="you@example.com"
                  className="auth-input"
                />
              </div>
            ) : isReset ? (
              <>
                <div className="auth-field">
                  <label className="auth-field__label">6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="auth-input auth-input--otp"
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">New Password</label>
                  <div className="auth-pw-wrap">
                    <input
                      type={showNewPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="auth-input auth-input--pw"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((v) => !v)}
                      aria-label={showNewPw ? 'Hide password' : 'Show password'}
                      className="auth-pw-toggle"
                    >
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="auth-field">
                  <label className="auth-field__label">
                    Confirm New Password
                  </label>
                  <div className="auth-pw-wrap">
                    <input
                      type={showConfirmPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="Re-enter new password"
                      className="auth-input auth-input--pw"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw((v) => !v)}
                      aria-label={showConfirmPw ? 'Hide password' : 'Show password'}
                      className="auth-pw-toggle"
                    >
                      {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                {resetError && <div className="auth-error">{resetError}</div>}
              </>
            ) : (
              <>
                {isReg && (
                  <>
                    <div className="auth-field">
                      <label className="auth-field__label">Full Name</label>
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Sen"
                        className="auth-input"
                      />
                    </div>
                    <div className="auth-field">
                      <label className="auth-field__label">Mobile Number</label>
                      <input
                        type="tel"
                        required
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="auth-input"
                      />
                    </div>
                  </>
                )}
                <div className="auth-field">
                  <label className="auth-field__label">Email Address</label>
                  <input
                    type="email"
                    required
                    inputMode="email"
                    autoComplete={isReg ? 'email' : 'username'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="auth-input"
                  />
                </div>
                <div className="auth-field">
                  <div className="auth-field__label-row">
                    <label className="auth-field__label auth-field__label--inline">
                      Password
                    </label>
                    {!isReg && (
                      <button
                        type="button"
                        onClick={() => openAuthModal('forgot')}
                        className="auth-link"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="auth-pw-wrap">
                    <input
                      type={showAuthPw ? 'text' : 'password'}
                      required
                      autoComplete={isReg ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="auth-input auth-input--pw"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPw((v) => !v)}
                      aria-label={showAuthPw ? 'Hide password' : 'Show password'}
                      className="auth-pw-toggle"
                    >
                      {showAuthPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                {!isReg && (
                  <label className="auth-remember">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="auth-remember__check"
                    />
                    <span>Remember me</span>
                  </label>
                )}
              </>
            )}
          </div>

          <div className="auth-modal-footer">
            {resetError && !isReset && <div className="auth-error">{resetError}</div>}
            <button type="submit" className="auth-submit-btn" disabled={submitting}>
              {submitting ? <InlineLoader size={18} /> : submitBtnLabel}
            </button>
            <div className="auth-modal-switch">
              {isForgot || isReset ? (
                <>
                  Remember your password?{' '}
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="auth-link auth-link--bold"
                  >
                    Back to Login
                  </button>
                </>
              ) : isReg ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="auth-link auth-link--bold"
                  >
                    Login
                  </button>
                </>
              ) : (
                <>
                  New user?{' '}
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="auth-link auth-link--bold"
                  >
                    Register here
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
