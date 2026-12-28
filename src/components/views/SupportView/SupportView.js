'use client';

import { useState } from 'react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './SupportView.css';

export function SupportView() {
  const { supportTab, setSupportTab, navigate, goBack, showToast } = useApp();
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const isComplaint = supportTab !== 'suggestion';

  const handleSubmit = (e) => {
    e.preventDefault();
    const type = isComplaint ? 'Complaint' : 'Suggestion';
    showToast(
      `${type} Submitted`,
      `Thank you! Our team has received your ${type.toLowerCase()}.`,
      'success'
    );
    setSubject('');
    setDetails('');
    navigate('profile');
  };

  return (
    <div className="support-page">
      <SubPageHeader
        title="Help & Support"
        onBack={() => goBack('profile')}
      />
      <div className="support-container">
        <div className="support-tabs">
          <button
            type="button"
            onClick={() => setSupportTab('complaint')}
            className={`support-tab ${isComplaint ? 'support-tab--active' : ''}`}
          >
            Raise a Complaint
          </button>
          <button
            type="button"
            onClick={() => setSupportTab('suggestion')}
            className={`support-tab ${!isComplaint ? 'support-tab--active' : ''}`}
          >
            Suggestion
          </button>
        </div>

        <form onSubmit={handleSubmit} className="support-form">
          <div>
            <label className="support-label">
              {isComplaint ? 'Issue Subject' : 'Suggestion Title'}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={
                isComplaint
                  ? 'e.g. Booking confirmation delayed'
                  : 'e.g. Add more weekend treks'
              }
              className="support-input"
            />
          </div>
          <div>
            <label className="support-label">Details</label>
            <textarea
              required
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                isComplaint
                  ? 'Describe the issue you faced...'
                  : 'Share your idea to help us improve...'
              }
              className="support-textarea"
            />
          </div>
          <button type="submit" className="support-submit">
            {isComplaint ? 'Submit Complaint' : 'Send Suggestion'}
          </button>
        </form>
      </div>
    </div>
  );
}
