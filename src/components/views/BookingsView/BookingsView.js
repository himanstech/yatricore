'use client';

import { useState } from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import { CancelBookingModal } from '@/components/CancelBookingModal/CancelBookingModal';
import { BookingsSkeleton } from '@/components/Loaders/Loaders';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { fmtDate, inr } from '@/lib/helpers';
import './BookingsView.css';

export function BookingsView() {
  const {
    myBookings,
    bookingsLoading,
    bookingTab,
    setBookingTab,
    navigate,
    goBack,
    withdrawCancellationRequest,
  } = useApp();
  const [cancelTarget, setCancelTarget] = useState(null);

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
            {list.map((b) => {
              const isUpcoming = bookingTab === 'upcoming';
              const isCancelPending = b.status === 'Cancellation Requested';
              const isCancelled = b.status === 'Cancelled';
              const statusClass = !isUpcoming
                ? 'booking-card__status--past'
                : isCancelled
                  ? 'booking-card__status--cancelled'
                  : isCancelPending
                    ? 'booking-card__status--pending'
                    : 'booking-card__status--upcoming';
              const statusLabel = !isUpcoming
                ? 'Completed'
                : isCancelPending
                  ? 'Cancel Requested'
                  : b.status || 'Confirmed';

              return (
                <div key={b.id} className="booking-card">
                  <div className="booking-card__top">
                    <span className="booking-card__id">{b.id}</span>
                    <span className={`booking-card__status ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </div>
                  <div className="booking-card__title">{b.eventTitle}</div>
                  <div className="booking-card__meta">
                    {b.city} · {fmtDate(b.date)} · {String(b.pax).padStart(2, '0')}{' '}
                    {b.pax === 1 ? 'ticket' : 'tickets'}
                  </div>

                  {isUpcoming && isCancelPending && b.cancelRequest && (
                    <div className="booking-cancel-note">
                      <Clock
                        size={14}
                        strokeWidth={2.2}
                        className="booking-cancel-note__icon"
                      />
                      <div className="booking-cancel-note__body">
                        <div className="booking-cancel-note__title">
                          Request{' '}
                          <span className="tabular-nums">
                            {b.cancelRequest.requestId}
                          </span>{' '}
                          under review
                        </div>
                        <div className="booking-cancel-note__sub">
                          Reason: {b.cancelRequest.reason}
                          {b.cancelRequest.note
                            ? ` — ${b.cancelRequest.note}`
                            : ''}
                          . Refunds take 5–7 business days once approved.
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="booking-card__footer">
                    <div className="booking-card__paid">
                      <span className="booking-card__label">Amount Paid</span>
                      <span className="booking-card__amount tabular-nums">
                        {inr(b.totalAmt)}
                      </span>
                    </div>
                    {isUpcoming && !isCancelled && (
                      isCancelPending ? (
                        <button
                          type="button"
                          onClick={() => withdrawCancellationRequest(b.id)}
                          className="booking-action-btn booking-action-btn--withdraw"
                        >
                          <RotateCcw size={13} strokeWidth={2.3} />
                          <span>Withdraw</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="booking-action-btn booking-action-btn--cancel"
                        >
                          Request Cancellation
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : bookingsLoading && myBookings.length === 0 ? (
          <BookingsSkeleton />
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

      <CancelBookingModal
        booking={cancelTarget}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
