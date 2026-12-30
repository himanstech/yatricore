import { AppShell } from '@/components/AppShell/AppShell';
import { AppProvider } from '@/context/AppContext';
import { parseRoute } from '@/lib/routes';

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
