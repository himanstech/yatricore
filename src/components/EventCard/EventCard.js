'use client';

import { MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  fmtDate,
  fmtTimeAMPM,
  getEventDepartureCity,
  getEventDurationLabel,
  getEventTime,
  getFromPrice,
  getPlaceholderImg,
  inr,
} from '@/lib/helpers';
import './EventCard.css';

export function EventCard({ ev }) {
  const { openDetail } = useApp();
  const fromPrice = getFromPrice(ev);

  const highlights = ev.dayList?.length
    ? ev.dayList.slice(0, 3).map((d, idx) => ({
        label: d.title,
        meta: `Day ${idx + 1}`,
      }))
    : (ev.inclusions || []).slice(0, 3).map((item) => ({
        label: item,
        meta: '',
      }));

  return (
    <article onClick={() => openDetail(ev.id)} className="event-card">
      <div className="event-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ev.image}
          alt={ev.title}
          className="event-card__img"
          onError={(e) => {
            e.currentTarget.src = getPlaceholderImg(ev.title, '800x600');
          }}
        />
        <div className="event-card__scrim" />
        <div className="event-card__top-badges">
          <span
            className={`event-card__seats ${
              Number(ev.seatsLeft) <= 0 ? 'event-card__seats--soldout' : ''
            }`}
          >
            {Number(ev.seatsLeft) <= 0 ? 'Sold Out' : `${ev.seatsLeft} seats left`}
          </span>
          {getEventDurationLabel(ev) && (
            <span className="event-card__duration">{getEventDurationLabel(ev)}</span>
          )}
        </div>
        <div className="event-card__overlay">
          <h3 className="event-card__title">{ev.title}</h3>
          {ev.hostName && (() => {
            const avatarUrl = ev.hostInfo?.avatarUrl || '';
            const initials = ev.hostName
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0].toUpperCase())
              .join('');
            return (
              <span className="event-card__host-badge">
                <span className="event-card__host-avatar" aria-hidden="true">
                  {avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarUrl}
                      alt=""
                      className="event-card__host-avatar-img"
                    />
                  ) : (
                    initials || 'H'
                  )}
                </span>
                <span className="event-card__host-name">{ev.hostName}</span>
              </span>
            );
          })()}
          <div className="event-card__loc">
            <MapPin size={12} strokeWidth={2.2} className="event-card__pin" />
            <span>{getEventDepartureCity(ev)}</span>
            {ev.subcategory && (
              <>
                <span className="event-card__dot-sep">·</span>
                <span className="event-card__subcat">{ev.subcategory}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="event-card__body">
        {highlights.length > 0 && (
          <ul className="event-card__timeline">
            {highlights.map((h) => (
              <li key={h.label} className="event-card__step">
                <span className="event-card__step-dot" aria-hidden="true" />
                <span className="event-card__step-label">{h.label}</span>
                {h.meta && (
                  <span className="event-card__step-meta">{h.meta}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="event-card__more">More details</div>

        <div className="event-card__footer">
          <div className="event-card__price-wrap">
            <span className="event-card__price tabular-nums">
              {inr(fromPrice)}
            </span>
            <span className="event-card__fees">+ taxes</span>
          </div>
          <div className="event-card__when">
            <span className="event-card__date">{fmtDate(ev.startDate)}</span>
            {getEventTime(ev) && (
              <span className="event-card__time">
                {fmtTimeAMPM(getEventTime(ev))}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
