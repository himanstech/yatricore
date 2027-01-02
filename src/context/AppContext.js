'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  authApi,
  blogsApi,
  bookingsApi,
  eventsApi,
  faqsApi,
  getUserToken,
  homeApi,
  leadsApi,
  newsletterApi,
  notificationsApi,
  paymentsApi,
  setUserToken,
  supportApi,
  testimonialsApi,
} from '@/lib/api';
import { loadRazorpayScript, openRazorpayCheckout } from '@/lib/razorpay';
import { getUserSocket, syncUserSocketAuth } from '@/lib/socket';
import { getEventGstState, isGenderPricing } from '@/lib/helpers';
import {
  buildPath,
  findEventByKey,
  parseRoute,
  toSlug,
} from '@/lib/routes';
import {
  buildAbsoluteUrl,
  buildJsonLd,
  getSeoForRoute,
  SITE_NAME,
} from '@/lib/seo';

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
  'sitemap',
  'support',
  'bookings',
  'editProfile',
  'accountSettings',
  'changePassword',
  'customTrip',
  'profile',
  'notFound',
]);

function normalizeEvent(ev) {
  if (!ev) return ev;
  const hostObj = ev.host && typeof ev.host === 'object' ? ev.host : null;
  const hostName = hostObj?.name || ev.hostName || '';
  const hostInfo =
    hostObj || hostName
      ? {
          id: hostObj?.id || ev.hostId || '',
          name: hostName,
          role: hostObj?.role || 'Trip Host',
          phone: hostObj?.phone || '',
          email: hostObj?.email || '',
          city: hostObj?.city || '',
          bio: hostObj?.bio || '',
          avatarUrl: hostObj?.avatarUrl || '',
        }
      : null;
  return {
    ...ev,
    id: ev.id || ev._id,
    slug: ev.slug || toSlug(ev.title || ev.id || ev._id),
    hostName,
    hostInfo,
    image: ev.image || ev.coverImage || '',
    coverImage: ev.coverImage || ev.image || '',
    galleryImages: Array.isArray(ev.galleryImages)
      ? ev.galleryImages
          .map((img) => (typeof img === 'string' ? img : img?.url || ''))
          .filter(Boolean)
      : [],
    seatsLeft:
      ev.seatsLeft !== undefined && ev.seatsLeft !== null
        ? Number(ev.seatsLeft)
        : Number(ev.capacity || 10),
    price: Number(ev.price || 0),
    malePrice: ev.malePrice !== undefined ? Number(ev.malePrice) : Number(ev.price || 0),
    femalePrice: ev.femalePrice !== undefined ? Number(ev.femalePrice) : Number(ev.price || 0),
    itinerary: Array.isArray(ev.itinerary)
      ? ev.itinerary
      : Array.isArray(ev.dayList)
      ? ev.dayList.map((d, i) => ({
          day: i + 1,
          title: d.title,
          desc: d.desc,
          activities: Array.isArray(d.activities) ? d.activities : [],
        }))
      : [],
    dayList: Array.isArray(ev.dayList)
      ? ev.dayList.map((d) => ({
          ...d,
          activities: Array.isArray(d.activities) ? d.activities : [],
        }))
      : [],
    inclusions: Array.isArray(ev.inclusions) ? ev.inclusions : [],
    exclusions: Array.isArray(ev.exclusions) ? ev.exclusions : [],
    otherInfoList: Array.isArray(ev.otherInfoList) ? ev.otherInfoList : [],
    faqs: Array.isArray(ev.faqs) ? ev.faqs : [],
    highlights: Array.isArray(ev.highlights) ? ev.highlights : [],
  };
}

function normalizeUser(u) {
  if (!u) return null;
  return {
    ...u,
    id: u.id || u._id,
    name: u.fullName || u.name || 'Traveler',
    fullName: u.fullName || u.name || 'Traveler',
    email: u.email || '',
    phone: u.phone || '',
    gender: u.gender || '',
    dob: u.dateOfBirth || u.dob || '',
    avatar: u.avatarUrl || u.avatar || '',
    avatarUrl: u.avatarUrl || u.avatar || '',
  };
}

function normalizeBooking(b) {
  if (!b) return b;
  const status =
    b.status === 'Refunded'
      ? 'Refunded'
      : b.eventCancelled || b.status === 'Cancelled'
      ? 'Cancelled'
      : b.cancelRequest && b.cancelRequest.status === 'Pending Review'
      ? 'Cancellation Requested'
      : b.status === 'Paid'
      ? 'Confirmed'
      : b.status || 'Confirmed';
  const eventDate = b.eventDate || b.event?.startDate || b.startDate || '';
  return {
    ...b,
    id: b.id || b._id,
    eventTitle: b.eventTitle || b.event?.title || 'Event',
    city: b.city || b.event?.city || 'India',
    eventDate,
    bookedDate: b.date || '',
    date: eventDate || b.date || '',
    pax: Number(b.pax || b.qty || 1),
    totalAmt: Number(b.totalAmt ?? b.totalAmount ?? 0),
    paymentId: b.paymentId || '',
    razorpayOrderId: b.razorpayOrderId || '',
    razorpayPaymentStatus: b.razorpayPaymentStatus || '',
    cancelRequest: b.cancelRequest || null,
    cancelRequestHistory: Array.isArray(b.cancelRequestHistory) ? b.cancelRequestHistory : [],
    refundDetails: b.refundDetails || null,
    contact: b.contact || {
      mobile: b.phone || '',
      email: b.email || '',
      state: b.state || '',
    },
    status,
  };
}

