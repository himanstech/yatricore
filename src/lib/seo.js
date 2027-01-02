export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://yatra.himanstech.com'
).replace(/\/+$/, '');

export const SITE_NAME = 'Yatra by HimansTech';
export const DEFAULT_OG_IMAGE = '/og-default.jpg';

const PAGE_SEO = {
  home: {
    path: '/',
    title: 'Yatra — Curated Travel Planning & Bookings | HimansTech',
    description:
      'Plan seamless travel across India with Yatra by HimansTech. Discover destinations, transparent itineraries, and easy booking support.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Yatra — Curated Travel Planning & Bookings',
    ogDescription:
      'Plan seamless travel across India with transparent itineraries and easy booking support.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['Organization', 'WebSite'],
    breadcrumb: 'Home',
  },
  'category:Group Trips': {
    path: '/trips',
    title: 'Group Trips Across India | Yatra by HimansTech',
    description:
      'Join curated group trips across India with like-minded travelers. Handpicked itineraries, verified stays, and hassle-free planning with Yatra.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Group Trips Across India — Yatra',
    ogDescription:
      'Handpicked group itineraries, verified stays, and hassle-free travel planning across India.',
    ogImage: '/og-group-trips.jpg',
    twitterCard: 'summary_large_image',
    schema: ['CollectionPage', 'BreadcrumbList'],
    breadcrumb: 'Group Trips',
  },
  'category:Group Experiences': {
    path: '/experiences',
    title: 'Group Experiences & Workshops | Yatra by HimansTech',
    description:
      'Discover unique group experiences, local meetups, and community-led activities across India. Connect, explore, and book effortlessly on Yatra.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Group Experiences — Yatra by HimansTech',
    ogDescription:
      'Unique group experiences, local meetups, and community-led adventures across India.',
    ogImage: '/og-group-experiences.jpg',
    twitterCard: 'summary_large_image',
    schema: ['CollectionPage', 'BreadcrumbList'],
    breadcrumb: 'Group Experiences',
  },
  'category:Things to Do': {
    path: '/activities',
    title: 'Things to Do & Local Activities | Yatra by HimansTech',
    description:
      'Explore the best things to do, outdoor adventures, and local attractions across India. Find top-rated activities and plan your day with Yatra.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Things to Do Across India — Yatra',
    ogDescription:
      'Top-rated local activities, outdoor adventures, and attractions to book across India.',
    ogImage: '/og-things-to-do.jpg',
    twitterCard: 'summary_large_image',
    schema: ['CollectionPage', 'BreadcrumbList'],
    breadcrumb: 'Things to Do',
  },
  customTrip: {
    path: '/custom-trip',
    title: 'Plan a Custom Trip | Yatra by HimansTech',
    description:
      'Design a personalized itinerary tailored to your budget, dates, and travel style. Request a custom trip plan across India with Yatra by HimansTech.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Plan a Custom Trip — Yatra',
    ogDescription:
      'Get a personalized India itinerary tailored to your budget, dates, and travel style.',
    ogImage: '/og-custom-trip.jpg',
    twitterCard: 'summary_large_image',
    schema: ['Service', 'BreadcrumbList'],
    breadcrumb: 'Custom Trip',
  },
  blogs: {
    path: '/blogs',
    title: 'Travel Guides & Tips | Yatra by HimansTech',
    description:
      'Read practical India travel guides, packing checklists, route ideas, and insider tips from Yatra by HimansTech.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Travel Guides & Tips — Yatra',
    ogDescription: 'Practical India travel guides, routes, and planning tips.',
    ogImage: '/og-blog.jpg',
    twitterCard: 'summary_large_image',
    schema: ['Blog', 'BreadcrumbList'],
    breadcrumb: 'Blog & Guides',
  },
  about: {
    path: '/about',
    title: 'About Us | Yatra by HimansTech',
    description:
      'Learn how Yatra by HimansTech simplifies travel planning with reliable routes, verified stays, and dedicated support across India.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'About Yatra by HimansTech',
    ogDescription:
      'Reliable routes, verified stays, and dedicated travel support across India.',
    ogImage: '/og-about.jpg',
    twitterCard: 'summary_large_image',
    schema: ['AboutPage', 'BreadcrumbList'],
    breadcrumb: 'About Us',
  },
  contact: {
    path: '/contact',
    title: 'Contact Us | Yatra by HimansTech',
    description:
      'Get in touch with Yatra by HimansTech for travel inquiries, booking assistance, partnerships, or customer support.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Contact Yatra by HimansTech',
    ogDescription:
      'Reach our team for travel inquiries, booking help, and partnerships.',
    ogImage: '/og-contact.jpg',
    twitterCard: 'summary_large_image',
    schema: ['ContactPage', 'BreadcrumbList'],
    breadcrumb: 'Contact',
  },
  support: {
    path: '/support',
    title: 'Help & Support | Yatra by HimansTech',
    description:
      'Need help with a booking or payment? Visit the Yatra by HimansTech support center for assistance.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Help & Support — Yatra by HimansTech',
    ogDescription: 'Get help with bookings, payments, and travel plans.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['WebPage', 'BreadcrumbList'],
    breadcrumb: 'Support',
  },
  refund: {
    path: '/refund-policy',
    title: 'Refund & Cancellation Policy | Yatra by HimansTech',
    description:
      'Understand how cancellations, date changes, and refunds work for bookings made on Yatra by HimansTech.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Refund & Cancellation Policy — Yatra',
    ogDescription: 'Details on cancellations, changes, and refunds.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['WebPage', 'BreadcrumbList'],
    breadcrumb: 'Refund & Cancellation Policy',
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy | Yatra by HimansTech',
    description:
      'Read how Yatra by HimansTech collects, uses, and protects your personal information when you use our travel platform.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Privacy Policy — Yatra by HimansTech',
    ogDescription: 'How we collect, use, and protect your personal data.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['WebPage', 'BreadcrumbList'],
    breadcrumb: 'Privacy Policy',
  },
  terms: {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | Yatra by HimansTech',
    description:
      'Review the terms of service, booking guidelines, and user responsibilities for using Yatra by HimansTech.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Terms & Conditions — Yatra by HimansTech',
    ogDescription:
      'Terms of service, booking guidelines, and user responsibilities.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['WebPage', 'BreadcrumbList'],
    breadcrumb: 'Terms & Conditions',
  },
  sitemap: {
    path: '/sitemap',
    title: 'Sitemap | Yatra by HimansTech',
    description:
      'Browse every page, category, upcoming event, and travel guide on Yatra by HimansTech.',
    robots: { index: true, follow: true },
    ogType: 'website',
    ogTitle: 'Sitemap — Yatra by HimansTech',
    ogDescription:
      'Browse every page, trip, experience, and guide on Yatra by HimansTech.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: ['WebPage', 'BreadcrumbList'],
    breadcrumb: 'Sitemap',
  },
  search: {
    path: '/search',
    title: 'Search Destinations & Travel | Yatra by HimansTech',
    description:
      'Search and filter travel options across India on Yatra by HimansTech.',
    robots: { index: false, follow: true },
    ogType: 'website',
    ogTitle: 'Search — Yatra by HimansTech',
    ogDescription: 'Find travel options across India.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary_large_image',
    schema: [],
    breadcrumb: 'Search',
  },
  bookings: {
    path: '/bookings',
    title: 'My Bookings | Yatra by HimansTech',
    description:
      'View, manage, and download tickets or itineraries for all your bookings on Yatra by HimansTech.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'My Bookings — Yatra',
    ogDescription: 'Manage your upcoming and past travel bookings.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'My Bookings',
  },
  checkout: {
    path: '/checkout',
    title: 'Checkout | Yatra by HimansTech',
    description:
      'Complete your booking securely on Yatra by HimansTech. Review details and pay with ease.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'Checkout — Yatra',
    ogDescription: 'Secure booking checkout.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'Checkout',
  },
  profile: {
    path: '/profile',
    title: 'My Account | Yatra by HimansTech',
    description:
      'Update your profile, preferences, and saved traveler details on Yatra by HimansTech.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'My Account — Yatra',
    ogDescription: 'Manage your profile and traveler details.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'My Account',
  },
  editProfile: {
    path: '/profile/edit',
    title: 'Edit Profile | Yatra by HimansTech',
    description:
      'Update your profile, preferences, and saved traveler details on Yatra by HimansTech.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'Edit Profile — Yatra',
    ogDescription: 'Update your account details.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'Edit Profile',
  },
  accountSettings: {
    path: '/account-settings',
    title: 'Account Settings | Yatra by HimansTech',
    description: 'Manage your Yatra by HimansTech account settings.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'Account Settings — Yatra',
    ogDescription: 'Manage your account settings.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'Account Settings',
  },
  changePassword: {
    path: '/change-password',
    title: 'Change Password | Yatra by HimansTech',
    description: 'Update your Yatra by HimansTech account password securely.',
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'Change Password — Yatra',
    ogDescription: 'Update your password securely.',
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: 'Change Password',
  },
  notFound: {
    path: '/404',
    title: '404 — Page Not Found | Yatra by HimansTech',
    description:
      "The page you're looking for doesn't exist or may have been moved.",
    robots: { index: false, follow: false },
    ogType: 'website',
    ogTitle: 'Page Not Found — Yatra',
    ogDescription: "The page you're looking for doesn't exist.",
    ogImage: '/og-default.jpg',
    twitterCard: 'summary',
    schema: [],
    breadcrumb: '404',
  },
};

