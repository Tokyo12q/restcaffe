import React, { useState } from 'react';
import type { Place, User, ReportReason } from '../types';
import { AppStore } from '../utils/storage';
import { checkRateLimit } from '../utils/rateLimiter';
import { X, AlertTriangle, AlertCircle } from 'lucide-react';

interface ReportModalProps {
  place: Place | null;
  currentUser: User;
  onClose: () => void;
}

const REPORT_REASONS: ReportReason[] = [
  'Wrong Information',
  'Duplicate Place',
  'Fake Place',
  'Closed Permanently',
  'Inappropriate Content',
  'Spam',
  'Other',
];

export const ReportModal: React.FC<ReportModalProps> = ({ place, currentUser, onClose }) => {
  if (!place) return null;

  const [reason, setReason] = useState<ReportReason>('Wrong Information');
  const [description, setDescription] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rateLimits = AppStore.getUserRateLimits();
  const limitCheck = checkRateLimit(currentUser.id, 'report', rateLimits);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!description.trim()) return;

    const result = AppStore.addReport(currentUser.id, place.id, reason, description.trim());

    if (!result.success) {
      setErrorMessage(result.message || 'Rate limit reached');
    } else {
      alert('Thank you! Your report has been submitted to community admins.');
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 text-left" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle size={20} className="text-rose-400" />
            Report Place
          </h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <p className="text-xs text-slate-300 mb-4">
          Report an issue regarding <strong className="text-white">{place.name}</strong>.
        </p>

        {/* Rate limit tracker */}
        <div className="mb-4 text-xs flex justify-between items-center p-2.5 rounded-lg bg-slate-800 border border-white/5">
          <span className="text-slate-400">Daily Reports Remaining:</span>
          <span
            className={`font-bold ${
              limitCheck.remaining > 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {limitCheck.remaining} / {limitCheck.max}
          </span>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Report Reason *</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as ReportReason)}
              className="form-select"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Description / Details *</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details about the issue..."
              rows={4}
              className="form-textarea"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!limitCheck.allowed}
              className="btn btn-danger flex-1"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
