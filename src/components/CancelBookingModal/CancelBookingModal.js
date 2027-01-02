'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { bookingsApi } from '@/lib/api';
import { fmtDate, inr } from '@/lib/helpers';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { useModalHistory } from '@/lib/useModalHistory';
import './CancelBookingModal.css';

const CANCEL_REASONS = [
  'Change of plans',
  'Schedule conflict',
  'Medical / emergency',
  'Booked by mistake',
  'Found a better option',
  'Other',
];

export function CancelBookingModal({ booking, onClose }) {
  const { events, requestBookingCancellation } = useApp();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [refundPreview, setRefundPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useBodyScrollLock(Boolean(booking));
  useModalHistory(Boolean(booking), onClose, 'cancelBooking');

  useEffect(() => {
    if (!booking) return;
    setReason('');
    setNote('');
    setReceipt(null);
    setSubmitting(false);
    setRefundPreview(null);
    setPreviewLoading(true);
    let active = true;
    bookingsApi
      .getRefundPreview(booking.id)
      .then((res) => {
        if (active && res?.data) setRefundPreview(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setPreviewLoading(false);
      });
    return () => {
      active = false;
    };
  }, [booking]);

  if (!booking) return null;

  const matchedEvent = events.find(
    (ev) => ev.id === booking.eventId || ev.title.toLowerCase() === (booking.eventTitle || '').toLowerCase()
  );
  const policyText =
    refundPreview?.eventPolicy ||
    matchedEvent?.policy ||
    'Eligible refunds are processed back to the original payment method within 5–7 business days via Razorpay.';

  const requiresNote = reason === 'Other';
  const canSubmit = Boolean(reason) && (!requiresNote || note.trim().length > 0) && !submitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const req = await requestBookingCancellation(booking.id, {
        reason,
        note: note.trim(),
      });
      if (req) setReceipt(req);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cancel-modal-root" role="dialog" aria-modal="true">
      <div onClick={onClose} className="cancel-modal-backdrop">
        {receipt ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="cancel-modal-panel fade-in"
          >
            <div className="cancel-modal-header">
              <div className="cancel-modal-header__text">
                <h2 className="cancel-modal-header__title cancel-modal-header__title--ok">
                  Request Received
                </h2>
                <p className="cancel-modal-header__sub">
                  We&apos;ve logged your cancellation request
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cancel-modal-close"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div className="cancel-modal-body no-scrollbar">
              <div className="cancel-receipt-hero">
                <div className="cancel-receipt-icon">
                  <CheckCircle2 size={28} strokeWidth={2.2} />
                </div>
                <div className="cancel-receipt-title">
                  Cancellation Request Submitted
                </div>
                <p className="cancel-receipt-sub">
                  Our support team will review your request and send an update
                  to your registered email and WhatsApp.
                </p>
              </div>

              <div className="cancel-summary">
                <div className="cancel-summary__row">
                  <span className="cancel-summary__label">Request ID</span>
                  <span className="cancel-summary__val cancel-summary__val--pink tabular-nums">
                    {receipt.requestId}
                  </span>
                </div>
                <div className="cancel-summary__row">
                  <span className="cancel-summary__label">Booking ID</span>
                  <span className="cancel-summary__val tabular-nums">
                    {booking.id}
                  </span>
                </div>
                <div className="cancel-summary__row">
                  <span className="cancel-summary__label">Event</span>
                  <span className="cancel-summary__val">
                    {booking.eventTitle}
                  </span>
                </div>
                <div className="cancel-summary__row">
                  <span className="cancel-summary__label">Reason</span>
                  <span className="cancel-summary__val">{receipt.reason}</span>
                </div>
                {receipt.note && (
                  <div className="cancel-summary__row">
                    <span className="cancel-summary__label">Notes</span>
                    <span className="cancel-summary__val">{receipt.note}</span>
                  </div>
                )}
              </div>

              <div className="cancel-policy-note">
                Eligible refunds are processed back to your original payment
                method within <strong>5–7 business days</strong> after approval.
              </div>
            </div>

            <div className="cancel-modal-footer">
              <button
                type="button"
                onClick={onClose}
                className="cancel-modal-done"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="cancel-modal-panel fade-in"
          >
            <div className="cancel-modal-header">
              <div className="cancel-modal-header__text">
                <h2 className="cancel-modal-header__title">
                  Request Cancellation
                </h2>
                <p className="cancel-modal-header__sub">
                  Tell us why you&apos;d like to cancel {booking.id}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cancel-modal-close"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div className="cancel-modal-body no-scrollbar">
              <div className="cancel-booking-mini">
                <div className="cancel-booking-mini__top">
                  <span className="cancel-booking-mini__id">{booking.id}</span>
                  <span className="cancel-booking-mini__amt tabular-nums">
                    {inr(booking.totalAmt)}
                  </span>
                </div>
                <div className="cancel-booking-mini__title">
                  {booking.eventTitle}
                </div>
                <div className="cancel-booking-mini__meta">
                  {booking.city} · {fmtDate(booking.date)} ·{' '}
                  {String(booking.pax).padStart(2, '0')}{' '}
                  {booking.pax === 1 ? 'ticket' : 'tickets'}
                </div>
              </div>

              {(previewLoading || refundPreview) && (
                <div
                  className={`cancel-refund-est ${
                    refundPreview?.percentage === 100
                      ? 'cancel-refund-est--full'
                      : refundPreview?.percentage > 0
                        ? 'cancel-refund-est--partial'
                        : 'cancel-refund-est--none'
                  }`}
                >
                  {previewLoading ? (
                    <div className="cancel-refund-est__loading">
                      Calculating refund eligibility...
                    </div>
                  ) : (
                    <>
                      <div className="cancel-refund-est__top">
                        <span>Estimated Refund ({refundPreview.percentage}%)</span>
                        <strong className="tabular-nums">
                          {inr(refundPreview.refundAmount)}
                        </strong>
                      </div>
                      <div className="cancel-refund-est__meta">
                        {refundPreview.policyTier}
                        {refundPreview.daysUntilEvent !== null
                          ? ` · ${Math.max(0, refundPreview.daysUntilEvent)} day${refundPreview.daysUntilEvent === 1 ? '' : 's'} remaining`
                          : ''}
                      </div>
                      {refundPreview.cancellationFee > 0 && (
                        <div className="cancel-refund-est__meta">
                          Cancellation fee: {inr(refundPreview.cancellationFee)}
                        </div>
                      )}
                      <div className="cancel-refund-est__sub">
                        {refundPreview.eligible
                          ? `Returned to your original ${refundPreview.method || 'Razorpay'} payment method within ${refundPreview.timelineText || '5–7 business days'} once approved.`
                          : 'This booking falls in the non-refundable window. Final decision rests with admin review.'}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="cancel-policy-alert">
                <AlertTriangle
                  size={16}
                  strokeWidth={2.2}
                  className="cancel-policy-alert__icon"
                />
                <div className="cancel-policy-alert__text">
                  <strong>Policy:</strong>{' '}
                  {(() => {
                    const lines = String(policyText)
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    const isBullets =
                      lines.length > 1 || lines.some((l) => /^[•\-*]\s+/.test(l));
                    return isBullets ? (
                      <ul className="cancel-policy-alert__bullets">
                        {lines.map((line, lIdx) => (
                          <li key={lIdx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                        ))}
                      </ul>
                    ) : (
                      lines[0]
                    );
                  })()}
                </div>
              </div>

              <div className="cancel-field">
                <label className="cancel-label">
                  Select a reason <span className="cancel-req">*</span>
                </label>
                <div className="cancel-reasons">
                  {CANCEL_REASONS.map((r) => {
                    const active = reason === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setReason(r)}
                        aria-pressed={active}
                        className={`cancel-reason-pill ${
                          active ? 'cancel-reason-pill--active' : ''
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="cancel-field">
                <label className="cancel-label" htmlFor="cancel-note-input">
                  Additional details{' '}
                  {requiresNote ? (
                    <span className="cancel-req">*</span>
                  ) : (
                    <span className="cancel-opt">(optional)</span>
                  )}
                </label>
                <textarea
                  id="cancel-note-input"
                  rows={3}
                  required={requiresNote}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    requiresNote
                      ? 'Please tell us more about your reason...'
                      : 'Add any helpful context for our support team...'
                  }
                  className="cancel-textarea"
                />
              </div>
            </div>

            <div className="cancel-modal-footer">
              <button
                type="button"
                onClick={onClose}
                className="cancel-modal-keep"
              >
                Keep Booking
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="cancel-modal-submit"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
