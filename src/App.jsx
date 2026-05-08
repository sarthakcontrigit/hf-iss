import React from 'react';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import { useTheme } from './hooks/useTheme';
import { useChat } from './hooks/useChat';

import Navbar from './components/Navbar';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import ChartsSection from './components/ChartsSection';
import Chatbot from './components/Chatbot';

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  // ISS data
  const {
    position, trajectory, speed, speedHistory,
    locationName, peopleInSpace, loading: issLoading,
    error: issError, manualRefresh,
  } = useISS();

  // News data
  const {
    activeArticles, categoryCounts, loading: newsLoading,
    errors: newsErrors, activeCategory, setActiveCategory,
    searchQuery, setSearchQuery, sortBy, setSortBy,
    refreshCategory, articlesByCategory, allArticles,
  } = useNews();

  // Chat context (restricted to dashboard data)
  const dashboardContext = {
    issData: position
      ? { ...position, speed, locationName }
      : null,
    newsData: allArticles,
    peopleData: peopleInSpace,
  };

  const { messages, isOpen, isTyping, sendMessage, clearChat, toggleChat } =
    useChat(dashboardContext);

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-gray-950 transition-colors duration-300 bg-grid dark:bg-grid-dark`}>
      {/* Ambient background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-space-500/5 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[400px] h-[400px] rounded-full bg-cosmic-500/5 blur-3xl" />
        <div className="absolute -bottom-20 right-1/3 w-[500px] h-[500px] rounded-full bg-aurora-500/5 blur-3xl" />
      </div>

      <Navbar isDark={isDark} toggleTheme={toggleTheme} />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 space-y-16">
        {/* Hero Banner */}
        <div className="text-center py-8 space-y-4 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-card text-sm text-slate-500 dark:text-slate-400 mb-2">
            <span className="live-dot" />
            Live data · Updated every 15 seconds
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black gradient-text leading-tight">
            PocketWise Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Track the ISS in real-time, explore breaking news, and chat with an
            AI assistant — all powered by live data.
          </p>
        </div>

        {/* Part 1: ISS Tracker */}
        <ISSTracker
          position={position}
          trajectory={trajectory}
          speed={speed}
          locationName={locationName}
          peopleInSpace={peopleInSpace}
          loading={issLoading}
          error={issError}
          manualRefresh={manualRefresh}
        />

        {/* Part 2: News Dashboard */}
        <NewsDashboard
          activeArticles={activeArticles}
          categoryCounts={categoryCounts}
          loading={newsLoading}
          errors={newsErrors}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          sortBy={sortBy}
          setSortBy={setSortBy}
          refreshCategory={refreshCategory}
          articlesByCategory={articlesByCategory}
        />

        {/* Part 4: Charts & Visualizations */}
        <ChartsSection
          speedHistory={speedHistory}
          categoryCounts={categoryCounts}
          position={position}
          trajectory={trajectory}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          isDark={isDark}
        />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800 py-6 px-4 text-center">
        <p className="text-sm text-slate-400">
          Built with ⚡ React + Vite · ISS data from{' '}
          <a href="http://open-notify.org" className="text-space-400 hover:underline" target="_blank" rel="noopener noreferrer">
            Open-Notify
          </a>{' '}
          · AI by Mistral-7B via Hugging Face
        </p>
      </footer>

      {/* Part 3: AI Chatbot (floating) */}
      <Chatbot
        messages={messages}
        isOpen={isOpen}
        isTyping={isTyping}
        sendMessage={sendMessage}
        clearChat={clearChat}
        toggleChat={toggleChat}
      />
    </div>
  );
}
