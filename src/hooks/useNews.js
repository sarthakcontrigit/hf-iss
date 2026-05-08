import { useState, useEffect, useCallback } from 'react';
import { fetchNewsByCategory, NEWS_CATEGORIES } from '../services/newsApi';
import { clearCache } from '../utils/cache';
import toast from 'react-hot-toast';

export function useNews() {
  const [articlesByCategory, setArticlesByCategory] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const [activeCategory, setActiveCategory] = useState(NEWS_CATEGORIES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'source'

  const fetchCategory = useCallback(async (category, forceRefresh = false) => {
    setLoading((prev) => ({ ...prev, [category]: true }));
    setErrors((prev) => ({ ...prev, [category]: null }));

    try {
      const articles = await fetchNewsByCategory(category, forceRefresh);
      setArticlesByCategory((prev) => ({ ...prev, [category]: articles }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, [category]: err.message }));
      toast.error(`Failed to load ${category} news`);
    } finally {
      setLoading((prev) => ({ ...prev, [category]: false }));
    }
  }, []);

  const refreshCategory = useCallback(
    (category) => {
      clearCache(`news_${category}`);
      fetchCategory(category, true);
      toast.success(`Refreshing ${category} news…`);
    },
    [fetchCategory],
  );

  // Initial load of all categories
  useEffect(() => {
    NEWS_CATEGORIES.forEach((cat) => fetchCategory(cat));
  }, [fetchCategory]);

  // Derived: filtered + sorted articles for active category
  const activeArticles = (() => {
    const articles = articlesByCategory[activeCategory] || [];
    let filtered = articles;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = articles.filter(
        (a) =>
          a.title?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.source?.name?.toLowerCase().includes(q),
      );
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.publishedAt) - new Date(a.publishedAt);
      }
      if (sortBy === 'source') {
        return (a.source?.name || '').localeCompare(b.source?.name || '');
      }
      return 0;
    });
  })();

  // All articles flat list for chatbot context
  const allArticles = Object.values(articlesByCategory).flat();

  // Category counts for pie chart
  const categoryCounts = NEWS_CATEGORIES.map((cat) => ({
    category: cat,
    count: (articlesByCategory[cat] || []).length,
  }));

  return {
    articlesByCategory,
    activeArticles,
    allArticles,
    categoryCounts,
    loading,
    errors,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    refreshCategory,
  };
}
