const SMALL_WORDS = new Set(['to', 'and', 'of', 'in', 'for', 'the', 'a', 'an', 'on']);

export function toSlug(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CATEGORY_SLUG_MAP = {
  'Group Trips': 'trips',
  'Group Experiences': 'experiences',
  'Things to Do': 'activities',
};

const SLUG_TO_CATEGORY = {
  trips: 'Group Trips',
  experiences: 'Group Experiences',
  activities: 'Things to Do',
  // Legacy aliases so old links keep working and canonicalize cleanly
  'group-trips': 'Group Trips',
  'group-experiences': 'Group Experiences',
  'things-to-do': 'Things to Do',
};

export function categorySlug(category = '') {
  if (!category || category === 'All') return '';
  return CATEGORY_SLUG_MAP[category] || toSlug(category);
}

export function categoryFromSlug(slug, categories = []) {
  if (!slug) return 'All';
  const target = toSlug(slug);
  if (!target || target === 'all') return 'All';

  if (SLUG_TO_CATEGORY[target]) return SLUG_TO_CATEGORY[target];

  if (Array.isArray(categories) && categories.length) {
    const matched = categories.find((c) => toSlug(c) === target);
    if (matched) return matched;
  }

  return target
    .split('-')
    .filter(Boolean)
    .map((word, idx) =>
      idx > 0 && SMALL_WORDS.has(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

const STATIC_VIEW_PATHS = {
  home: '/',
  search: '/search',
  customTrip: '/custom-trip',
  about: '/about',
  contact: '/contact',
  support: '/support',
  profile: '/profile',
  editProfile: '/profile/edit',
  bookings: '/bookings',
  accountSettings: '/account-settings',
  changePassword: '/change-password',
  privacy: '/privacy-policy',
  terms: '/terms-and-conditions',
  refund: '/refund-policy',
  sitemap: '/sitemap',
};

const PATH_TO_VIEW = Object.fromEntries(
  Object.entries(STATIC_VIEW_PATHS).map(([view, path]) => [path, view])
);

export function findEventByKey(events = [], key) {
  if (!key) return null;
  return events.find((e) => e.id === key || e.slug === key) || null;
}

export function findBlogByKey(blogs = [], key) {
  if (!key) return null;
  return blogs.find((b) => b.id === key || b.slug === key) || null;
}

export function isCategorySlug(slug, categories = []) {
  const target = toSlug(slug);
  if (!target) return false;
  if (SLUG_TO_CATEGORY[target]) return true;
  if (Array.isArray(categories) && categories.length) {
    return categories.some((c) => toSlug(c) === target);
  }
  return false;
}

export function buildPath(navState, { events = [], blogs = [] } = {}) {
  if (!navState || !navState.view || navState.view === 'home') return '/';

  if (navState.view === 'category') {
    const cat = navState.category;
    if (!cat || cat === 'All') return '/category';
    return `/${categorySlug(cat)}`;
  }

  if (navState.view === 'detail') {
    const ev = findEventByKey(events, navState.selectedEventId);
    const key = ev?.slug || navState.selectedEventId;
    return key ? `/${encodeURIComponent(key)}` : '/';
  }

  if (navState.view === 'checkout') {
    const ev = findEventByKey(events, navState.selectedEventId);
    const key = ev?.slug || navState.selectedEventId;
    return key ? `/checkout/${encodeURIComponent(key)}` : '/';
  }

  if (navState.view === 'blogs') {
    const post = findBlogByKey(blogs, navState.selectedBlogId);
    const key = post?.slug || navState.selectedBlogId;
    return key ? `/blogs/${encodeURIComponent(key)}` : '/blogs';
  }

  if (navState.view === 'notFound') {
    return typeof window !== 'undefined' ? window.location.pathname : '/404';
  }

  return STATIC_VIEW_PATHS[navState.view] || '/';
}

function getParam(searchParams, key) {
  if (!searchParams) return '';
  if (typeof searchParams.get === 'function') {
    return searchParams.get(key) || '';
  }
  const val = searchParams[key];
  return typeof val === 'string' ? val : '';
}

export function parseRoute(pathname = '/', searchParams = null, categories = []) {
  const cleanPath =
    (pathname || '/').replace(/\/+$/, '') || '/';

  // Legacy query-param fallback (e.g. /?view=category&cat=Things+to+Do)
  const legacyView = getParam(searchParams, 'view');
  if (cleanPath === '/' && legacyView) {
    const cat = getParam(searchParams, 'cat') || 'All';
    const id = getParam(searchParams, 'id') || '';
    const post = getParam(searchParams, 'post') || '';
    return {
      view: legacyView,
      category: cat,
      selectedEventId: id,
      selectedBlogId: post,
    };
  }

  if (PATH_TO_VIEW[cleanPath]) {
    return {
      view: PATH_TO_VIEW[cleanPath],
      category: 'All',
      selectedEventId: '',
      selectedBlogId: '',
    };
  }

  const parts = cleanPath.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });

  if (parts[0] === 'category') {
    return {
      view: 'category',
      category: parts[1] ? categoryFromSlug(parts[1], categories) : 'All',
      selectedEventId: '',
      selectedBlogId: '',
    };
  }

  if (parts[0] === 'events' && parts[1]) {
    return {
      view: 'detail',
      category: 'All',
      selectedEventId: parts[1],
      selectedBlogId: '',
    };
  }

  if (parts[0] === 'checkout' && parts[1]) {
    return {
      view: 'checkout',
      category: 'All',
      selectedEventId: parts[1],
      selectedBlogId: '',
    };
  }

  if (parts[0] === 'blogs') {
    return {
      view: 'blogs',
      category: 'All',
      selectedEventId: '',
      selectedBlogId: parts[1] || '',
    };
  }

  if (parts.length === 1 && parts[0]) {
    if (isCategorySlug(parts[0], categories)) {
      return {
        view: 'category',
        category: categoryFromSlug(parts[0], categories),
        selectedEventId: '',
        selectedBlogId: '',
      };
    }
    return {
      view: 'detail',
      category: 'All',
      selectedEventId: parts[0],
      selectedBlogId: '',
    };
  }

  return {
    view: 'notFound',
    category: 'All',
    selectedEventId: '',
    selectedBlogId: '',
  };
}
