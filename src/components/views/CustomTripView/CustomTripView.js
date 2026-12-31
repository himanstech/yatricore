'use client';

import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { fmtDate } from '@/lib/helpers';
import './CustomTripView.css';

export function CustomTripView() {
  const {
    user,
    location,
    cities,
    tripStyles,
    lastCustomTripReceipt,
    customTripPreviewOpen,
    setCustomTripPreviewOpen,
    submitCustomTrip,
    resetCustomTripForm,
    navigate,
    goBack,
  } = useApp();

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [departureCity, setDepartureCity] = useState(location || cities[0] || '');
  const [customDepartureCity, setCustomDepartureCity] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travellers, setTravellers] = useState('4');
  const [budget, setBudget] = useState('₹20,000 – ₹35,000');
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const toggleStyle = (style) => {
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resolvedDepartureCity =
      departureCity === 'Other' ? customDepartureCity.trim() : departureCity;
    if (!resolvedDepartureCity) {
      setError('Please enter your departure city.');
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError('Preferred End Date must be on or after the Preferred Start Date.');
      return;
    }
    setError('');
    submitCustomTrip({
      destination: destination.trim(),
      departureCity: resolvedDepartureCity,
      startDate,
      endDate,
      travellers: Math.max(1, parseInt(travellers || '4', 10)),
      budgetPerPerson: budget,
      tripStyles: selectedStyles,
      specialRequests: notes.trim(),
      contact: {
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
    });
  };

  if (lastCustomTripReceipt) {
    const { crmPayload, adminEmail } = lastCustomTripReceipt;
    return (
      <div className="ct-page">
        <SubPageHeader
          title="Plan a Custom Trip"
          subtitle="Custom itinerary request sent to CRM & Admin"
          onBack={() => goBack('home')}
          backLabel="Back to Explore"
        />

        <div className="ct-container">
          <section className="ct-receipt">
            <div className="ct-receipt__hero">
              <div className="ct-receipt__check">
                <Check size={24} strokeWidth={2.5} />
              </div>
              <h2 className="ct-receipt__title">Request Received!</h2>
              <p className="ct-receipt__desc">
                Our trip planners have received your custom request for{' '}
                <strong>{crmPayload.destination}</strong> and will reach out
                shortly.
              </p>
              <div className="ct-receipt__id">
                Request ID:{' '}
                <span className="ct-receipt__id-val tabular-nums">
                  {crmPayload.requestId}
                </span>
              </div>
            </div>

            <div className="ct-badges">
              <span className="ct-badge ct-badge--emerald">✓ Sent to CRM</span>
              <span className="ct-badge ct-badge--blue">✓ Admin Notified</span>
            </div>

            <div className="ct-summary-grid">
              <div>
                <div className="ct-summary-item__label">Destination</div>
                <div className="ct-summary-item__val ct-summary-item__val--truncate">
                  {crmPayload.destination}
                </div>
              </div>
              <div>
                <div className="ct-summary-item__label">Departure</div>
                <div className="ct-summary-item__val">
                  {crmPayload.departureCity}
                </div>
              </div>
              <div>
                <div className="ct-summary-item__label">Travellers</div>
                <div className="ct-summary-item__val">
                  {crmPayload.travellers} pax
                </div>
              </div>
              <div>
                <div className="ct-summary-item__label">Preferred Dates</div>
                <div className="ct-summary-item__val">
                  {fmtDate(crmPayload.startDate)} – {fmtDate(crmPayload.endDate)}
                </div>
              </div>
              <div>
                <div className="ct-summary-item__label">Budget / Person</div>
                <div className="ct-summary-item__val">
                  {crmPayload.budgetPerPerson}
                </div>
              </div>
              <div>
                <div className="ct-summary-item__label">Trip Style</div>
                <div className="ct-summary-item__val ct-summary-item__val--truncate">
                  {crmPayload.tripStyles.length
                    ? crmPayload.tripStyles.join(', ')
                    : 'Any'}
                </div>
              </div>
            </div>

            <div className="ct-payload">
              <button
                type="button"
                onClick={() => setCustomTripPreviewOpen(!customTripPreviewOpen)}
                className="ct-payload__trigger"
              >
                <span className="ct-payload__title">
                  View CRM JSON &amp; Admin Email Payload
                </span>
                <ChevronDown
                  size={16}
                  strokeWidth={2.5}
                  className={`ct-payload__chevron ${
                    customTripPreviewOpen ? 'ct-payload__chevron--open' : ''
                  }`}
                />
              </button>
              {customTripPreviewOpen && (
                <div className="ct-payload__body fade-in">
                  <div>
                    <div className="ct-payload__label ct-payload__label--emerald">
                      CRM Payload (POST /api/crm/leads)
                    </div>
                    <pre className="ct-payload__pre">
                      {JSON.stringify(crmPayload, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <div className="ct-payload__label ct-payload__label--blue">
                      Admin Notification (POST /api/notifications/admin-email)
                    </div>
                    <div className="ct-email-box">
                      <div>
                        <span className="ct-email-box__key">To:</span>{' '}
                        {adminEmail.to}
                      </div>
                      <div>
                        <span className="ct-email-box__key">Subject:</span>{' '}
                        <strong className="ct-email-box__subject">
                          {adminEmail.subject}
                        </strong>
                      </div>
                      <pre className="ct-email-box__body">{adminEmail.body}</pre>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="ct-receipt__actions">
              <button
                type="button"
                onClick={resetCustomTripForm}
                className="ct-btn-secondary"
              >
                Plan Another Trip
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="ct-btn-primary"
              >
                Back to Explore
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="ct-page">
      <SubPageHeader
        title="Plan a Custom Trip"
        subtitle="Custom itinerary request sent to CRM & Admin"
        onBack={() => goBack('home')}
        backLabel="Back to Explore"
      />

      <form onSubmit={handleSubmit} className="ct-container ct-form">
        <section className="ct-card">
          <div className="ct-card__heading-row">
            <span className="ct-card__bar ct-card__bar--blue" />
            <h2 className="ct-card__heading">Your Contact Details</h2>
          </div>
          <div className="ct-grid">
            <div className="ct-field ct-field--full">
              <label className="ct-label">
                Full Name <span className="ct-req">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">
                Email Address <span className="ct-req">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">
                Mobile Number <span className="ct-req">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="ct-input"
              />
            </div>
          </div>
        </section>

        <section className="ct-card">
          <div className="ct-card__heading-row">
            <span className="ct-card__bar ct-card__bar--pink" />
            <h2 className="ct-card__heading">Trip Details</h2>
          </div>
          <div className="ct-grid">
            <div className="ct-field">
              <label className="ct-label">
                Departure City <span className="ct-req">*</span>
              </label>
              <select
                required
                value={departureCity}
                onChange={(e) => setDepartureCity(e.target.value)}
                className="ct-input"
              >
                {(cities.length ? cities : location ? [location] : []).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            {departureCity === 'Other' && (
              <div className="ct-field">
                <label className="ct-label">
                  Specify Departure City <span className="ct-req">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customDepartureCity}
                  onChange={(e) => setCustomDepartureCity(e.target.value)}
                  placeholder="e.g. Pune, Jaipur, Kochi..."
                  className="ct-input"
                />
              </div>
            )}
            <div className="ct-field">
              <label className="ct-label">
                Destination <span className="ct-req">*</span>
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Spiti Valley, Ladakh, Goa..."
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">
                Preferred Start Date <span className="ct-req">*</span>
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">
                Preferred End Date <span className="ct-req">*</span>
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">
                Number of Travellers <span className="ct-req">*</span>
              </label>
              <input
                type="number"
                required
                min={1}
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
                className="ct-input"
              />
            </div>
            <div className="ct-field">
              <label className="ct-label">Estimated Budget per Person</label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="ct-input"
              >
                <option value="Under ₹10,000">Under ₹10,000</option>
                <option value="₹10,000 – ₹20,000">₹10,000 – ₹20,000</option>
                <option value="₹20,000 – ₹35,000">₹20,000 – ₹35,000</option>
                <option value="₹35,000 – ₹50,000">₹35,000 – ₹50,000</option>
                <option value="₹50,000+">₹50,000+</option>
              </select>
            </div>
            {tripStyles.length > 0 && (
              <div className="ct-field ct-field--full">
                <label className="ct-label">Trip Style</label>
                <div className="ct-styles">
                  {tripStyles.map((style) => {
                    const active = selectedStyles.includes(style);
                    return (
                      <button
                        key={style}
                        type="button"
                        onClick={() => toggleStyle(style)}
                        className={`ct-style-pill ${
                          active ? 'ct-style-pill--active' : ''
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="ct-field ct-field--full">
              <label className="ct-label">Special Requests</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any must-visit places, dietary preferences, celebration plans, or accessibility needs..."
                className="ct-textarea"
              />
            </div>
          </div>
        </section>

        {error && <div className="ct-error">{error}</div>}

        <div className="ct-submit-wrap">
          <button type="submit" className="ct-submit-btn">
            Submit Custom Trip Request
          </button>
        </div>
      </form>
    </div>
  );
}
