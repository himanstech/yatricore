'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AppSkeleton, InlineLoader } from '@/components/Loaders/Loaders';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import {
  fmtDate,
  fmtTimeAMPM,
  getEventDepartureCity,
  getEventTime,
  getPlaceholderImg,
  inr,
  inrExact,
} from '@/lib/helpers';
import { findEventByKey } from '@/lib/routes';
import './CheckoutView.css';

function RazorpayMark({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM14.26 10.098L3.389 17.166 1.564 24h9.008l3.688-13.902Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CheckoutView() {
  const {
    events,
    selectedEventId,
    user,
    ticketQty,
    updateTicketQty,
    goBack,
    navigate,
    openAuthModal,
    completeCheckoutBooking,
    calculateBookingPrice,
  } = useApp();

  const [pricing, setPricing] = useState(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!user) {
      openAuthModal('login');
    }
  }, [openAuthModal, user]);

  const ev = findEventByKey(events, selectedEventId) || events[0];
  const qty = Math.max(1, ticketQty || 1);

  useEffect(() => {
    if (!ev?.id) return;
    let active = true;
    setPricingLoading(true);
    calculateBookingPrice({ eventId: ev.id, qty }).then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setPricing(res.data);
      } else {
        setPricing(null);
      }
      setPricingLoading(false);
    });
    return () => {
      active = false;
    };
  }, [calculateBookingPrice, ev?.id, qty]);

  if (!ev) return null;

  if (!user) {
    return (
      <div className="checkout-signin-msg">
        Please sign in to access checkout.
      </div>
    );
  }

  const qtyLabel = String(qty).padStart(2, '0');
  const breakdown = pricing
    ? {
        ticketPrice: Number(pricing.ticketPrice ?? pricing.baseAmount ?? 0),
        gstAmount: Number(
          pricing.gstAmount ??
            Number((Number(pricing.ticketPrice ?? pricing.baseAmount ?? 0) * 0.05).toFixed(2))
        ),
        roundOff: Number(pricing.roundOff ?? 0),
        amountPaid: Number(pricing.amountPaid ?? pricing.totalAmount ?? 0),
      }
    : null;

  const isTrip = ev.category === 'Group Trips';
  const isThingToDo = ev.category === 'Things to Do';

  const badgeMod = isTrip
    ? 'checkout-badge--trip'
    : isThingToDo
      ? 'checkout-badge--activity'
      : 'checkout-badge--exp';
  const badgeText = isTrip
    ? 'Group Trip · Tour'
    : isThingToDo
      ? 'Things to Do · Activity Pass'
      : 'Group Experience · Event';
  const qtyTitle = isTrip ? 'Travellers' : isThingToDo ? 'Passes' : 'Ticket Qty';
  const dateLabel = isTrip
    ? 'Start Date & Departure City'
    : isThingToDo
      ? 'Activity Date & Slot'
      : 'Event Date & Time';
  const dateTimeText = isTrip
    ? `${fmtDate(ev.startDate)}${getEventTime(ev) ? ` · ${fmtTimeAMPM(getEventTime(ev))}` : ''} · Departure: ${getEventDepartureCity(ev)}`
    : `${fmtDate(ev.startDate)}${getEventTime(ev) ? ` · ${fmtTimeAMPM(getEventTime(ev))}` : ''}`;
  const locLabel = isTrip
    ? 'Destination / Route'
    : isThingToDo
      ? 'Meeting Point / Venue'
      : 'Event Venue';
  const locationText = ev.venue || `${ev.city}, India`;

  const profileMobile = user.phone || '';
  const profileEmail = user.email || '';

  return (
    <div className="checkout-page">
      <SubPageHeader
        title="Checkout"
        subtitle={`Review ${isTrip ? 'tour' : isThingToDo ? 'activity' : 'event'} & confirm booking`}
        onBack={() => goBack('detail')}
        backLabel="Back to event"
      />

      <div className="checkout-container">
        <section className="checkout-card">
          <div className="checkout-card__top">
            <div className="checkout-event">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ev.image}
                alt={ev.title}
                className="checkout-event__img"
                onError={(e) => {
                  e.currentTarget.src = getPlaceholderImg('YC', '200x200');
                }}
              />
              <div className="checkout-event__info">
                <span className={`checkout-badge ${badgeMod}`}>
                  {badgeText}
                </span>
                <h1 className="checkout-event__title">{ev.title}</h1>
              </div>
            </div>

            <div className="checkout-qty">
              <div className="checkout-qty__label">{qtyTitle}</div>
              <div className="checkout-qty__box">
                <button
                  type="button"
                  onClick={() => updateTicketQty(-1)}
                  aria-label="Remove ticket"
                  className="checkout-qty__btn"
                >
                  −
                </button>
                <span className="checkout-qty__val tabular-nums">{qtyLabel}</span>
                <button
                  type="button"
                  onClick={() => updateTicketQty(1)}
                  aria-label="Add ticket"
                  className="checkout-qty__btn"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="checkout-card__meta">
            <div>
              <div className="checkout-meta__label">{dateLabel}</div>
              <div className="checkout-meta__val">{dateTimeText}</div>
            </div>
            <div>
              <div className="checkout-meta__label">{locLabel}</div>
              <div className="checkout-meta__val">{locationText}</div>
            </div>
          </div>
        </section>

        <section className="checkout-summary">
          <div className="checkout-summary__header">
            <div>
              <div className="checkout-summary__eyebrow">Payment Summary</div>
              <div className="checkout-summary__title">Grand total</div>
            </div>
            <span className="checkout-summary__total tabular-nums">
              {pricingLoading || !breakdown ? (
                <AppSkeleton variant="text" width={72} height={22} />
              ) : (
                inr(breakdown.amountPaid)
              )}
            </span>
          </div>

          {breakdown && (
            <div className="checkout-summary__body">
              <div className="checkout-summary__row">
                <span>Ticket price</span>
                <span className="checkout-summary__val tabular-nums">
                  {inrExact(breakdown.ticketPrice)}
                </span>
              </div>
              <div className="checkout-summary__row">
                <span>GST (5%)</span>
                <span className="checkout-summary__val tabular-nums">
                  {inrExact(breakdown.gstAmount)}
                </span>
              </div>
              {breakdown.roundOff !== 0 && (
                <div className="checkout-summary__row">
                  <span>Round off</span>
                  <span className="checkout-summary__val tabular-nums">
                    {breakdown.roundOff >= 0 ? '+' : ''}
                    {inrExact(breakdown.roundOff)}
                  </span>
                </div>
              )}
              <div className="checkout-summary__total-row">
                <span>Amount paid</span>
                <span className="checkout-summary__paid tabular-nums">
                  {inrExact(breakdown.amountPaid)}
                </span>
              </div>
            </div>
          )}
        </section>

        <section className="checkout-trust">
          <ShieldCheck size={18} strokeWidth={2.2} className="checkout-trust__icon" />
          <div className="checkout-trust__body">
            <div className="checkout-trust__title">
              <span>Secured by</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/razorpay-logo-white.svg"
                alt="Razorpay"
                className="checkout-razorpay-logo checkout-razorpay-logo--dark"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/razorpay-logo.svg"
                alt="Razorpay"
                className="checkout-razorpay-logo checkout-razorpay-logo--light"
              />
              <span>· UPI, Cards, Netbanking &amp; Wallets</span>
            </div>
            <div className="checkout-trust__sub">
              100% refund 7+ days before event · 50% refund 3–6 days before.{' '}
              <button
                type="button"
                className="checkout-trust__link"
                onClick={() => navigate('refund')}
              >
                View Refund Policy
              </button>
            </div>
          </div>
        </section>

        <section className="checkout-contact">
          <div className="checkout-contact__title">Send Booking Details to</div>
          <div className="checkout-contact__line">
            {[profileMobile, profileEmail].filter(Boolean).join(' • ')}
          </div>
        </section>
      </div>

      <div className="checkout-bar">
        <div className="checkout-bar__inner">
          <div>
            <div className="checkout-bar__label">
              {qtyLabel} {qty === 1 ? 'ticket' : 'tickets'} · incl. taxes
            </div>
            <div className="checkout-bar__price tabular-nums">
              {pricingLoading || !breakdown ? (
                <AppSkeleton variant="text" width={76} height={24} />
              ) : (
                inr(breakdown.amountPaid)
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={paying || pricingLoading || !breakdown || Number(ev.seatsLeft) <= 0}
            onClick={async () => {
              if (paying) return;
              setPaying(true);
              try {
                await completeCheckoutBooking(ev.id, qty, breakdown.amountPaid);
              } finally {
                setPaying(false);
              }
            }}
            className="checkout-bar__cta"
          >
            {Number(ev.seatsLeft) <= 0 ? (
              'Sold Out'
            ) : pricingLoading || paying ? (
              <InlineLoader size={18} />
            ) : (
              <>
                <RazorpayMark size={15} />
                <span>Pay with Razorpay</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
