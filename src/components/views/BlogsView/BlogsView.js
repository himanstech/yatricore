'use client';

import { useEffect, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { BlogSingleSkeleton, BlogsSkeleton } from '@/components/Loaders/Loaders';
import { SeeMoreButton } from '@/components/SeeMoreButton/SeeMoreButton';
import { ShareButton } from '@/components/ShareButton/ShareButton';
import { SubPageHeader } from '@/components/SubPageHeader/SubPageHeader';
import { useApp } from '@/context/AppContext';
import { fmtDate } from '@/lib/helpers';
import './BlogsView.css';

function formatBlogDate(post) {
  const iso = post?.publishDate || post?.publishedDate || '';
  if (/^\d{4}-\d{2}-\d{2}/.test(iso)) {
    return fmtDate(iso.slice(0, 10));
  }
  return post?.publishedDate || iso;
}

const BLOGS_STEP = 6;

export function BlogsView() {
  const {
    blogs: BLOG_POSTS,
    blogCategories,
    catalogLoading,
    selectedBlogId,
    navigate,
    goBack,
    openDetail,
    openCategoryPage,
  } = useApp();

  const activeCats = new Set(BLOG_POSTS.map((p) => p.category).filter(Boolean));
  const orderedCats = [
    ...(blogCategories || []).filter((c) => activeCats.has(c)),
    ...Array.from(activeCats).filter((c) => !(blogCategories || []).includes(c)),
  ];
  const categoryOptions = ['All Stories', ...orderedCats];

  const mode = selectedBlogId ? 'single' : 'listing';
  const [category, setCategory] = useState('All Stories');
  const [query, setQuery] = useState('');
  const [visiblePosts, setVisiblePosts] = useState(BLOGS_STEP);

  useEffect(() => {
    if (category !== 'All Stories' && !activeCats.has(category)) {
      setCategory('All Stories');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [BLOG_POSTS.length, category]);

  useEffect(() => {
    setVisiblePosts(BLOGS_STEP);
  }, [category, query]);

  const openPost = (postId) => {
    const matched = BLOG_POSTS.find((p) => p.id === postId || p.slug === postId);
    navigate('blogs', { selectedBlogId: matched?.slug || postId });
  };

  const backToListing = () => {
    navigate('blogs', { selectedBlogId: '' });
  };

  const handleTagClick = (tag) => {
    setQuery(tag.replace('#', ''));
    setCategory('All Stories');
    navigate('blogs', { selectedBlogId: '' });
  };

  const handleCta = (block) => {
    if (block.targetEventId) {
      openDetail(block.targetEventId);
    } else if (block.targetCategory) {
      openCategoryPage(block.targetCategory);
    } else {
      openCategoryPage('Group Trips');
    }
  };

  if (mode === 'single') {
    const post =
      BLOG_POSTS.find((p) => p.id === selectedBlogId || p.slug === selectedBlogId) ||
      BLOG_POSTS[0];
    if (!post) {
      return (
        <div className="blog-page">
          <SubPageHeader
            title="Blogs"
            hideHeading
            onBack={backToListing}
            backLabel="Back to Blog"
          />
          {catalogLoading ? (
            <BlogSingleSkeleton />
          ) : (
            <div className="blog-empty">
              <div className="blog-empty__title">Article not found</div>
            </div>
          )}
        </div>
      );
    }
    const related = BLOG_POSTS.filter((p) => p.id !== post.id).slice(0, 2);

    const renderBlock = (block, idx) => {
      if (block.type === 'h2') {
        return (
          <h2 key={idx} className="blog-content__h2">
            {block.text}
          </h2>
        );
      }
      if (block.type === 'p') {
        return (
          <p key={idx} className="blog-content__p">
            {block.text}
          </p>
        );
      }
      if (block.type === 'list') {
        return (
          <ul key={idx} className="blog-content__list">
            {block.items.map((item) => (
              <li key={item} className="blog-content__list-item">
                <span className="blog-content__bullet" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        );
      }
      if (block.type === 'table') {
        return (
          <div key={idx} className="blog-table-wrap">
            <table className="blog-table">
              <thead>
                <tr>
                  {block.headers.map((h) => (
                    <th key={h} className="blog-table__th">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row[0]} className="blog-table__tr">
                    {row.map((cell, i) => (
                      <td
                        key={`${row[0]}-${i}`}
                        className={`blog-table__td ${
                          i === 0 ? 'blog-table__td--lead' : ''
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      if (block.type === 'cta') {
        return (
          <div key={idx} className="blog-cta">
            <div className="blog-cta__text">
              <div className="blog-cta__title">{block.title}</div>
              <div className="blog-cta__sub">{block.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={() => handleCta(block)}
              className="blog-cta__btn"
            >
              {block.buttonLabel}
            </button>
          </div>
        );
      }
      return null;
    };

    return (
      <div className="blog-page">
        <SubPageHeader
          title="Blogs"
          subtitle={post.category}
          hideHeading
          onBack={backToListing}
          backLabel="Back to Blog"
        />

        <article className="blog-single fade-in">
          <header className="blog-single__header">
            <div className="blog-single__eyebrow">
              {post.category}
            </div>
            <h1 className="blog-single__title">{post.title}</h1>
            <p className="blog-single__excerpt">{post.excerpt}</p>
            <div className="blog-single__meta-row">
              <div className="blog-author">
                <div className="blog-author__avatar">
                  {post.author.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={post.author.avatarUrl}
                      alt={post.author.name}
                      className="blog-avatar__img"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        if (e.currentTarget.parentElement) {
                          e.currentTarget.parentElement.textContent = post.author.initials;
                        }
                      }}
                    />
                  ) : (
                    post.author.initials
                  )}
                </div>
                <div className="blog-author__text">
                  <div className="blog-author__name">{post.author.name}</div>
                  <div className="blog-author__date">
                    {formatBlogDate(post)} · {post.readTime}
                  </div>
                </div>
              </div>
              <ShareButton title={post.title} text={post.excerpt} />
            </div>
          </header>

          <div
            className="blog-single__cover"
            style={{ backgroundColor: post.fallbackColor }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.coverAlt}
              className="blog-single__cover-img"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          {post.keyTakeaways?.length > 0 && (
            <section className="blog-takeaways">
              <div className="blog-takeaways__header">
                <span className="blog-takeaways__badge">
                  <Check size={14} strokeWidth={2.5} />
                </span>
                <span>Key Takeaways</span>
              </div>
              <ul className="blog-takeaways__list">
                {post.keyTakeaways.map((tip) => (
                  <li key={tip} className="blog-takeaways__item">
                    <Check
                      size={16}
                      strokeWidth={2.5}
                      className="blog-takeaways__icon"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="blog-content">
            {post.content.map((block, idx) => renderBlock(block, idx))}
          </section>

          <div className="blog-tags">
            {post.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="blog-tag"
              >
                {tag}
              </button>
            ))}
          </div>

          {related.length > 0 && (
            <section className="blog-related">
              <div className="blog-related__header">
                <h3 className="blog-related__title">More from YatraCore Blog</h3>
                <button
                  type="button"
                  onClick={backToListing}
                  className="blog-related__all"
                >
                  View all →
                </button>
              </div>
              <div className="blog-related__grid">
                {related.map((r) => (
                  <article
                    key={r.id}
                    onClick={() => openPost(r.id)}
                    className="blog-related-card"
                  >
                    <div
                      className="blog-related-card__media"
                      style={{ backgroundColor: r.fallbackColor }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.coverImage}
                        alt={r.coverAlt}
                        className="blog-related-card__img"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="blog-related-card__body">
                      <div className="blog-related-card__cat">{r.category}</div>
                      <div className="blog-related-card__title">{r.title}</div>
                      <div className="blog-related-card__meta">
                        {r.readTime} · {formatBlogDate(r)}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const filtered = BLOG_POSTS.filter((p) => {
    const matchCat = category === 'All Stories' || p.category === category;
    const matchSearch =
      !q ||
      `${p.title} ${p.excerpt} ${p.category} ${p.city} ${p.tags.join(' ')}`
        .toLowerCase()
        .includes(q);
    return matchCat && matchSearch;
  });

  const getBlogSortTime = (p) => {
    const raw = p.createdAt || p.publishDate || 0;
    const t = new Date(raw).getTime();
    return Number.isNaN(t) ? 0 : t;
  };
  const sortedFiltered = [...filtered].sort((a, b) => {
    const pubA = String(a.publishDate || '').slice(0, 10);
    const pubB = String(b.publishDate || '').slice(0, 10);
    if (pubA !== pubB) return pubB.localeCompare(pubA);
    return getBlogSortTime(b) - getBlogSortTime(a);
  });

  const featured = sortedFiltered[0] || null;
  const gridPosts = featured ? sortedFiltered.filter((p) => p.id !== featured.id) : [];
  const shownGridCount = Math.min(visiblePosts, gridPosts.length);
  const visibleGridPosts = gridPosts.slice(0, shownGridCount);

  return (
    <div className="blog-page">
      <SubPageHeader
        title="Blogs"
        subtitle="Travel stories, guides & weekend inspiration"
        hideHeading
        onBack={() => goBack('home')}
        backLabel="Back to Explore"
      />

      <div className="blog-listing fade-in">
        <div className="blog-hero">
          <h1 className="blog-hero__title">YatraCore Blog</h1>
          <p className="blog-hero__sub">
            Curated travel stories, guides, and weekend trip inspiration for
            groups &amp; solo travelers
          </p>

          <div className="blog-search-wrap">
            <Search size={15} className="blog-search-icon" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, guides, destinations..."
              className="blog-search-input"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="blog-search-clear"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="blog-cats no-scrollbar">
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`blog-cat-pill ${
                category === cat ? 'blog-cat-pill--active' : ''
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {!filtered.length ? (
          catalogLoading && BLOG_POSTS.length === 0 ? (
            <BlogsSkeleton />
          ) : (
          <div className="blog-empty">
            <div className="blog-empty__title">No articles found</div>
            <p className="blog-empty__sub">
              Try clearing your search or switching to &quot;All Stories&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All Stories');
              }}
              className="blog-empty__btn"
            >
              Reset Filters
            </button>
          </div>
          )
        ) : (
          <>
            {featured && (
              <article
                onClick={() => openPost(featured.id)}
                className="blog-featured"
              >
                <div
                  className="blog-featured__media"
                  style={{ backgroundColor: featured.fallbackColor }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featured.coverImage}
                    alt={featured.coverAlt}
                    className="blog-featured__img"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <div className="blog-featured__body">
                  <div className="blog-featured__eyebrow">
                    Featured · {featured.category}
                  </div>
                  <h2 className="blog-featured__title">{featured.title}</h2>
                  <p className="blog-featured__excerpt">{featured.excerpt}</p>
                  <div className="blog-featured__meta">
                    <span className="blog-featured__avatar">
                      {featured.author.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={featured.author.avatarUrl}
                          alt={featured.author.name}
                          className="blog-avatar__img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.parentElement) {
                              e.currentTarget.parentElement.textContent = featured.author.initials;
                            }
                          }}
                        />
                      ) : (
                        featured.author.initials
                      )}
                    </span>
                    <span className="blog-featured__author">
                      {featured.author.name}
                    </span>
                    <span>·</span>
                    <span>{featured.readTime}</span>
                    <span>·</span>
                    <span>{formatBlogDate(featured)}</span>
                  </div>
                  <div className="blog-featured__cta-wrap">
                    <span className="blog-featured__cta">Read Article →</span>
                  </div>
                </div>
              </article>
            )}

            {visibleGridPosts.length > 0 && (
              <>
                <div className="blog-grid">
                  {visibleGridPosts.map((post) => (
                    <article
                      key={post.id}
                      onClick={() => openPost(post.id)}
                      className="blog-card fade-in"
                    >
                      <div
                        className="blog-card__media"
                        style={{ backgroundColor: post.fallbackColor }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.coverImage}
                          alt={post.coverAlt}
                          className="blog-card__img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="blog-card__body">
                        <div className="blog-card__top">
                          <div className="blog-card__cat">{post.category}</div>
                          <h3 className="blog-card__title">{post.title}</h3>
                          <p className="blog-card__excerpt">{post.excerpt}</p>
                        </div>
                        <div className="blog-card__meta">
                          <span className="blog-card__avatar">
                            {post.author.avatarUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={post.author.avatarUrl}
                                alt={post.author.name}
                                className="blog-avatar__img"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.parentElement) {
                                    e.currentTarget.parentElement.textContent = post.author.initials;
                                  }
                                }}
                              />
                            ) : (
                              post.author.initials
                            )}
                          </span>
                          <span className="blog-card__author">
                            {post.author.name}
                          </span>
                          <span>·</span>
                          <span className="blog-card__read">
                            {formatBlogDate(post)}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <SeeMoreButton
                  shownCount={shownGridCount}
                  totalItems={gridPosts.length}
                  step={BLOGS_STEP}
                  onShowMore={() =>
                    setVisiblePosts((prev) => prev + BLOGS_STEP)
                  }
                  onShowLess={() => setVisiblePosts(BLOGS_STEP)}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
