'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Shield,
  Users,
  Zap,
} from 'lucide-react';
import { ScrollCarousel } from '@/components/CarouselNav/CarouselNav';
import { EventCard } from '@/components/EventCard/EventCard';
import { HomeSkeleton } from '@/components/Loaders/Loaders';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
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
import './HomeView.css';

const WHY_ITEMS = [
  {
    title: 'Verified Trip Leads',
    desc: 'Trained local captains and vetted hosts on every departure.',
    tone: 'emerald',
    Icon: Shield,
  },
  {
    title: 'Solo-Friendly Groups',
    desc: 'Over 65% of our travelers join solo and leave with a crew.',
    tone: 'pink',
    Icon: Users,
  },
  {
    title: 'Transparent Pricing',
    desc: 'No hidden surprises—clear GST & fee breakdown at checkout.',
    tone: 'blue',
    Icon: CheckCircle2,
  },
  {
    title: 'Instant Confirmation',
    desc: 'Secured Razorpay checkout with instant WhatsApp & email pass.',
    tone: 'amber',
    Icon: Zap,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Pick your vibe',
    desc: 'Browse group trips, weekend mixers, or city activities filtered by your city.',
  },
  {
    step: '02',
    title: 'Book in seconds',
    desc: 'Select your tickets, see the full price breakdown, and pay securely via Razorpay.',
  },
  {
    step: '03',
    title: 'Show up & connect',
    desc: 'Get instant confirmation, join the group chat, and meet your host on-site.',
  },
];

