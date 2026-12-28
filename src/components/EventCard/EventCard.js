'use client';

import { useApp } from '@/context/AppContext';
import { fmtDate, getFromPrice, getPlaceholderImg, inr } from '@/lib/helpers';
import './EventCard.css';

export function EventCard({ ev }) {
  const { openDetail } = useApp();
  const fromPrice = getFromPrice(ev);

  return (
    <article onClick={() => openDetail(ev.id)} className="event-card">
      <div className="event-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ev.image}
          alt={ev.title}
          className="event-card__img"
          onError={(e) => {
            e.currentTarget.src = getPlaceholderImg(ev.title, '800x500');
          }}
        />
        <div className="event-card__seats">{ev.seatsLeft} seats left</div>
      </div>
      <div className="event-card__body">
        <div className="event-card__meta">
          <div className="event-card__sub">
            {ev.subcategory} · {ev.city}
          </div>
          <h3 className="event-card__title">{ev.title}</h3>
          <p className="event-card__date">
            {fmtDate(ev.startDate)}
            {ev.duration ? ` · ${ev.duration}` : ''}
          </p>
        </div>
        <div className="event-card__footer">
          <div className="event-card__price">
            {inr(fromPrice)}{' '}
            <span className="event-card__fees">+ fees</span>
          </div>
          <span className="event-card__cta">View →</span>
        </div>
      </div>
    </article>
  );
}