function normalizeBlog(p) {
  if (!p) return p;
  let contentBlocks = Array.isArray(p.contentBlocks) ? p.contentBlocks : [];
  if (!contentBlocks.length && p.content) {
    const lines = String(p.content).split('\n');
    let listItems = [];
    const flush = () => {
      if (listItems.length) {
        contentBlocks.push({ type: 'list', items: listItems });
        listItems = [];
      }
    };
    lines.forEach((raw) => {
      const line = raw.trim();
      if (!line) {
        flush();
        return;
      }
      if (line.startsWith('## ')) {
        flush();
        contentBlocks.push({ type: 'h2', text: line.slice(3) });
      } else if (line.startsWith('### ')) {
        flush();
        contentBlocks.push({ type: 'h2', text: line.slice(4) });
      } else if (line.startsWith('- ')) {
        listItems.push(line.slice(2).replace(/\*\*/g, ''));
      } else {
        flush();
        contentBlocks.push({ type: 'p', text: line.replace(/\*\*/g, '') });
      }
    });
    flush();
    if (p.table && Array.isArray(p.table.headers) && Array.isArray(p.table.rows)) {
      contentBlocks.push({
        type: 'table',
        headers: p.table.headers,
        rows: p.table.rows,
      });
    }
  }
  const takeawayArr = Array.isArray(p.keyTakeaways)
    ? p.keyTakeaways
    : Array.isArray(p.takeaways)
    ? p.takeaways
    : typeof p.takeaways === 'string' && p.takeaways.trim()
    ? p.takeaways
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const authorAvatarUrl =
    (p.author && typeof p.author === 'object' ? p.author.avatarUrl : '') ||
    p.avatarUrl ||
    '';

  const authorObj =
    p.author && typeof p.author === 'object'
      ? {
          name: p.author.name || p.authorName || 'YatraCore Editorial',
          initials: p.author.initials || p.authorInitials || 'YC',
          role: p.author.role || p.authorRole || '',
          avatarUrl: authorAvatarUrl,
        }
      : {
          name: p.authorName || (typeof p.author === 'string' ? p.author : '') || 'YatraCore Editorial',
          initials: p.authorInitials || 'YC',
          role: p.authorRole || '',
          avatarUrl: authorAvatarUrl,
        };

  const coverImage = p.coverImage || p.image || '';
  const fallbackColor = p.fallbackColor || p.coverColor || '#10172A';

  return {
    ...p,
    id: p.id || p._id,
    image: coverImage,
    coverImage,
    coverAlt: p.coverAlt || p.title || 'YatraCore Blog',
    coverColor: fallbackColor,
    fallbackColor,
    publishedDate:
      p.publishedDate ||
      (p.publishDate
        ? new Date(p.publishDate + 'T00:00:00').toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : ''),
    readTime: p.readTime || '4 min read',
    author: authorObj,
    authorInitials: authorObj.initials,
    tags: Array.isArray(p.tags) ? p.tags : [],
    takeaways: takeawayArr,
    keyTakeaways: takeawayArr,
    contentBlocks,
    content: contentBlocks,
  };
}

function parseAppUrl(categories = []) {
  if (typeof window === 'undefined') {
    return { view: 'home', category: 'All', selectedEventId: '', selectedBlogId: '' };
  }
  const parsed = parseRoute(
    window.location.pathname,
    new URLSearchParams(window.location.search),
    categories
  );
  return {
    ...parsed,
    view: VALID_VIEWS.has(parsed.view) ? parsed.view : 'home',
  };
}

