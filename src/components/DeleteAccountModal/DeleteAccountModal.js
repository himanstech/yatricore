'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './DeleteAccountModal.css';

export function DeleteAccountModal() {
  const { deleteModalOpen, closeDeleteModal, deleteUserAccount } = useApp();
  const [confirmText, setConfirmText] = useState('');

  useBodyScrollLock(deleteModalOpen);
  useModalHistory(deleteModalOpen, closeDeleteModal, 'deleteAccount');

  useEffect(() => {
    if (deleteModalOpen) setConfirmText('');
  }, [deleteModalOpen]);

  if (!deleteModalOpen) return null;

  const isConfirmed = confirmText.trim() === 'DELETE';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isConfirmed) return;
    deleteUserAccount();
  };

  return (
    <div className="delete-modal-root">
      <div onClick={closeDeleteModal} className="delete-modal-backdrop">
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
          className="delete-modal-panel fade-in"
        >
          <div className="delete-modal-header">
            <div className="delete-modal-header__text">
              <h2 className="delete-modal-header__title">Delete Account</h2>
              <p className="delete-modal-header__sub">
                This action is permanent and cannot be undone
              </p>
            </div>
            <button
              type="button"
              onClick={closeDeleteModal}
              aria-label="Close"
              className="delete-modal-close"
            >
              ✕
            </button>
          </div>

          <div className="delete-modal-body no-scrollbar">
            <div className="delete-modal-warning">
              Deleting your account will permanently erase your profile, saved
              details, and booking history from YatraCore.
            </div>
            <div>
              <label className="delete-modal-label">
                Type <strong>DELETE</strong> to confirm
              </label>
              <input
                type="text"
                autoComplete="off"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="delete-modal-input"
              />
            </div>
          </div>

          <div className="delete-modal-footer">
            <button
              type="button"
              onClick={closeDeleteModal}
              className="delete-modal-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isConfirmed}
              className="delete-modal-confirm"
            >
              Delete Forever
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
