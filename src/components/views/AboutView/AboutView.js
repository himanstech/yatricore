'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import './AboutView.css';

const STATS = [
  { target: 12000, suffix: '+', label: 'Happy Travelers', duration: 1400 },
  { target: 250, suffix: '+', label: 'Curated Trips', duration: 1200 },
  { target: 4, suffix: ' Cities', label: 'Active Hubs', duration: 900 },
  { target: 2400, suffix: '+', label: 'Verified Reviews', duration: 1300 },
];

function StatCounter({ target, suffix, duration = 1200, start }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setCount(target);
      return;
    }

    let rafId;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [duration, start, target]);

  return (
    <>
      {count.toLocaleString('en-US')}
      {suffix}
    </>
  );
}

const PILLARS = [
  {
    title: 'Group Trips',
    desc: 'Weekend mountain escapes, 4x4 winter expeditions, and heritage getaways designed for solo travelers and squads.',
    tone: 'emerald',
    Icon: TrendingUp,
  },
  {
    title: 'Group Experiences',
    desc: 'Board game & chai nights, rooftop acoustic mixers, and local socials where strangers become weekend friends.',
    tone: 'pink',
    Icon: Users,
  },
  {
    title: 'Things to Do',
    desc: 'Sunset kayaking, private karaoke booths, neon bowling, and food walks across Mumbai, Delhi, Kolkata & Bengaluru.',
    tone: 'blue',
    Icon: Compass,
  },
  {
    title: 'Custom Trips',
    desc: 'Tailor-made itineraries for college groups, corporate offsites, and families—crafted end-to-end by our trip planners.',
    tone: 'indigo',
    Icon: Star,
  },
];

export function AboutView() {
  const { goBack, openCategoryPage, selectMood } = useApp();
  const statsRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStatsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      <SubPageHeader
        title="About us"
        onBack={() => goBack('home')}
        backLabel="Back to Home"
      />

      {/* Hero Section */}
      <section className="about-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80"
          alt="Scenic mountain landscape"
          className="about-hero__bg"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="about-hero__overlay" />
        <div className="about-hero__inner">
          <span className="about-hero__badge">About YatraCore</span>
          <h1 className="about-hero__title">
            Bringing people together through{' '}
            <span className="about-hero__accent">curated trips</span> &amp; local
            experiences
          </h1>
          <p className="about-hero__desc">
            Born in Kolkata, YatraCore makes it effortless to discover weekend
            getaways, social mixers, and city activities across India—with
            verified hosts, transparent pricing, and instant booking
            confirmation.
          </p>
        </div>
      </section>

      <div className="about-container">
        {/* Stats Strip */}
        <section ref={statsRef} className="about-stats">
          {STATS.map((s) => (
            <div key={s.label} className="about-stat">
              <div className="about-stat__value tabular-nums">
                <StatCounter
                  target={s.target}
                  suffix={s.suffix}
                  duration={s.duration}
                  start={statsVisible}
                />
              </div>
              <div className="about-stat__label">{s.label}</div>
            </div>
          ))}
        </section>

        {/* Our Story */}
        <section className="about-story">
          <div className="about-heading-row">
            <span className="about-heading-bar about-heading-bar--pink" />
            <h2 className="about-heading">Our Story</h2>
          </div>
          <p className="about-story__text">
            Planning a weekend trip or finding something genuinely fun to do in
            your city shouldn&apos;t mean endless spreadsheets, hidden fees, or
            flaky group chats. We started{' '}
            <strong>YatraCore Experiences Pvt Ltd</strong> to solve that—curating
            safe, high-energy group trips and local hangouts where solo travelers
            and friends alike feel instantly welcome.
          </p>
          <p className="about-story__text">
            Whether it&apos;s a snow week in Manali, a 4x4 winter overland
            through Spiti Valley, or a board game &amp; chai night in Bandra,
            every experience is vetted for safety, comfort, and great company.
          </p>
        </section>

        {/* What We Offer */}
        <section className="about-section">
          <div className="about-heading-row">
            <span className="about-heading-bar about-heading-bar--blue" />
            <h2 className="about-heading">What We Offer</h2>
          </div>
          <div className="about-pillars">
            {PILLARS.map(({ title, desc, tone, Icon }) => (
              <div key={title} className="about-pillar">
                <div className={`about-pillar__icon about-pillar__icon--${tone}`}>
                  <Icon size={20} />
                </div>
                <div className="about-pillar__body">
                  <h3 className="about-pillar__title">{title}</h3>
                  <p className="about-pillar__desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="about-cta">
          <div className="about-cta__text">
            <h2 className="about-cta__title">Ready for your next adventure?</h2>
            <p className="about-cta__sub">
              Join a curated group trip or plan a custom getaway with us.
            </p>
          </div>
          <div className="about-cta__actions">
            <button
              type="button"
              onClick={() => openCategoryPage('Group Trips')}
              className="about-cta__btn-primary"
            >
              Explore Trips →
            </button>
            <button
              type="button"
              onClick={() => selectMood('Custom Trips')}
              className="about-cta__btn-secondary"
            >
              Plan Custom Trip
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
