'use client';

import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { POPULAR_SEARCHES } from '@/lib/data';
import { fmtDate, getFromPrice, getPlaceholderImg, inr } from '@/lib/helpers';
import './SearchView.css';

export function SearchView() {
  const {
    events,
    search,
    setSearch,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    navigate,
    openDetail,
  } = useApp();

  const q = search.trim().toLowerCase();
  const matches = q
    ? events.filter((ev) =>
        `${ev.title} ${ev.description} ${ev.category} ${ev.subcategory} ${ev.city} ${ev.venue || ''}`
          .toLowerCase()
          .includes(q)
      )
    : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    addRecentSearch(search);
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <form onSubmit={handleSubmit} className="search-header__form">
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="Back"
            className="search-header__back"
          >
            <ChevronLeft size={16} strokeWidth={2.5} />
          </button>
          <div className="search-header__input-wrap">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trips, events, cities..."
              className="search-header__input"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="search-header__clear"
              >
                ✕
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="search-body">
        {!q ? (
          <div className="search-suggestions">
            {recentSearches.length > 0 && (
              <div className="search-group">
                <div className="search-group__header">
                  <span className="search-group__title">Recent Searches</span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="search-group__clear"
                  >
                    Clear all
                  </button>
                </div>
                <div className="search-chips">
                  {recentSearches.map((term) => (
                    <div key={term} className="search-recent-chip">
                      <button
                        type="button"
                        onClick={() => setSearch(term)}
                        className="search-recent-chip__text"
                      >
                        {term}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecentSearch(term)}
                        aria-label={`Remove ${term}`}
                        className="search-recent-chip__remove"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="search-group">
              <div className="search-group__title">Popular</div>
              <div className="search-chips">
                {POPULAR_SEARCHES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSearch(p)}
                    className="search-popular-chip"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : matches.length === 0 ? (
          <div className="search-empty">
            <div className="search-empty__title">
              No results for &quot;{search}&quot;
            </div>
            <p className="search-empty__sub">
              Try searching for a city, trip name, or activity.
            </p>
          </div>
        ) : (
          <div className="search-results">
            <div className="search-results__count">
              {matches.length} {matches.length === 1 ? 'result' : 'results'}{' '}
              found
            </div>
            {matches.map((ev) => {
              const fromPrice = getFromPrice(ev);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => openDetail(ev.id)}
                  className="search-result-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="search-result-card__img"
                    onError={(e) => {
                      e.currentTarget.src = getPlaceholderImg('YC', '200x200');
                    }}
                  />
                  <div className="search-result-card__info">
                    <div className="search-result-card__cat">
                      {ev.category} · {ev.city}
                    </div>
                    <div className="search-result-card__title">{ev.title}</div>
                    <div className="search-result-card__meta">
                      {fmtDate(ev.startDate)} ·{' '}
                      <span className="search-result-card__price">
                        {inr(fromPrice)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
