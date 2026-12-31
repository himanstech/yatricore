'use client';

import './HostBadge.css';

export function HostBadge({ ev, variant = 'overlay' }) {
  const hostName = ev?.hostInfo?.name || ev?.hostName || '';
  if (!hostName) return null;

  const avatarUrl = ev?.hostInfo?.avatarUrl || '';
  const initials = hostName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <span
      className={`host-badge ${
        variant === 'surface' ? 'host-badge--surface' : 'host-badge--overlay'
      }`}
    >
      <span className="host-badge__avatar" aria-hidden="true">
        {avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarUrl}
            alt=""
            className="host-badge__avatar-img"
          />
        ) : (
          initials || 'H'
        )}
      </span>
      <span className="host-badge__name">{hostName}</span>
    </span>
  );
}
