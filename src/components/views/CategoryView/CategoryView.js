'use client';

import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  fmtDate,
  fmtTimeAMPM,
  getFromPrice,
  getPlaceholderImg,
  inr,
  isGenderPricing,
} from '@/lib/helpers';
import './CategoryView.css';

export function CategoryView({ headerMode = 'top' }) {
  const {
    events,
    category,
    location,
    subcategory,
    setSubcategory,
    search,
    catPage,
    setCatPage,
    catPerPage,
    catBannerIndex,
    setCatBannerIndex,
    navigate,
    openDetail,
  } = useApp();

  const cat = category || 'All';
  const baseForCat = events.filter((ev) => {
    const matchCat = cat === 'All' || ev.category === cat;
    const matchLoc =
      ev.category === 'Group Trips' ||
      ev.city.toLowerCase() === location.toLowerCase();
    return matchCat && matchLoc;
  });

  const subcats = [
    'All',
    ...Array.from(new Set(baseForCat.map((e) => e.subcategory).filter(Boolean))),
  ];
  const q = search.trim().toLowerCase();
  const filtered = baseForCat.filter((ev) => {
    const matchSub = subcategory === 'All' || ev.subcategory === subcategory;
    const matchSearch =
      !q ||
      `${ev.title} ${ev.category} ${ev.subcategory} ${ev.city}`
        .toLowerCase()
        .includes(q);
    return matchSub && matchSearch;
  });

  const ctaLabel =
    cat === 'Group Experiences'
      ? 'Reserve Spot'
      : cat === 'Things to Do'
        ? 'Book Passes'
        : 'Book Now';
  const bannerSlides = baseForCat;
  const activeBannerIdx = bannerSlides.length
    ? catBannerIndex % bannerSlides.length
    : 0;
  const bannerTitle =
    cat === 'All'
      ? `All Events in ${location}`
      : cat === 'Group Trips'
        ? 'Group Trips'
        : `${cat} in ${location}`;

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / catPerPage));
  const safePage = Math.min(Math.max(1, catPage), totalPages);
  const startIdx = (safePage - 1) * catPerPage;
  const paginated = filtered.slice(startIdx, startIdx + catPerPage);

  return (
    <div className="cat-page">
      {bannerSlides.length > 0 && (
        <div className="cat-banner">
          <div id="cat-top-bar" className={`cat-topbar cat-topbar--${headerMode}`}>
            <div className="cat-topbar__inner">
              <button
                type="button"
                onClick={() => navigate('home')}
                aria-label="Back to Explore"
                className="cat-topbar__back"
              >
                <ChevronLeft size={16} strokeWidth={2.5} />
              </button>
              <div className="cat-topbar__text">
                <div className="cat-topbar__title">{bannerTitle}</div>
                {cat !== 'Group Trips' && (
                  <div className="cat-topbar__city">{location}</div>
                )}
              </div>
            </div>
          </div>

          {bannerSlides.map((s, idx) => {
            const fromPrice = getFromPrice(s);
            return (
              <div
                key={s.id}
                className={`cat-banner__slide ${
                  idx === activeBannerIdx
                    ? 'cat-banner__slide--active'
                    : 'cat-banner__slide--hidden'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt={s.title}
                  className="cat-banner__img"
                  onError={(e) => {
                    e.currentTarget.src = getPlaceholderImg(s.title, '1600x1000');
                  }}
                />
                <div className="cat-banner__scrim" />
                <div className="cat-banner__content">
                  <div className="cat-banner__pill">
                    <span className="cat-banner__pill-dot" />
                    {s.subcategory || s.category}
                  </div>
                  <h1 className="cat-banner__title">{s.title}</h1>
                  <p className="cat-banner__meta">
                    {fmtDate(s.startDate)}
                    {s.duration ? ` · ${s.duration}` : ''}
                    {s.startTime ? ` · ${fmtTimeAMPM(s.startTime)}` : ''}
                  </p>
                  <div className="cat-banner__actions">
                    <button
                      type="button"
                      onClick={() => openDetail(s.id)}
                      className="cat-banner__cta"
                    >
                      {ctaLabel}
                    </button>
                    <div className="cat-banner__price-wrap">
                      <div className="cat-banner__price-label">From</div>
                      <div className="cat-banner__price">{inr(fromPrice)}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {bannerSlides.length > 1 && (
            <div className="cat-banner__dots">
              {bannerSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setCatBannerIndex(idx)}
                  className={`cat-banner__dot ${
                    idx === activeBannerIdx ? 'cat-banner__dot--active' : ''
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="cat-container">
        {subcats.length > 1 && (
          <div className="cat-subtabs no-scrollbar">
            {subcats.map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => {
                  setSubcategory(sc);
                  setCatPage(1);
                }}
                className={`cat-subtab ${
                  subcategory === sc ? 'cat-subtab--active' : ''
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        )}

        <div className="cat-grid">
          {paginated.length > 0 ? (
            paginated.map((ev) => {
              const gender = isGenderPricing(ev.category);
              const fromPrice = getFromPrice(ev);
              return (
                <article
                  key={ev.id}
                  onClick={() => openDetail(ev.id)}
                  className="cat-card"
                >
                  <div className="cat-card__media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ev.image}
                      alt={ev.title}
                      className="cat-card__img"
                      onError={(e) => {
                        e.currentTarget.src = getPlaceholderImg(
                          ev.title,
                          '800x500'
                        );
                      }}
                    />
                    <span className="cat-card__cat">{ev.category}</span>
                    <div className="cat-card__seats">{ev.seatsLeft} seats left</div>
                  </div>
                  <div className="cat-card__body">
                    <div className="cat-card__meta">
                      <div className="cat-card__sub">
                        {ev.subcategory} · {ev.city}
                      </div>
                      <h3 className="cat-card__title">{ev.title}</h3>
                      <p className="cat-card__date">
                        {fmtDate(ev.startDate)}
                        {ev.duration ? ` · ${ev.duration}` : ''}
                        {ev.startTime ? ` · ${fmtTimeAMPM(ev.startTime)}` : ''}
                      </p>
                    </div>
                    <div className="cat-card__footer">
                      <div>
                        <div className="cat-card__price-label">
                          {gender ? 'Starts from' : 'Per person'}
                        </div>
                        <div className="cat-card__price">
                          {inr(fromPrice)}{' '}
                          <span className="cat-card__gst">+ GST</span>
                        </div>
                      </div>
                      <span className="cat-card__cta">View Details</span>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="cat-empty">
              No events match your current filters in {location}.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="cat-pagination">
            <div className="cat-pagination__info">
              Showing{' '}
              <strong>
                {startIdx + 1}–{Math.min(startIdx + catPerPage, totalItems)}
              </strong>{' '}
              of <strong>{totalItems}</strong> events
            </div>
            <div className="cat-pagination__controls">
              <button
                type="button"
                onClick={() => setCatPage(safePage - 1)}
                disabled={safePage <= 1}
                className="cat-page-btn"
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCatPage(p)}
                  className={`cat-page-num ${
                    p === safePage ? 'cat-page-num--active' : ''
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCatPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="cat-page-btn"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
