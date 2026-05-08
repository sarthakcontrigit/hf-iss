import React from 'react';
import {
  FiRefreshCw, FiMapPin, FiZap, FiNavigation, FiUsers, FiList
} from 'react-icons/fi';
import { formatNumber } from '../utils/helpers';
import ISSMap from './ISSMap';

function StatCard({ icon: Icon, label, value, unit, color = 'space' }) {
  const colorMap = {
    space: 'from-space-500/10 to-space-600/5 border-space-500/20 text-space-600 dark:text-space-400',
    aurora: 'from-aurora-500/10 to-aurora-600/5 border-aurora-500/20 text-aurora-600 dark:text-aurora-400',
    cosmic: 'from-cosmic-500/10 to-cosmic-600/5 border-cosmic-500/20 text-cosmic-600 dark:text-cosmic-400',
    amber: 'from-amber-500/10 to-amber-600/5 border-amber-500/20 text-amber-600 dark:text-amber-400',
  };

  return (
    <div className={`glass-card p-4 bg-gradient-to-br ${colorMap[color]} border`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            {label}
          </p>
          <p className="text-2xl font-bold font-mono text-slate-800 dark:text-white">
            {value}
            {unit && (
              <span className="text-sm font-medium text-slate-400 ml-1">{unit}</span>
            )}
          </p>
        </div>
        <div className={`p-2.5 rounded-xl bg-white/60 dark:bg-slate-800/60`}>
          <Icon className={`text-xl ${colorMap[color].split(' ').find(c => c.startsWith('text-'))}`} />
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <div className="skeleton h-24 w-full" />;
}

export default function ISSTracker({
  position, trajectory, speed, locationName,
  peopleInSpace, loading, error, manualRefresh
}) {
  const issData = position
    ? {
        latitude: position.latitude,
        longitude: position.longitude,
        speed,
        locationName,
      }
    : null;

  return (
    <section id="iss" className="scroll-mt-20">
      {/* Header */}
      <div className="section-header">
        <h2 className="section-title">
          <span className="text-2xl">🛸</span>
          ISS Live Tracker
          <span className="badge-live ml-2">
            <span className="live-dot" /> LIVE
          </span>
        </h2>
        <button
          onClick={manualRefresh}
          disabled={loading}
          className="btn-secondary text-sm"
          aria-label="Refresh ISS position"
        >
          <FiRefreshCw className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-3 p-4 glass-card border border-red-500/30 bg-red-500/5 text-red-400 rounded-2xl">
          <span>⚠️ {error}</span>
          <button onClick={manualRefresh} className="btn-ghost text-sm ml-auto">Retry</button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {loading && !position ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              icon={FiMapPin}
              label="Latitude"
              value={position ? formatNumber(position.latitude, 4) : '—'}
              unit="°"
              color="space"
            />
            <StatCard
              icon={FiNavigation}
              label="Longitude"
              value={position ? formatNumber(position.longitude, 4) : '—'}
              unit="°"
              color="cosmic"
            />
            <StatCard
              icon={FiZap}
              label="Speed"
              value={speed ? formatNumber(speed, 0) : '~27,600'}
              unit="km/h"
              color="aurora"
            />
            <StatCard
              icon={FiList}
              label="Positions Tracked"
              value={trajectory.length}
              unit={`/ 15`}
              color="amber"
            />
          </>
        )}
      </div>

      {/* Location */}
      {locationName && (
        <div className="mb-4 flex items-center gap-2 px-4 py-2.5 glass-card text-sm text-slate-600 dark:text-slate-300">
          <FiMapPin className="text-space-500 flex-shrink-0" />
          <span>Currently over: <span className="font-semibold">{locationName}</span></span>
        </div>
      )}

      {/* Map */}
      <div className="mb-6">
        {loading && !position ? (
          <div className="skeleton h-[420px] w-full" />
        ) : (
          <ISSMap position={position} trajectory={trajectory} />
        )}
      </div>

      {/* People in Space */}
      {peopleInSpace && (
        <div className="glass-card p-5">
          <h3 className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 mb-4">
            <FiUsers className="text-cosmic-500" />
            People in Space Right Now
            <span className="ml-auto badge-info">{peopleInSpace.number} astronauts</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {(peopleInSpace.people || []).map((person, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-3 py-2.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-space-500 to-cosmic-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {person.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-white">{person.name}</p>
                  <p className="text-xs text-slate-400">{person.craft}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
