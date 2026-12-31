'use client';

import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';
import { CategorySkeleton } from '@/components/Loaders/Loaders';
import { SeeMoreButton } from '@/components/SeeMoreButton/SeeMoreButton';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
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
  isGenderPricing,
} from '@/lib/helpers';
import './CategoryView.css';

const ITEMS_STEP = 6;

export function CategoryView() {
  const {
    events,
    catalogLoading,
    category,
    location,
    subcategory,
    setSubcategory,
    search,
    catBannerIndex,
    setCatBannerIndex,
    openDetail,
    openLocationModal,
    navigate,
  } = useApp();

  const [visibleCount, setVisibleCount] = useState(ITEMS_STEP);
  const bannerDragStartXRef = useRef(null);
  const [bannerDragging, setBannerDragging] = useState(false);

  const cat = category || 'All';

  useEffect(() => {
    setVisibleCount(ITEMS_STEP);
  }, [cat, subcategory, location, search]);
  const baseForCat = events.filter((ev) => {
    const matchCat = cat === 'All' || ev.category === cat;
    const matchLoc =
      !location ||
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

  const totalItems = filtered.length;
  const shownCount = Math.min(visibleCount, totalItems);
  const visibleItems = filtered.slice(0, shownCount);

  const shiftBanner = (delta) => {
    if (bannerSlides.length <= 1) return;
    setCatBannerIndex(
      (prev) => (prev + delta + bannerSlides.length) % bannerSlides.length
    );
  };

  const handleBannerPointerDown = (e) => {
    if (e.target.closest('button')) return;
    bannerDragStartXRef.current = e.clientX;
    setBannerDragging(true);
  };

  const handleBannerPointerUp = (e) => {
    if (bannerDragStartXRef.current === null) return;
    const diff = e.clientX - bannerDragStartXRef.current;
    bannerDragStartXRef.current = null;
    setBannerDragging(false);
    if (diff <= -50) shiftBanner(1);
    else if (diff >= 50) shiftBanner(-1);
  };

  const handleBannerPointerCancel = () => {
    bannerDragStartXRef.current = null;
    setBannerDragging(false);
  };

  if (catalogLoading && events.length === 0) {
    return <CategorySkeleton />;
  }

  const displayCatLabel =
    cat === 'Group Trips'
      ? 'Trips'
      : cat === 'Group Experiences'
        ? 'Experiences'
        : cat === 'Things to Do'
          ? 'Activities'
          : cat === 'All'
            ? 'All Events'
            : cat;

  return (
    <div className="cat-page">
      {bannerSlides.length > 0 ? (
        <div
          className={`cat-banner ${bannerDragging ? 'cat-banner--dragging' : ''}`}
          onPointerDown={handleBannerPointerDown}
          onPointerUp={handleBannerPointerUp}
          onPointerCancel={handleBannerPointerCancel}
          onMouseLeave={handleBannerPointerCancel}
        >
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
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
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
                    {getEventDurationLabel(s) ? ` · ${getEventDurationLabel(s)}` : ''}
                    {getEventTime(s) ? ` · ${fmtTimeAMPM(getEventTime(s))}` : ''}
                    {' · '}
                    <span className="cat-banner__meta-price">{inr(fromPrice)}</span>
                    <span className="cat-banner__meta-tax"> + taxes</span>
                  </p>
                  <div className="cat-banner__actions">
                    <button
                      type="button"
                      onClick={() => openDetail(s.id)}
                      className="cat-banner__cta"
                    >
                      {ctaLabel}
                    </button>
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
      ) : (
        <SubPageHeader
          eyebrow="Explore"
          title={displayCatLabel}
        />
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
                  setVisibleCount(ITEMS_STEP);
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
          {visibleItems.length > 0 ? (
            visibleItems.map((ev) => {
              const gender = isGenderPricing(ev.category);
              const fromPrice = getFromPrice(ev);
              return (
                <article
                  key={ev.id}
                  onClick={() => openDetail(ev.id)}
                  className="cat-card fade-in"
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
                    <div className="cat-card__seats">
                      {Number(ev.seatsLeft) <= 0 ? 'Sold Out' : `${ev.seatsLeft} seats left`}
                    </div>
                  </div>
                  <div className="cat-card__body">
                    <div className="cat-card__meta">
                      {ev.hostName && (
                        <span className="cat-card__host-badge">
                          Hosted by {ev.hostName}
                        </span>
                      )}
                      <div className="cat-card__sub">
                        {ev.subcategory} · {getEventDepartureCity(ev)}
                      </div>
                      <h3 className="cat-card__title">{ev.title}</h3>
                      <p className="cat-card__date">
                        {fmtDate(ev.startDate)}
                        {getEventDurationLabel(ev) ? ` · ${getEventDurationLabel(ev)}` : ''}
                        {getEventTime(ev) ? ` · ${fmtTimeAMPM(getEventTime(ev))}` : ''}
                      </p>
                    </div>
                    <div className="cat-card__footer">
                      <div>
                        <div className="cat-card__price-label">
                          {gender ? 'Starts from' : 'Per person'}
                        </div>
                        <div className="cat-card__price">
                          {inr(fromPrice)}{' '}
                          <span className="cat-card__gst">+ taxes</span>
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
              <div className="cat-empty__icon" aria-hidden="true">
                <Compass size={26} strokeWidth={1.9} />
              </div>
              <h2 className="cat-empty__title">
                No {displayCatLabel.toLowerCase()} in {location || 'India'} yet
              </h2>
              <p className="cat-empty__sub">
                We&apos;re curating fresh {displayCatLabel.toLowerCase()} here. Try
                switching your city or browse everything live on YatraCore.
              </p>
              <div className="cat-empty__actions">
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="cat-empty__btn cat-empty__btn--secondary"
                >
                  <MapPin size={15} />
                  <span>Switch City</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="cat-empty__btn cat-empty__btn--primary"
                >
                  Explore Home
                </button>
              </div>
            </div>
          )}
        </div>

        <SeeMoreButton
          shownCount={shownCount}
          totalItems={totalItems}
          step={ITEMS_STEP}
          onShowMore={() => setVisibleCount((prev) => prev + ITEMS_STEP)}
          onShowLess={() => setVisibleCount(ITEMS_STEP)}
        />
      </div>
    </div>
  );
}
