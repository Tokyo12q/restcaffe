import React, { useState } from 'react';
import type { Place, User } from '../types';
import { AppStore } from '../utils/storage';
import { checkRateLimit } from '../utils/rateLimiter';
import { X, Edit3, AlertCircle } from 'lucide-react';

interface SuggestEditModalProps {
  place: Place | null;
  currentUser: User;
  onClose: () => void;
}

export const SuggestEditModal: React.FC<SuggestEditModalProps> = ({
  place,
  currentUser,
  onClose,
}) => {
  if (!place) return null;

  const [fieldName, setFieldName] = useState('opening_hours');
  const [newValue, setNewValue] = useState('');
  const [reason, setReason] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rateLimits = AppStore.getUserRateLimits();
  const limitCheck = checkRateLimit(currentUser.id, 'edit_suggestion', rateLimits);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!newValue.trim() || !reason.trim()) return;

    const oldValue = (place as any)[fieldName]
      ? String((place as any)[fieldName])
      : 'Previous value';

    const result = AppStore.addEditSuggestion(
      currentUser.id,
      place.id,
      fieldName,
      oldValue,
      newValue.trim(),
      reason.trim()
    );

    if (!result.success) {
      setErrorMessage(result.message || 'Limit reached');
    } else {
      alert('Thank you! Your suggested edit has been submitted for admin approval.');
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Edit3 size={20} className="text-amber-400" />
            Suggest an Edit
          </h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <p className="text-xs text-slate-300 mb-4">
          Notice incorrect details for <strong className="text-white">{place.name}</strong>?
          Submit a correction for moderation.
        </p>

        {/* Rate limit status pill */}
        <div className="mb-4 text-xs flex justify-between items-center p-2.5 rounded-lg bg-slate-800 border border-white/5">
          <span className="text-slate-400">Daily Suggestions Remaining:</span>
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
            <label className="form-label">Which information is incorrect?</label>
            <select
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              className="form-select"
            >
              <option value="hours">Opening Hours</option>
              <option value="address_text">Address or Location</option>
              <option value="phone">Phone Number</option>
              <option value="instagram">Instagram Account</option>
              <option value="category_id">Category</option>
              <option value="price_range">Price Range</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Correct Information (New Value) *</label>
            <input
              type="text"
              required
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="e.g. New hours: 10:00 AM - 12:00 AM"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Reason / Reference *</label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="How do you know? (e.g. Visited yesterday, verified on Instagram page)"
              rows={3}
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
              className="btn btn-primary flex-1"
            >
              Submit Edit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