export function HomeView() {
  const {
    events,
    catalogLoading,
    location,
    heroIndex,
    setHeroIndex,
    homeAllFilter,
    setHomeAllFilter,
    openDetail,
    openCategoryPage,
    selectMood,
    moodCards: liveMoodCards,
    testimonials: liveTestimonials,
    faqTabs: liveFaqTabs,
    faqsByCategory: liveFaqsByCategory,
    subscribeNewsletter,
  } = useApp();

  const testimonialsList = Array.isArray(liveTestimonials)
    ? liveTestimonials.map((t) => ({
      name: t.customerName || t.name || 'Traveler',
      initials:
        t.initials ||
        String(t.customerName || t.name || 'YC')
          .split(/\s+/)
          .map((s) => s[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      trip: t.eventTitle || t.trip || 'YatraCore Experience',
      city: t.location || t.city || 'India',
      quote: t.quote || '',
    }))
    : [];
  const faqCategoriesList = Array.isArray(liveFaqTabs) ? liveFaqTabs : [];
  const faqsSource =
    liveFaqsByCategory && typeof liveFaqsByCategory === 'object'
      ? liveFaqsByCategory
      : {};

  const [activeFaqCat, setActiveFaqCat] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(-1);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [homeAllPage, setHomeAllPage] = useState(1);
  const [homeAllPerPage, setHomeAllPerPage] = useState(8);
  const homeAllRef = useRef(null);

  useEffect(() => {
    if (!faqCategoriesList.length) return;
    if (!activeFaqCat || !faqCategoriesList.includes(activeFaqCat)) {
      setActiveFaqCat(faqCategoriesList[0]);
      setOpenFaqIdx(-1);
    }
  }, [activeFaqCat, faqCategoriesList]);

  useEffect(() => {
    const updateAllPerPage = () => {
      setHomeAllPerPage(window.innerWidth < 768 ? 6 : 8);
    };
    updateAllPerPage();
    window.addEventListener('resize', updateAllPerPage);
    return () => window.removeEventListener('resize', updateAllPerPage);
  }, []);

  useEffect(() => {
    setHomeAllPage(1);
  }, [homeAllFilter, location]);

  const activeFaqs = faqsSource[activeFaqCat] || [];

  const handleFaqCatChange = (cat) => {
    setActiveFaqCat(cat);
    setOpenFaqIdx(-1);
  };
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [testimonialDotCount, setTestimonialDotCount] = useState(testimonialsList.length);
  const testimonialsRef = useRef(null);
  const testimonialPausedRef = useRef(false);

  const getTestimonialMetrics = () => {
    const el = testimonialsRef.current;
    if (!el || !el.firstElementChild) return null;
    const width = window.innerWidth;
    const visibleCount = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
    const dotCount = Math.max(1, testimonialsList.length - visibleCount + 1);
    const gap = width >= 768 ? 16 : 12;
    const cardWidth = el.firstElementChild.offsetWidth + gap;
    const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
    return { el, visibleCount, dotCount, cardWidth, maxScrollLeft };
  };

  useEffect(() => {
    const updateDotCount = () => {
      const m = getTestimonialMetrics();
      if (!m) return;
      setTestimonialDotCount(m.dotCount);
      setActiveTestimonialIdx((prev) => Math.min(prev, m.dotCount - 1));
    };
    updateDotCount();
    window.addEventListener('resize', updateDotCount);
    return () => window.removeEventListener('resize', updateDotCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testimonialsList.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (testimonialPausedRef.current) return;
      const m = getTestimonialMetrics();
      if (!m || m.maxScrollLeft <= 4) return;
      const atEnd = m.el.scrollLeft >= m.maxScrollLeft - 4;
      const nextIdx = atEnd
        ? 0
        : Math.min(m.dotCount - 1, Math.round(m.el.scrollLeft / m.cardWidth) + 1);
      const nextLeft =
        nextIdx === m.dotCount - 1
          ? m.maxScrollLeft
          : Math.min(m.maxScrollLeft, m.el.children[nextIdx]?.offsetLeft || 0);
      m.el.scrollTo({ left: nextLeft, behavior: 'smooth' });
      setActiveTestimonialIdx(nextIdx);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleTestimonialsScroll = () => {
    const m = getTestimonialMetrics();
    if (!m) return;
    let idx;
    if (m.el.scrollLeft <= 4) {
      idx = 0;
    } else if (m.el.scrollLeft >= m.maxScrollLeft - 4) {
      idx = m.dotCount - 1;
    } else {
      idx = Math.max(
        0,
        Math.min(m.dotCount - 1, Math.round(m.el.scrollLeft / m.cardWidth))
      );
    }
    if (idx !== activeTestimonialIdx) {
      setActiveTestimonialIdx(idx);
    }
  };

  const scrollToTestimonial = (idx) => {
    const m = getTestimonialMetrics();
    if (!m) return;
    const clamped = Math.max(0, Math.min(m.dotCount - 1, idx));
    setActiveTestimonialIdx(clamped);
    const targetLeft =
      clamped === m.dotCount - 1
        ? m.maxScrollLeft
        : Math.min(m.maxScrollLeft, m.el.children[clamped]?.offsetLeft || 0);
    m.el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    const res = await subscribeNewsletter(email);
    if (res.ok) setNewsletterEmail('');
  };

  const eligibleHeroEvents = events.filter(
    (e) =>
      e.category === 'Group Trips' ||
      (e.city || '').toLowerCase() === location.toLowerCase()
  );
  const featuredHeroEvents = eligibleHeroEvents
    .filter((e) => Boolean(e.featured))
    .slice(0, 8);
  const heroSlides = featuredHeroEvents.length
    ? featuredHeroEvents
    : events.filter((e) => Boolean(e.featured)).slice(0, 8).length
      ? events.filter((e) => Boolean(e.featured)).slice(0, 8)
      : eligibleHeroEvents.slice(0, 8);
  const activeIdx = heroSlides.length ? heroIndex % heroSlides.length : 0;

  const heroPausedRef = useRef(false);
  const heroDragStartXRef = useRef(null);
  const heroDraggedRef = useRef(false);
  const [heroDragging, setHeroDragging] = useState(false);

  const shiftHero = (delta) => {
    if (heroSlides.length <= 1) return;
    setHeroIndex((prev) => (prev + delta + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      if (heroPausedRef.current) return;
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroIndex, heroSlides.length, setHeroIndex]);

  const handleHeroPointerDown = (e) => {
    if (e.target.closest('button')) return;
    heroDragStartXRef.current = e.clientX;
    heroDraggedRef.current = false;
    setHeroDragging(true);
    heroPausedRef.current = true;
  };

  const handleHeroPointerMove = (e) => {
    if (heroDragStartXRef.current === null) return;
    if (Math.abs(e.clientX - heroDragStartXRef.current) >= 8) {
      heroDraggedRef.current = true;
    }
  };

  const handleHeroPointerUp = (e) => {
    if (heroDragStartXRef.current === null) return;
    const diff = e.clientX - heroDragStartXRef.current;
    heroDragStartXRef.current = null;
    setHeroDragging(false);
    heroPausedRef.current = false;
    if (diff <= -50) {
      shiftHero(1);
    } else if (diff >= 50) {
      shiftHero(-1);
    }
  };

  const handleHeroPointerCancel = () => {
    heroDragStartXRef.current = null;
    setHeroDragging(false);
    heroPausedRef.current = false;
  };
  const groupExp = events.filter(
    (e) =>
      e.category === 'Group Experiences' &&
      e.city.toLowerCase() === location.toLowerCase()
  );
  const thingsToDo = events.filter(
    (e) =>
      e.category === 'Things to Do' &&
      e.city.toLowerCase() === location.toLowerCase()
  );
  const groupTrips = events.filter((e) => e.category === 'Group Trips');

  const groupExpFeatured = groupExp.filter((e) => Boolean(e.featured)).slice(0, 8);
  const thingsToDoFeatured = thingsToDo.filter((e) => Boolean(e.featured)).slice(0, 8);
  const groupTripsFeatured = groupTrips.filter((e) => Boolean(e.featured)).slice(0, 8);

  const allLocEvents = events.filter(
    (e) =>
      e.category === 'Group Trips' ||
      e.city.toLowerCase() === location.toLowerCase()
  );

  const tabCounts = {
    All: allLocEvents.length,
    'Group Experiences': groupExp.length,
    'Group Trips': groupTrips.length,
    'Things to Do': thingsToDo.length,
  };

  const tabs = [
    { key: 'All', label: 'All events' },
    { key: 'Group Trips', label: 'Group Trips' },
    { key: 'Group Experiences', label: 'Group experiences' },
    { key: 'Things to Do', label: 'Things to do' },
  ];

  const gridItems =
    homeAllFilter === 'All'
      ? allLocEvents
      : allLocEvents.filter((e) => e.category === homeAllFilter);

  const totalAllItems = gridItems.length;
  const totalAllPages = Math.max(1, Math.ceil(totalAllItems / homeAllPerPage));
  const safeAllPage = Math.min(Math.max(1, homeAllPage), totalAllPages);
  const allStartIdx = (safeAllPage - 1) * homeAllPerPage;
  const allEndIdx = Math.min(allStartIdx + homeAllPerPage, totalAllItems);
  const allProgressPct = totalAllItems ? (allEndIdx / totalAllItems) * 100 : 0;
  const paginatedAllItems = gridItems.slice(allStartIdx, allEndIdx);

  const getPaginationItems = () => {
    if (totalAllPages <= 5) {
      return Array.from({ length: totalAllPages }, (_, i) => i + 1);
    }
    const items = [1];
    if (safeAllPage > 3) items.push('ellipsis-start');
    const start = Math.max(2, safeAllPage - 1);
    const end = Math.min(totalAllPages - 1, safeAllPage + 1);
    for (let p = start; p <= end; p++) items.push(p);
    if (safeAllPage < totalAllPages - 2) items.push('ellipsis-end');
    items.push(totalAllPages);
    return items;
  };

  const handleHomeAllPageChange = (page) => {
    const next = Math.min(Math.max(1, page), totalAllPages);
    if (next === safeAllPage) return;
    setHomeAllPage(next);
    homeAllRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderRow = (eyebrow, title, subtitle, items, catKey) => {
    if (!items.length) return null;
    return (
      <section className="home-section">
        <SectionHeading
          eyebrow={eyebrow}
          eyebrowTone="pink"
          title={title}
          subtitle={subtitle}
          actionLabel="See all →"
          onAction={() => openCategoryPage(catKey)}
        />
        <ScrollCarousel rowClassName="home-row no-scrollbar">
          {items.map((ev) => (
            <EventCard key={ev.id} ev={ev} />
          ))}
        </ScrollCarousel>
        <div className="home-row-more">
          <button
            type="button"
            onClick={() => openCategoryPage(catKey)}
            className="home-row-more__btn"
          >
            See More →
          </button>
        </div>
      </section>
    );
  };

  if (catalogLoading && events.length === 0) {
    return <HomeSkeleton />;
  }

  return (
    <>
      <div
        className={`home-hero ${heroDragging ? 'home-hero--dragging' : ''}`}
        onMouseEnter={() => {
          heroPausedRef.current = true;
        }}
        onMouseLeave={() => {
          heroPausedRef.current = false;
          handleHeroPointerCancel();
        }}
        onPointerDown={handleHeroPointerDown}
        onPointerMove={handleHeroPointerMove}
        onPointerUp={handleHeroPointerUp}
        onPointerCancel={handleHeroPointerCancel}
      >
        {heroSlides.map((s, idx) => (
          <div
            key={s.id}
            className={`home-hero__slide ${idx === activeIdx
              ? 'home-hero__slide--active'
              : 'home-hero__slide--hidden'
              }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.image}
              alt={s.title}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              className="home-hero__img"
              onError={(e) => {
                e.currentTarget.src = getPlaceholderImg(s.title, '1600x900');
              }}
            />
            <div className="home-hero__scrim" />
            <div className="home-hero__content">
              <div className="home-hero__pill">
                <span className="home-hero__pill-dot" />
                {s.subcategory || s.category}
              </div>
              <h1 className="home-hero__title">{s.title}</h1>
              <p className="home-hero__meta">
                {fmtDate(s.startDate)}
                {getEventDurationLabel(s) ? ` · ${getEventDurationLabel(s)}` : ''}
                {getEventTime(s) ? ` · ${fmtTimeAMPM(getEventTime(s))}` : ''}
                {getEventDepartureCity(s) ? ` · ${getEventDepartureCity(s)}` : ''}
              </p>
              <div className="home-hero__actions">
                <button
                  type="button"
                  onClick={() => openDetail(s.id)}
                  className="home-hero__cta"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        ))}

        {heroSlides.length > 1 && (
          <div className="home-hero__dots">
            {heroSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setHeroIndex(idx);
                }}
                className={`home-hero__dot ${idx === activeIdx ? 'home-hero__dot--active' : ''
                  }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="home-container">
        {liveMoodCards.length > 0 && (
          <section className="home-section">
            <SectionHeading
              eyebrow="Curated Vibes"
              eyebrowTone="pink"
              title="What are you in the mood for?"
              subtitle="Pick a vibe and jump into curated trips, socials, or weekend plans."
            />
            <div className="mood-grid">
              {liveMoodCards.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => selectMood(m.key)}
                  className="mood-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.img} alt={m.title} className="mood-card__img" />
                  <div className={`mood-card__grad mood-card__grad--${m.theme}`} />
                  <div className="mood-card__body">
                    <div className="mood-card__title">{m.title}</div>
                    <div className="mood-card__sub">{m.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {renderRow(
          'Social & Mixers',
          `Group Experiences in ${location}`,
          'Social mixers, workshops, and icebreakers made for solo guests & squads.',
          groupExp,
          groupExpFeatured,
          'Group Experiences'
        )}
        {renderRow(
          'City Activities',
          `Things to Do in ${location}`,
          'Handpicked activities, food walks, and adventures around the city.',
          thingsToDo,
          thingsToDoFeatured,
          'Things to Do'
        )}
        {renderRow(
          'Weekend Getaways',
          'Group Trips',
          'Planned weekend escapes and expeditions with verified trip captains.',
          groupTrips,
          groupTripsFeatured,
          'Group Trips'
        )}

        <section ref={homeAllRef} className="home-all">
          <SectionHeading
            eyebrow="Explore All"
            eyebrowTone="pink"
            title="All events"
            subtitle="Browse every upcoming departure, mixer, and activity in one place."
          />
          <div className="home-all__tabs no-scrollbar">
            {tabs.map((t) => {
              const isActive = homeAllFilter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setHomeAllFilter(t.key);
                    setHomeAllPage(1);
                  }}
                  className={`home-all__tab ${isActive ? 'home-all__tab--active' : ''
                    }`}
                >
                  {t.label}{' '}
                  <span className="home-all__tab-count">{tabCounts[t.key]}</span>
                </button>
              );
            })}
          </div>

          <div className="home-all__grid">
            {paginatedAllItems.map((ev) => {
              const fromPrice = getFromPrice(ev);
              return (
                <article
                  key={ev.id}
                  onClick={() => openDetail(ev.id)}
                  className="home-square-card fade-in"
                >
                  <div className="home-square-card__media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ev.image}
                      alt={ev.title}
                      className="home-square-card__img"
                      onError={(e) => {
                        e.currentTarget.src = getPlaceholderImg(
                          ev.title,
                          '600x600'
                        );
                      }}
                    />
                  </div>
                  <div className="home-square-card__meta">
                    <h3 className="home-square-card__title">{ev.title}</h3>
                    <div className="home-square-card__sub">
                      {inr(fromPrice)} ·{' '}
                      {Number(ev.seatsLeft) <= 0 ? (
                        <span style={{ color: '#fb7185', fontWeight: 700 }}>Sold Out</span>
                      ) : (
                        `${ev.seatsLeft} seats left`
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalAllPages > 1 && (
            <nav className="home-all__pagination" aria-label="Events pagination">
              <div className="home-all__pagination-dock">
                <button
                  type="button"
                  aria-label="Previous page"
                  onClick={() => handleHomeAllPageChange(safeAllPage - 1)}
                  disabled={safeAllPage <= 1}
                  className="home-all__page-nav"
                >
                  <ChevronLeft size={16} strokeWidth={2.2} />
                </button>
                <span className="home-all__page-divider" aria-hidden="true" />
                <div className="home-all__page-numbers">
                  {getPaginationItems().map((item) =>
                    typeof item === 'string' ? (
                      <span
                        key={item}
                        className="home-all__page-ellipsis"
                        aria-hidden="true"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleHomeAllPageChange(item)}
                        aria-label={`Page ${item}`}
                        aria-current={item === safeAllPage ? 'page' : undefined}
                        className={`home-all__page-num tabular-nums ${item === safeAllPage
                          ? 'home-all__page-num--active'
                          : ''
                          }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>
                <span className="home-all__page-divider" aria-hidden="true" />
                <button
                  type="button"
                  aria-label="Next page"
                  onClick={() => handleHomeAllPageChange(safeAllPage + 1)}
                  disabled={safeAllPage >= totalAllPages}
                  className="home-all__page-nav"
                >
                  <ChevronRight size={16} strokeWidth={2.2} />
                </button>
              </div>
              <div className="home-all__pagination-meta">
                <div className="home-all__progress-track" aria-hidden="true">
                  <div
                    className="home-all__progress-fill"
                    style={{ width: `${allProgressPct}%` }}
                  />
                </div>
                <span className="home-all__pagination-info tabular-nums">
                  {allStartIdx + 1}–{allEndIdx} of {totalAllItems} events
                </span>
              </div>
            </nav>
          )}
        </section>

        {/* Why YatraCore */}
        <section className="home-why">
          <SectionHeading
            eyebrow="Why YatraCore"
            eyebrowTone="pink"
            title="Travel safer, meet better people"
            subtitle="Every trip and mixer is vetted for safety, comfort, and great company."
          />

          <div className="home-why__grid">
            {WHY_ITEMS.map(({ title, desc, tone, Icon }) => (
              <div key={title} className="home-why-card">
                <div className={`home-why-card__icon home-why-card__icon--${tone}`}>
                  <Icon size={16} />
                </div>
                <div className="home-why-card__title">{title}</div>
                <p className="home-why-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="home-section">
          <SectionHeading
            eyebrow="How it works"
            eyebrowTone="pink"
            title="From scrolling to packing in 3 steps"
            subtitle="Simple booking, transparent pricing, and instant pass delivery."
          />
          <div className="home-how">
            <div className="home-how__grid">
              {HOW_IT_WORKS_STEPS.map((s) => (
                <div key={s.step} className="home-how__step">
                  <div className="home-how__num">{s.step}</div>
                  <div className="home-how__text">
                    <h3 className="home-how__title">{s.title}</h3>
                    <p className="home-how__desc">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        {testimonialsList.length > 0 && (
          <section
            className="home-testimonials"
            onMouseEnter={() => {
              testimonialPausedRef.current = true;
            }}
            onMouseLeave={() => {
              testimonialPausedRef.current = false;
            }}
            onTouchStart={() => {
              testimonialPausedRef.current = true;
            }}
            onTouchEnd={() => {
              testimonialPausedRef.current = false;
            }}
          >
            <SectionHeading
              eyebrow="Testimonials"
              eyebrowTone="pink"
              title="Loved by solo travelers & weekend squads"
              subtitle="Real stories from guests who showed up solo and left with a crew."
            />
            <ScrollCarousel
              scrollRef={testimonialsRef}
              onScroll={handleTestimonialsScroll}
              rowClassName="home-testimonials__grid no-scrollbar"
            >
              {testimonialsList.map((t) => (
                <article key={t.name} className="home-testimonial-card">
                  <div className="home-testimonial-card__top">
                    <p className="home-testimonial-card__quote">“{t.quote}”</p>
                  </div>
                  <div className="home-testimonial-card__author">
                    <div className="home-testimonial-card__avatar">{t.initials}</div>
                    <div className="home-testimonial-card__author-text">
                      <div className="home-testimonial-card__name">{t.name}</div>
                      <div className="home-testimonial-card__trip">
                        {t.trip} · {t.city}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </ScrollCarousel>
            <div className="home-testimonials__dots" aria-label="Testimonial slides">
              {Array.from({ length: Math.min(testimonialDotCount, testimonialsList.length) }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View slide ${idx + 1}`}
                  onClick={() => scrollToTestimonial(idx)}
                  className={`home-testimonials__dot ${activeTestimonialIdx === idx
                    ? 'home-testimonials__dot--active'
                    : ''
                    }`}
                />
              ))}
            </div>
          </section>
        )}

        {/* Custom Trip Banner */}
        <section className="home-custom-banner">
          <div className="home-custom-banner__text">
            <span className="home-custom-banner__badge">
              Private Groups &amp; Offsites
            </span>
            <h2 className="home-custom-banner__title">
              Planning a trip for your squad or team?
            </h2>
            <p className="home-custom-banner__desc">
              Tell us your dates, budget, and vibe—our trip planners will craft a
              custom itinerary within 24 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => selectMood('Custom Trips')}
            className="home-custom-banner__btn"
          >
            Plan a Custom Trip →
          </button>
        </section>

        {/* FAQs */}
        {faqCategoriesList.length > 0 && (
          <section className="home-faqs">
            <SectionHeading
              eyebrow="FAQs"
              eyebrowTone="pink"
              title="Frequently asked questions"
              subtitle="Everything you need to know before booking your first YatraCore trip or experience."
            />
            <div className="home-faqs__tabs no-scrollbar" role="tablist" aria-label="FAQ categories">
              {faqCategoriesList.map((cat) => {
                const isActive = activeFaqCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFaqCatChange(cat)}
                    className={`home-faqs__tab ${isActive ? 'home-faqs__tab--active' : ''
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="home-faqs__list">
              {activeFaqs.map((f, i) => {
                const isOpen = openFaqIdx === i;
                return (
                  <div
                    key={`${activeFaqCat}-${f.q}`}
                    className={`home-faq fade-in ${isOpen ? 'home-faq--open' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : i)}
                      className="home-faq__trigger"
                    >
                      <span className="home-faq__q">{f.q}</span>
                      <ChevronDown
                        size={16}
                        strokeWidth={2.5}
                        className={`home-faq__chevron ${isOpen ? 'home-faq__chevron--open' : ''
                          }`}
                      />
                    </button>
                    {isOpen && <div className="home-faq__a">{f.a}</div>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Newsletter Signup */}
        <section className="home-newsletter">
          <div className="home-newsletter__text">
            <h2 className="home-newsletter__title">
              Get weekly trip drops &amp; secret mixers
            </h2>
            <p className="home-newsletter__sub">
              Join 8,000+ subscribers for early-bird seats and weekend guides in{' '}
              {location}.
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="home-newsletter__form"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="home-newsletter__input"
            />
            <button type="submit" className="home-newsletter__btn">
              Subscribe
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
