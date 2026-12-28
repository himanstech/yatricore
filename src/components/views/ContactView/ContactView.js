'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './ContactView.css';

export function ContactView() {
  const { navigate } = useApp();
  const issues = [
    {
      title: 'Account Issues',
      desc: 'Password reset, account verification, profile updates',
    },
    {
      title: 'Event Problems',
      desc: 'Booking issues, refunds, event cancellations',
    },
    {
      title: 'Payment Questions',
      desc: 'Billing, payment methods, transaction history',
    },
    {
      title: 'Technical Support',
      desc: 'App crashes, login problems, feature issues',
    },
  ];

  return (
    <div className="contact-page">
      <SubPageHeader
        title="Contact Our Support Team"
        onBack={() => navigate('profile')}
      />
      <div className="contact-container">
        <section className="contact-section">
          <h2 className="contact-heading">Get Help</h2>
          <p className="contact-text">
            We are here to help! Our backend support team is available to assist
            you with any questions, issues or concerns you may have about using
            YatraCore.
          </p>
        </section>

        <section className="contact-section">
          <h2 className="contact-heading">Contact Methods</h2>
          <div className="contact-card">
            For any issues, write us an email at{' '}
            <a href="mailto:contactus@yatracore.in" className="contact-email">
              contactus@yatracore.in
            </a>
          </div>
        </section>

        <section className="contact-section">
          <h2 className="contact-heading">Common Issues</h2>
          <div className="contact-issues">
            {issues.map((item) => (
              <div key={item.title} className="contact-issue">
                <div className="contact-issue__title">{item.title}</div>
                <div className="contact-issue__desc">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="contact-section">
          <h2 className="contact-heading">Response Times</h2>
          <div className="contact-card">
            <ul className="contact-bullet-list">
              <li>
                <strong>Email:</strong> Within 24 hours
              </li>
            </ul>
          </div>
        </section>

        <section className="contact-section">
          <h2 className="contact-heading">Feedback</h2>
          <p className="contact-text">
            We value your feedback! If you have suggestions for improving our
            service or want to report a bug, please don&apos;t hesitate to reach
            out. Your input helps us make YatraCore better for everyone.
          </p>
        </section>
      </div>
    </div>
  );
}
