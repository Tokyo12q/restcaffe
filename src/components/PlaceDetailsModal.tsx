import React, { useState } from 'react';
import type { Place, Category, User } from '../types';
import { getPlaceOpenStatus } from '../utils/timezone';
import { AppStore } from '../utils/storage';
import {
  X,
  Star,
  MapPin,
  Phone,
  Camera,
  Clock,
  CheckCircle2,
  ExternalLink,
  Heart,
  Edit3,
  AlertTriangle,
  Utensils,
  MessageSquare,
  Globe,
  Plus,
} from 'lucide-react';

interface PlaceDetailsModalProps {
  place: Place | null;
  categories: Category[];
  currentUser: User;
  onClose: () => void;
  onRequireAuth: (action: string) => void;
  onOpenSuggestEdit: (place: Place) => void;
  onOpenReport: (place: Place) => void;
}

export const PlaceDetailsModal: React.FC<PlaceDetailsModalProps> = ({
  place,
  categories,
  currentUser,
  onClose,
  onRequireAuth,
  onOpenSuggestEdit,
  onOpenReport,
}) => {
  if (!place) return null;

  const [activeTab, setActiveTab] = useState<'info' | 'menu' | 'reviews'>('info');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Review form state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const category = categories.find((c) => c.id === place.category_id);
  const subcategory = categories.find((c) => c.id === place.subcategory_id);
  const openStatus = getPlaceOpenStatus(place.hours, place.timezone);

  const favorites = AppStore.getFavorites();
  const isFavorite = favorites.some((f) => f.user_id === currentUser.id && f.place_id === place.id);

  const reviews = AppStore.getReviews().filter((r) => r.place_id === place.id);

  // Track view when opened
  React.useEffect(() => {
    if (place) {
      AppStore.incrementPlaceViews(place.id);
    }
  }, [place?.id]);

  const handleOpenMaps = () => {
    AppStore.incrementMapsClicks(place.id);
    window.open(place.google_maps_link, '_blank', 'noopener,noreferrer');
  };

  const handleToggleFavorite = () => {
    if (currentUser.role === 'guest') {
      onRequireAuth('save favorites');
      return;
    }
    AppStore.toggleFavorite(currentUser.id, place.id);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === 'guest') {
      onRequireAuth('post a review');
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    AppStore.addReview(place.id, currentUser.id, newRating, newComment.trim());
    setNewComment('');
    setIsSubmittingReview(false);
  };

  const allPhotos = [
    place.cover_url,
    ...(place.photos || []).map((p) => p.url),
  ].filter(Boolean);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content overflow-hidden flex flex-col max-h-[92vh] max-w-2xl rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Hero Image & Controls */}
        <div className="relative h-64 sm:h-72 bg-slate-950 flex-shrink-0">
          <img
            src={allPhotos[activePhotoIdx] || place.cover_url}
            alt={place.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/30 to-transparent" />

          {/* Top Bar Floating Control Buttons */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <span
              className={`badge ${
                openStatus.isOpen ? 'badge-open' : 'badge-closed'
              } backdrop-blur-md px-3.5 py-1 text-xs shadow-lg`}
            >
              {openStatus.isOpen && <span className="pulse-dot mr-1.5" />}
              {openStatus.statusText}
            </span>

            <div className="flex gap-2">
              <button
                onClick={handleToggleFavorite}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-all shadow-md ${
                  isFavorite
                    ? 'bg-rose-500/40 border-rose-500/60 text-rose-400 scale-105'
                    : 'bg-slate-950/60 border-white/20 text-white hover:bg-slate-900'
                }`}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={onClose}
                className="p-2.5 rounded-full bg-slate-950/60 border border-white/20 text-white hover:bg-slate-900 shadow-md"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Photo Gallery Indicator Pills */}
          {allPhotos.length > 1 && (
            <div className="absolute bottom-3 right-4 flex gap-1.5 z-10">
              {allPhotos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActivePhotoIdx(i)}
                  className={`h-2 rounded-full transition-all ${
                    activePhotoIdx === i ? 'w-6 bg-amber-400 shadow-md' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Logo Avatar */}
          <div className="absolute -bottom-5 left-6 flex items-end">
            <div className="w-18 h-18 rounded-2xl bg-slate-950 border-2 border-slate-700 overflow-hidden shadow-2xl">
              <img src={place.logo_url} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* Place Header Title Area */}
        <div className="p-6 pb-4 pt-7 bg-[#0f172a] border-b border-white/10 flex-shrink-0 text-left">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-xs font-black px-3 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
              {category ? `${category.icon} ${category.name}` : 'Place'}
            </span>
            {subcategory && (
              <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-white/10">
                {subcategory.name}
              </span>
            )}
            <span className="text-xs font-black text-slate-300 ml-auto bg-slate-800/80 px-2.5 py-0.5 rounded-md border border-white/5">
              Price: {place.price_range}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-black text-white tracking-tight">{place.name}</h2>
            {place.is_verified && (
              <span className="badge badge-verified flex items-center gap-1" title="Verified Business">
                <CheckCircle2 size={14} />
                Verified
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-slate-300 pt-1">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-amber-400 font-black">
                <Star size={16} className="fill-amber-400 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
                <span>{place.avg_rating > 0 ? place.avg_rating : 'New'}</span>
              </div>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400 font-semibold">{reviews.length} Community Reviews</span>
            </div>

            <span className="text-xs text-emerald-400 font-bold">
              {openStatus.nextChangeText}
            </span>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="px-6 py-3.5 bg-[#070a12] border-b border-white/10 flex gap-2.5 overflow-x-auto">
          <button
            onClick={handleOpenMaps}
            className="btn btn-maps flex-1 py-3 text-xs font-black shadow-lg"
          >
            <MapPin size={16} />
            <span>Open in Google Maps</span>
            <ExternalLink size={14} className="opacity-80" />
          </button>

          <button
            onClick={() => {
              if (currentUser.role === 'guest') {
                onRequireAuth('suggest an edit');
              } else {
                onOpenSuggestEdit(place);
              }
            }}
            className="btn btn-secondary px-3.5 py-3 text-xs font-bold text-slate-300 hover:text-amber-400"
            title="Suggest an Edit"
          >
            <Edit3 size={15} />
            <span className="hidden sm:inline">Suggest Edit</span>
          </button>

          <button
            onClick={() => {
              if (currentUser.role === 'guest') {
                onRequireAuth('report content');
              } else {
                onOpenReport(place);
              }
            }}
            className="btn btn-secondary px-3.5 py-3 text-xs font-bold text-rose-400 hover:bg-rose-500/10"
            title="Report Place"
          >
            <AlertTriangle size={15} />
            <span className="hidden sm:inline">Report</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-white/10 bg-[#0f172a] px-6 text-left">
          <button
            onClick={() => setActiveTab('info')}
            className={`py-3.5 px-4 text-xs font-black border-b-2 transition-all ${
              activeTab === 'info'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Overview & Hours
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`py-3.5 px-4 text-xs font-black border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'menu'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Utensils size={15} />
            Food Menu ({place.menu_items?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`py-3.5 px-4 text-xs font-black border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'reviews'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare size={15} />
            Reviews ({reviews.length})
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-left">
          {/* TAB 1: OVERVIEW & HOURS */}
          {activeTab === 'info' && (
            <>
              {/* About Section */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">About & Ambiance</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/90 p-4 rounded-2xl border border-white/10">
                  {place.description || 'No description provided.'}
                </p>
              </div>

              {/* Contact Information Grid */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Contact & Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3">
                    <MapPin size={18} className="text-amber-400 flex-shrink-0" />
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 block">Address</span>
                      <span className="text-xs text-white font-medium">{place.address_text}</span>
                    </div>
                  </div>

                  {place.phone && (
                    <a
                      href={`tel:${place.phone}`}
                      className="bg-slate-900/90 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3 hover:border-amber-500/40 transition-colors"
                    >
                      <Phone size={18} className="text-emerald-400 flex-shrink-0" />
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 block">Phone</span>
                        <span className="text-xs text-white font-medium">{place.phone}</span>
                      </div>
                    </a>
                  )}

                  {place.instagram && (
                    <a
                      href={`https://instagram.com/${place.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-slate-900/90 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3 hover:border-purple-500/40 transition-colors"
                    >
                      <Camera size={18} className="text-purple-400 flex-shrink-0" />
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 block">Instagram</span>
                        <span className="text-xs text-white font-medium">{place.instagram}</span>
                      </div>
                    </a>
                  )}

                  <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3">
                    <Globe size={18} className="text-cyan-400 flex-shrink-0" />
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 block">Timezone</span>
                      <span className="text-xs text-white font-medium">{place.timezone} (UTC+3)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Opening Hours Schedule */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock size={14} className="text-amber-400" />
                    Opening Hours Schedule
                  </h4>
                  <span className="text-[11px] text-slate-400 font-bold">
                    Timezone: <strong className="text-slate-200">{place.timezone}</strong>
                  </span>
                </div>

                <div className="bg-slate-900/90 rounded-2xl border border-white/10 divide-y divide-white/10 overflow-hidden shadow-md">
                  {(place.hours || []).map((h) => {
                    const isToday =
                      openStatus.currentTimeInZone &&
                      new Date().toLocaleDateString('en-US', { weekday: 'long' }) === h.day;

                    return (
                      <div
                        key={h.day}
                        className={`p-3 text-xs flex justify-between items-center ${
                          isToday ? 'bg-amber-500/10 font-bold' : ''
                        }`}
                      >
                        <span className={isToday ? 'text-amber-400' : 'text-slate-300'}>
                          {h.day} {isToday && '(Today)'}
                        </span>
                        {h.is_closed ? (
                          <span className="text-rose-400 font-bold">Closed</span>
                        ) : (
                          <span className="text-slate-200 font-mono font-bold">
                            {h.open_time} - {h.close_time}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: MENU SYSTEM */}
          {activeTab === 'menu' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Food & Drinks Menu</h4>
                {currentUser.role === 'business_owner' && place.owner_id === currentUser.id && (
                  <button
                    onClick={() => {
                      const name = prompt('Menu item name:');
                      const priceStr = prompt('Price (USD):');
                      const desc = prompt('Item description:');
                      if (name && priceStr) {
                        AppStore.addMenuItem(place.id, {
                          name,
                          price: parseFloat(priceStr) || 0,
                          currency: '$',
                          description: desc || '',
                          photo_url:
                            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80',
                        });
                      }
                    }}
                    className="btn btn-outline btn-sm text-xs font-bold"
                  >
                    <Plus size={14} />
                    Add Item
                  </button>
                )}
              </div>

              {(!place.menu_items || place.menu_items.length === 0) ? (
                <div className="text-center py-12 bg-slate-900/60 rounded-2xl border border-dashed border-white/10">
                  <Utensils size={36} className="mx-auto text-slate-600 mb-2" />
                  <p className="text-xs text-slate-400">No menu items added yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {place.menu_items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900/90 p-4 rounded-2xl border border-white/10 flex gap-3.5 items-center shadow-md hover:border-white/20 transition-colors"
                    >
                      {item.photo_url && (
                        <img
                          src={item.photo_url}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-slate-950 border border-white/10"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="font-extrabold text-sm text-white truncate">{item.name}</h5>
                          <span className="font-black text-amber-400 text-sm ml-2">
                            {item.currency}
                            {item.price.toFixed(2)}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REVIEWS & RATINGS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Write Review Form */}
              <form onSubmit={handleSubmitReview} className="bg-slate-900/90 p-5 rounded-2xl border border-white/15 shadow-xl">
                <h4 className="text-sm font-black text-white mb-3">Rate & Write a Review</h4>

                {currentUser.role === 'guest' ? (
                  <div className="text-center py-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-xs text-amber-300 font-bold mb-3">
                    💡 Please log in to leave your rating and review for this place.
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs text-slate-300 font-bold">Your Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            className="p-1 text-amber-400 hover:scale-125 transition-transform"
                          >
                            <Star
                              size={22}
                              className={star <= newRating ? 'fill-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]' : 'text-slate-700'}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="form-group mb-3">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Share your experience (food quality, service, ambiance...)"
                        rows={3}
                        className="form-textarea text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingReview || !newComment.trim()}
                      className="btn btn-primary btn-sm text-xs font-black w-full shadow-lg"
                    >
                      Submit Review
                    </button>
                  </>
                )}
              </form>

              {/* Review List */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Community Reviews ({reviews.length})
                </h4>

                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    No reviews yet. Be the first to leave a review!
                  </p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="bg-slate-900/90 p-4 rounded-2xl border border-white/10 space-y-2.5 shadow-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-slate-800 border border-white/10 overflow-hidden flex items-center justify-center text-xs font-black text-white">
                            {r.user_avatar ? (
                              <img src={r.user_avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              r.user_name.charAt(0)
                            )}
                          </div>
                          <div>
                            <span className="text-xs font-black text-white block">{r.user_name}</span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {new Date(r.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-0.5 text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={13}
                              className={s <= r.rating ? 'fill-amber-400 drop-shadow-[0_0_3px_rgba(245,158,11,0.5)]' : 'text-slate-800'}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed pl-11 font-medium">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
