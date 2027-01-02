'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { BadgeCheck, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Mail, MapPin, MessageSquare, Navigation, Tag, User, X } from 'lucide-react';
import { ScrollCarousel } from '@/components/CarouselNav/CarouselNav';
import { EventCard } from '@/components/EventCard/EventCard';
import { DetailSkeleton } from '@/components/Loaders/Loaders';
import { NotFoundView } from '@/components/views/NotFoundView/NotFoundView';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { ShareButton } from '@/components/ShareButton/ShareButton';
import { useApp } from '@/context/AppContext';
import {
  fmtDate,
  fmtTimeAMPM,
  getCategoryLabel,
  getEventDepartureCity,
  getEventDurationLabel,
  getEventTime,
  getFromPrice,
  getPlaceholderImg,
  inr,
  isGenderPricing,
} from '@/lib/helpers';
import { findEventByKey } from '@/lib/routes';
import './DetailView.css';

function renderInlineProse(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = /^https?:\/\//i.test(href);
      return (
        <a
          key={i}
          href={href}
          className="detail-prose__link"
          {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {label}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function DescriptionContent({ content }) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let listItems = [];
  let tableRows = [];

  const flushList = () => {
    if (listItems.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="detail-day-bullets">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineProse(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    const rows = tableRows
      .filter((r) => !/^\|\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(r))
      .map((r) =>
        r
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
      );
    if (rows.length) {
      const [header, ...body] = rows;
      blocks.push(
        <div key={`tbl-${blocks.length}`} className="detail-prose__table-wrap">
          <table className="detail-prose__table">
            <thead>
              <tr>
                {header.map((cell, ci) => (
                  <th key={ci}>{renderInlineProse(cell)}</th>
                ))}
              </tr>
            </thead>
            {body.length > 0 && (
              <tbody>
                {body.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>{renderInlineProse(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      );
    }
    tableRows = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushList();
      flushTable();
      return;
    }
    if (/^\|.+\|$/.test(line)) {
      flushList();
      tableRows.push(line);
      return;
    }
    flushTable();
    if (line.startsWith('## ')) {
      flushList();
      blocks.push(<h3 key={idx} className="detail-prose__h2">{renderInlineProse(line.slice(3))}</h3>);
    } else if (line.startsWith('### ')) {
      flushList();
      blocks.push(<h4 key={idx} className="detail-prose__h3">{renderInlineProse(line.slice(4))}</h4>);
    } else if (/^[•\-*]\s+/.test(line)) {
      listItems.push(line.replace(/^[•\-*]\s+/, ''));
    } else {
      flushList();
      blocks.push(<p key={idx} className="detail-card__text">{renderInlineProse(line)}</p>);
    }
  });
  flushList();
  flushTable();

  return <div className="detail-prose">{blocks}</div>;
}

export function DetailView({ headerMode = 'top' }) {
  const {
    events,
    selectedEventId,
    eventLoading,
    catalogLoading,
    fetchEventById,
    detailTab,
    setDetailTab,
    openItineraryIdx,
    toggleItineraryDay,
    openFaqIdx,
    toggleFaq,
    maleCount,
    femaleCount,
    paxCount,
    siteInfo,
    proceedToCheckout,
    scrollerRef,
  } = useApp();

  const mainRef = useRef(null);
  const tabsRef = useRef(null);
  const isManualScrollRef = useRef(false);
  const manualScrollTimerRef = useRef(null);

  useEffect(() => {
    if (selectedEventId) {
      fetchEventById(selectedEventId);
    }
  }, [fetchEventById, selectedEventId]);

  const ev = findEventByKey(events, selectedEventId);

  const heroImages = useMemo(() => {
    if (!ev) return [];
    const urls = [];
    const seen = new Set();
    const push = (raw) => {
      const url = typeof raw === 'string' ? raw.trim() : raw?.url?.trim?.() || '';
      if (!url || seen.has(url)) return;
      seen.add(url);
      urls.push(url);
    };
    push(ev.image || ev.coverImage);
    if (Array.isArray(ev.galleryImages)) {
      ev.galleryImages.forEach(push);
    }
    return urls.length ? urls : [getPlaceholderImg(ev.title, '1600x1000')];
  }, [ev]);

  const [heroIdx, setHeroIdx] = useState(0);
  const heroPausedRef = useRef(false);
  const heroSwipeStartXRef = useRef(null);

  useEffect(() => {
    setHeroIdx(0);
  }, [ev?.id]);

  useEffect(() => {
    if (heroImages.length <= 1) return undefined;
    const timer = setInterval(() => {
      if (heroPausedRef.current) return;
      setHeroIdx((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const safeHeroIdx = heroImages.length ? heroIdx % heroImages.length : 0;
  const shiftHero = (delta) => {
    if (heroImages.length <= 1) return;
    setHeroIdx((prev) => (prev + delta + heroImages.length) % heroImages.length);
  };

  const handleHeroPointerDown = (e) => {
    if (heroImages.length <= 1 || e.target.closest('button, a')) return;
    heroSwipeStartXRef.current = e.clientX;
    heroPausedRef.current = true;
  };

  const handleHeroPointerUp = (e) => {
    if (heroSwipeStartXRef.current === null) return;
    const diff = e.clientX - heroSwipeStartXRef.current;
    heroSwipeStartXRef.current = null;
    heroPausedRef.current = false;
    if (diff <= -45) shiftHero(1);
    else if (diff >= 45) shiftHero(-1);
  };

  const tabs = useMemo(() => {
    if (!ev) return [];
    return [
      { id: 'overview', label: 'Overview' },
      ...(ev.dayList?.length ? [{ id: 'itinerary', label: 'Itinerary' }] : []),
      ...(ev.inclusions?.length || ev.exclusions?.length
        ? [{ id: 'inclusions', label: 'Inclusion & Exclusion' }]
        : []),
      ...(ev.otherInfoList?.length || ev.otherInfo?.trim()
        ? [{ id: 'other-info', label: 'Other Info' }]
        : []),
      ...(ev.faqs?.length ? [{ id: 'faqs', label: 'FAQs' }] : []),
      ...(ev.policy ? [{ id: 'policy', label: 'Policy' }] : []),
    ];
  }, [ev]);

  const activeTab = tabs.some((t) => t.id === detailTab)
    ? detailTab
    : 'overview';

  // Scroll-spy: update active tab as the user scrolls through sections
  useEffect(() => {
    if (!ev || tabs.length === 0) return;

    const getScrollActiveTab = (isInnerScroll) => {
      const mainEl = mainRef.current;
      const tabsEl = tabsRef.current;
      const tabsBottom = tabsEl ? tabsEl.getBoundingClientRect().bottom : 56;

      if (isInnerScroll && mainEl) {
        const atBottom =
          mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 24;
        if (atBottom) return tabs[tabs.length - 1].id;

        const mainTop = mainEl.getBoundingClientRect().top;
        const threshold = mainTop + 80;
        let current = tabs[0].id;
        for (const t of tabs) {
          const el = document.getElementById('detail-sec-' + t.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= threshold) {
            current = t.id;
          }
        }
        return current;
      }

      const scrollerEl = scrollerRef?.current;
      const winAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      const scrollerAtBottom =
        scrollerEl &&
        scrollerEl.scrollHeight > scrollerEl.clientHeight &&
        scrollerEl.scrollTop + scrollerEl.clientHeight >=
          scrollerEl.scrollHeight - 24;
      if (winAtBottom || scrollerAtBottom) {
        return tabs[tabs.length - 1].id;
      }

      const threshold = Math.max(tabsBottom, 56) + 36;
      let current = tabs[0].id;
      for (const t of tabs) {
        const el = document.getElementById('detail-sec-' + t.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = t.id;
        }
      }
      return current;
    };

    const handleInnerScroll = () => {
      if (isManualScrollRef.current) return;
      const next = getScrollActiveTab(true);
      setDetailTab((prev) => (prev === next ? prev : next));
    };

    const handleOuterScroll = () => {
      if (isManualScrollRef.current) return;
      const mainEl = mainRef.current;
      const hasInnerOverflow =
        mainEl && mainEl.scrollHeight > mainEl.clientHeight + 2 &&
        window.innerWidth >= 1024;
      // On desktop, when outer scroll moves while inside detail view, check
      // whether the inner container has scrolled past overview
      if (hasInnerOverflow && mainEl.scrollTop > 10) {
        handleInnerScroll();
        return;
      }
      const next = getScrollActiveTab(false);
      setDetailTab((prev) => (prev === next ? prev : next));
    };

    const mainEl = mainRef.current;
    const scrollerEl = scrollerRef?.current;

    mainEl?.addEventListener('scroll', handleInnerScroll, { passive: true });
    scrollerEl?.addEventListener('scroll', handleOuterScroll, { passive: true });
    window.addEventListener('scroll', handleOuterScroll, { passive: true });

    return () => {
      mainEl?.removeEventListener('scroll', handleInnerScroll);
      scrollerEl?.removeEventListener('scroll', handleOuterScroll);
      window.removeEventListener('scroll', handleOuterScroll);
      if (manualScrollTimerRef.current) {
        clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, [ev, scrollerRef, setDetailTab, tabs]);

  // Keep active tab pill scrolled into view horizontally on smaller screens
  useEffect(() => {
    const tabsEl = tabsRef.current;
    if (!tabsEl) return;
    const activeBtn = tabsEl.querySelector(`[data-tab-id="${activeTab}"]`);
    if (activeBtn && tabsEl.scrollWidth > tabsEl.clientWidth) {
      const targetLeft =
        activeBtn.offsetLeft - tabsEl.clientWidth / 2 + activeBtn.offsetWidth / 2;
      tabsEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeTab]);

  if (!ev) {
    if (eventLoading || catalogLoading) {
      return <DetailSkeleton />;
    }
    return (
      <NotFoundView
        title="Experience not found"
        message="This trip or experience may have been removed, closed, or the link might be incorrect."
      />
    );
  }

  const gender = isGenderPricing(ev.category);
  const fromPrice = getFromPrice(ev);
  const baseAmt = gender
    ? maleCount * ev.malePrice + femaleCount * ev.femalePrice
    : paxCount * ev.price;

  const isSoldOut = Number(ev.seatsLeft) <= 0;
  const ctaLabel = isSoldOut
    ? 'Sold Out'
    : ev.category === 'Group Experiences'
      ? 'Reserve Spot'
      : ev.category === 'Things to Do'
        ? 'Book Passes'
        : 'Book Now';

  const similarEvents = events.filter(
    (e) => e.category === ev.category && e.id !== ev.id
  );

  const handleScrollToSection = (tabId) => {
    setDetailTab(tabId);
    isManualScrollRef.current = true;
    if (manualScrollTimerRef.current) {
      clearTimeout(manualScrollTimerRef.current);
    }
    manualScrollTimerRef.current = setTimeout(() => {
      isManualScrollRef.current = false;
    }, 650);

    const target = document.getElementById('detail-sec-' + tabId);
    if (!target) return;

    const mainEl = mainRef.current;
    const hasInnerOverflow =
      mainEl &&
      window.innerWidth >= 1024 &&
      mainEl.scrollHeight > mainEl.clientHeight + 2;

    if (hasInnerOverflow) {
      const offsetTop =
        target.getBoundingClientRect().top -
        mainEl.getBoundingClientRect().top +
        mainEl.scrollTop -
        8;
      mainEl.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="detail-page">
      <div
        className="detail-hero"
        onMouseEnter={() => {
          heroPausedRef.current = true;
        }}
        onMouseLeave={() => {
          heroPausedRef.current = false;
          heroSwipeStartXRef.current = null;
        }}
        onPointerDown={handleHeroPointerDown}
        onPointerUp={handleHeroPointerUp}
        onPointerCancel={() => {
          heroSwipeStartXRef.current = null;
          heroPausedRef.current = false;
        }}
      >
        <div className="detail-hero__track">
          {heroImages.map((src, idx) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={`${src}-${idx}`}
              src={src}
              alt={`${ev.title}${idx > 0 ? ` — photo ${idx + 1}` : ''}`}
              draggable={false}
              className={`detail-hero__img detail-hero__slide ${
                idx === safeHeroIdx ? 'detail-hero__slide--active' : ''
              }`}
              onError={(e) => {
                e.currentTarget.src = getPlaceholderImg(ev.title, '1600x1000');
              }}
            />
          ))}
        </div>
        <div className="detail-hero__scrim" />

        {heroImages.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              className="detail-hero__nav detail-hero__nav--prev"
              onClick={() => shiftHero(-1)}
            >
              <ChevronLeft size={20} strokeWidth={2.4} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              className="detail-hero__nav detail-hero__nav--next"
              onClick={() => shiftHero(1)}
            >
              <ChevronRight size={20} strokeWidth={2.4} />
            </button>
            <div className="detail-hero__indicators">
              <div className="detail-hero__dots" role="tablist" aria-label="Event photos">
                {heroImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeHeroIdx}
                    aria-label={`View image ${idx + 1} of ${heroImages.length}`}
                    className={`detail-hero__dot ${
                      idx === safeHeroIdx ? 'detail-hero__dot--active' : ''
                    }`}
                    onClick={() => setHeroIdx(idx)}
                  />
                ))}
              </div>
              <span className="detail-hero__counter tabular-nums">
                {safeHeroIdx + 1} / {heroImages.length}
              </span>
            </div>
          </>
        )}

        <div className="detail-hero__content">
          <div className="detail-hero__meta">
            <div className="detail-hero__pill">
              {getCategoryLabel(ev.category)} · {ev.subcategory}
            </div>
            <h1 className="detail-hero__title">{ev.title}</h1>
            <p className="detail-hero__sub">
              {getEventDepartureCity(ev)} · {fmtDate(ev.startDate)}
              {getEventDurationLabel(ev) ? ` · ${getEventDurationLabel(ev)}` : ''}
              {getEventTime(ev) ? ` · ${fmtTimeAMPM(getEventTime(ev))}` : ''}
            </p>
          </div>
          <div className="detail-hero__actions">
            <ShareButton title={ev.title} text={ev.description} />
            <span
              className={`detail-hero__seats ${
                isSoldOut ? 'detail-hero__seats--soldout' : ''
              }`}
            >
              {isSoldOut ? 'Sold Out' : `${ev.seatsLeft} seats left`}
            </span>
          </div>
        </div>
      </div>

      <div className="detail-container">
        <div ref={tabsRef} className="detail-tabs no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              data-tab-id={t.id}
              onClick={() => handleScrollToSection(t.id)}
              className={`detail-tab ${
                activeTab === t.id ? 'detail-tab--active' : ''
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="detail-grid">
          <div ref={mainRef} className="detail-main no-scrollbar">
            {(() => {
              const capacity = Number(ev.capacity || 0);
              const seatsLeftNum = Number(ev.seatsLeft ?? capacity);
              const goingCount =
                capacity > 0 ? Math.max(0, capacity - seatsLeftNum) : 0;
              if (goingCount <= 0) return null;
              const badgeCount = Math.min(3, goingCount);
              return (
                <div className="detail-guests-bar">
                  <div className="detail-guests-bar__avatars" aria-hidden="true">
                    {Array.from({ length: badgeCount }, (_, i) => (
                      <span
                        key={i}
                        className={`detail-guests-bar__avatar detail-guests-bar__avatar--${i}`}
                      >
                        <User size={14} strokeWidth={2.2} />
                      </span>
                    ))}
                  </div>
                  <span className="detail-guests-bar__text">
                    <strong>+{goingCount}</strong> going
                  </span>
                </div>
              );
            })()}

            <section id="detail-sec-overview" className="detail-section">
              <div className="detail-heading-row">
                <span className="detail-heading-bar" />
                <h2 className="detail-heading">About this experience</h2>
              </div>
              <div className="detail-card">
                <DescriptionContent content={ev.description} />
              </div>
            </section>

            {(() => {
              const isTrip = ev.category === 'Group Trips';
              const depCity = getEventDepartureCity(ev);
              const durationLabel = getEventDurationLabel(ev);
              const timeStr = getEventTime(ev);
              const dateRange = ev.startDate
                ? ev.endDate && ev.endDate !== ev.startDate
                  ? `${fmtDate(ev.startDate)} – ${fmtDate(ev.endDate)}`
                  : fmtDate(ev.startDate)
                : '';
              const departureValue = [
                isTrip && ev.startDate ? fmtDate(ev.startDate) : '',
                timeStr ? fmtTimeAMPM(timeStr) : '',
                isTrip && depCity ? `from ${depCity}` : '',
              ]
                .filter(Boolean)
                .join(' · ');

              const rows = [];
              if (dateRange) {
                rows.push({
                  key: 'dates',
                  Icon: Calendar,
                  label: isTrip ? 'Trip Dates' : 'Date',
                  value: dateRange,
                });
              }
              if (departureValue) {
                rows.push({
                  key: 'departure',
                  Icon: Clock,
                  label: isTrip ? 'Departure' : 'Timing',
                  value: departureValue,
                });
              }
              if (durationLabel) {
                rows.push({
                  key: 'duration',
                  Icon: Navigation,
                  label: 'Duration',
                  value: durationLabel,
                });
              }
              if (ev.venue) {
                rows.push({
                  key: 'venue',
                  Icon: MapPin,
                  label: isTrip ? 'Meeting Point' : 'Venue',
                  value: ev.venue,
                });
              } else if (ev.city) {
                rows.push({
                  key: 'city',
                  Icon: MapPin,
                  label: isTrip ? 'Destination' : 'City',
                  value: ev.city,
                });
              }
              if (gender) {
                rows.push({
                  key: 'pricing',
                  Icon: Tag,
                  label: 'Pricing',
                  value: `Female: ${inr(ev.femalePrice)} · Male: ${inr(ev.malePrice)} (+ taxes)`,
                });
              }
              if (rows.length === 0) return null;

              return (
                <section className="detail-info-card" aria-label={isTrip ? 'Trip details' : 'Event details'}>
                  <h3 className="detail-info-card__title">
                    {isTrip ? 'Trip Details' : 'Event Details'}
                  </h3>
                  <div className="detail-info-card__grid">
                    {rows.map(({ key, Icon, label, value }) => (
                      <div key={key} className="detail-info-card__item">
                        <span className="detail-info-card__icon" aria-hidden="true">
                          <Icon size={16} strokeWidth={2.2} />
                        </span>
                        <div className="detail-info-card__text">
                          <span className="detail-info-card__label">{label}</span>
                          <span className="detail-info-card__value">{value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })()}

            {ev.hostName && (() => {
              const h = ev.hostInfo || { name: ev.hostName };
              const hostDisplayName = h.name || ev.hostName;
              const initials = hostDisplayName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0].toUpperCase())
                .join('');
              const hostEventsCount = events.filter(
                (item) =>
                  (h.id && item.hostId === h.id) ||
                  (item.hostName || '').toLowerCase() ===
                    hostDisplayName.toLowerCase()
              ).length;
              const metaParts = [
                h.role || 'Host',
                h.city || '',
                hostEventsCount > 0
                  ? `${hostEventsCount} ${hostEventsCount === 1 ? 'event' : 'events'}`
                  : '',
              ].filter(Boolean);
              const contactPhone = h.phone || siteInfo?.supportPhone || '';
              const contactEmail = h.email || siteInfo?.supportEmail || '';
              const mailHref = contactEmail
                ? `mailto:${contactEmail}?subject=${encodeURIComponent(
                    `Question about ${ev.title}`
                  )}`
                : '';
              const waDigits = contactPhone.replace(/\D/g, '');
              const waText = encodeURIComponent(
                `Hi ${hostDisplayName}, I have a question about "${ev.title}".`
              );
              const chatHref = waDigits
                ? `https://wa.me/${waDigits}?text=${waText}`
                : '';

              return (
                <section className="detail-host-card" aria-label="Event host">
                  <div className="detail-host-card__top">
                    <div className="detail-host-card__avatar" aria-hidden="true">
                      {h.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={h.avatarUrl}
                          alt={hostDisplayName}
                          className="detail-host-card__avatar-img"
                        />
                      ) : (
                        initials || 'H'
                      )}
                    </div>
                    <div className="detail-host-card__info">
                      <div className="detail-host-card__name">
                        <span>{hostDisplayName}</span>
                        <span className="detail-host-card__verified">
                          <BadgeCheck size={13} strokeWidth={2.4} />
                          <span>Verified</span>
                        </span>
                      </div>
                      <div className="detail-host-card__meta">
                        {metaParts.join(' · ')}
                      </div>
                      {h.bio && (
                        <p className="detail-host-card__bio">{h.bio}</p>
                      )}
                    </div>
                  </div>
                  {(mailHref || chatHref) && (
                    <div className="detail-host-card__actions">
                      {mailHref && (
                        <a href={mailHref} className="detail-host-btn">
                          <Mail size={15} strokeWidth={2.2} />
                          <span>Email Host</span>
                        </a>
                      )}
                      {chatHref && (
                        <a
                          href={chatHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="detail-host-btn detail-host-btn--primary"
                        >
                          <MessageSquare size={15} strokeWidth={2.2} />
                          <span>Chat with Host</span>
                        </a>
                      )}
                    </div>
                  )}
                </section>
              );
            })()}

            {ev.dayList && ev.dayList.length > 0 && (
              <section id="detail-sec-itinerary" className="detail-section">
                <div className="detail-heading-row">
                  <span className="detail-heading-bar" />
                  <h2 className="detail-heading">Itinerary</h2>
                </div>
                <div className="detail-accordion-list">
                  {ev.dayList.map((d, i) => {
                    const isOpen = openItineraryIdx === i;
                    const dayNum = String(i + 1).padStart(2, '0');
                    return (
                      <div
                        key={d.title}
                        className={`detail-accordion ${
                          isOpen ? 'detail-accordion--open' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleItineraryDay(i)}
                          className="detail-accordion__trigger"
                        >
                          <div className="detail-day-wrap">
                            <div className="detail-day-badge">
                              <span className="detail-day-badge__label">
                                Day
                              </span>
                              <span className="detail-day-badge__num">
                                {dayNum}
                              </span>
                            </div>
                            <div className="detail-accordion__title">
                              {d.title}
                            </div>
                          </div>
                          <ChevronDown
                            size={16}
                            strokeWidth={2.5}
                            className={`detail-chevron ${
                              isOpen ? 'detail-chevron--open' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="detail-accordion__body detail-accordion__body--indented">
                            {(() => {
                              const lines = String(d.desc || '')
                                .split('\n')
                                .map((l) => l.trim())
                                .filter(Boolean);
                              const isBullets =
                                lines.length > 1 ||
                                lines.some((l) => /^[•\-*]\s+/.test(l));
                              if (!lines.length) return null;
                              return isBullets ? (
                                <ul className="detail-day-bullets">
                                  {lines.map((line, lIdx) => (
                                    <li key={lIdx}>
                                      {line.replace(/^[•\-*]\s*/, '')}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="detail-day-desc">{lines[0]}</p>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {(ev.inclusions?.length || ev.exclusions?.length) && (
              <section id="detail-sec-inclusions" className="detail-inclusions">
                <div className="detail-heading-row">
                  <span className="detail-heading-bar" />
                  <h2 className="detail-heading">Inclusion &amp; Exclusion</h2>
                </div>
                {ev.inclusions && ev.inclusions.length > 0 && (
                  <div className="detail-list-group">
                    <h3 className="detail-list-group__title">
                      What&apos;s Included
                    </h3>
                    <ul className="detail-list">
                      {ev.inclusions.map((x) => (
                        <li key={x} className="detail-list__item">
                          <Check
                            size={16}
                            strokeWidth={2.5}
                            className="detail-icon-check"
                          />
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {ev.exclusions && ev.exclusions.length > 0 && (
                  <div className="detail-list-group detail-list-group--spaced">
                    <h3 className="detail-list-group__title">Not Included</h3>
                    <ul className="detail-list">
                      {ev.exclusions.map((x) => (
                        <li key={x} className="detail-list__item">
                          <X
                            size={16}
                            strokeWidth={2.5}
                            className="detail-icon-x"
                          />
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {(ev.otherInfoList?.length > 0 || ev.otherInfo?.trim()) && (
              <section id="detail-sec-other-info" className="detail-section">
                <div className="detail-heading-row">
                  <span className="detail-heading-bar" />
                  <h2 className="detail-heading">Other Info</h2>
                </div>
                {ev.otherInfoList?.length > 0 ? (
                  <div className="detail-accordion-list">
                    {ev.otherInfoList.map((item, idx) => {
                      const lines = String(item.desc || '')
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean);
                      const isBullets =
                        lines.length > 1 || lines.some((l) => /^[•\-*]\s+/.test(l));
                      return (
                        <div key={idx} className="detail-card">
                          {item.title && (
                            <h3 className="detail-list-group__title" style={{ marginBottom: lines.length ? 8 : 0 }}>
                              {item.title}
                            </h3>
                          )}
                          {lines.length > 0 &&
                            (isBullets ? (
                              <ul className="detail-day-bullets">
                                {lines.map((line, lIdx) => (
                                  <li key={lIdx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="detail-card__text">{lines[0]}</p>
                            ))}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="detail-card">
                    <p className="detail-card__text detail-card__text--pre">
                      {ev.otherInfo}
                    </p>
                  </div>
                )}
              </section>
            )}

            {ev.faqs && ev.faqs.length > 0 && (
              <section id="detail-sec-faqs" className="detail-section">
                <div className="detail-heading-row">
                  <span className="detail-heading-bar" />
                  <h2 className="detail-heading">Frequently Asked Questions</h2>
                </div>
                <div className="detail-faq-list">
                  {ev.faqs.map((f, i) => {
                    const isOpen = openFaqIdx === i;
                    return (
                      <div
                        key={f.q}
                        className={`detail-accordion ${
                          isOpen ? 'detail-accordion--open' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleFaq(i)}
                          className="detail-accordion__trigger"
                        >
                          <span className="detail-accordion__title">{f.q}</span>
                          <ChevronDown
                            size={16}
                            strokeWidth={2.5}
                            className={`detail-chevron ${
                              isOpen ? 'detail-chevron--open' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="detail-accordion__body">{f.a}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {ev.policy && (
              <section id="detail-sec-policy" className="detail-section">
                <div className="detail-heading-row">
                  <span className="detail-heading-bar" />
                  <h2 className="detail-heading">Policy</h2>
                </div>
                <div className="detail-card">
                  {(() => {
                    const lines = String(ev.policy)
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    const isBullets =
                      lines.length > 1 || lines.some((l) => /^[•\-*]\s+/.test(l));
                    return isBullets ? (
                      <ul className="detail-day-bullets">
                        {lines.map((line, lIdx) => (
                          <li key={lIdx}>{line.replace(/^[•\-*]\s*/, '')}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="detail-card__text">{lines[0]}</p>
                    );
                  })()}
                </div>
              </section>
            )}
          </div>

          <aside className="detail-sidebar">
            <div className="detail-book-card">
              <div className="detail-book-card__top">
                <div>
                  <div className="detail-book-card__label">
                    {gender ? 'Starts from' : 'Price per person'}
                  </div>
                  <div className="detail-book-card__price-row">
                    <span className="detail-book-card__price">
                      {inr(baseAmt > 0 ? baseAmt : fromPrice)}
                    </span>
                    <span className="detail-book-card__gst">+ taxes</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => proceedToCheckout(ev.id)}
                className="detail-cta-btn"
              >
                {ctaLabel}
              </button>
              {isSoldOut && (
                <div className="detail-book-card__note">
                  No seats left for this event
                </div>
              )}
            </div>
          </aside>
        </div>

        {similarEvents.length > 0 && (() => {
          const similarLabel =
            ev.category === 'Group Trips'
              ? 'Trips & Getaways'
              : ev.category === 'Group Experiences'
                ? 'Experiences'
                : ev.category === 'Things to Do'
                  ? 'Activities'
                  : ev.category || 'Experiences';
          return (
            <section className="detail-similar">
              <SectionHeading
                eyebrow="Keep Exploring"
                eyebrowTone="pink"
                title={`Similar ${similarLabel}`}
                subtitle={`More curated ${similarLabel.toLowerCase()} you might love.`}
              />
              <ScrollCarousel rowClassName="detail-similar__row no-scrollbar">
                {similarEvents.map((item) => (
                  <EventCard key={item.id} ev={item} />
                ))}
              </ScrollCarousel>
            </section>
          );
        })()}
      </div>

      <div className="detail-bottom-bar">
        <div className="detail-bottom-bar__inner">
          <div>
            <div className="detail-bottom-bar__label">
              {gender ? 'Starts from' : `Total for ${paxCount} pax`}
            </div>
            <div className="detail-bottom-bar__price">
              {inr(baseAmt > 0 ? baseAmt : fromPrice)}{' '}
              <span className="detail-bottom-bar__gst">+ taxes</span>
            </div>
          </div>
          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => proceedToCheckout(ev.id)}
            className="detail-bottom-bar__cta"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
