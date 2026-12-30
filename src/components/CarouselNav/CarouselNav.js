'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './CarouselNav.css';

export function CarouselArrows({ canLeft, canRight, onPrev, onNext, className = '' }) {
  if (!canLeft && !canRight) return null;

  return (
    <>
      {canLeft && (
        <button
          type="button"
          aria-label="Scroll left"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className={`carousel-nav-btn carousel-nav-btn--left ${className}`}
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>
      )}
      {canRight && (
        <button
          type="button"
          aria-label="Scroll right"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className={`carousel-nav-btn carousel-nav-btn--right ${className}`}
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>
      )}
    </>
  );
}

export function SlideCarouselArrows({ activeIndex, total, onPrev, onNext }) {
  if (total <= 1) return null;
  return (
    <CarouselArrows
      canLeft={activeIndex > 0}
      canRight={activeIndex < total - 1}
      onPrev={onPrev}
      onNext={onNext}
      className="carousel-nav-btn--hero"
    />
  );
}

export function ScrollCarousel({
  children,
  rowClassName = '',
  scrollRef: externalRef,
  onScroll: externalOnScroll,
}) {
  const internalRef = useRef(null);
  const trackRef = externalRef || internalRef;
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateBounds = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, [trackRef]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateBounds();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateBounds);
      ro.observe(el);
    }
    window.addEventListener('resize', updateBounds);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateBounds);
    };
  }, [trackRef, updateBounds, children]);

  const handleScroll = (e) => {
    updateBounds();
    externalOnScroll?.(e);
  };

  const scrollByDir = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild;
    const styles = window.getComputedStyle(el);
    const gap = parseFloat(styles.columnGap || styles.gap) || 14;
    const step = firstCard
      ? Math.round(firstCard.getBoundingClientRect().width + gap)
      : Math.max(240, Math.round(el.clientWidth * 0.5));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="scroll-carousel">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className={rowClassName}
      >
        {children}
      </div>
      <CarouselArrows
        canLeft={canLeft}
        canRight={canRight}
        onPrev={() => scrollByDir(-1)}
        onNext={() => scrollByDir(1)}
      />
    </div>
  );
}
