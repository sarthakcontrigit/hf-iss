import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend,
  Filler, ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { NEWS_CATEGORIES } from '../services/newsApi';

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend,
  Filler, ArcElement,
);

const CATEGORY_PALETTE = [
  '#6366f1', // space - indigo
  '#d946ef', // cosmic - fuchsia
  '#10b981', // aurora - emerald
  '#f59e0b', // amber
  '#3b82f6', // blue
];

// ─── ISS Speed Chart ─────────────────────────────────────────────────────────
export function ISSSpeedChart({ speedHistory, isDark }) {
  const labels = speedHistory.map((s) => s.time);
  const data = speedHistory.map((s) => s.speed);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'ISS Speed (km/h)',
        data,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.12)',
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: isDark ? '#94a3b8' : '#64748b', font: { size: 12 } },
      },
      tooltip: {
        backgroundColor: isDark ? '#1e293b' : '#fff',
        titleColor: isDark ? '#e2e8f0' : '#1e293b',
        bodyColor: isDark ? '#94a3b8' : '#64748b',
        borderColor: 'rgba(99,102,241,0.3)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y.toFixed(0)} km/h`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        ticks: {
          color: isDark ? '#64748b' : '#94a3b8',
          maxRotation: 45,
          maxTicksLimit: 8,
          font: { size: 10 },
        },
      },
      y: {
        grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
        ticks: {
          color: isDark ? '#64748b' : '#94a3b8',
          font: { size: 10 },
          callback: (v) => `${(v / 1000).toFixed(0)}k`,
        },
      },
    },
  };

  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-4">
        <span>⚡</span> ISS Speed Over Time
        <span className="ml-auto text-xs font-normal text-slate-400">Last 30 readings</span>
      </h3>
      {speedHistory.length < 2 ? (
        <div className="h-52 flex items-center justify-center text-slate-400 text-sm">
          <div className="text-center">
            <div className="text-3xl mb-2">📡</div>
            <p>Collecting speed data…</p>
            <p className="text-xs mt-1">Updates every 15 seconds</p>
          </div>
        </div>
      ) : (
        <div className="h-52">
          <Line data={chartData} options={options} />
        </div>
      )}
    </div>
  );
}

// ─── News Distribution Chart ──────────────────────────────────────────────────
export function NewsDistributionChart({ categoryCounts, activeCategory, setActiveCategory, isDark }) {
  const labels = categoryCounts.map((c) => c.category.charAt(0).toUpperCase() + c.category.slice(1));
  const data = categoryCounts.map((c) => c.count);

  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: CATEGORY_PALETTE.map((c) => c + 'cc'),
        borderColor: CATEGORY_PALETTE,
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: isDark ? '#94a3b8' : '#64748b',
          padding: 16,
          font: { size: 11 },
          boxWidth: 12,
          boxHeight: 12,
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#1e293b' : '#fff',
        titleColor: isDark ? '#e2e8f0' : '#1e293b',
        bodyColor: isDark ? '#94a3b8' : '#64748b',
        borderColor: 'rgba(99,102,241,0.3)',
        borderWidth: 1,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed} articles`,
        },
      },
    },
    onClick: (_, elements) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        setActiveCategory(NEWS_CATEGORIES[idx]);
      }
    },
  };

  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-4">
        <span>🍩</span> News Distribution
        <span className="ml-auto text-xs font-normal text-slate-400">Click to filter</span>
      </h3>
      <div className="h-64 relative">
        <Doughnut data={chartData} options={options} />
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mb-10">
          <span className="text-3xl font-bold gradient-text">
            {data.reduce((a, b) => a + b, 0)}
          </span>
          <span className="text-xs text-slate-400 mt-0.5">Total Articles</span>
        </div>
      </div>
    </div>
  );
}
