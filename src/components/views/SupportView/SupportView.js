'use client';

import { useEffect, useState } from 'react';
import { InlineLoader, SupportTicketsSkeleton } from '@/components/Loaders/Loaders';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './SupportView.css';

export function SupportView() {
  const {
    user,
    mySupportTickets,
    supportTicketsLoading,
    supportTab,
    setSupportTab,
    goBack,
    submitSupportTicket,
    refreshMySupportTickets,
  } = useApp();
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isComplaint = supportTab !== 'suggestion';

  useEffect(() => {
    if (user) {
      refreshMySupportTickets();
    }
  }, [refreshMySupportTickets, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const type = isComplaint ? 'Complaint' : 'Suggestion';
    setSubmitting(true);
    const res = await submitSupportTicket({
      type,
      subject: subject.trim(),
      details: details.trim(),
    });
    setSubmitting(false);
    if (res.ok) {
      setSubject('');
      setDetails('');
    }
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
          <button type="submit" disabled={submitting} className="support-submit">
            {submitting ? (
              <InlineLoader size={18} />
            ) : isComplaint ? (
              'Submit Complaint'
            ) : (
              'Send Suggestion'
            )}
          </button>
        </form>

        {user && (
          <section className="support-history">
            <h2 className="support-history__title">Your Tickets</h2>
            {supportTicketsLoading && mySupportTickets.length === 0 ? (
              <SupportTicketsSkeleton />
            ) : mySupportTickets.length === 0 ? (
              <div className="support-history__empty">
                No complaints or suggestions submitted yet.
              </div>
            ) : (
              <div className="support-history__list">
                {mySupportTickets.map((t) => {
                  const statusClass =
                    t.status === 'Resolved'
                      ? 'support-ticket__status--resolved'
                      : t.status === 'In Progress'
                        ? 'support-ticket__status--progress'
                        : 'support-ticket__status--open';
                  return (
                    <article key={t.id || t._id} className="support-ticket">
                      <div className="support-ticket__top">
                        <span className="support-ticket__type">{t.type}</span>
                        <span className={`support-ticket__status ${statusClass}`}>
                          {t.status || 'Open'}
                        </span>
                      </div>
                      <h3 className="support-ticket__subject">{t.subject}</h3>
                      <p className="support-ticket__details">{t.details}</p>
                      {t.createdAt && (
                        <div className="support-ticket__date">
                          {new Date(t.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
