'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import './SubPageHeader.css';

export function SubPageHeader({ title, subtitle, onBack, backLabel = 'Back' }) {
  const { scrollerRef } = useApp();
  const lastScrollYRef = useRef(0);
  const [headerMode, setHeaderMode] = useState('top');

  useEffect(() => {
    lastScrollYRef.current = 0;
    setHeaderMode('top');

    const handleScroll = (currentY) => {
      const lastY = lastScrollYRef.current;
      if (currentY <= 40) {
        setHeaderMode('top');
      } else if (currentY < lastY) {
        setHeaderMode('solid');
      } else if (currentY > lastY + 6) {
        setHeaderMode('hidden');
      }
      lastScrollYRef.current = currentY;
    };

    const scrollerEl = scrollerRef?.current;
    const onScrollerScroll = () => {
      if (scrollerEl) handleScroll(scrollerEl.scrollTop);
    };
    const onWindowScroll = () => {
      handleScroll(window.scrollY || document.documentElement.scrollTop || 0);
    };

    scrollerEl?.addEventListener('scroll', onScrollerScroll, { passive: true });
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    return () => {
      scrollerEl?.removeEventListener('scroll', onScrollerScroll);
      window.removeEventListener('scroll', onWindowScroll);
    };
  }, [scrollerRef]);

  return (
    <>
      <header className={`subpage-header subpage-header--${headerMode}`}>
        <div className="subpage-header__inner">
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="subpage-header__back"
          >
            <ChevronLeft size={16} strokeWidth={2.5} />
          </button>
          <div className="subpage-header__text">
            <h1 className="subpage-header__title">{title}</h1>
            {subtitle && (
              <div className="subpage-header__subtitle">{subtitle}</div>
            )}
          </div>
        </div>
      </header>
      <div className="subpage-header-spacer" aria-hidden="true" />
    </>
  );
}
