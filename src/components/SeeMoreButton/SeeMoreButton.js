'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import './SeeMoreButton.css';

export function SeeMoreButton({
  shownCount,
  totalItems,
  step = 6,
  onShowMore,
  onShowLess,
}) {
  if (totalItems <= step) return null;

  const remainingCount = Math.max(0, totalItems - shownCount);
  const progressPct = totalItems ? (shownCount / totalItems) * 100 : 0;

  return (
    <div className="see-more">
      <div className="see-more__meta">
        <div className="see-more__track" aria-hidden="true">
          <div
            className="see-more__fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="see-more__count tabular-nums">
          Showing {shownCount} of {totalItems}
        </span>
      </div>
      {remainingCount > 0 ? (
        <button
          type="button"
          onClick={onShowMore}
          className="see-more__btn"
        >
          <span>
            See More{' '}
            <span className="see-more__badge tabular-nums">
              +{Math.min(step, remainingCount)}
            </span>
          </span>
          <ChevronDown size={16} strokeWidth={2.3} />
        </button>
      ) : (
        <button
          type="button"
          onClick={onShowLess}
          className="see-more__btn see-more__btn--less"
        >
          <span>Show Less</span>
          <ChevronUp size={16} strokeWidth={2.3} />
        </button>
      )}
    </div>
  );
}
