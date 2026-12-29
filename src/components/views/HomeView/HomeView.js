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
import { EventCard } from '@/components/EventCard/EventCard';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { useApp } from '@/context/AppContext';
import { MOOD_CARDS } from '@/lib/data';
import { getFromPrice, getPlaceholderImg, inr } from '@/lib/helpers';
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

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    initials: 'PS',
    trip: 'Manali Snow Week',
    city: 'Delhi',
    quote:
      'Joined completely solo and ended up making 8 close friends! The boutique stay, Volvo coordination, and Solang day were super smooth.',
  },
  {
    name: 'Rohan Kulkarni',
    initials: 'RK',
    trip: 'Board Game & Chai Night',
    city: 'Mumbai',
    quote:
      'Way better than typical clubbing. Great crowd in Bandra, fun trivia host, and unlimited masala chai. Already booked my next mixer.',
  },
  {
    name: 'Ananya Mukherjee',
    initials: 'AM',
    trip: 'Spiti Winter 4x4 Overland',
    city: 'Kolkata',
    quote:
      'Transparent pricing with zero hidden costs. Our captain handled road conditions and acclimatization like a pro. Unforgettable winter trip!',
  },
  {
    name: 'Kabir Mehta',
    initials: 'KM',
    trip: 'Hampi Heritage Weekend Escape',
    city: 'Bengaluru',
    quote:
      'Sunset coracle ride and cycling around the ruins with such a warm group—hands down the best weekend trip I took this year.',
  },
  {
    name: 'Sneha Chatterjee',
    initials: 'SC',
    trip: 'Park Street Heritage Food Walk',
    city: 'Kolkata',
    quote:
      'Discovered hidden bakeries and stories even as a local! Relaxed pacing, amazing tastings, and genuinely nice people to explore with.',
  },
  {
    name: 'Devansh Nair',
    initials: 'DN',
    trip: 'Marine Drive Sunset Kayaking',
    city: 'Mumbai',
    quote:
      'Super well-organized safety briefing and gorgeous golden-hour skyline views. Booked two passes in under a minute with instant confirmation.',
  },
  {
    name: 'Tanvi Joshi',
    initials: 'TJ',
    trip: 'Rooftop Acoustic Mixer',
    city: 'Bengaluru',
    quote:
      'Moved to Bengaluru a month ago and knew nobody. The rooftop music night felt super welcoming—walked out with a weekend brunch plan.',
  },
  {
    name: 'Arjun Verma',
    initials: 'AV',
    trip: 'Neon Bowling & Arcade Night',
    city: 'Bengaluru',
    quote:
      'Fun competitive energy without feeling awkward. The host kept the leaderboard exciting and the arcade credits were a great bonus!',
  },
  {
    name: 'Ishita Roy',
    initials: 'IR',
    trip: 'Private Karaoke Booths & Mocktails',
    city: 'Mumbai',
    quote:
      'Booked a booth for my birthday squad—zero waiting, crisp sound, and the welcome mocktails hit right. Definitely doing this again.',
  },
];

const FAQ_CATEGORIES = [
  'General',
  'Group Trips',
  'Group Experiences',
  'Things to Do',
  'Payments & Refunds',
];

