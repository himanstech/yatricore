import { AppShell } from '@/components/AppShell/AppShell';
import { AppProvider } from '@/context/AppContext';
import { parseRoute } from '@/lib/routes';
import { buildAbsoluteUrl, buildNextMetadata, getSeoForRoute, SITE_NAME } from '@/lib/seo';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'https://yaatricore-backend.onrender.com'
).replace(/\/+$/, '');

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const slugParts = Array.isArray(resolvedParams?.slug) ? resolvedParams.slug : [];
  const pathname = slugParts.length ? `/${slugParts.join('/')}` : '/';
  const route = parseRoute(pathname, resolvedSearch);

  if (route.view === 'detail' && route.selectedEventId) {
    try {
      const res = await fetch(
        `${API_BASE}/api/events/${encodeURIComponent(route.selectedEventId)}`,
        { next: { revalidate: 300 } }
      );
      if (res.ok) {
        const json = await res.json();
        const ev = json?.data;
        if (ev?.title) {
          const title = ev.seoTitle || `${ev.title} | ${SITE_NAME}`;
          const description =
            ev.seoDesc || ev.description || getSeoForRoute('home').description;
          const slug = ev.slug || route.selectedEventId;
          const image = ev.coverImage || ev.image || '/og-default.jpg';
          return buildNextMetadata({
            path: `/${slug}`,
            title,
            description,
            robots: { index: true, follow: true },
            ogType: 'website',
            ogTitle: title,
            ogDescription: description,
            ogImage: buildAbsoluteUrl(image),
            twitterCard: 'summary_large_image',
          });
        }
      } else if (res.status === 404) {
        return buildNextMetadata(getSeoForRoute('notFound'));
      }
    } catch {
      // Fall through to default metadata
    }
  }

  if (route.view === 'blogs' && route.selectedBlogId) {
    try {
      const res = await fetch(
        `${API_BASE}/api/blogs/${encodeURIComponent(route.selectedBlogId)}`,
        { next: { revalidate: 300 } }
      );
      if (res.ok) {
        const json = await res.json();
        const post = json?.data;
        if (post?.title) {
          const title = post.metaTitle || `${post.title} | ${SITE_NAME}`;
          const description =
            post.metaDesc || post.excerpt || getSeoForRoute('blogs').description;
          const slug = post.slug || route.selectedBlogId;
          const image = post.coverImage || '/og-blog.jpg';
          return buildNextMetadata({
            path: `/blogs/${slug}`,
            title,
            description,
            robots: { index: true, follow: true },
            ogType: 'article',
            ogTitle: title,
            ogDescription: description,
            ogImage: buildAbsoluteUrl(image),
            twitterCard: 'summary_large_image',
          });
        }
      }
    } catch {
      // Fall through to listing metadata
    }
  }

  return buildNextMetadata(getSeoForRoute(route.view, route.category));
}

export default async function CatchAllPage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const slugParts = Array.isArray(resolvedParams?.slug) ? resolvedParams.slug : [];
  const pathname = slugParts.length ? `/${slugParts.join('/')}` : '/';

  const route = parseRoute(pathname, resolvedSearch);

  return (
    <AppProvider
      initialView={route.view}
      initialCategory={route.category}
      initialEventId={route.selectedEventId}
      initialBlogId={route.selectedBlogId}
    >
      <AppShell />
    </AppProvider>
  );
}
