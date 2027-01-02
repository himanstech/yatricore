'use client';

import { useState } from 'react';
import { Clock, RotateCcw, XCircle } from 'lucide-react';
import { CancelBookingModal } from '@/components/CancelBookingModal/CancelBookingModal';
import { BookingsSkeleton } from '@/components/Loaders/Loaders';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { fmtDate, inr } from '@/lib/helpers';
import './BookingsView.css';

export function BookingsView() {
  const {
    myBookings,
    events,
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

  const getEventDateStr = (b) => {
    if (b.eventDate) return b.eventDate;
    const matched = events.find((e) => e.id === b.eventId);
    if (matched?.startDate) return matched.startDate;
    return b.date || '';
  };

  const toLocalDate = (dateStr) => {
    if (!dateStr) return null;
    const normalized = String(dateStr).slice(0, 10);
    const d = new Date(`${normalized}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const enrichedBookings = myBookings.map((b) => ({
    ...b,
    resolvedEventDate: getEventDateStr(b),
  }));

  const upcoming = enrichedBookings
    .filter((b) => {
      const d = toLocalDate(b.resolvedEventDate);
      return !d || d >= today;
    })
    .sort((a, b) => {
      const da = toLocalDate(a.resolvedEventDate)?.getTime() || 0;
      const db = toLocalDate(b.resolvedEventDate)?.getTime() || 0;
      return da - db;
    });

  const past = enrichedBookings
    .filter((b) => {
      const d = toLocalDate(b.resolvedEventDate);
      return d && d < today;
    })
    .sort((a, b) => {
      const da = toLocalDate(a.resolvedEventDate)?.getTime() || 0;
      const db = toLocalDate(b.resolvedEventDate)?.getTime() || 0;
      return db - da;
    });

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
              const isRefunded = b.status === 'Refunded';
              const isCancelled = b.status === 'Cancelled' || isRefunded;
              const statusClass = !isUpcoming
                ? 'booking-card__status--past'
                : isRefunded
                  ? 'booking-card__status--refunded'
                  : isCancelled
                    ? 'booking-card__status--cancelled'
                    : isCancelPending
                      ? 'booking-card__status--pending'
                      : 'booking-card__status--upcoming';
              const statusLabel = !isUpcoming
                ? isRefunded
                  ? 'Refunded'
                  : isCancelled
                    ? 'Cancelled'
                    : 'Completed'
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
                    {b.city} · {fmtDate(b.resolvedEventDate)} · {String(b.pax).padStart(2, '0')}{' '}
                    {b.pax === 1 ? 'ticket' : 'tickets'}
                  </div>
                  {b.paymentId && (
                    <div className="booking-card__payment-ref tabular-nums">
                      Payment ID: {b.paymentId}
                      {b.method ? ` · ${b.method}` : ''}
                    </div>
                  )}

                  {isRefunded && b.refundDetails && (
                    <div className="booking-refund-note">
                      <div className="booking-refund-note__title">
                        Refunded {inr(b.refundDetails.amount ?? b.totalAmt)}
                        {b.refundDetails.percentage !== undefined
                          ? ` (${b.refundDetails.percentage}%)`
                          : ''}
                      </div>
                      <div className="booking-refund-note__sub tabular-nums">
                        {b.refundDetails.refundId && b.refundDetails.refundId !== 'NO_REFUND'
                          ? `Refund ID: ${b.refundDetails.refundId}`
                          : 'Refund initiated'}
                        {b.refundDetails.policyTier ? ` · ${b.refundDetails.policyTier}` : ''}
                        {b.refundDetails.status ? ` · Status: ${b.refundDetails.status}` : ''}
                      </div>
                    </div>
                  )}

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

                  {!isCancelled &&
                    !isCancelPending &&
                    (() => {
                      const rejectedReq =
                        b.cancelRequest?.status === 'Rejected'
                          ? b.cancelRequest
                          : Array.isArray(b.cancelRequestHistory)
                            ? b.cancelRequestHistory.find((r) => r?.status === 'Rejected')
                            : null;
                      if (!rejectedReq) return null;
                      return (
                        <div className="booking-cancel-note booking-cancel-note--rejected">
                          <XCircle
                            size={14}
                            strokeWidth={2.2}
                            className="booking-cancel-note__icon booking-cancel-note__icon--rejected"
                          />
                          <div className="booking-cancel-note__body">
                            <div className="booking-cancel-note__title booking-cancel-note__title--rejected">
                              Cancellation request{' '}
                              <span className="tabular-nums">
                                {rejectedReq.requestId}
                              </span>{' '}
                              declined
                            </div>
                            <div className="booking-cancel-note__sub">
                              Reason:{' '}
                              {rejectedReq.rejectionReason ||
                                rejectedReq.adminNote ||
                                'Declined by organizer'}
                              {rejectedReq.reviewedAt
                                ? ` · Reviewed ${rejectedReq.reviewedAt}`
                                : ''}
                              . Your booking remains confirmed.
                            </div>
                          </div>
                        </div>
                      );
                    })()}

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