const HOME_FAQS_BY_CATEGORY = {
  General: [
    {
      q: 'Can I join a YatraCore group trip or mixer solo?',
      a: 'Yes! Over 65% of our travelers and event guests join solo. Our trip captains and hosts run easy icebreakers on day one so you feel right at home.',
    },
    {
      q: 'How will I receive my booking confirmation and updates?',
      a: 'Instantly after payment via Razorpay, you will receive your booking pass on email and WhatsApp, plus access to the trip/event group chat closer to the date.',
    },
    {
      q: 'Which cities does YatraCore currently operate in?',
      a: 'We currently host experiences and departures across Mumbai, Delhi, Kolkata, and Bengaluru, with new routes and venues added every week.',
    },
    {
      q: 'How can I reach support if I need help?',
      a: 'Our support team is available from 9 AM to 9 PM IST via email at contactus@yatracore.in or through the Help & Support page inside your profile.',
    },
  ],
  'Group Trips': [
    {
      q: 'What is usually included in a group trip package?',
      a: 'Most departures include round-trip transfers (Volvo, Tempo Traveller, or 4x4 SUVs), curated stays, specified meals, and an experienced trip captain. Exact inclusions and exclusions are listed on each trip page.',
    },
    {
      q: 'How does room sharing work for solo travelers?',
      a: 'Solo travelers are paired with roommates of the same gender on a twin or triple sharing basis. You can also request a private room upgrade through our support team.',
    },
    {
      q: 'Can I customize a trip for my college group or office team?',
      a: 'Yes! Use the Plan a Custom Trip form to share your destination, preferred dates, group size, and budget, and our planners will send a tailored itinerary within 24 hours.',
    },
    {
      q: 'What if weather affects a mountain departure like Manali or Spiti?',
      a: 'Your safety comes first. In case of heavy snowfall or roadblocks, our trip captain adjusts the route or schedule safely and keeps everyone updated in real time.',
    },
  ],
  'Group Experiences': [
    {
      q: 'Do I need to bring a friend to attend a mixer or social night?',
      a: 'Not at all! Most guests come alone. Our hosts kick off with light icebreakers, games, or acoustic sessions so meeting new people feels natural and effortless.',
    },
    {
      q: 'What happens after I reserve a spot for an experience?',
      a: 'You receive an instant confirmation pass with the venue pin, reporting time, and host details. Just show your booking ID at entry.',
    },
    {
      q: 'Are food and drinks included in the ticket price?',
      a: 'Every experience clearly lists what is included—such as unlimited chai, light snacks, or welcome mocktails—along with any extra à la carte items excluded.',
    },
  ],
  'Things to Do': [
    {
      q: 'Can I book passes for my whole group at once?',
      a: 'Yes! During checkout you can add multiple passes up to the available seat count shown for the activity slot.',
    },
    {
      q: 'Do outdoor activities like kayaking require prior experience?',
      a: 'No prior experience is needed for beginner-friendly activities. Certified instructors provide a safety briefing and all required gear before you start.',
    },
    {
      q: 'Can I reschedule my activity slot if my plans change?',
      a: 'Reschedule windows vary by host and are listed under the Policy section on each activity page. Many local experiences allow changes 12–24 hours in advance.',
    },
  ],
  'Payments & Refunds': [
    {
      q: 'Are there any hidden fees at checkout?',
      a: 'Never. Before you pay, we show the exact breakdown including ticket price, platform fee, GST on fee, and rounding—zero surprises later.',
    },
    {
      q: 'What is the cancellation and refund policy?',
      a: 'Each trip and experience lists its specific cancellation window on its detail page. Eligible refunds are processed back to your original payment method within 5–7 business days.',
    },
    {
      q: 'Which payment methods are supported?',
      a: 'All bookings are processed securely via Razorpay and support UPI, credit/debit cards, net banking, and popular wallets.',
    },
    {
      q: 'Do I get a GST invoice for my booking?',
      a: 'Yes, your booking summary includes GST details and is sent to your registered email address immediately after confirmation.',
    },
  ],
};

