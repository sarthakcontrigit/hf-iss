import React from 'react';
import { ISSSpeedChart, NewsDistributionChart } from './Charts';
import ISSMap from './ISSMap';

export default function ChartsSection({
  speedHistory, categoryCounts, position, trajectory,
  activeCategory, setActiveCategory, isDark,
}) {
  return (
    <section id="charts" className="scroll-mt-20">
      <div className="section-header">
        <h2 className="section-title">
          <span className="text-2xl">📊</span>
          Data Visualizations
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* ISS Speed Chart */}
        <ISSSpeedChart speedHistory={speedHistory} isDark={isDark} />

        {/* News Distribution */}
        <NewsDistributionChart
          categoryCounts={categoryCounts}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          isDark={isDark}
        />
      </div>

      {/* ISS Map repeated in Charts section for visibility */}
      <div className="glass-card p-5">
        <h3 className="section-title mb-4">
          <span>🗺️</span> ISS Live Map — Detailed View
          <span className="ml-auto text-xs font-normal text-slate-400">
            {trajectory.length} position{trajectory.length !== 1 ? 's' : ''} tracked
          </span>
        </h3>
        <ISSMap position={position} trajectory={trajectory} />
      </div>
    </section>
  );
}
