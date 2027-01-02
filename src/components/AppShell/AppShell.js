'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  Info,
  MapPin,
  Moon,
  Search,
  Sun,
  User,
} from 'lucide-react';
import { AuthModal } from '@/components/AuthModal/AuthModal';
import { ChangePasswordModal } from '@/components/ChangePasswordModal/ChangePasswordModal';
import { DeleteAccountModal } from '@/components/DeleteAccountModal/DeleteAccountModal';
import { LocationModal } from '@/components/LocationModal/LocationModal';
import { Footer } from '@/components/Footer/Footer';
import { ToastContainer } from '@/components/ToastContainer/ToastContainer';
import { AccountSettingsView } from '@/components/views/AccountSettingsView/AccountSettingsView';
import { AboutView } from '@/components/views/AboutView/AboutView';
import { BlogsView } from '@/components/views/BlogsView/BlogsView';
import { BookingsView } from '@/components/views/BookingsView/BookingsView';
import { CategoryView } from '@/components/views/CategoryView/CategoryView';
import { ChangePasswordView } from '@/components/views/ChangePasswordView/ChangePasswordView';
import { CheckoutView } from '@/components/views/CheckoutView/CheckoutView';
import { ContactView } from '@/components/views/ContactView/ContactView';
import { CustomTripView } from '@/components/views/CustomTripView/CustomTripView';
import { DetailView } from '@/components/views/DetailView/DetailView';
import { EditProfileView } from '@/components/views/EditProfileView/EditProfileView';
import { HomeView } from '@/components/views/HomeView/HomeView';
import { NotFoundView } from '@/components/views/NotFoundView/NotFoundView';
import { PrivacyView } from '@/components/views/PrivacyView/PrivacyView';
import { ProfileView } from '@/components/views/ProfileView/ProfileView';
import { RefundView } from '@/components/views/RefundView/RefundView';
import { SearchView } from '@/components/views/SearchView/SearchView';
import { SitemapView } from '@/components/views/SitemapView/SitemapView';
import { SupportView } from '@/components/views/SupportView/SupportView';
import { TermsView } from '@/components/views/TermsView/TermsView';
import { useApp } from '@/context/AppContext';
import './AppShell.css';

const HIDE_HEADER_VIEWS = new Set(['search']);
const HERO_HEADER_VIEWS = new Set(['home', 'category', 'detail']);