export function HomeView() {
  const {
    events,
    location,
    heroIndex,
    setHeroIndex,
    homeAllFilter,
    setHomeAllFilter,
    openDetail,
    openCategoryPage,
    selectMood,
    showToast,
  } = useApp();

  const [activeFaqCat, setActiveFaqCat] = useState('General');
  const [openFaqIdx, setOpenFaqIdx] = useState(-1);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [homeAllPage, setHomeAllPage] = useState(1);
  const [homeAllPerPage, setHomeAllPerPage] = useState(8);
  const homeAllRef = useRef(null);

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

  const activeFaqs = HOME_FAQS_BY_CATEGORY[activeFaqCat] || [];

  const handleFaqCatChange = (cat) => {
    setActiveFaqCat(cat);
    setOpenFaqIdx(-1);
  };
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [testimonialDotCount, setTestimonialDotCount] = useState(TESTIMONIALS.length);
  const testimonialsRef = useRef(null);
  const testimonialPausedRef = useRef(false);

  const getTestimonialMetrics = () => {
    const el = testimonialsRef.current;
    if (!el || !el.firstElementChild) return null;
    const width = window.innerWidth;
    const visibleCount = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
    const dotCount = Math.max(1, TESTIMONIALS.length - visibleCount + 1);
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
  }, []);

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

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setNewsletterEmail('');
    showToast(
      'Subscribed!',
      'You will get early access to new trips and mixers.',
      'success'
    );
  };

  const heroSlides = events.filter((e) => e.category === 'Group Trips');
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

  const handleHeroSlideClick = (eventId) => {
    if (heroDraggedRef.current) {
      heroDraggedRef.current = false;
      return;
    }
    openDetail(eventId);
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

  const renderRow = (title, subtitle, items, catKey) => {
    if (!items.length) return null;
    return (
      <section className="home-section">
        <SectionHeading
          title={title}
          subtitle={subtitle}
          actionLabel="See all →"
          onAction={() => openCategoryPage(catKey)}
        />
        <div className="home-row no-scrollbar">
          {items.map((ev) => (
            <EventCard key={ev.id} ev={ev} />
          ))}
        </div>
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
            onClick={() => handleHeroSlideClick(s.id)}
            className={`home-hero__slide ${
              idx === activeIdx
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
              <span className="home-hero__badge">
                {s.duration} · {s.city}
              </span>
              <h1 className="home-hero__title">{s.title}</h1>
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
                className={`home-hero__dot ${
                  idx === activeIdx ? 'home-hero__dot--active' : ''
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="home-container">
        <section className="home-section">
          <SectionHeading
            title="What are you in the mood for?"
            subtitle="Pick a vibe and jump into curated trips, socials, or weekend plans."
          />
          <div className="mood-grid">
            {MOOD_CARDS.map((m) => (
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

        {renderRow(
          `Group Experiences in ${location}`,
          'Social mixers, workshops, and icebreakers made for solo guests & squads.',
          groupExp,
          'Group Experiences'
        )}
        {renderRow(
          `Things to Do in ${location}`,
          'Handpicked activities, food walks, and adventures around the city.',
          thingsToDo,
          'Things to Do'
        )}
        {renderRow(
          'Group Trips',
          'Planned weekend escapes and expeditions with verified trip captains.',
          groupTrips,
          'Group Trips'
        )}

        <section ref={homeAllRef} className="home-all">
          <SectionHeading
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
                  className={`home-all__tab ${
                    isActive ? 'home-all__tab--active' : ''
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
                      {inr(fromPrice)} · {ev.seatsLeft} seats left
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
                        className={`home-all__page-num tabular-nums ${
                          item === safeAllPage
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
          <div
            ref={testimonialsRef}
            onScroll={handleTestimonialsScroll}
            className="home-testimonials__grid no-scrollbar"
          >
            {TESTIMONIALS.map((t) => (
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
          </div>
          <div className="home-testimonials__dots" aria-label="Testimonial slides">
            {Array.from({ length: testimonialDotCount }, (_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View slide ${idx + 1}`}
                onClick={() => scrollToTestimonial(idx)}
                className={`home-testimonials__dot ${
                  activeTestimonialIdx === idx
                    ? 'home-testimonials__dot--active'
                    : ''
                }`}
              />
            ))}
          </div>
        </section>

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
        <section className="home-faqs">
          <SectionHeading
            eyebrow="FAQs"
            eyebrowTone="pink"
            title="Frequently asked questions"
            subtitle="Everything you need to know before booking your first YatraCore trip or experience."
          />
          <div className="home-faqs__tabs no-scrollbar" role="tablist" aria-label="FAQ categories">
            {FAQ_CATEGORIES.map((cat) => {
              const isActive = activeFaqCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleFaqCatChange(cat)}
                  className={`home-faqs__tab ${
                    isActive ? 'home-faqs__tab--active' : ''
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
                      className={`home-faq__chevron ${
                        isOpen ? 'home-faq__chevron--open' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <div className="home-faq__a">{f.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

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
