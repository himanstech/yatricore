'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { INITIAL_EVENTS } from '@/lib/data';
import { getEventGstState, isGenderPricing } from '@/lib/helpers';

const AppContext = createContext(null);

const VALID_VIEWS = new Set([
  'home',
  'category',
  'detail',
  'checkout',
  'search',
  'contact',
  'about',
  'blogs',
  'terms',
  'privacy',
  'refund',
  'support',
  'bookings',
  'editProfile',
  'accountSettings',
  'changePassword',
  'customTrip',
  'profile',
]);

function buildAppUrl(navState) {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  if (!navState || navState.view === 'home') return pathname;
  const params = new URLSearchParams();
  params.set('view', navState.view);
  if (navState.view === 'category' && navState.category && navState.category !== 'All') {
    params.set('cat', navState.category);
  }
  if ((navState.view === 'detail' || navState.view === 'checkout') && navState.selectedEventId) {
    params.set('id', navState.selectedEventId);
  }
  return `${pathname}?${params.toString()}`;
}

function parseAppUrl() {
  if (typeof window === 'undefined') {
    return { view: 'home', category: 'All', selectedEventId: 'evt-4' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') || 'home';
  const view = VALID_VIEWS.has(rawView) ? rawView : 'home';
  const category = params.get('cat') || 'All';
  const selectedEventId = params.get('id') || 'evt-4';
  return { view, category, selectedEventId };
}

export function AppProvider({
  children,
  initialView = 'home',
  initialCategory = 'All',
  initialEventId = 'evt-4',
}) {
  const safeInitialView = VALID_VIEWS.has(initialView) ? initialView : 'home';
  const safeInitialCategory = initialCategory || 'All';
  const safeInitialEventId = initialEventId || 'evt-4';

  const scrollerRef = useRef(null);
  const hasHydratedRef = useRef(false);
  const historyIdxRef = useRef(0);
  const currentNavRef = useRef({
    view: safeInitialView,
    category: safeInitialCategory,
    selectedEventId: safeInitialEventId,
  });

  const [view, setView] = useState(safeInitialView);
  const [location, setLocationState] = useState('Mumbai');
  const [category, setCategory] = useState(safeInitialCategory);
  const [homeAllFilter, setHomeAllFilter] = useState('All');
  const [subcategory, setSubcategory] = useState('All');
  const [catPage, setCatPage] = useState(1);
  const catPerPage = 9;
  const [search, setSearch] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [catBannerIndex, setCatBannerIndex] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState(safeInitialEventId);
  const [pendingCheckoutEventId, setPendingCheckoutEventId] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('aarav.sen@yatracore.in');
  const [ticketQty, setTicketQty] = useState(1);
  const [paxCount, setPaxCount] = useState(1);
  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(0);
  const [detailTab, setDetailTab] = useState('overview');
  const [openItineraryIdx, setOpenItineraryIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [checkoutContact, setCheckoutContact] = useState({
    mobile: '+91 98765 43210',
    email: '',
    state: 'West Bengal',
  });
  const [bookingTab, setBookingTab] = useState('upcoming');
  const [supportTab, setSupportTab] = useState('complaint');
  const [user, setUser] = useState(null);
  const [myBookings, setMyBookings] = useState([]);
  const [customTripRequests, setCustomTripRequests] = useState([]);
  const [lastCustomTripReceipt, setLastCustomTripReceipt] = useState(null);
  const [customTripPreviewOpen, setCustomTripPreviewOpen] = useState(false);
  const [events] = useState(INITIAL_EVENTS);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, msg, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const scrollToTop = useCallback(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  const navigate = useCallback(
    (nextView, meta = {}) => {
      const nextState = {
        view: nextView,
        category:
          meta.category !== undefined
            ? meta.category
            : currentNavRef.current.category,
        selectedEventId:
          meta.selectedEventId !== undefined
            ? meta.selectedEventId
            : currentNavRef.current.selectedEventId,
      };
      const prev = currentNavRef.current;
      const changed =
        nextState.view !== prev.view ||
        nextState.category !== prev.category ||
        nextState.selectedEventId !== prev.selectedEventId;

      if (changed && typeof window !== 'undefined') {
        historyIdxRef.current += 1;
        window.history.pushState(
          { ycApp: true, idx: historyIdxRef.current, ...nextState },
          '',
          buildAppUrl(nextState)
        );
      }
      if (prev.view === 'search' && nextView !== 'search') {
        setSearch('');
      }
      currentNavRef.current = nextState;
      setView(nextView);
      scrollToTop();
    },
    [scrollToTop]
  );

  const goBack = useCallback(
    (fallback = 'home') => {
      if (typeof window !== 'undefined' && historyIdxRef.current > 0) {
        window.history.back();
        return;
      }
      navigate(fallback);
    },
    [navigate]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Restore persisted user, bookings & city so protected/account pages survive reload
    try {
      const savedLocation = window.localStorage.getItem('yc_location');
      if (savedLocation) setLocationState(savedLocation);

      const savedUser = window.localStorage.getItem('yc_user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && typeof parsedUser === 'object') {
          setUser(parsedUser);
          setCheckoutContact((prev) => ({
            ...prev,
            email: parsedUser.email || prev.email,
            mobile: parsedUser.phone || prev.mobile,
          }));
        }
      }

      const savedBookings = window.localStorage.getItem('yc_bookings');
      if (savedBookings) {
        const parsedBookings = JSON.parse(savedBookings);
        if (Array.isArray(parsedBookings)) setMyBookings(parsedBookings);
      }

      const savedSearches = window.localStorage.getItem('yc_recent_searches');
      if (savedSearches) {
        const parsedSearches = JSON.parse(savedSearches);
        if (Array.isArray(parsedSearches)) setRecentSearches(parsedSearches);
      }
    } catch {
      // Ignore storage errors (private mode, quota, etc.)
    } finally {
      hasHydratedRef.current = true;
    }

    // Restore current screen from URL query params (or history.state) on reload
    const fromUrl = parseAppUrl();
    const initialState =
      window.history.state && window.history.state.ycApp
        ? {
            view: VALID_VIEWS.has(window.history.state.view)
              ? window.history.state.view
              : fromUrl.view,
            category: window.history.state.category ?? fromUrl.category,
            selectedEventId:
              window.history.state.selectedEventId ?? fromUrl.selectedEventId,
          }
        : fromUrl;

    const initialIdx =
      window.history.state && window.history.state.ycApp
        ? window.history.state.idx || 0
        : 0;

    historyIdxRef.current = initialIdx;
    currentNavRef.current = initialState;
    setCategory(initialState.category);
    setSelectedEventId(initialState.selectedEventId);
    setView(initialState.view);

    window.history.replaceState(
      { ycApp: true, idx: initialIdx, ...initialState },
      '',
      buildAppUrl(initialState)
    );

    const onPopState = (e) => {
      const state = e.state;
      const fallbackUrl = parseAppUrl();
      if (state && state.ycApp) {
        historyIdxRef.current = state.idx || 0;
        const nextState = {
          view: VALID_VIEWS.has(state.view) ? state.view : fallbackUrl.view,
          category: state.category ?? fallbackUrl.category,
          selectedEventId: state.selectedEventId ?? fallbackUrl.selectedEventId,
        };
        const prevView = currentNavRef.current.view;
        if (prevView === 'search' && nextState.view !== 'search') {
          setSearch('');
        }
        currentNavRef.current = nextState;
        setCategory(nextState.category);
        setSelectedEventId(nextState.selectedEventId);
        setView(nextState.view);
        scrollToTop();
      } else {
        const prevView = currentNavRef.current.view;
        if (prevView === 'search' && fallbackUrl.view !== 'search') {
          setSearch('');
        }
        historyIdxRef.current = 0;
        currentNavRef.current = fallbackUrl;
        setCategory(fallbackUrl.category);
        setSelectedEventId(fallbackUrl.selectedEventId);
        setView(fallbackUrl.view);
        scrollToTop();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [scrollToTop]);

  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      if (user) window.localStorage.setItem('yc_user', JSON.stringify(user));
      else window.localStorage.removeItem('yc_user');
    } catch {}
  }, [user]);

  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('yc_bookings', JSON.stringify(myBookings));
    } catch {}
  }, [myBookings]);

  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('yc_location', location);
    } catch {}
  }, [location]);

  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        'yc_recent_searches',
        JSON.stringify(recentSearches)
      );
    } catch {}
  }, [recentSearches]);

  const setLocation = useCallback((city) => {
    setLocationState(city);
    setCatBannerIndex(0);
  }, []);

  const openCategoryPage = useCallback(
    (cat) => {
      const nextCat = cat || 'All';
      setCategory(nextCat);
      setSubcategory('All');
      setCatPage(1);
      setCatBannerIndex(0);
      navigate('category', { category: nextCat });
    },
    [navigate]
  );

  const openDetail = useCallback(
    (eventId) => {
      setSelectedEventId(eventId);
      setTicketQty(1);
      setPaxCount(1);
      setMaleCount(1);
      setFemaleCount(0);
      setDetailTab('overview');
      setOpenItineraryIdx(0);
      setOpenFaqIdx(0);
      navigate('detail', { selectedEventId: eventId });
    },
    [navigate]
  );

  const selectMood = useCallback(
    (cat) => {
      if (cat === 'Custom Trips') {
        setLastCustomTripReceipt(null);
        setCustomTripPreviewOpen(false);
        navigate('customTrip');
        return;
      }
      openCategoryPage(cat);
    },
    [navigate, openCategoryPage]
  );

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const openDeleteModal = useCallback(() => setDeleteModalOpen(true), []);
  const closeDeleteModal = useCallback(() => setDeleteModalOpen(false), []);

  const proceedToCheckoutWithUser = useCallback(
    (eventId, activeUser) => {
      const ev = events.find((e) => e.id === eventId);
      if (!ev) return;
      setSelectedEventId(ev.id);
      const initialQty = isGenderPricing(ev.category)
        ? Math.max(1, maleCount + femaleCount)
        : Math.max(1, paxCount);
      setTicketQty(Math.min(ev.seatsLeft || 10, initialQty));
      setSummaryOpen(false);
      setCheckoutContact((prev) => ({
        ...prev,
        email: prev.email || activeUser.email || '',
        mobile: prev.mobile || activeUser.phone || '+91 98765 43210',
      }));
      navigate('checkout');
    },
    [events, maleCount, femaleCount, paxCount, navigate]
  );

  const proceedToCheckout = useCallback(
    (eventId) => {
      const targetId = eventId || selectedEventId || 'evt-4';
      const ev = events.find((e) => e.id === targetId);
      if (!ev) return;
      setSelectedEventId(ev.id);

      if (!user) {
        setPendingCheckoutEventId(ev.id);
        openAuthModal('login');
        showToast('Sign In Required', 'Please sign in to open the Checkout page.', 'info');
        return;
      }

      proceedToCheckoutWithUser(ev.id, user);
    },
    [events, openAuthModal, proceedToCheckoutWithUser, selectedEventId, showToast, user]
  );

  const updateTicketQty = useCallback(
    (delta) => {
      const ev = events.find((e) => e.id === selectedEventId);
      const maxSeats = Math.max(1, ev?.seatsLeft || 10);
      setTicketQty((prev) => {
        const next = prev + delta;
        if (next < 1) {
          showToast('Minimum 1 Ticket', 'At least 01 ticket is required.', 'info');
          return prev;
        }
        if (next > maxSeats) {
          showToast('Seat Limit Reached', `Only ${maxSeats} seats left for this event.`, 'error');
          return prev;
        }
        return next;
      });
    },
    [events, selectedEventId, showToast]
  );

  const completeCheckoutBooking = useCallback(
    (eventId, qty, totalAmt) => {
      const ev = events.find((e) => e.id === eventId);
      if (!ev) return;
      const newBooking = {
        id: 'BKG-' + Math.floor(1000 + Math.random() * 9000),
        eventTitle: ev.title,
        city: ev.city,
        date: ev.startDate,
        pax: qty,
        totalAmt,
        contact: {
          mobile: user?.phone || '+91 98765 43210',
          email: user?.email || '',
          state: getEventGstState(ev),
        },
        status: 'Confirmed',
      };
      setMyBookings((prev) => [newBooking, ...prev]);
      showToast(
        'Booking Confirmed!',
        `${ev.title} (${String(qty).padStart(2, '0')} tickets) confirmed.`,
        'success'
      );
      navigate('bookings');
    },
    [events, navigate, showToast, user]
  );

  const shareEvent = useCallback(
    (title) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      showToast('Link Copied', `Share link for "${title}" copied to clipboard.`, 'success');
    },
    [showToast]
  );

  const onProfileClick = useCallback(() => {
    if (user) navigate('profile');
    else openAuthModal('login');
  }, [navigate, openAuthModal, user]);

  const signInUser = useCallback(
    (nextUser, mode) => {
      setUser(nextUser);
      setCheckoutContact((prev) => ({
        ...prev,
        email: nextUser.email,
        mobile: nextUser.phone || prev.mobile,
      }));
      setAuthModalOpen(false);
      showToast(
        mode === 'register' ? 'Account Created!' : 'Welcome Back!',
        `Signed in as ${nextUser.name}.`,
        'success'
      );
      if (pendingCheckoutEventId) {
        const pendingId = pendingCheckoutEventId;
        setPendingCheckoutEventId(null);
        proceedToCheckoutWithUser(pendingId, nextUser);
      }
    },
    [pendingCheckoutEventId, proceedToCheckoutWithUser, showToast]
  );

  const signOutUser = useCallback(() => {
    setUser(null);
    navigate('home');
    showToast('Signed Out', 'You have been signed out.', 'info');
  }, [navigate, showToast]);

  const updateUserProfile = useCallback(
    (patch) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...patch };
        setCheckoutContact((c) => ({
          ...c,
          email: updated.email,
          mobile: updated.phone || c.mobile,
        }));
        return updated;
      });
      showToast('Profile Updated', 'Your account details have been saved.', 'success');
      navigate('profile');
    },
    [navigate, showToast]
  );

  const deleteUserAccount = useCallback(() => {
    setUser(null);
    setMyBookings([]);
    setDeleteModalOpen(false);
    navigate('home');
    showToast('Account Deleted', 'Your YatraCore account has been permanently deleted.', 'info');
  }, [navigate, showToast]);

  const requestBookingCancellation = useCallback(
    (bookingId, { reason, note }) => {
      const requestId = 'CNL-' + Math.floor(10000 + Math.random() * 90000);
      const requestedAt = new Date().toISOString();
      const cancelRequest = { requestId, reason, note, requestedAt };

      setMyBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'Cancellation Requested', cancelRequest }
            : b
        )
      );
      console.info('POST /api/bookings/cancel-request ->', {
        bookingId,
        ...cancelRequest,
      });
      showToast(
        'Cancellation Requested',
        `Request ${requestId} submitted for ${bookingId}.`,
        'info'
      );
      return cancelRequest;
    },
    [showToast]
  );

  const withdrawCancellationRequest = useCallback(
    (bookingId) => {
      setMyBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'Confirmed', cancelRequest: null }
            : b
        )
      );
      showToast(
        'Request Withdrawn',
        `Your booking ${bookingId} remains confirmed.`,
        'success'
      );
    },
    [showToast]
  );

  const addRecentSearch = useCallback((raw) => {
    const q = raw.trim();
    if (!q) return;
    setRecentSearches((prev) => [q, ...prev.filter((item) => item !== q)].slice(0, 6));
  }, []);

  const removeRecentSearch = useCallback((term) => {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const toggleItineraryDay = useCallback((idx) => {
    setOpenItineraryIdx((prev) => (prev === idx ? -1 : idx));
  }, []);

  const toggleFaq = useCallback((idx) => {
    setOpenFaqIdx((prev) => (prev === idx ? -1 : idx));
  }, []);

  const submitCustomTrip = useCallback(
    (data) => {
      const requestId = 'CT-' + Math.floor(10000 + Math.random() * 90000);
      const submittedAt = new Date().toISOString();

      const crmPayload = {
        requestId,
        source: 'YatraCore Website — Custom Trip Form',
        crmStatus: 'New Lead Synced',
        adminEmailTo: 'admin@yatracore.in',
        submittedAt,
        ...data,
      };

      const adminEmail = {
        to: 'admin@yatracore.in',
        from: 'noreply@yatracore.in',
        subject: `[New Custom Trip Lead] ${requestId} — ${data.destination} (${data.travellers} pax)`,
        body: [
          'Hello YatraCore Admin Team,',
          '',
          'A new custom trip request has been submitted and synced to the CRM.',
          '',
          `Request ID: ${requestId}`,
          `Submitted At: ${submittedAt}`,
          `CRM Status: New Lead Synced`,
          '',
          '--- TRIP DETAILS ---',
          `Destination: ${data.destination}`,
          `Departure City: ${data.departureCity}`,
          `Preferred Dates: ${data.startDate} to ${data.endDate}`,
          `Travellers: ${data.travellers}`,
          `Estimated Budget / Person: ${data.budgetPerPerson}`,
          `Trip Styles: ${data.tripStyles.length ? data.tripStyles.join(', ') : 'Not specified'}`,
          `Special Requests: ${data.specialRequests || 'None'}`,
          '',
          '--- CONTACT DETAILS ---',
          `Name: ${data.contact.name}`,
          `Email: ${data.contact.email}`,
          `Mobile: ${data.contact.phone}`,
        ].join('\n'),
      };

      setCustomTripRequests((prev) => [crmPayload, ...prev]);
      setLastCustomTripReceipt({ crmPayload, adminEmail });
      setCustomTripPreviewOpen(false);
      console.info('POST /api/crm/leads ->', crmPayload);
      console.info('POST /api/notifications/admin-email ->', adminEmail);
      showToast(
        'Custom Trip Request Sent',
        'Synced to CRM & admin notified at admin@yatracore.in',
        'success'
      );
      scrollToTop();
    },
    [scrollToTop, showToast]
  );

  const resetCustomTripForm = useCallback(() => {
    setLastCustomTripReceipt(null);
    setCustomTripPreviewOpen(false);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (view === 'category') {
        const slides = events.filter((ev) => {
          const matchCat = category === 'All' || ev.category === category;
          const matchLoc =
            ev.category === 'Group Trips' ||
            ev.city.toLowerCase() === location.toLowerCase();
          return matchCat && matchLoc;
        });
        if (slides.length > 1) {
          setCatBannerIndex((prev) => (prev + 1) % slides.length);
        }
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [category, events, location, view]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (view === 'detail') {
      const ev = events.find((e) => e.id === selectedEventId);
      if (ev) {
        document.title = `${ev.title} — YatraCore`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', ev.description);
        const ld = document.getElementById('json-ld-schema');
        if (ld) {
          ld.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: ev.title,
            description: ev.description,
            startDate: ev.startDate,
            location: { '@type': 'Place', name: ev.city },
            offers: {
              '@type': 'Offer',
              price: isGenderPricing(ev.category)
                ? Math.min(ev.malePrice, ev.femalePrice)
                : ev.price,
              priceCurrency: 'INR',
            },
          });
        }
        return;
      }
    }
    document.title = 'YatraCore — Discover Group Trips, Experiences & Things to Do';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Discover curated group trips, local social experiences, and weekend things to do across India.'
      );
    }
    const ld = document.getElementById('json-ld-schema');
    if (ld) {
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'YatraCore',
        url: 'https://yatracore.in/',
      });
    }
  }, [events, selectedEventId, view]);

  return (
    <AppContext.Provider
      value={{
        view,
        location,
        category,
        homeAllFilter,
        subcategory,
        catPage,
        catPerPage,
        search,
        recentSearches,
        heroIndex,
        catBannerIndex,
        selectedEventId,
        pendingCheckoutEventId,
        authModalOpen,
        authMode,
        deleteModalOpen,
        resetEmail,
        ticketQty,
        paxCount,
        maleCount,
        femaleCount,
        detailTab,
        openItineraryIdx,
        openFaqIdx,
        summaryOpen,
        checkoutContact,
        bookingTab,
        supportTab,
        user,
        myBookings,
        customTripRequests,
        lastCustomTripReceipt,
        customTripPreviewOpen,
        events,
        toasts,
        scrollerRef,
        setLocation,
        setHomeAllFilter,
        setSubcategory,
        setCatPage,
        setSearch,
        addRecentSearch,
        removeRecentSearch,
        clearRecentSearches,
        setHeroIndex,
        setCatBannerIndex,
        setDetailTab,
        toggleItineraryDay,
        toggleFaq,
        setSummaryOpen,
        setBookingTab,
        setSupportTab,
        setResetEmail,
        setCustomTripPreviewOpen,
        navigate,
        goBack,
        openCategoryPage,
        openDetail,
        selectMood,
        proceedToCheckout,
        updateTicketQty,
        completeCheckoutBooking,
        requestBookingCancellation,
        withdrawCancellationRequest,
        shareEvent,
        onProfileClick,
        openAuthModal,
        closeAuthModal,
        openDeleteModal,
        closeDeleteModal,
        signInUser,
        signOutUser,
        updateUserProfile,
        deleteUserAccount,
        submitCustomTrip,
        resetCustomTripForm,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
