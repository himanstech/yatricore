'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './RefundView.css';

export function RefundView() {
  const { goBack } = useApp();
  return (
    <div className="refund-page">
      <SubPageHeader
        title="Refund & Cancellation Policy"
        onBack={() => goBack('profile')}
        backLabel="Back"
      />
      <div className="refund-container">
        <div className="refund-item">
          <div className="refund-item__title">Event-Specific Terms</div>
          <div>
            Each group trip, experience, or activity specifies its own
            cancellation window on its detail page.
          </div>
        </div>
        <div className="refund-item">
          <div className="refund-item__title">Refund Timeline</div>
          <div>
            Eligible refunds are processed back to the original payment method
            within 5–7 business days.
          </div>
        </div>
      </div>
    </div>
  );
}
