'use client';

import { ChevronRight, Lock, Trash2 } from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './AccountSettingsView.css';

export function AccountSettingsView() {
  const { goBack, openDeleteModal, openChangePasswordModal } = useApp();

  return (
    <div className="acc-settings-page">
      <SubPageHeader
        title="Account Settings"
        onBack={() => goBack('profile')}
        backLabel="Back to Profile"
      />

      <div className="acc-settings-container">
        <div className="acc-settings-list">
          <button
            type="button"
            onClick={openChangePasswordModal}
            className="acc-settings-row"
          >
            <span className="acc-settings-row__left">
              <span className="acc-settings-icon acc-settings-icon--neutral">
                <Lock size={16} />
              </span>
              <span className="acc-settings-text">
                <span className="acc-settings-title">Change Password</span>
                <span className="acc-settings-sub">
                  Update your account password
                </span>
              </span>
            </span>
            <ChevronRight
              size={16}
              strokeWidth={2.5}
              className="acc-settings-chevron"
            />
          </button>

          <button
            type="button"
            onClick={openDeleteModal}
            className="acc-settings-row acc-settings-row--danger"
          >
            <span className="acc-settings-row__left">
              <span className="acc-settings-icon acc-settings-icon--danger">
                <Trash2 size={16} />
              </span>
              <span className="acc-settings-text">
                <span className="acc-settings-title acc-settings-title--danger">
                  Delete Account
                </span>
                <span className="acc-settings-sub">
                  Permanently remove your account &amp; data
                </span>
              </span>
            </span>
            <ChevronRight
              size={16}
              strokeWidth={2.5}
              className="acc-settings-chevron acc-settings-chevron--danger"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
