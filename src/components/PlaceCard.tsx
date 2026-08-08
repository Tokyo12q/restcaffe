import React from 'react';
import type { Place, Category, User } from '../types';
import { getPlaceOpenStatus } from '../utils/timezone';
import { Star, MapPin, Heart, CheckCircle2, Clock } from 'lucide-react';
import { AppStore } from '../utils/storage';

interface PlaceCardProps {
  place: Place;
  categories: Category[];
  currentUser: User;
  isFavorite: boolean;
  onSelect: (place: Place) => void;
  onRequireAuth: (action: string) => void;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  categories,
  currentUser,
  isFavorite,
  onSelect,
  onRequireAuth,
}) => {
  const category = categories.find((c) => c.id === place.category_id);
  const subcategory = categories.find((c) => c.id === place.subcategory_id);
  const openStatus = getPlaceOpenStatus(place.hours, place.timezone);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentUser.role === 'guest') {
      onRequireAuth('favorite places');
      return;
    }
    AppStore.toggleFavorite(currentUser.id, place.id);
  };

  return (
    <div
      onClick={() => onSelect(place)}
      className="glass-card overflow-hidden cursor-pointer group relative flex flex-col h-full rounded-2xl border border-white/10 hover:border-amber-500/40 transition-all duration-300 shadow-lg hover:shadow-2xl"
    >
      {/* Cover Image Header */}
      <div className="relative h-48 w-full bg-slate-950 overflow-hidden">
        <img
          src={place.cover_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out opacity-90"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

        {/* Top Badges Floating Layer */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10">
          <span
            className={`badge ${
              openStatus.isOpen ? 'badge-open' : 'badge-closed'
            } backdrop-blur-md shadow-lg text-[11px]`}
          >
            {openStatus.isOpen && <span className="pulse-dot mr-1" />}
            <Clock size={12} className="mr-1 inline" />
            {openStatus.statusText}
          </span>

          <button
            onClick={handleFavoriteClick}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
              isFavorite
                ? 'bg-rose-500/40 border-rose-500/60 text-rose-400 scale-110 shadow-lg shadow-rose-500/30'
                : 'bg-slate-950/50 border-white/20 text-slate-300 hover:text-rose-400 hover:bg-slate-900/90 hover:scale-105'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Logo Avatar Overlay */}
        <div className="absolute -bottom-3 left-4 flex items-end gap-3 z-10">
          <div className="w-13 h-13 rounded-2xl bg-slate-900 border-2 border-slate-700 overflow-hidden shadow-2xl group-hover:border-amber-400/60 transition-colors">
            <img
              src={place.logo_url || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=200&q=80'}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 pt-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Category & Price Row */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm">
              {category ? `${category.icon} ${category.name}` : 'Place'}
            </span>
            {subcategory && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-white/5">
                {subcategory.name}
              </span>
            )}
            <span className="text-xs font-black text-slate-300 ml-auto bg-slate-800/80 px-2 py-0.5 rounded-md border border-white/5">
              {place.price_range}
            </span>
          </div>

          {/* Place Name & Verified Badge */}
          <div className="flex items-center gap-1.5 mb-1">
            <h3 className="font-extrabold text-base text-white group-hover:text-amber-400 transition-colors line-clamp-1">
              {place.name}
            </h3>
            {place.is_verified && (
              <span className="text-blue-400 flex-shrink-0" title="Verified Business">
                <CheckCircle2 size={16} className="fill-blue-500/20" />
              </span>
            )}
          </div>

          {/* Address / Neighborhood */}
          <p className="text-xs text-slate-400 flex items-center gap-1 line-clamp-1 font-medium">
            <MapPin size={13} className="text-slate-500 flex-shrink-0" />
            <span>
              {place.neighborhood ? `${place.neighborhood}, ${place.city}` : place.address_text}
            </span>
          </p>
        </div>

        {/* Card Footer: Rating & Open Hours Note */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Star size={15} className="text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
            <span className="font-black text-white text-sm">
              {place.avg_rating > 0 ? place.avg_rating : 'New'}
            </span>
            {place.review_count > 0 && (
              <span className="text-slate-400 font-semibold">({place.review_count})</span>
            )}
          </div>

          <span className="text-[11px] text-slate-400 font-semibold">
            {openStatus.nextChangeText}
          </span>
        </div>
      </div>
    </div>
  );
};
