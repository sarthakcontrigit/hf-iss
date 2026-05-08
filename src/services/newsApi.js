import axios from 'axios';
import { readCache, writeCache } from '../utils/cache';

// Trim to handle any accidental whitespace in the .env value
const NEWS_API_KEY = (import.meta.env.VITE_NEWS_API_KEY || '').trim();
const NEWS_BASE = 'https://newsapi.org/v2';

export const NEWS_CATEGORIES = ['technology', 'science', 'space', 'business', 'health'];

const CATEGORY_QUERIES = {
  technology: 'technology',
  science: 'science',
  space: 'space OR NASA OR ISS OR satellite',
  business: 'business',
  health: 'health',
};

/**
 * Fetch news articles for a category.
 * Uses localStorage cache (15 min TTL).
 * @param {string} category
 * @param {boolean} forceRefresh
 * @returns {Promise<Array>}
 */
export async function fetchNewsByCategory(category, forceRefresh = false) {
  const cacheKey = `news_${category}`;

  if (!forceRefresh) {
    const cached = readCache(cacheKey, 15 * 60 * 1000);
    if (cached) return cached;
  }

  // Primary: NewsAPI.org
  try {
    const res = await axios.get(`${NEWS_BASE}/everything`, {
      params: {
        q: CATEGORY_QUERIES[category] || category,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 10,
        apiKey: NEWS_API_KEY,
      },
    });
    const articles = (res.data.articles || []).filter(
      (a) => a.title && a.title !== '[Removed]',
    );
    writeCache(cacheKey, articles);
    return articles;
  } catch (primaryError) {
    // Fallback: GNews API (no key needed for limited usage)
    try {
      const fallback = await axios.get('https://gnews.io/api/v4/search', {
        params: {
          q: CATEGORY_QUERIES[category] || category,
          lang: 'en',
          max: 10,
          token: import.meta.env.VITE_GNEWS_TOKEN || '',
        },
      });
      const articles = (fallback.data.articles || []).map((a) => ({
        title: a.title,
        description: a.description,
        url: a.url,
        urlToImage: a.image,
        publishedAt: a.publishedAt,
        source: { name: a.source?.name || 'GNews' },
        author: a.source?.name || null,
      }));
      writeCache(cacheKey, articles);
      return articles;
    } catch {
      // Return demo data so the UI still renders
      return getDemoArticles(category);
    }
  }
}

function getDemoArticles(category) {
  return Array.from({ length: 5 }, (_, i) => ({
    title: `${category.charAt(0).toUpperCase() + category.slice(1)} News — Article ${i + 1}`,
    description: `This is a demo article for the ${category} category. Configure your VITE_NEWS_API_KEY to load real articles.`,
    url: '#',
    urlToImage: `https://picsum.photos/seed/${category}${i}/600/400`,
    publishedAt: new Date(Date.now() - i * 3600000).toISOString(),
    source: { name: 'Demo Source' },
    author: 'Demo Author',
  }));
}
