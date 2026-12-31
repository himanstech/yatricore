'use client';

import { useMemo, useState } from 'react';
import { Loader2, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './LocationModal.css';

// Coordinates used for free, API-keyless nearest-city GPS matching (Haversine)
const CITY_COORDS = {
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  'delhi-ncr': [28.6139, 77.209],
  'new delhi': [28.6139, 77.209],
  kolkata: [22.5726, 88.3639],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  chennai: [13.0827, 80.2707],
  hyderabad: [17.385, 78.4867],
  goa: [15.2993, 74.124],
  pune: [18.5204, 73.8567],
  jaipur: [26.9124, 75.7873],
  ahmedabad: [23.0225, 72.5714],
  kochi: [9.9312, 76.2673],
  puducherry: [11.9416, 79.8083],
  pondicherry: [11.9416, 79.8083],
  chandigarh: [30.7333, 76.7794],
  shimla: [31.1048, 77.1734],
  manali: [32.2432, 77.1892],
  rishikesh: [30.0869, 78.2676],
  dehradun: [30.3165, 78.0322],
  udaipur: [24.5854, 73.7125],
  darjeeling: [27.036, 88.2627],
  gangtok: [27.3389, 88.6065],
  guwahati: [26.1445, 91.7362],
  indore: [22.7196, 75.8577],
  lucknow: [26.8467, 80.9462],
  surat: [21.1702, 72.8311],
  nagpur: [21.1458, 79.0882],
  bhopal: [23.2599, 77.4126],
  mysuru: [12.2958, 76.6394],
  varanasi: [25.3176, 82.9739],
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestCity(lat, lng, cityList) {
  let best = null;
  let bestDist = Infinity;
  for (const city of cityList) {
    const key = city.trim().toLowerCase();
    const coords = CITY_COORDS[key];
    if (!coords) continue;
    const d = haversineKm(lat, lng, coords[0], coords[1]);
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return best;
}

function CityLandmarkIcon({ city }) {
  const k = (city || '').trim().toLowerCase();
  const common = {
    width: 44,
    height: 44,
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (k.includes('mumbai')) {
    return (
      <svg {...common}>
        <path d="M10 50h44M14 50V28l4-4h28l4 4v22" />
        <path d="M24 50V36a8 8 0 0 1 16 0v14" />
        <path d="M14 34h10M40 34h10M20 24v-6M44 24v-6M32 24v-8" />
        <circle cx="32" cy="14" r="2.2" />
        <path d="M18 50V40a2 2 0 0 1 4 0v10M42 50V40a2 2 0 0 1 4 0v10" />
      </svg>
    );
  }
  if (k.includes('delhi')) {
    return (
      <svg {...common}>
        <path d="M10 50h44M16 50V24h32v26" />
        <path d="M24 50V36a8 8 0 0 1 16 0v14" />
        <path d="M13 24h38M18 20h28v4H18zM24 16h16v4H24z" />
        <path d="M16 32h8M40 32h8" />
      </svg>
    );
  }
  if (k.includes('kolkata')) {
    return (
      <svg {...common}>
        <path d="M6 44h52" />
        <path d="M16 50V22l4-6 4 6v28M40 50V22l4-6 4 6v28" />
        <path d="M20 22h24" />
        <path d="M24 22c4 10 12 10 16 0" />
        <path d="M6 44c5-8 8-14 10-18M58 44c-5-8-8-14-10-18" />
        <path d="M12 44v6M52 44v6M28 30v14M36 30v14" />
      </svg>
    );
  }
  if (k.includes('bengaluru') || k.includes('bangalore')) {
    return (
      <svg {...common}>
        <path d="M8 50h48M12 50V34h40v16" />
        <path d="M22 34c0-7 4-12 10-12s10 5 10 12" />
        <path d="M32 14v8M16 34v-4h8M40 34v-4h8" />
        <path d="M18 50V40M26 50V40M32 50V40M38 50V40M46 50V40" />
        <path d="M12 40h40" />
      </svg>
    );
  }
  if (k.includes('chennai')) {
    return (
      <svg {...common}>
        <path d="M12 50h40M16 50l4-10h24l4 10" />
        <path d="M20 40l3-9h18l3 9" />
        <path d="M23 31l3-9h12l3 9" />
        <path d="M26 22l3-7h6l3 7" />
        <path d="M28 50v-6a4 4 0 0 1 8 0v6" />
        <path d="M27 15h10" />
      </svg>
    );
  }
  if (k.includes('hyderabad')) {
    return (
      <svg {...common}>
        <path d="M12 50h40M18 50V22M46 50V22" />
        <path d="M16 22h4M44 22h4M18 18c0-2 2-3 2-3s2 1 2 3M42 18c0-2 2-3 2-3s2 1 2 3" />
        <path d="M18 32h28M18 26h28" />
        <path d="M26 50V39a6 6 0 0 1 12 0v11" />
        <path d="M24 26v6M32 26v6M40 26v6" />
      </svg>
    );
  }
  if (k.includes('goa')) {
    return (
      <svg {...common}>
        <path d="M8 46c6-2 12 2 18 0s12-2 18 0 10 2 12 0" />
        <path d="M16 42h24l-2 4H18z" />
        <path d="M36 42l4-18" />
        <path d="M27 22a14 14 0 0 1 25 5l-25-5z" />
        <circle cx="18" cy="22" r="4" />
      </svg>
    );
  }
  if (k.includes('puducherry') || k.includes('pondicherry')) {
    return (
      <svg {...common}>
        <path d="M14 50h36M24 50l3-26h10l3 26" />
        <path d="M25 24h14M27 24v-6h10v6M25 18l7-6 7 6" />
        <path d="M26 36h12M25 43h14" />
        <path d="M29 12v-3" />
      </svg>
    );
  }

  return <MapPin size={28} strokeWidth={1.7} />;
}

export function LocationModal() {
  const {
    locationModalOpen,
    closeLocationModal,
    cities,
    location,
    setLocation,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);

  useBodyScrollLock(locationModalOpen);
  useModalHistory(locationModalOpen, closeLocationModal, 'location');

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((c) => c.toLowerCase().includes(q));
  }, [cities, query]);

  if (!locationModalOpen) return null;

  const handleSelectCity = (city) => {
    setLocation(city);
    setQuery('');
    closeLocationModal();
    showToast('Location Updated', `Showing events in ${city}.`, 'success');
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast('Unavailable', 'Geolocation is not supported in this browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        const nearest = findNearestCity(latitude, longitude, cities);
        if (nearest) {
          handleSelectCity(nearest);
        } else {
          showToast(
            'City Not Found',
            'Please pick a city from the list below.',
            'info'
          );
        }
      },
      () => {
        setLocating(false);
        showToast(
          'Location Blocked',
          'Allow location access or select your city manually.',
          'error'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  };

  return (
    <div className="loc-modal-root" role="dialog" aria-modal="true" aria-labelledby="loc-modal-title">
      <div onClick={closeLocationModal} className="loc-modal-backdrop">
        <div
          onClick={(e) => e.stopPropagation()}
          className="loc-modal-panel fade-in"
        >
          <div className="loc-modal-header">
            <div className="loc-modal-header__text">
              <h2 id="loc-modal-title" className="loc-modal-header__title">
                Select your city to continue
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
            <div className="loc-modal-search">
              <Search size={16} className="loc-modal-search__icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your city..."
                className="loc-modal-search__input"
              />
            </div>

            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="loc-modal-gps"
            >
              {locating ? (
                <Loader2 size={16} className="loc-modal-gps__spin" />
              ) : (
                <LocateFixed size={16} />
              )}
              <span>{locating ? 'Detecting location...' : 'Use my current location'}</span>
            </button>

            <div className="loc-modal-divider">
              <span>or pick a city</span>
            </div>

            {filteredCities.length > 0 ? (
              <div className="loc-modal-grid">
                {filteredCities.map((city) => {
                  const isActive =
                    city.toLowerCase() === (location || '').toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => handleSelectCity(city)}
                      className={`loc-city-tile ${
                        isActive ? 'loc-city-tile--active' : ''
                      }`}
                    >
                      <span className="loc-city-tile__circle">
                        <CityLandmarkIcon city={city} />
                      </span>
                      <span className="loc-city-tile__name">{city}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="loc-modal-empty">No matching cities found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
