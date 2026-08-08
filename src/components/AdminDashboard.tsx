import React, { useState } from 'react';
import type { Place, User, Report, PlaceEditSuggestion } from '../types';
import { AppStore } from '../utils/storage';
import {
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Edit3,
  Users,
  Check,
  X,
  Search,
  CheckSquare,
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  onClose: () => void;
  onSelectPlace: (place: Place) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onClose,
  onSelectPlace,
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'edits' | 'reports' | 'verification'>(
    'pending'
  );

  const places = AppStore.getPlaces();
  const users = AppStore.getUsers();
  const reports = AppStore.getReports();
  const editSuggestions = AppStore.getEditSuggestions();

  const pendingPlaces = places.filter((p) => p.status === 'pending');
  const approvedPlaces = places.filter((p) => p.status === 'approved');
  const pendingEdits = editSuggestions.filter((s) => s.status === 'pending');
  const openReports = reports.filter((r) => r.status !== 'resolved');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 text-left max-h-[92vh] max-w-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
              <Shield size={22} />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">Admin Moderation Dashboard</h3>
              <p className="text-xs text-purple-300/80">Platform Management & Content Verification</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4 flex-shrink-0">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="text-xl font-extrabold text-amber-400 block">{pendingPlaces.length}</span>
            <span className="text-[11px] text-slate-400">Pending Places</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="text-xl font-extrabold text-cyan-400 block">{pendingEdits.length}</span>
            <span className="text-[11px] text-slate-400">Edit Suggestions</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="text-xl font-extrabold text-rose-400 block">{openReports.length}</span>
            <span className="text-[11px] text-slate-400">Open Reports</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="text-xl font-extrabold text-purple-400 block">
              {places.filter((p) => p.is_verified).length}
            </span>
            <span className="text-[11px] text-slate-400">Verified Places</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-slate-900/80 px-2 flex-shrink-0">
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'pending'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Pending Places ({pendingPlaces.length})
          </button>
          <button
            onClick={() => setActiveTab('edits')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'edits'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Edit3 size={14} />
            Edits ({pendingEdits.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'reports'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle size={14} />
            Reports ({openReports.length})
          </button>
          <button
            onClick={() => setActiveTab('verification')}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'verification'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 size={14} />
            Verifications
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="py-4 overflow-y-auto flex-1 space-y-3">
          {/* TAB 1: PENDING PLACES */}
          {activeTab === 'pending' && (
            <div>
              {pendingPlaces.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <CheckCircle2 size={36} className="mx-auto mb-2 text-emerald-500 opacity-60" />
                  <p className="text-sm">No pending places to review!</p>
                </div>
              ) : (
                pendingPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="p-4 rounded-xl bg-slate-800/60 border border-white/10 space-y-3"
                  >
                    <div className="flex gap-3 items-center">
                      <img
                        src={place.logo_url}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover bg-slate-900 border border-white/10"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-white truncate">{place.name}</h4>
                          <span className="badge badge-pending text-[10px]">Pending Approval</span>
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          📍 {place.address_text} ({place.city})
                        </p>
                      </div>
                      <button
                        onClick={() => onSelectPlace(place)}
                        className="btn btn-secondary btn-sm text-xs"
                      >
                        Inspect
                      </button>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-white/5">
                      <button
                        onClick={() => AppStore.updatePlaceStatus(place.id, 'approved')}
                        className="btn btn-primary btn-sm flex-1 text-xs"
                      >
                        <Check size={14} />
                        Approve Place
                      </button>
                      <button
                        onClick={() => AppStore.updatePlaceStatus(place.id, 'rejected')}
                        className="btn btn-danger btn-sm flex-1 text-xs"
                      >
                        <X size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: EDIT SUGGESTIONS */}
          {activeTab === 'edits' && (
            <div>
              {pendingEdits.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <Edit3 size={36} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No pending edit suggestions.</p>
                </div>
              ) : (
                pendingEdits.map((sug) => (
                  <div
                    key={sug.id}
                    className="p-4 rounded-xl bg-slate-800/60 border border-white/10 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <strong className="text-white text-sm block">{sug.place_name || 'Place'}</strong>
                        <span className="text-slate-400">By {sug.user_name || 'Community Member'}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px]">
                        Field: {sug.field_name}
                      </span>
                    </div>

                    <div className="bg-slate-900/80 p-2.5 rounded-lg border border-white/5 space-y-1 font-mono">
                      <div>
                        <span className="text-slate-500">Current: </span>
                        <span className="text-rose-300 line-through">{sug.old_value || 'None'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Suggested: </span>
                        <span className="text-emerald-400 font-bold">{sug.new_value}</span>
                      </div>
                    </div>

                    <p className="text-slate-300">
                      <strong>Reason:</strong> {sug.reason}
                    </p>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => AppStore.reviewEditSuggestion(sug.id, 'approved')}
                        className="btn btn-primary btn-sm flex-1 text-xs"
                      >
                        Approve & Apply Edit
                      </button>
                      <button
                        onClick={() => AppStore.reviewEditSuggestion(sug.id, 'rejected')}
                        className="btn btn-secondary btn-sm flex-1 text-xs text-rose-400"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: REPORTS QUEUE */}
          {activeTab === 'reports' && (
            <div>
              {openReports.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <AlertTriangle size={36} className="mx-auto mb-2 opacity-40 text-emerald-400" />
                  <p className="text-sm">No open reports!</p>
                </div>
              ) : (
                openReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl bg-slate-800/60 border border-white/10 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                          {rep.reason}
                        </span>
                        <h5 className="font-bold text-white text-sm mt-1">{rep.place_name}</h5>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Status: <strong className="text-amber-400">{rep.status}</strong>
                      </span>
                    </div>

                    <p className="text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
                      {rep.description}
                    </p>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => AppStore.resolveReport(rep.id, 'resolved')}
                        className="btn btn-primary btn-sm flex-1 text-xs"
                      >
                        Mark Resolved
                      </button>
                      <button
                        onClick={() => AppStore.resolveReport(rep.id, 'investigating')}
                        className="btn btn-secondary btn-sm flex-1 text-xs"
                      >
                        Mark Investigating
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: BUSINESS VERIFICATIONS */}
          {activeTab === 'verification' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Approved Places & Verification Badges
              </h4>

              {approvedPlaces.map((place) => (
                <div
                  key={place.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-white/5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={place.logo_url}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover bg-slate-900"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <h5 className="font-bold text-sm text-white">{place.name}</h5>
                        {place.is_verified && (
                          <span className="text-blue-400">
                            <CheckCircle2 size={14} />
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">📍 {place.city}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => AppStore.verifyBusiness(place.id, !place.is_verified)}
                    className={`btn btn-sm text-xs ${
                      place.is_verified ? 'btn-danger' : 'btn-primary'
                    }`}
                  >
                    {place.is_verified ? 'Remove Verified' : 'Grant Verified Badge ✓'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
