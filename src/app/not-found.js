import Link from 'next/link';
import { Compass, Home, Search } from 'lucide-react';
import '@/components/views/NotFoundView/NotFoundView.css';

export const metadata = {
  title: '404 — Page Not Found | YatraCore',
};

export default function NotFound() {
  return (
    <main className="notfound-page" aria-labelledby="notfound-heading">
      <div className="notfound-card">
        <div className="notfound-icon" aria-hidden="true">
          <Compass size={26} strokeWidth={2} />
        </div>
        <div className="notfound-code" aria-hidden="true">
          404
        </div>
        <h1 id="notfound-heading" className="notfound-title">
          Page not found
        </h1>
        <p className="notfound-message">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="notfound-actions">
          <Link href="/" className="notfound-btn notfound-btn--primary">
            <Home size={16} strokeWidth={2.2} />
            <span>Explore Home</span>
          </Link>
          <Link href="/search" className="notfound-btn notfound-btn--secondary">
            <Search size={16} strokeWidth={2.2} />
            <span>Search Experiences</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
