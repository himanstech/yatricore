'use client';

import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import './SubPageHeader.css';

export function SubPageHeader({ title, subtitle, eyebrow, hideHeading = false }) {
  return (
    <>
      <div className="subpage-header-offset" aria-hidden="true" />
      {!hideHeading && title && (
        <div className="subpage-header-wrap">
          <SectionHeading
            title={title}
            subtitle={subtitle}
            eyebrow={eyebrow}
          />
        </div>
      )}
    </>
  );
}
