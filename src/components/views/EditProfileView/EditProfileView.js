'use client';

import { useState } from 'react';
import { Camera } from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { getInitials } from '@/lib/helpers';
import './EditProfileView.css';

export function EditProfileView() {
  const { user, navigate, goBack, openAuthModal, updateUserProfile } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [avatarFile, setAvatarFile] = useState(null);

  if (!user) {
    return (
      <div className="edit-profile-page">
        <SubPageHeader
          title="Edit Account Info"
          onBack={() => goBack('profile')}
          backLabel="Back to Profile"
        />
        <div className="edit-profile-container">
          <div className="edit-profile-empty">
            <div className="edit-profile-empty__title">Sign in required</div>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="edit-profile-empty__btn"
            >
              Login / Register
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = getInitials(name || user.name);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (result) setAvatar(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateUserProfile(
      {
        name: name.trim() || user.name,
        phone: phone.trim() || user.phone,
        email: email.trim() || user.email,
        gender,
        dob,
        avatar,
      },
      avatarFile
    );
  };

  return (
    <div className="edit-profile-page">
      <SubPageHeader
        title="Edit Account Info"
        onBack={() => goBack('profile')}
        backLabel="Back to Profile"
      />

      <form onSubmit={handleSubmit} className="edit-profile-container">
        <div className="edit-profile-card">
          <div className="edit-avatar-row">
            <div className="edit-avatar">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="Avatar" className="edit-avatar__img" />
              ) : (
                initials
              )}
            </div>
            <div className="edit-avatar-actions">
              <label className="edit-avatar-btn">
                <Camera size={14} className="edit-avatar-btn__icon" />
                <span>Change Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleAvatarChange}
                />
              </label>
              <div className="edit-avatar-hint">JPG, PNG or WebP</div>
            </div>
          </div>

          <div className="edit-profile-grid">
            <div className="edit-field edit-field--full">
              <label className="edit-label">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="edit-input"
              />
            </div>
            <div className="edit-field">
              <label className="edit-label">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="edit-input"
              />
            </div>
            <div className="edit-field">
              <label className="edit-label">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="edit-input"
              />
            </div>
            <div className="edit-field">
              <label className="edit-label">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="edit-input"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="edit-field">
              <label className="edit-label">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="edit-input"
              />
            </div>
          </div>
        </div>

        <div className="edit-actions">
          <button
            type="button"
            onClick={() => goBack('profile')}
            className="edit-btn-cancel"
          >
            Cancel
          </button>
          <button type="submit" className="edit-btn-save">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
