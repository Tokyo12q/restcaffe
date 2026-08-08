import React from 'react';
import type { User, Place } from '../types';
import { AppStore } from '../utils/storage';
import {
  User as UserIcon,
  Shield,
  Briefcase,
  Bell,
  BarChart2,
  PlusCircle,
  LogOut,
  ChevronRight,
  Sparkles,
  Award,
} from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  places: Place[];
  onOpenNotifications: () => void;
  onOpenAdminDashboard: () => void;
  onOpenBusinessAnalytics: (place: Place) => void;
  onOpenAddPlace: () => void;
  onSelectPlace: (place: Place) => void;
  onRequireAuth: (action: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  places,
  onOpenNotifications,
  onOpenAdminDashboard,
  onOpenBusinessAnalytics,
  onOpenAddPlace,
  onSelectPlace,
  onRequireAuth,
}) => {
  if (currentUser.role === 'guest') {
    return (
      <div className="p-6 text-center my-12 space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/20">
          <UserIcon size={36} />
        </div>
        <h2 className="text-2xl font-black text-white">Join RestCaffe Community</h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
          Sign up to submit new local places, post reviews, track business analytics, and earn verified owner badges.
        </p>
        <button
          onClick={() => onRequireAuth('access member profile')}
          className="btn btn-primary px-8 py-3 text-xs font-black shadow-xl"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const notifications = AppStore.getNotifications().filter(
    (n) => n.user_id === currentUser.id
  );
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const myPlaces = places.filter(
    (p) => p.owner_id === currentUser.id || currentUser.role === 'admin'
  );

  const reviews = AppStore.getReviews().filter((r) => r.user_id === currentUser.id);
  const favorites = AppStore.getFavorites().filter((f) => f.user_id === currentUser.id);

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-24 text-left">
      {/* Profile Card Hero */}
      <div className="bg-slate-900/90 p-6 rounded-3xl border border-white/15 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-amber-500/10 to-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-18 h-18 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-300 p-0.5 shadow-xl">
            <div className="w-full h-full rounded-2xl bg-slate-950 flex items-center justify-center text-white font-black text-2xl overflow-hidden">
              {currentUser.avatar_url ? (
                <img src={currentUser.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                currentUser.name.charAt(0)
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-black text-white truncate">{currentUser.name}</h2>
              <span className="badge badge-category text-[11px] font-extrabold capitalize bg-amber-500/10 text-amber-400 border border-amber-500/30">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium truncate">{currentUser.email}</p>
          </div>

          {/* Notifications Bell Button */}
          <button
            onClick={onOpenNotifications}
            className="relative p-3 rounded-2xl bg-slate-800/90 border border-white/10 text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition-all shadow-md"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center animate-pulse shadow-md">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/10 text-center">
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5">
            <span className="font-black text-white text-base block">{myPlaces.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Listings</span>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5">
            <span className="font-black text-white text-base block">{reviews.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reviews</span>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5">
            <span className="font-black text-white text-base block">{favorites.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Saved</span>
          </div>
        </div>
      </div>

      {/* Admin Dashboard Entry Card */}
      {currentUser.role === 'admin' && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-900/50 via-indigo-900/40 to-slate-900 border border-purple-500/40 flex flex-wrap gap-3 justify-between items-center shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40">
              <Shield size={24} />
            </div>
            <div>
              <h3 className="font-black text-sm text-white flex items-center gap-1.5">
                Moderation Dashboard
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-extrabold">Admin Only</span>
              </h3>
              <p className="text-xs text-purple-200/70">Approve new places, handle user reports & verification badges</p>
            </div>
          </div>
          <button onClick={onOpenAdminDashboard} className="btn btn-primary btn-sm text-xs font-black shadow-lg">
            Open Control Panel
          </button>
        </div>
      )}

      {/* Action Shortcut Items */}
      <div className="space-y-2.5">
        <button
          onClick={onOpenAddPlace}
          className="w-full p-4 rounded-2xl bg-slate-900/90 border border-white/10 flex justify-between items-center hover:border-amber-500/40 transition-all text-xs font-bold text-white shadow-md group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <PlusCircle size={20} />
            </div>
            <span className="text-sm font-extrabold group-hover:text-amber-400 transition-colors">Submit New Place Listing</span>
          </div>
          <ChevronRight size={18} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={onOpenNotifications}
          className="w-full p-4 rounded-2xl bg-slate-900/90 border border-white/10 flex justify-between items-center hover:border-amber-500/40 transition-all text-xs font-bold text-white shadow-md group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Bell size={20} />
            </div>
            <span className="text-sm font-extrabold group-hover:text-amber-400 transition-colors">In-App Activity Notifications</span>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black">
                {unreadCount} new
              </span>
            )}
            <ChevronRight size={18} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      {/* Submitted Places List */}
      <div>
        <div className="flex justify-between items-center mb-3.5 px-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Briefcase size={16} className="text-amber-400" />
            My Managed Listings ({myPlaces.length})
          </h3>
        </div>

        {myPlaces.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-dashed border-white/10 text-xs text-slate-400 space-y-2">
            <Briefcase size={32} className="mx-auto text-slate-600 mb-1" />
            <p className="font-semibold">You haven't submitted any places yet.</p>
            <button onClick={onOpenAddPlace} className="btn btn-outline btn-sm text-xs mt-2">
              Submit a Place
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myPlaces.map((place) => (
              <div
                key={place.id}
                className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-3 shadow-md"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={place.logo_url}
                    alt=""
                    className="w-13 h-13 rounded-xl object-cover bg-slate-950 border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm text-white truncate">{place.name}</h4>
                      {place.status === 'approved' && (
                        <span className="badge badge-open text-[10px]">Approved</span>
                      )}
                      {place.status === 'pending' && (
                        <span className="badge badge-pending text-[10px]">Pending</span>
                      )}
                      {place.status === 'rejected' && (
                        <span className="badge badge-closed text-[10px]">Rejected</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">📍 {place.address_text}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => onSelectPlace(place)}
                    className="btn btn-secondary btn-sm flex-1 text-xs font-bold"
                  >
                    View Listing
                  </button>

                  <button
                    onClick={() => onOpenBusinessAnalytics(place)}
                    className="btn btn-outline btn-sm flex-1 text-xs font-bold text-amber-400 border-amber-500/40 hover:bg-amber-500/10"
                  >
                    <BarChart2 size={14} />
                    View Analytics
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Return to Guest Mode Button */}
      <div className="pt-4 border-t border-white/10">
        <button
          onClick={() => AppStore.setCurrentUserRole('guest')}
          className="btn btn-danger w-full py-3 text-xs font-bold shadow-lg"
        >
          <LogOut size={15} />
          Sign Out / Return to Guest Mode
        </button>
      </div>
    </div>
  );
};
