import React from 'react';
import {
  FiSun, FiMoon, FiRadio, FiMenu, FiX
} from 'react-icons/fi';
import { useState } from 'react';

const NAV_LINKS = [
  { id: 'iss', label: 'ISS Tracker' },
  { id: 'news', label: 'News' },
  { id: 'charts', label: 'Charts' },
];

export default function Navbar({ isDark, toggleTheme }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <nav className="fixed top-0 inset-x-0 z-50 glass-card border-b border-white/20 dark:border-slate-700/50 rounded-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-space-500 to-cosmic-500 flex items-center justify-center shadow-lg shadow-space-500/30">
              <FiRadio className="text-white text-lg" />
            </div>
            <div>
              <span className="font-bold text-lg gradient-text">PocketWise</span>
              <span className="hidden sm:block text-xs text-slate-400 -mt-0.5">Space & News Dashboard</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="btn-ghost text-sm font-medium"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div className="badge-live hidden sm:inline-flex">
              <span className="live-dot" />
              LIVE
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="btn-ghost p-2 rounded-xl"
            >
              {isDark ? (
                <FiSun className="text-amber-400 text-lg" />
              ) : (
                <FiMoon className="text-slate-600 text-lg" />
              )}
            </button>

            <button
              className="md:hidden btn-ghost p-2 rounded-xl"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Menu"
            >
              {mobileOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/20 dark:border-slate-700/50 px-4 py-3 flex flex-col gap-1 animate-fade-in">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-space-50 dark:hover:bg-space-950 transition-colors"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
