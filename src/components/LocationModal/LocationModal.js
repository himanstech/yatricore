'use client';

import { X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './LocationModal.css';

export function LocationModal() {
  const {
    locationModalOpen,
    closeLocationModal,
    cities,
    location,
    setLocation,
    showToast,
  } = useApp();

  useBodyScrollLock(locationModalOpen);
  useModalHistory(locationModalOpen, closeLocationModal, 'location');

  if (!locationModalOpen) return null;

  const handleSelectCity = (city) => {
    setLocation(city);
    closeLocationModal();
    showToast('Location Updated', `Showing events in ${city}.`, 'success');
  };

  return (
    <div
      className="loc-modal-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loc-modal-title"
    >
      <div onClick={closeLocationModal} className="loc-modal-backdrop">
        <div
          onClick={(e) => e.stopPropagation()}
          className="loc-modal-panel fade-in"
        >
          <div className="loc-modal-header">
            <div className="loc-modal-header__text">
              <h2 id="loc-modal-title" className="loc-modal-header__title">
                Select your city
              </h2>
              <p className="loc-modal-header__sub">
                Discover trips, mixers, and activities near you
              </p>
            </div>
            <button
              type="button"
              onClick={closeLocationModal}
              aria-label="Close"
              className="loc-modal-close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="loc-modal-body no-scrollbar">
            <div className="loc-modal-grid">
              {cities.map((city) => {
                const isActive =
                  city.toLowerCase() === (location || '').toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleSelectCity(city)}
                    className={`loc-city-chip ${
                      isActive ? 'loc-city-chip--active' : ''
                    }`}
                  >
                    <span className="loc-city-chip__name">{city}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
