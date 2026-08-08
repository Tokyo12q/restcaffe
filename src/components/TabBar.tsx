import React from 'react';
import { Home, Search, Plus, Heart, User } from 'lucide-react';

interface TabBarProps {
  activeTab: 'home' | 'search' | 'add' | 'favorites' | 'profile';
  onTabChange: (tab: 'home' | 'search' | 'add' | 'favorites' | 'profile') => void;
  favoriteCount: number;
  unreadNotifsCount: number;
}

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onTabChange,
  favoriteCount,
  unreadNotifsCount,
}) => {
  return (
    <nav className="tab-bar border-t border-white/10">
      <button
        onClick={() => onTabChange('home')}
        className={`tab-item ${activeTab === 'home' ? 'active' : ''}`}
      >
        <Home size={22} className={activeTab === 'home' ? 'text-amber-400' : ''} />
        <span>Explore</span>
      </button>

      <button
        onClick={() => onTabChange('search')}
        className={`tab-item ${activeTab === 'search' ? 'active' : ''}`}
      >
        <Search size={22} className={activeTab === 'search' ? 'text-amber-400' : ''} />
        <span>Search</span>
      </button>

      <button
        onClick={() => onTabChange('add')}
        className="tab-item group"
      >
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-400 text-slate-950 flex items-center justify-center -mt-6 shadow-xl shadow-amber-500/40 border-2 border-slate-950 group-hover:scale-110 group-active:scale-95 transition-all duration-300">
          <Plus size={26} strokeWidth={3} />
        </div>
        <span className="text-[11px] font-black text-amber-400 mt-0.5">Add</span>
      </button>

      <button
        onClick={() => onTabChange('favorites')}
        className={`tab-item ${activeTab === 'favorites' ? 'active' : ''}`}
      >
        <div className="relative">
          <Heart size={22} className={activeTab === 'favorites' ? 'text-rose-400 fill-rose-400' : ''} />
          {favoriteCount > 0 && (
            <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-md">
              {favoriteCount}
            </span>
          )}
        </div>
        <span>Saved</span>
      </button>

      <button
        onClick={() => onTabChange('profile')}
        className={`tab-item ${activeTab === 'profile' ? 'active' : ''}`}
      >
        <div className="relative">
          <User size={22} className={activeTab === 'profile' ? 'text-amber-400' : ''} />
          {unreadNotifsCount > 0 && (
            <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black flex items-center justify-center animate-pulse shadow-md">
              {unreadNotifsCount}
            </span>
          )}
        </div>
        <span>Account</span>
      </button>
    </nav>
  );
};
