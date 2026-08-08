import React, { useState } from 'react';
import type { Place, Category, User } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { Search, Sparkles, Flame, Clock, Compass, ShieldCheck, MapPin } from 'lucide-react';

interface HomeViewProps {
  places: Place[];
  categories: Category[];
  currentUser: User;
  favorites: string[];
  onSelectPlace: (place: Place) => void;
  onRequireAuth: (action: string) => void;
  onNavigateSearch: (initialQuery?: string, initialCatId?: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  places,
  categories,
  currentUser,
  favorites,
  onSelectPlace,
  onRequireAuth,
  onNavigateSearch,
}) => {
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [selectedSubcatId, setSelectedSubcatId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');

  // Top level categories
  const mainCategories = categories.filter((c) => c.parent_id === null);

  // Subcategories of selected parent category
  const subcategories = selectedCatId
    ? categories.filter((c) => c.parent_id === selectedCatId)
    : [];

  const approvedPlaces = places.filter((p) => p.status === 'approved');

  // Filter places based on selected category & subcategory
  const filteredPlaces = approvedPlaces.filter((p) => {
    if (selectedCatId && p.category_id !== selectedCatId) return false;
    if (selectedSubcatId && p.subcategory_id !== selectedSubcatId) return false;
    return true;
  });

  // Popular Places (sorted by high rating & high review/favorite counts)
  const popularPlaces = [...filteredPlaces].sort(
    (a, b) => b.avg_rating * 10 + b.favorite_count - (a.avg_rating * 10 + a.favorite_count)
  );

  // New Places (sorted by creation date)
  const newPlaces = [...filteredPlaces].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onNavigateSearch(searchInput.trim());
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-24 text-left">
      {/* Premium Hero Banner */}
      <div className="relative rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-amber-500/15 via-purple-600/10 to-slate-900 border border-white/10 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-extrabold tracking-wide uppercase">
            <Compass size={13} className="animate-spin-slow" />
            <span>Community-Driven Discovery</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Discover Exceptional <br />
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200 bg-clip-text text-transparent">
              Local Restaurants & Cafes
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
            Find authentic places, real-time operating hours, curated food menus, and direct Google Maps navigation.
          </p>

          <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-bold text-slate-300">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/60 border border-white/5">
              <ShieldCheck size={13} className="text-emerald-400" />
              100% Moderated Listings
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/60 border border-white/5">
              <MapPin size={13} className="text-amber-400" />
              Sulaymaniyah & Erbil
            </span>
          </div>
        </div>
      </div>

      {/* Quick Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative group">
        <div className="relative flex items-center">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search cafes, shawarma, specialty coffee, kebab..."
            className="form-input pl-11 pr-24 py-3.5 bg-slate-900/90 border-white/15 text-sm shadow-xl rounded-2xl focus:border-amber-400 transition-all"
          />
          <Search size={20} className="absolute left-4 text-slate-400 group-focus-within:text-amber-400 transition-colors" />

          <button
            type="submit"
            className="absolute right-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold text-xs shadow-md hover:scale-105 transition-transform"
          >
            Search
          </button>
        </div>
      </form>

      {/* Categories Horizontal Selector */}
      <div>
        <div className="flex justify-between items-center mb-2.5 px-1">
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2 tracking-wide uppercase">
            <Sparkles size={16} className="text-amber-400" />
            Browse Categories
          </h2>
          {selectedCatId && (
            <button
              onClick={() => {
                setSelectedCatId(null);
                setSelectedSubcatId(null);
              }}
              className="text-xs text-amber-400 font-bold hover:underline"
            >
              Clear Filter
            </button>
          )}
        </div>

        <div className="category-scroll">
          <button
            onClick={() => {
              setSelectedCatId(null);
              setSelectedSubcatId(null);
            }}
            className={`category-pill ${selectedCatId === null ? 'active' : ''}`}
          >
            🌟 All Places
          </button>
          {mainCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCatId(cat.id);
                setSelectedSubcatId(null);
              }}
              className={`category-pill ${selectedCatId === cat.id ? 'active' : ''}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Subcategories Row */}
        {subcategories.length > 0 && (
          <div className="subcategory-row mt-2">
            <button
              onClick={() => setSelectedSubcatId(null)}
              className={`sub-pill ${selectedSubcatId === null ? 'active' : ''}`}
            >
              All {categories.find((c) => c.id === selectedCatId)?.name}
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubcatId(sub.id)}
                className={`sub-pill ${selectedSubcatId === sub.id ? 'active' : ''}`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Popular Places Section */}
      <div>
        <div className="flex justify-between items-center mb-3.5 px-1">
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Flame size={20} className="text-orange-500 fill-orange-500 animate-pulse" />
            Popular & Top Rated
          </h2>
          <button
            onClick={() => onNavigateSearch()}
            className="text-xs text-amber-400 font-extrabold hover:underline"
          >
            Explore All ({filteredPlaces.length})
          </button>
        </div>

        {popularPlaces.length === 0 ? (
          <div className="text-center py-10 bg-slate-900/40 rounded-2xl border border-white/10 text-xs text-slate-400">
            No places found for this filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {popularPlaces.slice(0, 4).map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                categories={categories}
                currentUser={currentUser}
                isFavorite={favorites.includes(place.id)}
                onSelect={onSelectPlace}
                onRequireAuth={onRequireAuth}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recently Added Places Section */}
      <div>
        <div className="flex justify-between items-center mb-3.5 px-1">
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <Clock size={20} className="text-emerald-400" />
            Recently Added Listings
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {newPlaces.slice(0, 4).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              categories={categories}
              currentUser={currentUser}
              isFavorite={favorites.includes(place.id)}
              onSelect={onSelectPlace}
              onRequireAuth={onRequireAuth}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
