'use client';

import { Compass, Home, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import './NotFoundView.css';

export function NotFoundView({
  title = 'Page not found',
  message = "The page you're looking for doesn't exist or may have been moved.",
}) {
  const { navigate } = useApp();

  return (
    <section className="notfound-page" aria-labelledby="notfound-heading">
      <div className="notfound-card fade-in">
        <div className="notfound-icon" aria-hidden="true">
          <Compass size={26} strokeWidth={2} />
        </div>
        <div className="notfound-code" aria-hidden="true">
          404
        </div>
        <h1 id="notfound-heading" className="notfound-title">
          {title}
        </h1>
        <p className="notfound-message">{message}</p>
        <div className="notfound-actions">
          <button
            type="button"
            className="notfound-btn notfound-btn--primary"
            onClick={() => navigate('home')}
          >
            <Home size={16} strokeWidth={2.2} />
            <span>Explore Home</span>
          </button>
          <button
            type="button"
            className="notfound-btn notfound-btn--secondary"
            onClick={() => navigate('search')}
          >
            <Search size={16} strokeWidth={2.2} />
            <span>Search Experiences</span>
          </button>
        </div>
      </div>
    </section>
  );
}