export function getSeoForRoute(view, category = 'All') {
  if (view === 'category') {
    const key = `category:${category}`;
    if (PAGE_SEO[key]) return PAGE_SEO[key];
    return PAGE_SEO['category:Group Trips'];
  }
  return PAGE_SEO[view] || PAGE_SEO.home;
}

export function buildAbsoluteUrl(path = '/') {
  if (!path) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildJsonLd(seo) {
  const entry = seo || PAGE_SEO.home;
  const canonical = buildAbsoluteUrl(entry.path);
  const types = Array.isArray(entry.schema) ? entry.schema : [];
  if (!types.length) return null;

  const graph = [];
  for (const type of types) {
    if (type === 'Organization') {
      graph.push({
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: buildAbsoluteUrl('/icon.png'),
      });
    } else if (type === 'WebSite') {
      graph.push({
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      });
    } else if (type === 'BreadcrumbList') {
      const items = [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
      ];
      if (entry.path !== '/') {
        items.push({
          '@type': 'ListItem',
          position: 2,
          name: entry.breadcrumb || entry.title,
          item: canonical,
        });
      }
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: items,
      });
    } else if (type === 'Service') {
      graph.push({
        '@type': 'Service',
        name: entry.ogTitle || entry.title,
        description: entry.description,
        provider: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
        areaServed: 'India',
        url: canonical,
      });
    } else {
      graph.push({
        '@type': type,
        name: entry.ogTitle || entry.title,
        description: entry.description,
        url: canonical,
      });
    }
  }

  return graph.length === 1
    ? { '@context': 'https://schema.org', ...graph[0] }
    : { '@context': 'https://schema.org', '@graph': graph };
}

export function buildNextMetadata(seo) {
  const entry = seo || PAGE_SEO.home;
  const canonical = buildAbsoluteUrl(entry.path);
  const ogImg = buildAbsoluteUrl(entry.ogImage || DEFAULT_OG_IMAGE);
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical },
    robots: entry.robots,
    openGraph: {
      type: entry.ogType || 'website',
      title: entry.ogTitle || entry.title,
      description: entry.ogDescription || entry.description,
      url: canonical,
      siteName: SITE_NAME,
      images: [{ url: ogImg, width: 1200, height: 630, alt: entry.ogTitle || entry.title }],
    },
    twitter: {
      card: entry.twitterCard || 'summary_large_image',
      title: entry.ogTitle || entry.title,
      description: entry.ogDescription || entry.description,
      images: [ogImg],
    },
  };
}
