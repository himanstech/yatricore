'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { HostBadge } from '@/components/HostBadge/HostBadge';
import { SearchSkeleton } from '@/components/Loaders/Loaders';
import { useApp } from '@/context/AppContext';
import {
  fmtDate,
  getCategoryLabel,
  getFromPrice,
  getPlaceholderImg,
  inr,
} from '@/lib/helpers';
import './SearchView.css';

export function SearchView() {
  const {
    events,
    catalogLoading,
    categories,
    popularSearches,
    search,
    setSearch,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    goBack,
    openDetail,
  } = useApp();

  const resultCats = ['All', ...(categories || [])];
  const inputRef = useRef(null);
  const [catFilter, setCatFilter] = useState('All');

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    try {
      el.setSelectionRange(len, len);
    } catch {}
  }, []);

  const q = search.trim().toLowerCase();

  useEffect(() => {
    if (!q) setCatFilter('All');
  }, [q]);

  const allMatches = useMemo(() => {
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return events
      .map((ev) => {
        const title = (ev.title || '').toLowerCase();
        const haystack = [
          ev.title,
          ev.description,
          ev.category,
          ev.subcategory,
          ev.city,
          ev.venue,
          ...(ev.inclusions || []),
          ...(ev.dayList || []).map((d) => [
            d.title,
            d.desc,
            ...(Array.isArray(d.activities)
              ? d.activities.map((a) => `${a.time || ''} ${a.title || ''} ${a.desc || ''}`)
              : []),
          ].join(' ')),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const matchedAll = tokens.every((t) => haystack.includes(t));
        if (!matchedAll) return null;

        let score = 0;
        if (title.includes(q)) score += 10;
        for (const t of tokens) {
          if (title.includes(t)) score += 4;
          if ((ev.city || '').toLowerCase().includes(t)) score += 3;
          if ((ev.category || '').toLowerCase().includes(t)) score += 2;
        }
        return { ev, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.ev);
  }, [events, q]);

  const matches = useMemo(() => {
    if (catFilter === 'All') return allMatches;
    return allMatches.filter((ev) => ev.category === catFilter);
  }, [allMatches, catFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      addRecentSearch(search);
    }
  };

  const handleSelectChip = (term) => {
    setSearch(term);
    addRecentSearch(term);
    inputRef.current?.focus();
  };

  const handleOpenResult = (ev) => {
    if (search.trim()) {
      addRecentSearch(search);
    }
    openDetail(ev.id);
  };

  const handleClear = () => {
    setSearch('');
    setCatFilter('All');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (search) {
        handleClear();
      } else {
        goBack('home');
      }
    }
  };

  return (
    <div className={`search-page ${!q ? 'search-page--idle' : ''}`}>
      <div className="search-header">
        <form onSubmit={handleSubmit} className="search-header__form">
          <div className="search-header__input-wrap">
            <Search size={15} className="search-header__icon" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search trips, events, cities..."
              aria-label="Search trips, events, cities"
              className="search-header__input"
            />
            {search && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="search-header__clear"
              >
                <X size={14} strokeWidth={2.4} />
              </button>
            )}
          </div>
        </form>
      </div>
      <div className="search-header-spacer" aria-hidden="true" />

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
                        onClick={() => handleSelectChip(term)}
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
                        <X size={11} strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {popularSearches.length > 0 && (
              <div className="search-group">
                <div className="search-group__title">Popular</div>
                <div className="search-chips">
                  {popularSearches.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSelectChip(p)}
                      className="search-popular-chip"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : allMatches.length === 0 ? (
          catalogLoading && events.length === 0 ? (
            <SearchSkeleton />
          ) : (
          <div className="search-empty">
            <div className="search-empty__title">
              No results for &quot;{search}&quot;
            </div>
            <p className="search-empty__sub">
              Try searching for a city, trip name, or activity.
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="search-empty__btn"
            >
              Clear Search
            </button>
          </div>
          )
        ) : (
          <div className="search-results">
            <div className="search-results__bar">
              <div className="search-results__count">
                {matches.length} {matches.length === 1 ? 'result' : 'results'}{' '}
                for &quot;{search.trim()}&quot;
              </div>
              <div className="search-cat-chips no-scrollbar">
                {resultCats.map((cat) => {
                  const count =
                    cat === 'All'
                      ? allMatches.length
                      : allMatches.filter((e) => e.category === cat).length;
                  if (cat !== 'All' && count === 0) return null;
                  const active = catFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`search-cat-chip ${
                        active ? 'search-cat-chip--active' : ''
                      }`}
                    >
                      {cat} <span className="search-cat-chip__count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {matches.map((ev) => {
              const fromPrice = getFromPrice(ev);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => handleOpenResult(ev)}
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
                    <HostBadge ev={ev} variant="surface" />
                    <div className="search-result-card__cat">
                      {getCategoryLabel(ev.category)} · {ev.city}
                    </div>
                    <div className="search-result-card__title">{ev.title}</div>
                    <div className="search-result-card__meta">
                      {fmtDate(ev.startDate)} ·{' '}
                      <span className="search-result-card__price">
                        {inr(fromPrice)} + taxes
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
