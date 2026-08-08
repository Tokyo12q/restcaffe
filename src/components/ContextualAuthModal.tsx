import React from 'react';
import { Lock, UserCheck, Briefcase, ArrowRight, X } from 'lucide-react';
import { AppStore } from '../utils/storage';

interface ContextualAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionName: string; // e.g. "favorite this place", "add a review", "suggest an edit"
}

export const ContextualAuthModal: React.FC<ContextualAuthModalProps> = ({
  isOpen,
  onClose,
  actionName,
}) => {
  if (!isOpen) return null;

  const handleQuickLogin = (role: 'user' | 'business_owner') => {
    AppStore.setCurrentUserRole(role);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/10">
          <Lock size={32} />
        </div>

        <h3 className="text-xl font-bold text-white mb-2">Account Required</h3>
        <p className="text-sm text-gray-300 mb-6 max-w-sm mx-auto">
          Please log in or sign up to <strong className="text-amber-400">{actionName}</strong>. Joining the community is quick and free!
        </p>

        <div className="space-y-3 mb-6">
          <button
            onClick={() => handleQuickLogin('user')}
            className="btn btn-primary w-full py-3 flex items-center justify-center gap-2 font-semibold"
          >
            <UserCheck size={18} />
            <span>Continue as Regular Member</span>
            <ArrowRight size={16} />
          </button>

          <button
            onClick={() => handleQuickLogin('business_owner')}
            className="btn btn-secondary w-full py-3 flex items-center justify-center gap-2 text-gray-200"
          >
            <Briefcase size={18} />
            <span>Continue as Business Owner</span>
          </button>
        </div>

        <p className="text-xs text-gray-500">
          Powered by Supabase Auth & Community Security
        </p>
      </div>
    </div>
  );
};
