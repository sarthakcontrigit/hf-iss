import React, { useState } from 'react';
import { FiRefreshCw, FiSearch, FiExternalLink, FiCalendar, FiUser, FiDatabase } from 'react-icons/fi';
import { format } from 'date-fns';
import { NEWS_CATEGORIES } from '../services/newsApi';
import { truncate } from '../utils/helpers';

const CATEGORY_COLORS = {
  technology: 'from-blue-500 to-cyan-500',
  science:    'from-purple-500 to-violet-500',
  space:      'from-space-500 to-cosmic-500',
  business:   'from-amber-500 to-orange-500',
  health:     'from-green-500 to-aurora-500',
};

const CATEGORY_ICONS = {
  technology: '💻',
  science:    '🔬',
  space:      '🚀',
  business:   '💼',
  health:     '❤️',
};

function ArticleCard({ article }) {
  const [imgError, setImgError] = useState(false);
  const publishedDate = article.publishedAt
    ? format(new Date(article.publishedAt), 'MMM dd, yyyy')
    : 'Unknown date';

  return (
    <div className="glass-card-hover overflow-hidden group flex flex-col h-full">
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
        {article.urlToImage && !imgError ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            📰
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        {article.source?.name && (
          <span className="absolute bottom-2 left-3 text-xs font-semibold text-white/90 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {article.source.name}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
          {article.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 flex-1">
          {truncate(article.description, 130) || 'No description available.'}
        </p>

        <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
          {article.author && (
            <span className="flex items-center gap-1 truncate max-w-[120px]">
              <FiUser className="flex-shrink-0" />
              {article.author.split(',')[0]}
            </span>
          )}
          <span className="flex items-center gap-1 ml-auto">
            <FiCalendar className="flex-shrink-0" />
            {publishedDate}
          </span>
        </div>

        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary text-xs mt-1 justify-center"
        >
          <FiExternalLink className="text-xs" />
          Read More
        </a>
      </div>
    </div>
  );
}

function ArticleSkeleton() {
  return (
    <div className="glass-card overflow-hidden animate-pulse">
      <div className="skeleton h-44 w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-8 w-full mt-2" />
      </div>
    </div>
  );
}

export default function NewsDashboard({
  activeArticles, categoryCounts, loading, errors,
  activeCategory, setActiveCategory,
  searchQuery, setSearchQuery,
  sortBy, setSortBy,
  refreshCategory, articlesByCategory,
}) {
  const isLoading = loading[activeCategory];
  const hasError = errors[activeCategory];

  return (
    <section id="news" className="scroll-mt-20">
      {/* Header */}
      <div className="section-header flex-wrap gap-3">
        <h2 className="section-title">
          <span className="text-2xl">📰</span>
          News Dashboard
        </h2>
        <button
          onClick={() => refreshCategory(activeCategory)}
          disabled={isLoading}
          className="btn-secondary text-sm"
          aria-label={`Refresh ${activeCategory} news`}
        >
          <FiRefreshCw className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
        {NEWS_CATEGORIES.map((cat) => {
          const count = (articlesByCategory[cat] || []).length;
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? `bg-gradient-to-r ${CATEGORY_COLORS[cat]} text-white shadow-lg`
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              <span className="capitalize">{cat}</span>
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-white/25' : 'bg-slate-200 dark:bg-slate-700'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search & Sort controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass-card rounded-xl text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 border-0 focus:ring-2 focus:ring-space-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <FiDatabase className="text-slate-400 text-sm" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="glass-card px-3 py-2.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 border-0 focus:ring-2 focus:ring-space-500 outline-none cursor-pointer bg-white dark:bg-slate-900"
          >
            <option value="date">Sort by Date</option>
            <option value="source">Sort by Source</option>
          </select>
        </div>
      </div>

      {/* Error state */}
      {hasError && (
        <div className="mb-4 p-4 glass-card border border-red-500/30 bg-red-500/5 text-red-400 rounded-2xl flex items-center justify-between">
          <span>⚠️ {hasError}</span>
          <button onClick={() => refreshCategory(activeCategory)} className="btn-ghost text-sm">Retry</button>
        </div>
      )}

      {/* Article results summary */}
      {!isLoading && (
        <p className="text-xs text-slate-400 mb-4">
          {activeArticles.length} articles in <span className="font-semibold capitalize">{activeCategory}</span>
          {searchQuery && ` matching "${searchQuery}"`}
        </p>
      )}

      {/* Articles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {isLoading && !activeArticles.length
          ? Array.from({ length: 8 }).map((_, i) => <ArticleSkeleton key={i} />)
          : activeArticles.slice(0, 10).map((article, i) => (
              <ArticleCard key={`${activeCategory}-${i}`} article={article} />
            ))}
        {!isLoading && !hasError && activeArticles.length === 0 && (
          <div className="col-span-full text-center py-16 text-slate-400">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-medium">No articles found</p>
            <p className="text-sm mt-1">Try a different search or refresh</p>
          </div>
        )}
      </div>
    </section>
  );
}