export function AppProvider({
  children,
  initialView = 'home',
  initialCategory = 'All',
  initialEventId = '',
  initialBlogId = '',
}) {
  const safeInitialView = VALID_VIEWS.has(initialView) ? initialView : 'home';
  const safeInitialCategory = initialCategory || 'All';
  const safeInitialEventId = initialEventId || '';
  const safeInitialBlogId = initialBlogId || '';

  const scrollerRef = useRef(null);
  const hasHydratedRef = useRef(false);
  const historyIdxRef = useRef(0);
  const currentNavRef = useRef({
    view: safeInitialView,
    category: safeInitialCategory,
    selectedEventId: safeInitialEventId,
    selectedBlogId: safeInitialBlogId,
  });

  const [view, setView] = useState(safeInitialView);
  const [theme, setTheme] = useState('dark');
  const [location, setLocationState] = useState('');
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
  const [selectedBlogId, setSelectedBlogId] = useState(safeInitialBlogId);
  const [pendingCheckoutEventId, setPendingCheckoutEventId] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const hasCheckedFirstVisitRef = useRef(false);
  const [resetEmail, setResetEmail] = useState('');
  const [ticketQty, setTicketQty] = useState(1);
  const [paxCount, setPaxCount] = useState(1);
  const [maleCount, setMaleCount] = useState(1);
  const [femaleCount, setFemaleCount] = useState(0);
  const [detailTab, setDetailTab] = useState('overview');
  const [openItineraryIdx, setOpenItineraryIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(-1);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [checkoutContact, setCheckoutContact] = useState({
    mobile: '',
    email: '',
    state: 'West Bengal',
  });
  const [bookingTab, setBookingTab] = useState('upcoming');
  const [supportTab, setSupportTab] = useState('complaint');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [mySupportTickets, setMySupportTickets] = useState([]);
  const [supportTicketsLoading, setSupportTicketsLoading] = useState(false);
  const [customTripRequests, setCustomTripRequests] = useState([]);
  const [lastCustomTripReceipt, setLastCustomTripReceipt] = useState(null);
  const [customTripPreviewOpen, setCustomTripPreviewOpen] = useState(false);

  const [events, setEvents] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const eventsRef = useRef([]);
  const blogsRef = useRef([]);
  eventsRef.current = events;
  blogsRef.current = blogs;
  const [testimonials, setTestimonials] = useState([]);
  const [faqTabs, setFaqTabs] = useState([]);
  const [faqsByCategory, setFaqsByCategory] = useState({});
  const [cities, setCities] = useState([]);
  const [cityToState, setCityToState] = useState({});
  const [categories, setCategories] = useState([]);
  const [moodCards, setMoodCards] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [blogCategories, setBlogCategories] = useState([]);
  const [tripStyles, setTripStyles] = useState([]);
  const [siteInfo, setSiteInfo] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((title, msg, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // Keep Socket.IO auth room synced when user session changes
  useEffect(() => {
    syncUserSocketAuth(user ? getUserToken() : null);
  }, [user]);

  // Real-time Socket.IO sync for catalog + personal bookings & support tickets
  useEffect(() => {
    const socket = getUserSocket();
    if (!socket) return;

    const upsertById = (prev, item) => {
      if (!item || !item.id) return prev;
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx === -1) return [item, ...prev];
      const next = [...prev];
      next[idx] = { ...next[idx], ...item };
      return next;
    };

    const onEventCreated = (raw) => {
      if (!raw) return;
      setEvents((prev) => upsertById(prev, normalizeEvent(raw)));
    };
    const onEventUpdated = (raw) => {
      if (!raw) return;
      const incoming = normalizeEvent(raw);
      if (!incoming?.id) return;
      const hasPopulatedHost = Boolean(raw.host && typeof raw.host === 'object' && raw.host.name);
      setEvents((prev) => {
        const idx = prev.findIndex((x) => x.id === incoming.id);
        if (idx === -1) return [incoming, ...prev];
        const current = prev[idx];
        const preserveHostInfo =
          !hasPopulatedHost &&
          incoming.hostId &&
          incoming.hostId === current.hostId &&
          current.hostInfo;
        const next = [...prev];
        next[idx] = {
          ...current,
          ...incoming,
          hostInfo: preserveHostInfo ? current.hostInfo : incoming.hostInfo,
        };
        return next;
      });
    };
    const onEventDeleted = ({ id, _id } = {}) => {
      if (!id && !_id) return;
      setEvents((prev) => prev.filter((e) => (id ? e.id !== id : true) && (_id ? e._id !== _id : true)));
    };

    const onHostUpdated = (host) => {
      if (!host?.id) return;
      setEvents((prev) =>
        prev.map((ev) =>
          ev.hostId === host.id
            ? {
                ...ev,
                hostName: host.name || ev.hostName,
                hostInfo: {
                  id: host.id,
                  name: host.name || ev.hostName || '',
                  role: host.role ?? ev.hostInfo?.role ?? 'Trip Host',
                  phone: host.phone ?? ev.hostInfo?.phone ?? '',
                  email: host.email ?? ev.hostInfo?.email ?? '',
                  city: host.city ?? ev.hostInfo?.city ?? '',
                  bio: host.bio ?? ev.hostInfo?.bio ?? '',
                  avatarUrl: host.avatarUrl ?? ev.hostInfo?.avatarUrl ?? '',
                },
              }
            : ev
        )
      );
    };
    const onHostDeleted = ({ id } = {}) => {
      if (!id) return;
      setEvents((prev) =>
        prev.map((ev) => (ev.hostId === id ? { ...ev, host: null, hostId: '', hostName: '', hostInfo: null } : ev))
      );
    };

    const refreshMetaCities = () => {
      homeApi
        .getMeta()
        .then((res) => {
          const m = res?.data;
          if (Array.isArray(m?.cities)) setCities(m.cities);
          if (m?.cityToState) setCityToState(m.cityToState);
        })
        .catch(() => {});
    };

    const onBlogCreated = (raw) => setBlogs((prev) => upsertById(prev, normalizeBlog(raw)));
    const onBlogUpdated = (raw) => setBlogs((prev) => upsertById(prev, normalizeBlog(raw)));
    const onBlogDeleted = ({ id, slug } = {}) => {
      setBlogs((prev) => prev.filter((b) => (id ? b.id !== id : true) && (slug ? b.slug !== slug : true)));
    };

    const onFaqUpdated = () => {
      faqsApi
        .list()
        .then((res) => {
          if (Array.isArray(res?.tabs)) setFaqTabs(res.tabs);
          if (res?.grouped) setFaqsByCategory(res.grouped);
        })
        .catch(() => {});
    };

    const sortTestimonials = (list) =>
      [...list].sort((a, b) => {
        const orderDiff = Number(a.order ?? 0) - Number(b.order ?? 0);
        if (orderDiff !== 0) return orderDiff;
        const tA = new Date(a.createdAt || 0).getTime();
        const tB = new Date(b.createdAt || 0).getTime();
        return tB - tA;
      });

    const onTestimonialCreated = (raw) => {
      if (!raw) return;
      const item = { ...raw, id: raw.id || raw._id };
      setTestimonials((prev) => sortTestimonials(upsertById(prev, item)));
    };
    const onTestimonialUpdated = (raw) => {
      if (!raw) return;
      const item = { ...raw, id: raw.id || raw._id };
      setTestimonials((prev) => sortTestimonials(upsertById(prev, item)));
    };
    const onTestimonialDeleted = ({ id, _id } = {}) => {
      if (!id && !_id) return;
      setTestimonials((prev) =>
        prev.filter((t) => (id ? (t.id || t._id) !== id : true) && (_id ? t._id !== _id : true))
      );
    };

    const onBookingCreated = (raw) => {
      setMyBookings((prev) => upsertById(prev, normalizeBooking(raw)));
    };
    const onBookingUpdated = (raw) => {
      const b = normalizeBooking(raw);
      setMyBookings((prev) => upsertById(prev, b));
      if (raw?.status === 'Refunded') {
        showToast('Refund Processed', `Your booking ${b.id} has been refunded.`, 'success');
      } else if (raw?.status === 'Cancelled') {
        showToast('Booking Updated', `Your booking ${b.id} was cancelled.`, 'info');
      } else if (
        raw?.cancelRequest?.status === 'Rejected' &&
        raw?.status !== 'Cancellation Requested'
      ) {
        showToast(
          'Cancellation Declined',
          `Your cancellation request for ${b.id} was declined. Your booking remains confirmed.`,
          'info'
        );
      }
    };
    const onBookingDeleted = ({ id } = {}) => {
      if (!id) return;
      setMyBookings((prev) => prev.filter((b) => b.id !== id));
    };

    const onSupportCreated = (raw) => {
      if (!raw) return;
      setMySupportTickets((prev) => upsertById(prev, { ...raw, id: raw.id || raw._id }));
    };
    const onSupportUpdated = (raw) => {
      if (!raw) return;
      const t = { ...raw, id: raw.id || raw._id };
      setMySupportTickets((prev) => upsertById(prev, t));
      if (t.status === 'Resolved') {
        showToast('Ticket Resolved', `Support ticket ${t.id} has been marked as Resolved.`, 'success');
      }
    };
    const onSupportDeleted = ({ id } = {}) => {
      if (!id) return;
      setMySupportTickets((prev) => prev.filter((t) => t.id !== id));
    };

    socket.on('event:created', onEventCreated);
    socket.on('event:updated', onEventUpdated);
    socket.on('event:deleted', onEventDeleted);
    socket.on('host:updated', onHostUpdated);
    socket.on('host:deleted', onHostDeleted);
    socket.on('city:created', refreshMetaCities);
    socket.on('city:updated', refreshMetaCities);
    socket.on('city:deleted', refreshMetaCities);
    socket.on('blog:created', onBlogCreated);
    socket.on('blog:updated', onBlogUpdated);
    socket.on('blog:deleted', onBlogDeleted);
    socket.on('faq:updated', onFaqUpdated);
    socket.on('faqTab:updated', onFaqUpdated);
    socket.on('testimonial:created', onTestimonialCreated);
    socket.on('testimonial:updated', onTestimonialUpdated);
    socket.on('testimonial:deleted', onTestimonialDeleted);
    socket.on('booking:created', onBookingCreated);
    socket.on('booking:updated', onBookingUpdated);
    socket.on('booking:deleted', onBookingDeleted);
    socket.on('support:created', onSupportCreated);
    socket.on('support:updated', onSupportUpdated);
    socket.on('support:deleted', onSupportDeleted);

    return () => {
      socket.off('event:created', onEventCreated);
      socket.off('event:updated', onEventUpdated);
      socket.off('event:deleted', onEventDeleted);
      socket.off('host:updated', onHostUpdated);
      socket.off('host:deleted', onHostDeleted);
      socket.off('city:created', refreshMetaCities);
      socket.off('city:updated', refreshMetaCities);
      socket.off('city:deleted', refreshMetaCities);
      socket.off('blog:created', onBlogCreated);
      socket.off('blog:updated', onBlogUpdated);
      socket.off('blog:deleted', onBlogDeleted);
      socket.off('faq:updated', onFaqUpdated);
      socket.off('faqTab:updated', onFaqUpdated);
      socket.off('testimonial:created', onTestimonialCreated);
      socket.off('testimonial:updated', onTestimonialUpdated);
      socket.off('testimonial:deleted', onTestimonialDeleted);
      socket.off('booking:created', onBookingCreated);
      socket.off('booking:updated', onBookingUpdated);
      socket.off('booking:deleted', onBookingDeleted);
      socket.off('support:created', onSupportCreated);
      socket.off('support:updated', onSupportUpdated);
      socket.off('support:deleted', onSupportDeleted);
    };
  }, [showToast]);

  const scrollToTop = useCallback(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, []);

  const navigate = useCallback(
    (nextView, meta = {}) => {
      const nextState = {
        view: nextView,
        category:
          meta.category !== undefined ? meta.category : currentNavRef.current.category,
        selectedEventId:
          meta.selectedEventId !== undefined
            ? meta.selectedEventId
            : currentNavRef.current.selectedEventId,
        selectedBlogId:
          meta.selectedBlogId !== undefined
            ? meta.selectedBlogId
            : nextView === 'blogs'
            ? ''
            : currentNavRef.current.selectedBlogId,
      };
      const prev = currentNavRef.current;
      const changed =
        nextState.view !== prev.view ||
        nextState.category !== prev.category ||
        nextState.selectedEventId !== prev.selectedEventId ||
        nextState.selectedBlogId !== prev.selectedBlogId;

      if (changed && typeof window !== 'undefined') {
        const baseState =
          window.history.state && typeof window.history.state === 'object'
            ? window.history.state
            : {};
        if (baseState.ycModal) {
          const { ycModal, ...cleanBase } = baseState;
          void ycModal;
          window.history.replaceState(
            { ...cleanBase, ycApp: true, idx: historyIdxRef.current, ...nextState },
            '',
            buildPath(nextState, { events: eventsRef.current, blogs: blogsRef.current })
          );
        } else {
          historyIdxRef.current += 1;
          window.history.pushState(
            { ...baseState, ycApp: true, idx: historyIdxRef.current, ...nextState },
            '',
            buildPath(nextState, { events: eventsRef.current, blogs: blogsRef.current })
          );
        }
      }
      if (prev.view === 'search' && nextView !== 'search') {
        setSearch('');
      }
      currentNavRef.current = nextState;
      setCategory(nextState.category);
      setSelectedEventId(nextState.selectedEventId);
      setSelectedBlogId(nextState.selectedBlogId);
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

  const fetchPublicCatalog = useCallback(async (city) => {
    setCatalogLoading(true);
    try {
      const [metaRes, homeRes, eventsRes, blogsRes, faqsRes, testimonialsRes] =
        await Promise.allSettled([
          homeApi.getMeta(),
          homeApi.getHome(city),
          eventsApi.list(),
          blogsApi.list(),
          faqsApi.list(),
          testimonialsApi.list(),
        ]);

      if (metaRes.status === 'fulfilled' && metaRes.value?.data) {
        const m = metaRes.value.data;
        if (Array.isArray(m.cities) && m.cities.length) {
          setCities(m.cities);
          setLocationState((prev) =>
            prev && m.cities.some((c) => c.toLowerCase() === prev.toLowerCase())
              ? prev
              : ''
          );
        }
        if (m.cityToState && typeof m.cityToState === 'object') setCityToState(m.cityToState);
        if (Array.isArray(m.categories)) setCategories(m.categories);
        if (Array.isArray(m.moodCards)) setMoodCards(m.moodCards);
        if (Array.isArray(m.popularSearches)) setPopularSearches(m.popularSearches);
        if (Array.isArray(m.blogCategories)) setBlogCategories(m.blogCategories);
        if (Array.isArray(m.tripStyles)) setTripStyles(m.tripStyles);
        if (m.siteInfo && typeof m.siteInfo === 'object') setSiteInfo(m.siteInfo);
        if (Array.isArray(m.faqTabs) && m.faqTabs.length) {
          setFaqTabs((prev) => (prev.length ? prev : m.faqTabs));
        }
      }

      let eventsLoaded = false;
      if (eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value?.data)) {
        setEvents(eventsRes.value.data.map(normalizeEvent));
        eventsLoaded = true;
      }

      if (homeRes.status === 'fulfilled' && homeRes.value?.data) {
        const d = homeRes.value.data;
        if (!eventsLoaded) {
          const rawEvents =
            Array.isArray(d.allEvents) && d.allEvents.length
              ? d.allEvents
              : Array.isArray(d.events)
              ? d.events
              : [];
          if (rawEvents.length) setEvents(rawEvents.map(normalizeEvent));
        }
        if (Array.isArray(d.moodCards) && d.moodCards.length) {
          setMoodCards(d.moodCards);
        }
        if (Array.isArray(d.popularSearches) && d.popularSearches.length) {
          setPopularSearches(d.popularSearches);
        }
        if (d.siteInfo && typeof d.siteInfo === 'object') {
          setSiteInfo(d.siteInfo);
        }
        if (Array.isArray(d.testimonials) && testimonialsRes.status !== 'fulfilled') {
          setTestimonials(d.testimonials);
        }
        if (Array.isArray(d.faqTabs) && faqsRes.status !== 'fulfilled') {
          setFaqTabs(d.faqTabs);
        }
        if (d.faqs && typeof d.faqs === 'object' && faqsRes.status !== 'fulfilled') {
          setFaqsByCategory(d.faqs);
        }
      }

      if (blogsRes.status === 'fulfilled' && Array.isArray(blogsRes.value?.data)) {
        setBlogs(blogsRes.value.data.map(normalizeBlog));
      }

      if (faqsRes.status === 'fulfilled' && faqsRes.value) {
        if (Array.isArray(faqsRes.value.tabs)) {
          setFaqTabs(faqsRes.value.tabs);
        }
        if (faqsRes.value.grouped && typeof faqsRes.value.grouped === 'object') {
          setFaqsByCategory(faqsRes.value.grouped);
        }
      }

      if (
        testimonialsRes.status === 'fulfilled' &&
        Array.isArray(testimonialsRes.value?.data)
      ) {
        setTestimonials(testimonialsRes.value.data);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const fetchEventById = useCallback(async (id) => {
    if (!id) return null;
    setEventLoading(true);
    try {
      const res = await eventsApi.get(id);
      if (res?.data) {
        const normalized = normalizeEvent(res.data);
        setEvents((prev) => {
          const exists = prev.some((e) => e.id === normalized.id);
          return exists
            ? prev.map((e) => (e.id === normalized.id ? normalized : e))
            : [...prev, normalized];
        });
        return normalized;
      }
      return null;
    } catch {
      return null;
    } finally {
      setEventLoading(false);
    }
  }, []);

  const refreshMyBookings = useCallback(async () => {
    if (!getUserToken()) return;
    setBookingsLoading(true);
    try {
      const res = await bookingsApi.my();
      if (Array.isArray(res?.data)) setMyBookings(res.data.map(normalizeBooking));
    } catch {} finally {
      setBookingsLoading(false);
    }
  }, []);

  const refreshMySupportTickets = useCallback(async () => {
    if (!getUserToken()) return;
    setSupportTicketsLoading(true);
    try {
      const res = await supportApi.my();
      if (Array.isArray(res?.data)) setMySupportTickets(res.data);
    } catch {} finally {
      setSupportTicketsLoading(false);
    }
  }, []);

  // Hydrate auth, storage, URL, and live catalog on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let initialCity = '';
    try {
      const savedLocation = window.localStorage.getItem('yc_location');
      if (savedLocation) {
        initialCity = savedLocation;
        setLocationState(savedLocation);
      }
      const savedSearches = window.localStorage.getItem('yc_recent_searches');
      if (savedSearches) {
        const parsedSearches = JSON.parse(savedSearches);
        if (Array.isArray(parsedSearches)) setRecentSearches(parsedSearches);
      }
    } catch {
      // Ignore storage errors
    } finally {
      hasHydratedRef.current = true;
    }

    fetchPublicCatalog(initialCity);

    // Restore customer JWT session if present
    const token = getUserToken();
    if (token) {
      setAuthLoading(true);
      authApi
        .me()
        .then((res) => {
          const nextUser = normalizeUser(res?.user);
          if (nextUser) {
            setUser(nextUser);
            setCheckoutContact((prev) => ({
              ...prev,
              email: nextUser.email || prev.email,
              mobile: nextUser.phone || prev.mobile,
            }));
            refreshMyBookings();
            refreshMySupportTickets();
            authApi
              .getRecentSearches()
              .then((sr) => {
                if (Array.isArray(sr?.data)) setRecentSearches(sr.data);
              })
              .catch(() => {});
          }
        })
        .catch(() => {
          setUserToken(null);
          setUser(null);
        })
        .finally(() => {
          setAuthLoading(false);
        });
    } else {
      setAuthLoading(false);
    }

    // Restore current screen from URL query params
    const fromUrl = parseAppUrl();
    const initialState =
      window.history.state && window.history.state.ycApp
        ? {
            view: VALID_VIEWS.has(window.history.state.view)
              ? window.history.state.view
              : fromUrl.view,
            category: window.history.state.category ?? fromUrl.category,
            selectedEventId: window.history.state.selectedEventId ?? fromUrl.selectedEventId,
            selectedBlogId: window.history.state.selectedBlogId ?? fromUrl.selectedBlogId,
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
    setSelectedBlogId(initialState.selectedBlogId);
    setView(initialState.view);

    const currentHistoryState =
      window.history.state && typeof window.history.state === 'object'
        ? window.history.state
        : {};
    window.history.replaceState(
      { ...currentHistoryState, ycApp: true, idx: initialIdx, ...initialState },
      '',
      buildPath(initialState, { events: eventsRef.current, blogs: blogsRef.current })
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
          selectedBlogId: state.selectedBlogId ?? fallbackUrl.selectedBlogId,
        };
        const prev = currentNavRef.current;
        const navChanged =
          nextState.view !== prev.view ||
          nextState.category !== prev.category ||
          nextState.selectedEventId !== prev.selectedEventId ||
          nextState.selectedBlogId !== prev.selectedBlogId;
        if (!navChanged) {
          return;
        }
        if (prev.view === 'search' && nextState.view !== 'search') {
          setSearch('');
        }
        currentNavRef.current = nextState;
        setCategory(nextState.category);
        setSelectedEventId(nextState.selectedEventId);
        setSelectedBlogId(nextState.selectedBlogId);
        setView(nextState.view);
        scrollToTop();
      } else {
        if (currentNavRef.current.view === 'search' && fallbackUrl.view !== 'search') {
          setSearch('');
        }
        historyIdxRef.current = 0;
        currentNavRef.current = fallbackUrl;
        setCategory(fallbackUrl.category);
        setSelectedEventId(fallbackUrl.selectedEventId);
        setSelectedBlogId(fallbackUrl.selectedBlogId);
        setView(fallbackUrl.view);
        scrollToTop();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [fetchPublicCatalog, refreshMyBookings, refreshMySupportTickets, scrollToTop]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedTheme = window.localStorage.getItem('yc_theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
      }
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        document.documentElement.dataset.theme = next;
        try {
          window.localStorage.setItem('yc_theme', next);
        } catch {}
      }
      return next;
    });
  }, []);

  // Auto-open city selector on first visit to Home when no city is saved yet
  useEffect(() => {
    if (hasCheckedFirstVisitRef.current || typeof window === 'undefined') return;
    if (catalogLoading || cities.length === 0) return;
    hasCheckedFirstVisitRef.current = true;
    try {
      const saved = window.localStorage.getItem('yc_location');
      if (!saved && view === 'home') {
        setLocationModalOpen(true);
      }
    } catch {}
  }, [catalogLoading, cities.length, view]);

  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('yc_recent_searches', JSON.stringify(recentSearches));
    } catch {}
  }, [recentSearches]);

  const openLocationModal = useCallback(() => setLocationModalOpen(true), []);
  const closeLocationModal = useCallback(() => setLocationModalOpen(false), []);

  const setLocation = useCallback(
    (city) => {
      setLocationState(city);
      setCatBannerIndex(0);
      if (typeof window !== 'undefined') {
        try {
          if (city) {
            window.localStorage.setItem('yc_location', city);
          } else {
            window.localStorage.removeItem('yc_location');
          }
        } catch {}
      }
      fetchPublicCatalog(city);
    },
    [fetchPublicCatalog]
  );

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
      const ev = findEventByKey(eventsRef.current, eventId);
      const key = ev?.slug || eventId;
      setSelectedEventId(key);
      setTicketQty(1);
      setPaxCount(1);
      setMaleCount(1);
      setFemaleCount(0);
      setDetailTab('overview');
      setOpenItineraryIdx(0);
      setOpenFaqIdx(-1);
      navigate('detail', { selectedEventId: key });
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

  const openChangePasswordModal = useCallback(() => setChangePasswordModalOpen(true), []);
  const closeChangePasswordModal = useCallback(() => setChangePasswordModalOpen(false), []);

  const proceedToCheckoutWithUser = useCallback(
    (eventId, activeUser) => {
      const ev = findEventByKey(events, eventId);
      if (!ev) return;
      if (Number(ev.seatsLeft) <= 0) {
        showToast('Sold Out', 'No seats are left for this event.', 'error');
        return;
      }
      setSelectedEventId(ev.id);
      const initialQty = isGenderPricing(ev.category)
        ? Math.max(1, maleCount + femaleCount)
        : Math.max(1, paxCount);
      setTicketQty(Math.min(Number(ev.seatsLeft), initialQty));
      setSummaryOpen(false);
      setCheckoutContact((prev) => ({
        ...prev,
        email: prev.email || activeUser.email || '',
        mobile: prev.mobile || activeUser.phone || '',
      }));
      navigate('checkout');
    },
    [events, maleCount, femaleCount, paxCount, navigate, showToast]
  );

  const proceedToCheckout = useCallback(
    (eventId) => {
      const targetId = eventId || selectedEventId;
      const ev = findEventByKey(events, targetId);
      if (!ev) return;
      if (Number(ev.seatsLeft) <= 0) {
        showToast('Sold Out', 'No seats are left for this event.', 'error');
        return;
      }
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
      const ev = findEventByKey(events, selectedEventId);
      const maxSeats = Math.max(0, Number(ev?.seatsLeft ?? 10));
      if (maxSeats <= 0) {
        showToast('Sold Out', 'No seats are left for this event.', 'error');
        return;
      }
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
    async (eventId, qty) => {
      const ev = findEventByKey(events, eventId);
      if (!ev) return { ok: false };
      const customerName = user?.name || 'Guest';
      const customerEmail = user?.email || checkoutContact.email || '';
      const customerPhone = user?.phone || checkoutContact.mobile || '';
      const customerState = getEventGstState(ev, cityToState);
      const male = isGenderPricing(ev.category) ? maleCount : 0;
      const female = isGenderPricing(ev.category) ? femaleCount : 0;

      try {
        const orderRes = await paymentsApi.createOrder({
          eventId: ev.id,
          pax: qty,
          maleCount: male,
          femaleCount: female,
          customer: customerName,
          email: customerEmail,
          phone: customerPhone,
          state: customerState,
        });
        const order = orderRes?.data;
        const razorpayKeyId = order?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
        if (!order?.orderId || !razorpayKeyId) {
          throw new Error('Could not initialize Razorpay order.');
        }

        const sdkReady = await loadRazorpayScript();
        if (!sdkReady) {
          throw new Error('Unable to load Razorpay Checkout. Check your internet connection.');
        }

        const rzpResponse = await openRazorpayCheckout({
          key: razorpayKeyId,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'YatraCore',
          description: `${ev.title} (${qty} ${qty === 1 ? 'ticket' : 'tickets'})`,
          order_id: order.orderId,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone,
          },
          notes: {
            eventId: ev.id,
            pax: String(qty),
          },
          theme: {
            color: '#FF3D9A',
          },
        });

        const verifyRes = await paymentsApi.verifyPayment({
          razorpay_order_id: rzpResponse.razorpay_order_id,
          razorpay_payment_id: rzpResponse.razorpay_payment_id,
          razorpay_signature: rzpResponse.razorpay_signature,
          eventId: ev.id,
          pax: qty,
          maleCount: male,
          femaleCount: female,
          customer: customerName,
          email: customerEmail,
          phone: customerPhone,
          state: customerState,
        });

        const created = normalizeBooking(verifyRes?.data);
        if (created) {
          setMyBookings((prev) => {
            const exists = prev.some((b) => b.id === created.id);
            return exists ? prev.map((b) => (b.id === created.id ? created : b)) : [created, ...prev];
          });
        }
        fetchPublicCatalog(location);
        showToast(
          'Payment Successful!',
          verifyRes?.message || `${ev.title} (${String(qty).padStart(2, '0')} tickets) confirmed.`,
          'success'
        );
        navigate('bookings');
        return { ok: true, booking: created };
      } catch (err) {
        if (err?.code === 'PAYMENT_CANCELLED') {
          showToast('Payment Cancelled', 'Your booking was not completed. No amount was charged.', 'info');
        } else {
          showToast('Payment Failed', err.message || 'Could not complete Razorpay payment.', 'error');
        }
        return { ok: false, error: err.message };
      }
    },
    [checkoutContact, cityToState, events, femaleCount, fetchPublicCatalog, location, maleCount, navigate, showToast, user]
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

  const finishAuthSuccess = useCallback(
    async (nextUser, token, mode, remember = true) => {
      if (token) {
        setUserToken(token, remember);
        syncUserSocketAuth(token);
      }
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
      refreshMyBookings();
      refreshMySupportTickets();
      authApi
        .getRecentSearches()
        .then((sr) => {
          if (Array.isArray(sr?.data)) setRecentSearches(sr.data);
        })
        .catch(() => {});
      if (pendingCheckoutEventId) {
        const pendingId = pendingCheckoutEventId;
        setPendingCheckoutEventId(null);
        proceedToCheckoutWithUser(pendingId, nextUser);
      }
    },
    [pendingCheckoutEventId, proceedToCheckoutWithUser, refreshMyBookings, refreshMySupportTickets, showToast]
  );

  const loginUser = useCallback(
    async (email, password, remember = true) => {
      try {
        const res = await authApi.login(email, password);
        const nextUser = normalizeUser(res?.user);
        await finishAuthSuccess(nextUser, res?.token, 'login', remember);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Login failed.' };
      }
    },
    [finishAuthSuccess]
  );

  const registerUser = useCallback(
    async (payload) => {
      try {
        const res = await authApi.register(payload);
        const nextUser = normalizeUser(res?.user);
        await finishAuthSuccess(nextUser, res?.token, 'register');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Registration failed.' };
      }
    },
    [finishAuthSuccess]
  );

  const forgotPasswordRequest = useCallback(
    async (email) => {
      try {
        const res = await authApi.forgotPassword(email);
        setResetEmail(email);
        showToast(
          'OTP Sent',
          res?.devOtpPreview
            ? `Dev OTP: ${res.devOtpPreview}`
            : res?.message || `Verification code sent to ${email}.`,
          'success'
        );
        return { ok: true, devOtpPreview: res?.devOtpPreview };
      } catch (err) {
        return { ok: false, error: err.message || 'Could not send OTP.' };
      }
    },
    [showToast]
  );

  const resetPasswordRequest = useCallback(
    async (email, otp, newPassword) => {
      try {
        const res = await authApi.resetPassword(email, otp, newPassword);
        showToast(
          'Password Reset Successful',
          res?.message || 'You can now sign in with your new password.',
          'success'
        );
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Failed to reset password.' };
      }
    },
    [showToast]
  );

  const changeUserPassword = useCallback(
    async (currentPassword, newPassword, confirmPassword) => {
      try {
        const res = await authApi.changePassword(currentPassword, newPassword, confirmPassword);
        showToast(
          'Password Updated',
          res?.message || 'Your account password has been changed successfully.',
          'success'
        );
        setChangePasswordModalOpen(false);
        if (currentNavRef.current.view === 'changePassword') {
          navigate('accountSettings');
        }
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Password update failed.' };
      }
    },
    [navigate, showToast]
  );

  // Kept for backward compatibility if any component calls signInUser
  const signInUser = useCallback(
    (nextUser, mode) => finishAuthSuccess(normalizeUser(nextUser), null, mode),
    [finishAuthSuccess]
  );

  const signOutUser = useCallback(() => {
    setUserToken(null);
    syncUserSocketAuth(null);
    setUser(null);
    setMyBookings([]);
    setMySupportTickets([]);
    navigate('home');
    showToast('Signed Out', 'You have been signed out.', 'info');
  }, [navigate, showToast]);

  const updateUserProfile = useCallback(
    async (patch, avatarFile = null) => {
      try {
        let res;
        if (avatarFile) {
          const fd = new FormData();
          fd.append('fullName', patch.name || user?.name || '');
          if (patch.phone) fd.append('phone', patch.phone);
          if (patch.gender) fd.append('gender', patch.gender);
          if (patch.dob) fd.append('dateOfBirth', patch.dob);
          fd.append('avatar', avatarFile);
          res = await authApi.updateProfile(fd, true);
        } else {
          res = await authApi.updateProfile(
            {
              fullName: patch.name,
              phone: patch.phone,
              gender: patch.gender,
              dateOfBirth: patch.dob,
            },
            false
          );
        }
        const updated = normalizeUser(res?.user);
        if (updated) {
          setUser(updated);
          setCheckoutContact((c) => ({
            ...c,
            email: updated.email,
            mobile: updated.phone || c.mobile,
          }));
        }
        showToast('Profile Updated', 'Your account details have been saved.', 'success');
        navigate('profile');
      } catch (err) {
        showToast('Update Failed', err.message, 'error');
      }
    },
    [navigate, showToast, user]
  );

  const deleteUserAccount = useCallback(async () => {
    try {
      await authApi.deleteAccount();
    } catch (err) {
      showToast('Delete Failed', err.message, 'error');
      return;
    }
    setUserToken(null);
    syncUserSocketAuth(null);
    setUser(null);
    setMyBookings([]);
    setMySupportTickets([]);
    setDeleteModalOpen(false);
    navigate('home');
    showToast('Account Deleted', 'Your YatraCore account has been permanently deleted.', 'info');
  }, [navigate, showToast]);

  const requestBookingCancellation = useCallback(
    async (bookingId, { reason, note }) => {
      try {
        const res = await bookingsApi.requestCancellation({ bookingId, reason, note });
        const cancelRequest = res?.cancelRequest || {
          requestId: 'CNL-PENDING',
          reason,
          note,
          requestedAt: new Date().toISOString(),
        };
        setMyBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId
              ? { ...b, status: 'Cancellation Requested', cancelRequest }
              : b
          )
        );
        showToast(
          'Cancellation Requested',
          res?.message || `Request submitted for ${bookingId}.`,
          'info'
        );
        return cancelRequest;
      } catch (err) {
        showToast('Request Failed', err.message, 'error');
        return null;
      }
    },
    [showToast]
  );

  const withdrawCancellationRequest = useCallback(
    async (bookingId) => {
      try {
        await bookingsApi.withdrawCancellation(bookingId);
        setMyBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: 'Confirmed', cancelRequest: null } : b
          )
        );
        showToast('Request Withdrawn', `Your booking ${bookingId} remains confirmed.`, 'success');
      } catch (err) {
        showToast('Withdraw Failed', err.message, 'error');
      }
    },
    [showToast]
  );

  const addRecentSearch = useCallback((raw) => {
    const q = raw.trim();
    if (!q) return;
    setRecentSearches((prev) => [q, ...prev.filter((item) => item !== q)].slice(0, 6));
    if (getUserToken()) {
      authApi.addRecentSearch(q).catch(() => {});
    }
  }, []);

  const removeRecentSearch = useCallback((term) => {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
    if (getUserToken()) {
      authApi.removeRecentSearch(term).catch(() => {});
    }
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    if (getUserToken()) {
      authApi.clearRecentSearches().catch(() => {});
    }
  }, []);

  const toggleItineraryDay = useCallback((idx) => {
    setOpenItineraryIdx((prev) => (prev === idx ? -1 : idx));
  }, []);

  const toggleFaq = useCallback((idx) => {
    setOpenFaqIdx((prev) => (prev === idx ? -1 : idx));
  }, []);

  const submitCustomTrip = useCallback(
    async (data) => {
      try {
        const res = await leadsApi.submit({
          source: 'YatraCore Website — Custom Trip Form',
          ...data,
        });
        const saved = res?.data || {};
        const requestId = saved.id || saved.requestId || 'CT-' + Math.floor(10000 + Math.random() * 90000);
        const submittedAt = saved.createdAt || new Date().toISOString();

        const adminEmailTo = siteInfo?.adminEmail || '';
        const crmPayload = {
          requestId,
          source: 'YatraCore Website — Custom Trip Form',
          crmStatus: 'New Lead Synced',
          adminEmailTo,
          submittedAt,
          ...data,
        };

        const adminEmail = {
          to: adminEmailTo,
          from: siteInfo?.supportEmail || '',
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

        notificationsApi
          .logAdminEmail({
            to: adminEmail.to,
            from: adminEmail.from,
            subject: adminEmail.subject,
            body: adminEmail.body,
            context: 'custom_trip_lead',
            relatedId: requestId,
          })
          .catch(() => {});

        setCustomTripRequests((prev) => [crmPayload, ...prev]);
        setLastCustomTripReceipt({ crmPayload, adminEmail });
        setCustomTripPreviewOpen(false);
        showToast(
          'Custom Trip Request Sent',
          'Synced to CRM & admin notified.',
          'success'
        );
        scrollToTop();
      } catch (err) {
        showToast('Submission Failed', err.message || 'Could not submit request.', 'error');
      }
    },
    [scrollToTop, showToast, siteInfo]
  );

  const calculateBookingPrice = useCallback(async ({ eventId, qty }) => {
    try {
      const res = await bookingsApi.calculatePrice({ eventId, qty });
      if (res?.data) {
        return { ok: true, data: res.data };
      }
      return { ok: false, error: 'Invalid pricing response.' };
    } catch (err) {
      return { ok: false, error: err.message || 'Could not calculate price.' };
    }
  }, []);

  const submitSupportTicket = useCallback(
    async ({ type, subject, details }) => {
      try {
        const res = await supportApi.create({
          type,
          subject,
          details,
          customerName: user?.name || 'Guest',
          email: user?.email || '',
          mobile: user?.phone || '',
        });
        if (getUserToken()) {
          refreshMySupportTickets();
        }
        showToast(
          `${type} Submitted`,
          res?.message || `Thank you! Our team has received your ${type.toLowerCase()}.`,
          'success'
        );
        return { ok: true };
      } catch (err) {
        showToast('Submit Failed', err.message || 'Could not submit ticket.', 'error');
        return { ok: false, error: err.message };
      }
    },
    [refreshMySupportTickets, showToast, user]
  );

  const subscribeNewsletter = useCallback(
    async (email) => {
      try {
        const res = await newsletterApi.subscribe(email, location);
        showToast(
          'Subscribed!',
          res?.message || 'You will get early access to new trips and mixers.',
          'success'
        );
        return { ok: true };
      } catch (err) {
        showToast('Subscribe Failed', err.message, 'error');
        return { ok: false };
      }
    },
    [location, showToast]
  );

  const unsubscribeNewsletter = useCallback(
    async (email) => {
      try {
        const res = await newsletterApi.unsubscribe(email);
        showToast(
          'Unsubscribed',
          res?.message || 'You have been removed from the newsletter.',
          'info'
        );
        return { ok: true };
      } catch (err) {
        showToast('Unsubscribe Failed', err.message, 'error');
        return { ok: false };
      }
    },
    [showToast]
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
            !location ||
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

    const setMeta = (selector, attr, name, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const setCanonical = (href) => {
      let el = document.querySelector('link[rel="canonical"]');
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', 'canonical');
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    const setJsonLd = (schema) => {
      const ld = document.getElementById('json-ld-schema');
      if (!ld) return;
      ld.textContent = schema ? JSON.stringify(schema) : '';
    };

    if (view === 'detail') {
      const ev = findEventByKey(events, selectedEventId);
      if (ev) {
        const title = ev.seoTitle || `${ev.title} | ${SITE_NAME}`;
        const desc = ev.seoDesc || ev.description || '';
        const canonical = buildAbsoluteUrl(`/${ev.slug || ev.id}`);
        document.title = title;
        setMeta('meta[name="description"]', 'name', 'description', desc);
        setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');
        setCanonical(canonical);
        setMeta('meta[property="og:title"]', 'property', 'og:title', title);
        setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
        setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
        setJsonLd({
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
        return;
      }
    }

    if (view === 'blogs' && selectedBlogId) {
      const post = blogs.find(
        (b) => b.id === selectedBlogId || b.slug === selectedBlogId
      );
      if (post) {
        const title = post.metaTitle || `${post.title} | ${SITE_NAME}`;
        const desc = post.metaDesc || post.excerpt || '';
        const canonical = buildAbsoluteUrl(`/blogs/${post.slug || post.id}`);
        document.title = title;
        setMeta('meta[name="description"]', 'name', 'description', desc);
        setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow');
        setCanonical(canonical);
        setMeta('meta[property="og:title"]', 'property', 'og:title', title);
        setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
        setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
        setJsonLd({
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: desc,
          url: canonical,
          author: { '@type': 'Person', name: post.author?.name || SITE_NAME },
          datePublished: post.publishDate || undefined,
        });
        return;
      }
    }

    const seo = getSeoForRoute(view, category);
    const canonical = buildAbsoluteUrl(seo.path);
    const robotsStr = `${seo.robots?.index ? 'index' : 'noindex'}, ${seo.robots?.follow ? 'follow' : 'nofollow'}`;
    document.title = seo.title;
    setMeta('meta[name="description"]', 'name', 'description', seo.description);
    setMeta('meta[name="robots"]', 'name', 'robots', robotsStr);
    setCanonical(canonical);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.ogTitle || seo.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.ogDescription || seo.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setJsonLd(buildJsonLd(seo));
  }, [blogs, category, events, selectedBlogId, selectedEventId, view]);

  return (
    <AppContext.Provider
      value={{
        view,
        theme,
        toggleTheme,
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
        selectedBlogId,
        pendingCheckoutEventId,
        authModalOpen,
        authMode,
        deleteModalOpen,
        changePasswordModalOpen,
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
        authLoading,
        myBookings,
        bookingsLoading,
        mySupportTickets,
        supportTicketsLoading,
        customTripRequests,
        lastCustomTripReceipt,
        customTripPreviewOpen,
        events,
        blogs,
        testimonials,
        faqTabs,
        faqsByCategory,
        cities,
        cityToState,
        categories,
        moodCards,
        popularSearches,
        blogCategories,
        tripStyles,
        siteInfo,
        catalogLoading,
        eventLoading,
        toasts,
        scrollerRef,
        fetchEventById,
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
        calculateBookingPrice,
        refreshMySupportTickets,
        requestBookingCancellation,
        withdrawCancellationRequest,
        shareEvent,
        onProfileClick,
        openAuthModal,
        closeAuthModal,
        openDeleteModal,
        closeDeleteModal,
        openChangePasswordModal,
        closeChangePasswordModal,
        locationModalOpen,
        openLocationModal,
        closeLocationModal,
        loginUser,
        registerUser,
        forgotPasswordRequest,
        resetPasswordRequest,
        changeUserPassword,
        signInUser,
        signOutUser,
        updateUserProfile,
        deleteUserAccount,
        submitCustomTrip,
        submitSupportTicket,
        subscribeNewsletter,
        unsubscribeNewsletter,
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
