'use client';

import './SectionHeading.css';

export function SectionHeading({
  title,
  eyebrow,
  eyebrowTone = 'pink',
  subtitle,
  actionLabel,
  onAction,
}) {
  return (
    <div className="section-head">
      {eyebrow && (
        <div
          className={`section-head__eyebrow section-head__eyebrow--${eyebrowTone}`}
        >
          {eyebrow}
        </div>
      )}
      <div className="section-head__row">
        <span
          className="section-head__line section-head__line--left"
          aria-hidden="true"
        />
        <h2 className="section-head__title">{title}</h2>
        <div className="section-head__right">
          <span
            className="section-head__line section-head__line--right"
            aria-hidden="true"
          />
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="section-head__action section-head__action--inline"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
      {subtitle && <p className="section-head__subtitle">{subtitle}</p>}
    </div>
  );
}
