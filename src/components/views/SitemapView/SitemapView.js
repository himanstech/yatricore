'use client';

import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { getCategoryLabel } from '@/lib/helpers';
import './SitemapView.css';

export function SitemapView() {
  const {
    events,
    blogs,
    categories,
    navigate,
    openCategoryPage,
    openDetail,
    goBack,
  } = useApp();

  const categoryList = categories.length
    ? categories
    : Array.from(new Set(events.map((e) => e.category).filter(Boolean)));

  return (
    <div className="sitemap-page">
      <SubPageHeader
        eyebrow="Directory"
        title="Sitemap"
        subtitle="Browse every page, category, upcoming event, and travel guide on YatraCore."
        onBack={() => goBack('home')}
        backLabel="Back"
      />

      <div className="sitemap-container">
        <div className="sitemap-grid">
          <section className="sitemap-card">
            <h2 className="sitemap-card__title">Explore</h2>
            <ul className="sitemap-card__list">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="sitemap-card__link"
                >
                  Home
                </button>
              </li>
              {categoryList.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => openCategoryPage(cat)}
                    className="sitemap-card__link"
                  >
                    {getCategoryLabel(cat)}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('customTrip')}
                  className="sitemap-card__link"
                >
                  Plan a Custom Trip
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('search')}
                  className="sitemap-card__link"
                >
                  Search Events
                </button>
              </li>
            </ul>
          </section>

          <section className="sitemap-card">
            <h2 className="sitemap-card__title">Company &amp; Policies</h2>
            <ul className="sitemap-card__list">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="sitemap-card__link"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('blogs')}
                  className="sitemap-card__link"
                >
                  Blogs &amp; Guides
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="sitemap-card__link"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('support')}
                  className="sitemap-card__link"
                >
                  Help &amp; Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('privacy')}
                  className="sitemap-card__link"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('terms')}
                  className="sitemap-card__link"
                >
                  Terms and Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('refund')}
                  className="sitemap-card__link"
                >
                  Refund &amp; Cancellation Policy
                </button>
              </li>
            </ul>
          </section>

          {events.length > 0 && (
            <section className="sitemap-card sitemap-card--wide">
              <h2 className="sitemap-card__title">
                Trips &amp; Experiences ({events.length})
              </h2>
              <ul className="sitemap-card__list sitemap-card__list--cols">
                {events.map((ev) => (
                  <li key={ev.id}>
                    <button
                      type="button"
                      onClick={() => openDetail(ev.id)}
                      className="sitemap-card__link"
                    >
                      {ev.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {blogs.length > 0 && (
            <section className="sitemap-card sitemap-card--wide">
              <h2 className="sitemap-card__title">
                Blog Articles ({blogs.length})
              </h2>
              <ul className="sitemap-card__list sitemap-card__list--cols">
                {blogs.map((post) => (
                  <li key={post.id}>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('blogs', { selectedBlogId: post.slug || post.id })
                      }
                      className="sitemap-card__link"
                    >
                      {post.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
