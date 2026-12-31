'use client';

import { Fragment, useEffect, useMemo, useRef } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { ScrollCarousel } from '@/components/CarouselNav/CarouselNav';
import { EventCard } from '@/components/EventCard/EventCard';
import { DetailSkeleton } from '@/components/Loaders/Loaders';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { ShareButton } from '@/components/ShareButton/ShareButton';
import { useApp } from '@/context/AppContext';
import {
  calcGst,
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
    user,
    navigate,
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
      <div className="detail-not-found">
        Event not found.{' '}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="detail-not-found__link"
        >
          Go home
        </button>
      </div>
    );
  }

  const gender = isGenderPricing(ev.category);
  const fromPrice = getFromPrice(ev);
  const baseAmt = gender
    ? maleCount * ev.malePrice + femaleCount * ev.femalePrice
    : paxCount * ev.price;
  const gstAmt = calcGst(baseAmt);
  const totalAmt = baseAmt + gstAmt;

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
      <div className="detail-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ev.image}
          alt={ev.title}
          className="detail-hero__img"
          onError={(e) => {
            e.currentTarget.src = getPlaceholderImg(ev.title, '1600x1000');
          }}
        />
        <div className="detail-hero__scrim" />

        <div className="detail-hero__content">
          <div className="detail-hero__meta">
            <div className="detail-hero__pill">
              {ev.category} · {ev.subcategory}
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
            <section id="detail-sec-overview" className="detail-section">
              <div className="detail-heading-row">
                <span className="detail-heading-bar" />
                <h2 className="detail-heading">About this experience</h2>
              </div>
              <div className="detail-card">
                <DescriptionContent content={ev.description} />
              </div>
            </section>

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
                  <div className="detail-book-card__price">
                    {inr(baseAmt > 0 ? totalAmt : fromPrice)}
                  </div>
                </div>
                <span className="detail-book-card__gst">incl. 5% GST</span>
              </div>
              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => proceedToCheckout(ev.id)}
                className="detail-cta-btn"
              >
                {ctaLabel}
              </button>
              {(isSoldOut || !user) && (
                <div className="detail-book-card__note">
                  {isSoldOut
                    ? 'No seats left for this event'
                    : 'Sign in to continue to Checkout'}
                </div>
              )}
            </div>
          </aside>
        </div>

        {similarEvents.length > 0 && (
          <section className="detail-similar">
            <SectionHeading
              eyebrow="Keep Exploring"
              eyebrowTone="pink"
              title={`Similar ${ev.category}`}
              subtitle={`More curated ${(ev.category || 'experiences').toLowerCase()} you might love.`}
            />
            <ScrollCarousel rowClassName="detail-similar__row no-scrollbar">
              {similarEvents.map((item) => (
                <EventCard key={item.id} ev={item} />
              ))}
            </ScrollCarousel>
          </section>
        )}
      </div>

      <div className="detail-bottom-bar">
        <div className="detail-bottom-bar__inner">
          <div>
            <div className="detail-bottom-bar__label">
              {gender ? 'Starts from' : `Total for ${paxCount} pax`}
            </div>
            <div className="detail-bottom-bar__price">
              {inr(baseAmt > 0 ? totalAmt : fromPrice)}{' '}
              <span className="detail-bottom-bar__gst">incl. GST</span>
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
