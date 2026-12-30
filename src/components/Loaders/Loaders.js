'use client';

import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import './Loaders.css';

const SKELETON_SX = {
  bgcolor: 'rgba(255, 255, 255, 0.08)',
  '&::after': {
    background:
      'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent)',
  },
};

export function AppSkeleton({ variant = 'rounded', width, height, sx, ...rest }) {
  return (
    <Skeleton
      animation="wave"
      variant={variant}
      width={width}
      height={height}
      sx={{ ...SKELETON_SX, ...sx }}
      {...rest}
    />
  );
}

export function PageLoader({ fullScreen = false }) {
  return (
    <div
      className={`mui-page-loader ${fullScreen ? 'mui-page-loader--full' : ''}`}
      role="status"
      aria-label="Loading"
    >
      <CircularProgress
        size={38}
        thickness={3.8}
        sx={{ color: '#ff3d9a' }}
      />
    </div>
  );
}

export function InlineLoader({ size = 18, color = 'inherit' }) {
  return (
    <CircularProgress
      size={size}
      thickness={4}
      sx={{ color }}
      aria-label="Loading"
    />
  );
}

export function EventCardSkeleton() {
  return (
    <div className="sk-event-card">
      <AppSkeleton
        variant="rounded"
        width="100%"
        sx={{ aspectRatio: '1 / 0.88', height: 'auto', borderRadius: '14px' }}
      />
      <div className="sk-stack-sm">
        <AppSkeleton variant="text" width="78%" height={18} />
        <AppSkeleton variant="text" width="54%" height={14} />
        <AppSkeleton variant="text" width="42%" height={14} />
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="sk-home" aria-busy="true" aria-label="Loading home content">
      <div className="sk-home-hero">
        <AppSkeleton
          variant="rectangular"
          width="100%"
          height="100%"
        />
      </div>

      <div className="sk-container">
        <div className="sk-section">
          <AppSkeleton variant="text" width={220} height={28} />
          <AppSkeleton variant="text" width={300} height={16} sx={{ maxWidth: '100%' }} />
          <div className="sk-mood-grid">
            {Array.from({ length: 4 }, (_, i) => (
              <AppSkeleton
                key={i}
                variant="rounded"
                width="100%"
                sx={{ aspectRatio: '4 / 3', height: 'auto', borderRadius: '16px' }}
              />
            ))}
          </div>
        </div>

        <div className="sk-section">
          <AppSkeleton variant="text" width={240} height={28} />
          <div className="sk-row">
            {Array.from({ length: 4 }, (_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        </div>

        <div className="sk-section">
          <AppSkeleton variant="text" width={160} height={28} />
          <div className="sk-square-grid">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="sk-square-card">
                <AppSkeleton
                  variant="rounded"
                  width="100%"
                  sx={{ aspectRatio: '1 / 1', height: 'auto', borderRadius: '12px' }}
                />
                <AppSkeleton variant="text" width="80%" height={18} />
                <AppSkeleton variant="text" width="55%" height={14} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div className="sk-category" aria-busy="true" aria-label="Loading events">
      <div className="sk-cat-banner">
        <AppSkeleton variant="rectangular" width="100%" height="100%" />
      </div>
      <div className="sk-container">
        <div className="sk-pill-row">
          {Array.from({ length: 4 }, (_, i) => (
            <AppSkeleton
              key={i}
              variant="rounded"
              width={96}
              height={34}
              sx={{ borderRadius: '9999px', flexShrink: 0 }}
            />
          ))}
        </div>
        <div className="sk-cat-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="sk-event-card">
              <AppSkeleton
                variant="rounded"
                width="100%"
                sx={{ aspectRatio: '16 / 10', height: 'auto', borderRadius: '12px' }}
              />
              <div className="sk-stack-sm">
                <AppSkeleton variant="text" width="45%" height={14} />
                <AppSkeleton variant="text" width="82%" height={20} />
                <AppSkeleton variant="text" width="60%" height={14} />
                <div className="sk-row-between">
                  <AppSkeleton variant="text" width={88} height={22} />
                  <AppSkeleton
                    variant="rounded"
                    width={92}
                    height={32}
                    sx={{ borderRadius: '9999px' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="sk-detail" aria-busy="true" aria-label="Loading event details">
      <div className="sk-detail-hero">
        <AppSkeleton variant="rectangular" width="100%" height="100%" />
      </div>
      <div className="sk-container">
        <div className="sk-pill-row">
          {Array.from({ length: 4 }, (_, i) => (
            <AppSkeleton key={i} variant="rounded" width={92} height={32} />
          ))}
        </div>
        <div className="sk-detail-grid">
          <div className="sk-detail-main">
            <AppSkeleton variant="text" width={200} height={26} />
            <AppSkeleton variant="rounded" width="100%" height={120} sx={{ borderRadius: '16px' }} />
            <AppSkeleton variant="text" width={150} height={26} />
            <AppSkeleton variant="rounded" width="100%" height={72} sx={{ borderRadius: '16px' }} />
            <AppSkeleton variant="rounded" width="100%" height={72} sx={{ borderRadius: '16px' }} />
          </div>
          <div className="sk-detail-side">
            <AppSkeleton variant="rounded" width="100%" height={190} sx={{ borderRadius: '16px' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function BlogsSkeleton() {
  return (
    <div className="sk-blogs" aria-busy="true" aria-label="Loading blogs">
      <AppSkeleton
        variant="rounded"
        width="100%"
        height={260}
        sx={{ borderRadius: '18px' }}
      />
      <div className="sk-blog-grid">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="sk-event-card">
            <AppSkeleton
              variant="rounded"
              width="100%"
              sx={{ aspectRatio: '16 / 10', height: 'auto', borderRadius: '12px' }}
            />
            <div className="sk-stack-sm">
              <AppSkeleton variant="text" width="35%" height={14} />
              <AppSkeleton variant="text" width="88%" height={20} />
              <AppSkeleton variant="text" width="65%" height={14} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BlogSingleSkeleton() {
  return (
    <div className="sk-blog-single" aria-busy="true" aria-label="Loading article">
      <AppSkeleton variant="text" width={140} height={16} />
      <AppSkeleton variant="text" width="90%" height={36} />
      <AppSkeleton variant="text" width="70%" height={20} />
      <div className="sk-row-inline">
        <AppSkeleton variant="circular" width={36} height={36} />
        <div className="sk-stack-xs" style={{ flex: 1 }}>
          <AppSkeleton variant="text" width={140} height={16} />
          <AppSkeleton variant="text" width={110} height={13} />
        </div>
      </div>
      <AppSkeleton
        variant="rounded"
        width="100%"
        sx={{ aspectRatio: '16 / 9', height: 'auto', borderRadius: '16px' }}
      />
      <AppSkeleton variant="rounded" width="100%" height={110} sx={{ borderRadius: '16px' }} />
      <AppSkeleton variant="text" width="100%" height={18} />
      <AppSkeleton variant="text" width="95%" height={18} />
      <AppSkeleton variant="text" width="82%" height={18} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="sk-profile" aria-busy="true" aria-label="Loading profile">
      <div className="sk-profile-card">
        <AppSkeleton variant="circular" width={52} height={52} />
        <div className="sk-stack-xs" style={{ flex: 1 }}>
          <AppSkeleton variant="text" width={150} height={22} />
          <AppSkeleton variant="text" width={200} height={14} sx={{ maxWidth: '100%' }} />
          <AppSkeleton variant="text" width={120} height={14} />
        </div>
      </div>
      <div className="sk-profile-stats">
        <AppSkeleton variant="rounded" width="100%" height={78} sx={{ borderRadius: '16px' }} />
        <AppSkeleton variant="rounded" width="100%" height={78} sx={{ borderRadius: '16px' }} />
      </div>
      <AppSkeleton variant="rounded" width="100%" height={120} sx={{ borderRadius: '16px' }} />
      <AppSkeleton variant="rounded" width="100%" height={200} sx={{ borderRadius: '16px' }} />
    </div>
  );
}

export function BookingsSkeleton() {
  return (
    <div className="sk-bookings" aria-busy="true" aria-label="Loading bookings">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="sk-event-card">
          <div className="sk-row-between">
            <AppSkeleton variant="text" width={90} height={16} />
            <AppSkeleton
              variant="rounded"
              width={80}
              height={22}
              sx={{ borderRadius: '9999px' }}
            />
          </div>
          <AppSkeleton variant="text" width="70%" height={22} />
          <AppSkeleton variant="text" width="52%" height={14} />
        </div>
      ))}
    </div>
  );
}

export function SupportTicketsSkeleton() {
  return (
    <div className="sk-bookings" aria-busy="true" aria-label="Loading tickets">
      {Array.from({ length: 2 }, (_, i) => (
        <div key={i} className="sk-event-card">
          <div className="sk-row-between">
            <AppSkeleton variant="text" width={72} height={14} />
            <AppSkeleton
              variant="rounded"
              width={64}
              height={20}
              sx={{ borderRadius: '9999px' }}
            />
          </div>
          <AppSkeleton variant="text" width="65%" height={18} />
          <AppSkeleton variant="text" width="90%" height={14} />
        </div>
      ))}
    </div>
  );
}

export function SearchSkeleton() {
  return (
    <div className="sk-bookings" aria-busy="true" aria-label="Loading search results">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="sk-search-row">
          <AppSkeleton
            variant="rounded"
            width={64}
            height={64}
            sx={{ borderRadius: '12px', flexShrink: 0 }}
          />
          <div className="sk-stack-xs" style={{ flex: 1 }}>
            <AppSkeleton variant="text" width="40%" height={13} />
            <AppSkeleton variant="text" width="78%" height={18} />
            <AppSkeleton variant="text" width="52%" height={13} />
          </div>
        </div>
      ))}
    </div>
  );
}
