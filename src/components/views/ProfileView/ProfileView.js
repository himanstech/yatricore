'use client';

import {
  Calendar,
  ChevronRight,
  FileText,
  HelpCircle,
  IndianRupee,
  Mail,
  Pencil,
  Settings,
  Shield,
} from 'lucide-react';
import { AppSkeleton, ProfileSkeleton } from '@/components/Loaders/Loaders';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { getInitials } from '@/lib/helpers';
import './ProfileView.css';

export function ProfileView() {
  const {
    user,
    authLoading,
    myBookings,
    bookingsLoading,
    location,
    navigate,
    goBack,
    openAuthModal,
    signOutUser,
  } = useApp();

  if (!user) {
    if (authLoading) {
      return (
        <div className="profile-page">
          <SubPageHeader title="Profile" onBack={() => goBack('home')} />
          <div className="profile-container">
            <ProfileSkeleton />
          </div>
        </div>
      );
    }
    return (
      <div className="profile-page">
        <SubPageHeader title="Profile" onBack={() => goBack('home')} />
        <div className="profile-container">
          <div className="profile-empty">
            <div className="profile-empty__title">Sign in to YatraCore</div>
            <p className="profile-empty__sub">
              Access your bookings, saved details, and support.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="profile-empty__btn"
            >
              Login / Register
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = getInitials(user.name);

  const sections = [
    {
      badge: 'Trips & Settings',
      items: [
        { label: 'My Bookings', Icon: Calendar, action: () => navigate('bookings') },
        {
          label: 'Account Settings',
          Icon: Settings,
          action: () => navigate('accountSettings'),
        },
      ],
    },
    {
      badge: 'Support & Legal',
      items: [
        {
          label: 'Help & Support',
          Icon: HelpCircle,
          action: () => navigate('support'),
        },
        { label: 'Contact Us', Icon: Mail, action: () => navigate('contact') },
        {
          label: 'Privacy Policy',
          Icon: Shield,
          action: () => navigate('privacy'),
        },
        {
          label: 'Terms and Conditions',
          Icon: FileText,
          action: () => navigate('terms'),
        },
        {
          label: 'Refund & Cancellation Policy',
          Icon: IndianRupee,
          action: () => navigate('refund'),
        },
      ],
    },
  ];

  return (
    <div className="profile-page">
      <SubPageHeader title="Profile" onBack={() => goBack('home')} />

      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-card__left">
            <div className="profile-avatar">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar} alt={user.name} className="profile-avatar__img" />
              ) : (
                initials
              )}
            </div>
            <div className="profile-info">
              <div className="profile-info__name">{user.name}</div>
              <div className="profile-info__email">{user.email}</div>
              <div className="profile-info__phone">
                {user.phone || ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('editProfile')}
            aria-label="Edit Account Info"
            className="profile-edit-btn"
          >
            <Pencil size={16} />
          </button>
        </div>

        <div className="profile-stats">
          <button
            type="button"
            onClick={() => navigate('bookings')}
            className="profile-stat profile-stat--btn"
          >
            <div className="profile-stat__label">My Bookings</div>
            <div className="profile-stat__val">
              {bookingsLoading && myBookings.length === 0 ? (
                <AppSkeleton variant="text" width={36} height={28} />
              ) : (
                myBookings.length
              )}
            </div>
          </button>
          <div className="profile-stat">
            <div className="profile-stat__label">Current City</div>
            <div className="profile-stat__val profile-stat__val--truncate">
              {location}
            </div>
          </div>
        </div>

        {sections.map(({ badge, items }) => (
          <section key={badge} className="profile-section">
            <div className="profile-section__badge">{badge}</div>
            <div className="profile-menu">
              {items.map(({ label, Icon, action }) => (
                <button
                  key={label}
                  type="button"
                  onClick={action}
                  className="profile-menu__row"
                >
                  <span className="profile-menu__left">
                    <Icon size={16} className="profile-menu__icon" />
                    <span>{label}</span>
                  </span>
                  <ChevronRight
                    size={16}
                    strokeWidth={2.5}
                    className="profile-menu__chevron"
                  />
                </button>
              ))}
            </div>
          </section>
        ))}

        <button type="button" onClick={signOutUser} className="profile-signout">
          Sign Out
        </button>
      </div>
    </div>
  );
}
