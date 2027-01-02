'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { paymentsApi } from '@/lib/api';
import './RefundView.css';

const DEFAULT_POLICY = {
  currency: 'INR',
  timelineText: '5–7 business days',
  gateway: 'Razorpay',
  tiers: [
    {
      id: 'full',
      percentage: 100,
      label: '7+ days before event',
      description: 'Full 100% refund back to your original payment method via Razorpay.',
    },
    {
      id: 'partial',
      percentage: 50,
      label: '3–6 days before event',
      description: '50% refund of the booking total. Remaining 50% covers reserved logistics.',
    },
    {
      id: 'none',
      percentage: 0,
      label: 'Less than 3 days before event',
      description: 'Non-refundable window due to finalized vendor and seat commitments.',
    },
  ],
  organiserCancellation: {
    percentage: 100,
    label: 'Cancelled by YatraCore / Weather',
    description: '100% full refund initiated automatically via Razorpay within 24 hours.',
  },
  notes: [
    'Refunds are always returned to the original payment method used on Razorpay (UPI, Card, Netbanking, or Wallet).',
    'Standard bank settlement takes 5–7 business days after Razorpay processes the refund.',
    'Some trips or experiences may specify custom event-specific terms on their detail page; in case of conflict, the event-specific note applies upon admin review.',
    'You can track your live Refund ID (rfnd_...) directly inside My Bookings once approved.',
  ],
};

export function RefundView() {
  const { goBack } = useApp();
  const [policy, setPolicy] = useState(DEFAULT_POLICY);

  useEffect(() => {
    let active = true;
    paymentsApi
      .getRefundPolicy()
      .then((res) => {
        if (active && res?.data?.tiers?.length) {
          setPolicy(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="refund-page">
      <SubPageHeader
        title="Refund & Cancellation Policy"
        onBack={() => goBack('profile')}
        backLabel="Back"
      />
      <div className="refund-container">
        <div className="refund-hero">
          <ShieldCheck size={20} strokeWidth={2.2} className="refund-hero__icon" />
          <div>
            <div className="refund-hero__title">
              Transparent Refunds Powered by {policy.gateway || 'Razorpay'}
            </div>
            <div className="refund-hero__sub">
              Every refund is calculated automatically from the number of days
              remaining before your trip or event starts and returned to your
              original payment source within{' '}
              <strong>{policy.timelineText || '5–7 business days'}</strong>.
            </div>
          </div>
        </div>

        <div className="refund-tiers">
          {(policy.tiers || []).map((tier) => (
            <div
              key={tier.id || tier.label}
              className={`refund-tier refund-tier--${tier.percentage === 100 ? 'full' : tier.percentage > 0 ? 'partial' : 'none'}`}
            >
              <div className="refund-tier__head">
                <span className="refund-tier__label">{tier.label}</span>
                <span className="refund-tier__pct tabular-nums">
                  {tier.percentage}% Refund
                </span>
              </div>
              <div className="refund-tier__desc">{tier.description}</div>
            </div>
          ))}
        </div>

        {policy.organiserCancellation && (
          <div className="refund-item refund-item--emerald">
            <div className="refund-item__title">
              {policy.organiserCancellation.label} —{' '}
              {policy.organiserCancellation.percentage}% Refund
            </div>
            <div>{policy.organiserCancellation.description}</div>
          </div>
        )}

        <div className="refund-item">
          <div className="refund-item__title">Event-Specific Terms</div>
          <div>
            Each group trip, experience, or activity specifies its own
            cancellation window on its detail page. You&apos;ll see your exact
            estimated refund before submitting a cancellation request.
          </div>
        </div>

        <div className="refund-item">
          <div className="refund-item__title">How Refunds Are Processed</div>
          <ul className="refund-notes-list">
            {(policy.notes || []).map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
