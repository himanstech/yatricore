'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './TermsView.css';

export function TermsView() {
  const { navigate } = useApp();
  return (
    <div className="terms-page">
      <SubPageHeader
        title="Terms & Conditions"
        onBack={() => navigate('about')}
        backLabel="Back to About us"
      />
      <div className="terms-container">
        <div className="terms-item">
          <div className="terms-item__title">Booking Acceptance</div>
          <div>
            All reservations made on YatraCore are subject to seat availability
            and host confirmation.
          </div>
        </div>
        <div className="terms-item">
          <div className="terms-item__title">Participant Conduct</div>
          <div>
            Travellers and guests agree to follow safety instructions provided
            by trip captains and local hosts.
          </div>
        </div>
        <div className="terms-item">
          <div className="terms-item__title">Pricing &amp; Fees</div>
          <div>
            Displayed checkout totals include applicable platform fees, GST on
            fees, and rounding adjustments.
          </div>
        </div>
      </div>
    </div>
  );
}
