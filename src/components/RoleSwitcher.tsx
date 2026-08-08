import React from 'react';
import type { User, UserRole } from '../types';
import { AppStore } from '../utils/storage';
import { Shield, UserCheck, Briefcase, Eye, RefreshCw } from 'lucide-react';

interface RoleSwitcherProps {
  currentUser: User;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ currentUser }) => {
  const roles: { role: UserRole; label: string; icon: React.ReactNode; activeColor: string }[] = [
    { role: 'guest', label: 'Guest', icon: <Eye size={13} />, activeColor: 'bg-slate-700 text-white' },
    { role: 'user', label: 'User', icon: <UserCheck size={13} />, activeColor: 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' },
    { role: 'business_owner', label: 'Owner', icon: <Briefcase size={13} />, activeColor: 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30' },
    { role: 'admin', label: 'Admin', icon: <Shield size={13} />, activeColor: 'bg-purple-600 text-white shadow-md shadow-purple-600/30' },
  ];

  return (
    <div className="user-role-bar border-b border-white/10">
      <div className="flex items-center gap-2 overflow-x-auto">
        <span className="text-[11px] font-extrabold text-purple-300 flex items-center gap-1 uppercase tracking-wider">
          <span>🎭 Role Simulator:</span>
        </span>
        <div className="flex gap-1 bg-slate-950/80 p-1 rounded-full border border-white/10">
          {roles.map((r) => (
            <button
              key={r.role}
              onClick={() => AppStore.setCurrentUserRole(r.role)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                currentUser.role === r.role
                  ? `${r.activeColor} scale-105`
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {r.icon}
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 ml-2 flex-shrink-0">
        <span className="text-xs text-purple-200/80 hidden sm:inline font-medium">
          Logged in as: <strong className="text-white font-extrabold">{currentUser.name}</strong>
        </span>
        <button
          onClick={() => {
            if (confirm('Reset application state back to initial seed data?')) {
              AppStore.resetToDefaultSeedData();
            }
          }}
          className="text-[11px] font-bold text-purple-300 hover:text-white flex items-center gap-1 bg-purple-950/80 px-2.5 py-1 rounded-full border border-purple-500/40 hover:bg-purple-900/80 transition-all"
          title="Reset to initial seed data"
        >
          <RefreshCw size={12} className="text-purple-400" />
          <span className="hidden sm:inline">Reset State</span>
        </button>
      </div>
    </div>
  );
};
