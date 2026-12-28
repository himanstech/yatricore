'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { fmtDate, inr } from '@/lib/helpers';
import './BookingsView.css';

export function BookingsView() {
  const { myBookings, bookingTab, setBookingTab, navigate, goBack } = useApp();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = myBookings
    .filter((b) => new Date((b.date || '') + 'T00:00:00') >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const past = myBookings
    .filter((b) => new Date((b.date || '') + 'T00:00:00') < today)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const list = bookingTab === 'upcoming' ? upcoming : past;

  return (
    <div className="bookings-page">
      <SubPageHeader
        title="My Bookings"
        onBack={() => goBack('profile')}
        backLabel="Back to Profile"
      />

      <div className="bookings-container">
        <div className="bookings-tabs">
          <button
            type="button"
            onClick={() => setBookingTab('upcoming')}
            className={`bookings-tab ${
              bookingTab === 'upcoming' ? 'bookings-tab--active' : ''
            }`}
          >
            Upcoming ({upcoming.length})
          </button>
          <button
            type="button"
            onClick={() => setBookingTab('past')}
            className={`bookings-tab ${
              bookingTab === 'past' ? 'bookings-tab--active' : ''
            }`}
          >
            Past ({past.length})
          </button>
        </div>

        {list.length > 0 ? (
          <div className="bookings-list">
            {list.map((b) => (
              <div key={b.id} className="booking-card">
                <div className="booking-card__top">
                  <span className="booking-card__id">{b.id}</span>
                  <span
                    className={`booking-card__status ${
                      bookingTab === 'upcoming'
                        ? 'booking-card__status--upcoming'
                        : 'booking-card__status--past'
                    }`}
                  >
                    {bookingTab === 'upcoming'
                      ? b.status || 'Confirmed'
                      : 'Completed'}
                  </span>
                </div>
                <div className="booking-card__title">{b.eventTitle}</div>
                <div className="booking-card__meta">
                  {b.city} · {fmtDate(b.date)} · {String(b.pax).padStart(2, '0')}{' '}
                  {b.pax === 1 ? 'ticket' : 'tickets'}
                </div>
                <div className="booking-card__footer">
                  <span className="booking-card__label">Amount Paid</span>
                  <span className="booking-card__amount tabular-nums">
                    {inr(b.totalAmt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bookings-empty">
            <div className="bookings-empty__title">
              No {bookingTab} bookings
            </div>
            <p className="bookings-empty__sub">
              {bookingTab === 'upcoming'
                ? 'Explore trips, mixers, and workshops to reserve your next spot.'
                : 'Your completed trips and events will appear here.'}
            </p>
            {bookingTab === 'upcoming' && (
              <button
                type="button"
                onClick={() => navigate('home')}
                className="bookings-empty__btn"
              >
                Explore Events
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
