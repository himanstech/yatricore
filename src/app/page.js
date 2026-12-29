import { AppShell } from '@/components/AppShell/AppShell';
import { AppProvider } from '@/context/AppContext';

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const rawView = typeof params?.view === 'string' ? params.view : 'home';
  const rawCat = typeof params?.cat === 'string' ? params.cat : 'All';
  const rawId = typeof params?.id === 'string' ? params.id : '';
  const rawPost = typeof params?.post === 'string' ? params.post : '';

  return (
    <AppProvider
      initialView={rawView}
      initialCategory={rawCat}
      initialEventId={rawId}
      initialBlogId={rawPost}
    >
      <AppShell />
    </AppProvider>
  );
}
