const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://yatra.himanstech.com';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://yaatricore-backend.onrender.com';

const STATIC_ROUTES = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/group-trips', priority: 0.9, changeFrequency: 'daily' },
  { path: '/group-experiences', priority: 0.9, changeFrequency: 'daily' },
  { path: '/things-to-do', priority: 0.9, changeFrequency: 'daily' },
  { path: '/custom-trip', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/blogs', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/support', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/privacy-policy', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/terms-and-conditions', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/refund-policy', priority: 0.4, changeFrequency: 'yearly' },
];

export default async function sitemap() {
  const now = new Date();
  const entries = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  try {
    const [eventsRes, blogsRes] = await Promise.allSettled([
      fetch(`${API_BASE}/api/events`, { next: { revalidate: 3600 } }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${API_BASE}/api/blogs`, { next: { revalidate: 3600 } }).then((r) =>
        r.ok ? r.json() : null
      ),
    ]);

    if (eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value?.data)) {
      for (const ev of eventsRes.value.data) {
        const slug = ev.slug || ev.id;
        if (!slug) continue;
        entries.push({
          url: `${SITE_URL}/${slug}`,
          lastModified: ev.updatedAt ? new Date(ev.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        });
      }
    }

    if (blogsRes.status === 'fulfilled' && Array.isArray(blogsRes.value?.data)) {
      for (const post of blogsRes.value.data) {
        const slug = post.slug || post.id;
        if (!slug) continue;
        entries.push({
          url: `${SITE_URL}/blogs/${slug}`,
          lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
          changeFrequency: 'monthly',
          priority: 0.6,
        });
      }
    }
  } catch {
    // Return static entries if backend is temporarily unreachable
  }

  return entries;
}