export function AppShell() {
  const {
    view,
    theme,
    toggleTheme,
    location,
    openLocationModal,
    search,
    setSearch,
    navigate,
    onProfileClick,
    scrollerRef,
  } = useApp();

  const lastScrollYRef = useRef(0);
  const [headerMode, setHeaderMode] = useState('top');
  const [showBottomBar, setShowBottomBar] = useState(false);

  useEffect(() => {
    lastScrollYRef.current = 0;
    setHeaderMode('top');
    setShowBottomBar(false);
  }, [view]);

  useEffect(() => {
    const handleScroll = (currentY, maxScroll) => {
      const lastY = lastScrollYRef.current;
      if (currentY <= 40) {
        setHeaderMode('top');
      } else if (currentY < lastY) {
        setHeaderMode('solid');
      } else if (currentY > lastY + 6) {
        setHeaderMode('hidden');
      }

      const scrollPct = maxScroll > 0 ? currentY / maxScroll : 0;
      setShowBottomBar(scrollPct >= 0.02);

      lastScrollYRef.current = currentY;
    };

    const scrollerEl = scrollerRef.current;
    const onScrollerScroll = () => {
      if (!scrollerEl) return;
      const maxScroll = Math.max(0, scrollerEl.scrollHeight - scrollerEl.clientHeight);
      handleScroll(scrollerEl.scrollTop, maxScroll);
    };
    const onWindowScroll = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      handleScroll(window.scrollY || document.documentElement.scrollTop || 0, maxScroll);
    };

    scrollerEl?.addEventListener('scroll', onScrollerScroll, { passive: true });
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    return () => {
      scrollerEl?.removeEventListener('scroll', onScrollerScroll);
      window.removeEventListener('scroll', onWindowScroll);
    };
  }, [scrollerRef, view]);

  const showHomeHeader = !HIDE_HEADER_VIEWS.has(view);
  const effectiveHeaderMode = HERO_HEADER_VIEWS.has(view)
    ? headerMode
    : headerMode === 'hidden'
      ? 'hidden'
      : 'solid';

  const renderScreen = () => {
    switch (view) {
      case 'home':
        return (
          <div className="fade-in">
            <HomeView />
            <Footer />
          </div>
        );
      case 'category':
        return (
          <div className="fade-in">
            <CategoryView headerMode={headerMode} />
            <Footer />
          </div>
        );
      case 'detail':
        return (
          <div className="fade-in">
            <DetailView headerMode={headerMode} />
            <Footer />
          </div>
        );
      case 'checkout':
        return (
          <div className="fade-in">
            <CheckoutView />
          </div>
        );
      case 'search':
        return (
          <div className="fade-in">
            <SearchView />
          </div>
        );
      case 'contact':
        return (
          <div className="fade-in">
            <ContactView />
          </div>
        );
      case 'about':
        return (
          <div className="fade-in">
            <AboutView />
            <Footer />
          </div>
        );
      case 'blogs':
        return (
          <div className="fade-in">
            <BlogsView />
            <Footer />
          </div>
        );
      case 'terms':
        return (
          <div className="fade-in">
            <TermsView />
          </div>
        );
      case 'privacy':
        return (
          <div className="fade-in">
            <PrivacyView />
          </div>
        );
      case 'refund':
        return (
          <div className="fade-in">
            <RefundView />
          </div>
        );
      case 'sitemap':
        return (
          <div className="fade-in">
            <SitemapView />
            <Footer />
          </div>
        );
      case 'support':
        return (
          <div className="fade-in">
            <SupportView />
          </div>
        );
      case 'bookings':
        return (
          <div className="fade-in">
            <BookingsView />
          </div>
        );
      case 'editProfile':
        return (
          <div className="fade-in">
            <EditProfileView />
          </div>
        );
      case 'accountSettings':
        return (
          <div className="fade-in">
            <AccountSettingsView />
          </div>
        );
      case 'changePassword':
        return (
          <div className="fade-in">
            <ChangePasswordView />
          </div>
        );
      case 'customTrip':
        return (
          <div className="fade-in">
            <CustomTripView />
          </div>
        );
      case 'profile':
        return (
          <div className="fade-in">
            <ProfileView />
          </div>
        );
      case 'notFound':
        return (
          <div className="fade-in">
            <NotFoundView />
            <Footer />
          </div>
        );
      default:
        return null;
    }
  };

  const navTabs = [
    {
      id: 'home',
      label: 'Explore',
      Icon: Compass,
      active:
        view === 'home' ||
        view === 'category' ||
        view === 'detail' ||
        view === 'checkout' ||
        view === 'customTrip',
      onClick: () => navigate('home'),
    },
    {
      id: 'search',
      label: 'Search',
      Icon: Search,
      active: view === 'search',
      onClick: () => navigate('search'),
    },
    {
      id: 'blogs',
      label: 'Blogs',
      Icon: BookOpen,
      active: view === 'blogs',
      onClick: () => navigate('blogs'),
    },
    {
      id: 'about',
      label: 'About Us',
      Icon: Info,
      active: view === 'about',
      onClick: () => navigate('about'),
    },
    {
      id: 'profile',
      label: 'Profile',
      Icon: User,
      active: view === 'profile',
      onClick: onProfileClick,
    },
  ];

  const hideBottomBar = view === 'detail' || view === 'checkout';

  return (
    <>
      <ToastContainer />

      <div className="app-stage">
        <div id="app-frame" className="app-frame">
          {showHomeHeader && (
            <header
              id="site-header"
              className={`site-header site-header--${effectiveHeaderMode}`}
            >
              <div className="site-header__inner">
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="site-header__brand"
                >
                  <span className="site-header__logo">
                    Yatra<span className="site-header__logo-accent">Core</span>
                  </span>
                  <span className="site-header__tagline">
                    Trips, Experiences &amp; More
                  </span>
                </button>

                <div className="site-header__desktop-right">
                  <div className="site-header__search-wrap">
                    <Search className="site-header__search-icon" size={16} />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        if (view !== 'search') navigate('search');
                      }}
                      placeholder="Search trips, workshops..."
                      className="site-header__search-input"
                    />
                  </div>

                  <button
                    type="button"
                    aria-label="Select location"
                    onClick={openLocationModal}
                    className="location-picker location-picker__btn"
                  >
                    <MapPin className="location-picker__pin" size={14} />
                    <span className="location-picker__label">{location || 'India'}</span>
                    <ChevronDown
                      className="location-picker__chevron--inline"
                      size={14}
                      strokeWidth={2.5}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
                    className="site-header__theme-btn"
                  >
                    {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                  </button>

                  <button
                    type="button"
                    onClick={onProfileClick}
                    aria-label="Profile or Sign In"
                    className="site-header__profile-btn"
                  >
                    <User size={16} />
                  </button>
                </div>

                <div className="site-header__mobile-right">
                  <button
                    type="button"
                    aria-label="Select location"
                    onClick={openLocationModal}
                    className="location-picker location-picker__btn"
                  >
                    <MapPin className="location-picker__pin" size={14} />
                    <span className="location-picker__label">{location || 'India'}</span>
                    <ChevronDown
                      className="location-picker__chevron--inline"
                      size={14}
                      strokeWidth={2.5}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
                    className="site-header__theme-btn"
                  >
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                  </button>
                </div>
              </div>
            </header>
          )}

          <main
            ref={scrollerRef}
            id="screen-content"
            className="app-main no-scrollbar"
          >
            {renderScreen()}
          </main>

          {!hideBottomBar && (
            <nav
              id="mobile-bottom-bar"
              className={`mobile-bottom-bar ${showBottomBar || view === 'search'
                  ? 'mobile-bottom-bar--visible'
                  : 'mobile-bottom-bar--hidden'
                }`}
            >
              {navTabs.map(({ id, label, Icon, active, onClick }) => (
                <button
                  key={id}
                  type="button"
                  onClick={onClick}
                  className={`mobile-bottom-bar__tab ${active ? 'mobile-bottom-bar__tab--active' : ''
                    }`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>

      <AuthModal />
      <ChangePasswordModal />
      <DeleteAccountModal />
      <LocationModal />
    </>
  );
}
