'use client';

import { ChevronLeft } from 'lucide-react';
import './SubPageHeader.css';

export function SubPageHeader({ title, subtitle, onBack, backLabel = 'Back' }) {
  return (
    <div className="subpage-header">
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
          {subtitle && <div className="subpage-header__subtitle">{subtitle}</div>}
        </div>
      </div>
    </div>
  );
}
