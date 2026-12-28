'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './PrivacyView.css';

export function PrivacyView() {
  const { goBack } = useApp();
  return (
    <div className="privacy-page">
      <SubPageHeader
        title="Privacy Policy"
        onBack={() => goBack('profile')}
        backLabel="Back"
      />
      <div className="privacy-container">
        <div className="privacy-item">
          <div className="privacy-item__title">Data We Collect</div>
          <div>
            We use your name, mobile number, and email solely to deliver booking
            confirmations and GST invoices.
          </div>
        </div>
        <div className="privacy-item">
          <div className="privacy-item__title">Data Protection</div>
          <div>
            Your personal information is encrypted and never sold to third-party
            advertisers.
          </div>
        </div>
      </div>
    </div>
  );
}
