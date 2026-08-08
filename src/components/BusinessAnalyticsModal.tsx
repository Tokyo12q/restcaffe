import React from 'react';
import type { Place, User } from '../types';
import { AppStore } from '../utils/storage';
import { calculateBusinessAnalytics } from '../utils/analytics';
import { X, Eye, MapPin, Heart, Star, TrendingUp, BarChart2 } from 'lucide-react';

interface BusinessAnalyticsModalProps {
  place: Place | null;
  currentUser: User;
  onClose: () => void;
}

export const BusinessAnalyticsModal: React.FC<BusinessAnalyticsModalProps> = ({
  place,
  currentUser,
  onClose,
}) => {
  if (!place) return null;

  const reviews = AppStore.getReviews();
  const favorites = AppStore.getFavorites();
  const stats = calculateBusinessAnalytics(place, reviews, favorites);

  const maxViews = Math.max(...stats.daily_views.map((d) => d.views), 1);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 text-left max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-verified text-[11px]">Basic Analytics</span>
              <span className="text-xs text-slate-400">Last 30 Days</span>
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1">{place.name}</h3>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* 4 Core Analytics KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-800/60 p-3.5 rounded-xl border border-white/5 text-center">
            <Eye size={20} className="mx-auto text-amber-400 mb-1" />
            <span className="text-xl font-extrabold text-white block">{stats.views_30d}</span>
            <span className="text-[11px] text-slate-400">Profile Views</span>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-xl border border-white/5 text-center">
            <MapPin size={20} className="mx-auto text-emerald-400 mb-1" />
            <span className="text-xl font-extrabold text-white block">{stats.maps_clicks}</span>
            <span className="text-[11px] text-slate-400">Google Maps Clicks</span>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-xl border border-white/5 text-center">
            <Heart size={20} className="mx-auto text-rose-400 mb-1" />
            <span className="text-xl font-extrabold text-white block">{stats.total_favorites}</span>
            <span className="text-[11px] text-slate-400">Total Favorites</span>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-xl border border-white/5 text-center">
            <Star size={20} className="mx-auto text-amber-400 fill-amber-400 mb-1" />
            <span className="text-xl font-extrabold text-white block">{stats.avg_rating}</span>
            <span className="text-[11px] text-slate-400">Avg Rating ({stats.review_count})</span>
          </div>
        </div>

        {/* 30-Day Daily Traffic Chart */}
        <div className="mb-6 bg-slate-800/40 p-4 rounded-xl border border-white/5">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <TrendingUp size={16} className="text-amber-400" />
              Daily View Trends (30 Days)
            </h4>
            <span className="text-[11px] text-slate-400">Views & Maps Navigation</span>
          </div>

          <div className="h-32 flex items-end gap-1 pt-4 pb-2 px-1 border-b border-white/10">
            {stats.daily_views.map((d, i) => {
              const heightPercent = Math.max(8, Math.round((d.views / maxViews) * 100));
              return (
                <div
                  key={i}
                  className="flex-1 group relative flex flex-col items-center h-full justify-end"
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-9 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-amber-400 font-mono text-[10px] px-2 py-1 rounded border border-amber-500/30 whitespace-nowrap z-20 pointer-events-none shadow-lg">
                    {d.date}: {d.views} views ({d.clicks} maps)
                  </div>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-sm group-hover:from-amber-400 group-hover:to-amber-300 transition-all"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono">
            <span>30 days ago</span>
            <span>15 days ago</span>
            <span>Today</span>
          </div>
        </div>

        {/* Rating Breakdown Bars */}
        <div className="bg-slate-800/40 p-4 rounded-xl border border-white/5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-3">
            <BarChart2 size={16} className="text-amber-400" />
            Rating Breakdown
          </h4>

          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.rating_breakdown[star] || 0;
              const pct = stats.review_count > 0 ? (count / stats.review_count) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-12 text-slate-400 font-medium flex items-center gap-1">
                    {star} <Star size={12} className="text-amber-400 fill-amber-400 inline" />
                  </span>
                  <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-amber-400 rounded-full"
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-slate-400">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
