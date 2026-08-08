import React, { useState, useEffect } from 'react';
import type { Place, Category, User } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { getPlaceOpenStatus } from '../utils/timezone';
import { Search, Star, Clock, SlidersHorizontal, X, MapPin } from 'lucide-react';

interface SearchViewProps {
  places: Place[];
  categories: Category[];
  currentUser: User;
  favorites: string[];
  initialQuery?: string;
  onSelectPlace: (place: Place) => void;
  onRequireAuth: (action: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  places,
  categories,
  currentUser,
  favorites,
  initialQuery = '',
  onSelectPlace,
  onRequireAuth,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [selectedSubcatId, setSelectedSubcatId] = useState<string>('');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyOpenNow, setOnlyOpenNow] = useState<boolean>(false);
  const [priceRangeFilter, setPriceRangeFilter] = useState<string>('');
  const [cityFilter, setCityFilter] = useState<string>('');

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const approvedPlaces = places.filter((p) => p.status === 'approved');
  const mainCategories = categories.filter((c) => c.parent_id === null);
  const subcategories = selectedCatId
    ? categories.filter((c) => c.parent_id === selectedCatId)
    : [];

  const filteredPlaces = approvedPlaces.filter((place) => {
    if (query.trim()) {
      const q = query.toLowerCase();
      const matchName = place.name.toLowerCase().includes(q);
      const matchAddress = place.address_text.toLowerCase().includes(q);
      const matchNeighborhood = (place.neighborhood || '').toLowerCase().includes(q);
      const matchCity = place.city.toLowerCase().includes(q);
      const matchDesc = place.description.toLowerCase().includes(q);

      if (!matchName && !matchAddress && !matchNeighborhood && !matchCity && !matchDesc) {
        return false;
      }
    }

    if (selectedCatId && place.category_id !== selectedCatId) return false;
    if (selectedSubcatId && place.subcategory_id !== selectedSubcatId) return false;
    if (minRating > 0 && place.avg_rating < minRating) return false;

    if (onlyOpenNow) {
      const openStatus = getPlaceOpenStatus(place.hours, place.timezone);
      if (!openStatus.isOpen) return false;
    }

    if (priceRangeFilter && place.price_range !== priceRangeFilter) return false;
    if (cityFilter && place.city !== cityFilter) return false;

    return true;
  });

  const activeFiltersCount = [
    selectedCatId,
    minRating > 0,
    onlyOpenNow,
    priceRangeFilter,
    cityFilter,
  ].filter(Boolean).length;

  return (
    <div className="p-4 sm:p-6 space-y-5 pb-24 text-left">
      <div className="pt-2">
        <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
          <Search size={22} className="text-amber-400" />
          Search & Discover Places
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">Filter local spots by name, city, ratings, and real-time open status</p>
      </div>

      {/* Main Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, street, coffee, kebab, pasta..."
          className="form-input pl-11 pr-10 py-3.5 bg-slate-900/90 border-white/15 text-sm shadow-xl rounded-2xl focus:border-amber-400 transition-all"
        />
        <Search size={19} className="absolute left-4 top-4 text-slate-400" />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-3.5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Filter Controls Card */}
      <div className="space-y-4 bg-slate-900/80 p-5 rounded-2xl border border-white/10 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-wider">
            <SlidersHorizontal size={15} className="text-amber-400" />
            Advanced Filter Parameters
            {activeFiltersCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold">
                {activeFiltersCount} active
              </span>
            )}
          </span>
          {activeFiltersCount > 0 && (
            <button
              onClick={() => {
                setSelectedCatId('');
                setSelectedSubcatId('');
                setMinRating(0);
                setOnlyOpenNow(false);
                setPriceRangeFilter('');
                setCityFilter('');
              }}
              className="text-xs text-amber-400 font-extrabold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="category-scroll">
          <button
            onClick={() => {
              setSelectedCatId('');
              setSelectedSubcatId('');
            }}
            className={`category-pill ${selectedCatId === '' ? 'active' : ''}`}
          >
            All Categories
          </button>
          {mainCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCatId(cat.id);
                setSelectedSubcatId('');
              }}
              className={`category-pill ${selectedCatId === cat.id ? 'active' : ''}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Subcategories (if selected) */}
        {subcategories.length > 0 && (
          <div className="subcategory-row">
            <button
              onClick={() => setSelectedSubcatId('')}
              className={`sub-pill ${selectedSubcatId === '' ? 'active' : ''}`}
            >
              All Subcategories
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

        {/* Cities Selector & Toggles */}
        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <MapPin size={13} className="text-amber-400" />
              City:
            </span>
            {['', 'Sulaymaniyah', 'Erbil', 'Baghdad', 'Duhok'].map((city) => (
              <button
                key={city}
                onClick={() => setCityFilter(city)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  cityFilter === city
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 border border-white/5 text-slate-300 hover:text-white'
                }`}
              >
                {city === '' ? 'All Cities' : city}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {/* Open Now Toggle */}
            <button
              onClick={() => setOnlyOpenNow(!onlyOpenNow)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                onlyOpenNow
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Clock size={14} />
              <span>🟢 Open Now</span>
            </button>

            {/* Rating 4.0+ */}
            <button
              onClick={() => setMinRating(minRating === 4.0 ? 0 : 4.0)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all ${
                minRating === 4.0
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400 shadow-md'
                  : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Star size={13} className="fill-current" />
              <span>4.0+ Rating</span>
            </button>

            {/* Rating 4.5+ */}
            <button
              onClick={() => setMinRating(minRating === 4.5 ? 0 : 4.5)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border transition-all ${
                minRating === 4.5
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400 shadow-md'
                  : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <Star size={13} className="fill-current" />
              <span>4.5+ Rating</span>
            </button>

            {/* Price Range */}
            {['$', '$$', '$$$'].map((pr) => (
              <button
                key={pr}
                onClick={() => setPriceRangeFilter(priceRangeFilter === pr ? '' : pr)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                  priceRangeFilter === pr
                    ? 'bg-purple-500/25 border-purple-500/50 text-purple-300 shadow-md'
                    : 'bg-slate-800 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {pr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex justify-between items-center text-xs text-slate-400 px-1 font-bold">
        <span>Found {filteredPlaces.length} places matching criteria</span>
      </div>

      {/* Results Grid */}
      {filteredPlaces.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-dashed border-white/10 space-y-3">
          <Search size={40} className="mx-auto text-slate-600 mb-1" />
          <h3 className="text-base font-bold text-white">No matching places found</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Try adjusting your search terms or clearing some filter parameters above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredPlaces.map((place) => (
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
  );
};
