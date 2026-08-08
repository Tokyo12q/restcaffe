import React from 'react';
import type { Place, Category, User } from '../types';
import { PlaceCard } from '../components/PlaceCard';
import { Heart, Lock, Bookmark } from 'lucide-react';

interface FavoritesViewProps {
  places: Place[];
  categories: Category[];
  currentUser: User;
  favorites: string[];
  onSelectPlace: (place: Place) => void;
  onRequireAuth: (action: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  places,
  categories,
  currentUser,
  favorites,
  onSelectPlace,
  onRequireAuth,
}) => {
  if (currentUser.role === 'guest') {
    return (
      <div className="p-6 text-center my-12 space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-2xl shadow-rose-500/20">
          <Lock size={36} />
        </div>
        <h2 className="text-2xl font-black text-white">Save Your Favorite Places</h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
          Log in or create a free account to bookmark restaurants, cafes, and bakeries for instant access on any device.
        </p>
        <button
          onClick={() => onRequireAuth('access your saved favorites')}
          className="btn btn-primary px-8 py-3 text-xs font-black shadow-xl"
        >
          Log In / Create Account
        </button>
      </div>
    );
  }

  const favoritePlaces = places.filter(
    (p) => favorites.includes(p.id) && p.status === 'approved'
  );

  return (
    <div className="p-4 sm:p-6 space-y-5 pb-24 text-left">
      <div className="pt-2">
        <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
          <Heart size={22} className="text-rose-500 fill-rose-500" />
          Saved Favorites ({favoritePlaces.length})
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">Places you've bookmarked for quick recommendations & visits</p>
      </div>

      {favoritePlaces.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/60 rounded-3xl border border-dashed border-white/10 space-y-3 shadow-xl">
          <Bookmark size={44} className="mx-auto text-slate-600 mb-1" />
          <h3 className="text-lg font-bold text-white">No saved places yet</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            Tap the heart ❤️ icon on any restaurant or cafe card to store it in your personal favorites folder.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favoritePlaces.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              categories={categories}
              currentUser={currentUser}
              isFavorite={true}
              onSelect={onSelectPlace}
              onRequireAuth={onRequireAuth}
            />
          ))}
        </div>
      )}
    </div>
  );
};
