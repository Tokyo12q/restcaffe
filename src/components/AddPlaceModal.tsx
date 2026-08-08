import React, { useState } from 'react';
import type { Category, Place, User, PlaceHours } from '../types';
import { AppStore } from '../utils/storage';
import { findPotentialDuplicate } from '../utils/duplicateDetector';
import type { DuplicateCheckResult } from '../utils/duplicateDetector';
import { X, Plus, AlertTriangle, MapPin, CheckCircle2, Clock, Image as ImageIcon } from 'lucide-react';

interface AddPlaceModalProps {
  isOpen: boolean;
  categories: Category[];
  currentUser: User;
  onClose: () => void;
  onPlaceSelect?: (place: Place) => void;
}

const DEFAULT_HOURS: PlaceHours[] = [
  { day: 'Monday', open_time: '09:00', close_time: '23:00', is_closed: false },
  { day: 'Tuesday', open_time: '09:00', close_time: '23:00', is_closed: false },
  { day: 'Wednesday', open_time: '09:00', close_time: '23:00', is_closed: false },
  { day: 'Thursday', open_time: '09:00', close_time: '00:00', is_closed: false },
  { day: 'Friday', open_time: '13:00', close_time: '00:00', is_closed: false },
  { day: 'Saturday', open_time: '09:00', close_time: '23:00', is_closed: false },
  { day: 'Sunday', open_time: '09:00', close_time: '23:00', is_closed: false },
];

export const AddPlaceModal: React.FC<AddPlaceModalProps> = ({
  isOpen,
  categories,
  currentUser,
  onClose,
  onPlaceSelect,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat_cafes');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [addressText, setAddressText] = useState('');
  const [neighborhood, setNeighborhood] = useState('Salim Street');
  const [city, setCity] = useState('Sulaymaniyah');
  const [googleMapsLink, setGoogleMapsLink] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [priceRange, setPriceRange] = useState<'$' | '$$' | '$$$'>('$$');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [hours, setHours] = useState<PlaceHours[]>(DEFAULT_HOURS);

  // Duplicate Check Modal state
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResult | null>(null);

  // Parent subcategories filter
  const availableSubcategories = categories.filter((c) => c.parent_id === categoryId);

  const handleHourChange = (index: number, field: keyof PlaceHours, value: any) => {
    const updated = [...hours];
    (updated[index] as any)[field] = value;
    setHours(updated);
  };

  const handlePreSubmitCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !addressText.trim()) return;

    const existingPlaces = AppStore.getPlaces();
    const dupCheck = findPotentialDuplicate(
      {
        name,
        category_id: categoryId,
        neighborhood,
        address_text: addressText,
        google_maps_link: googleMapsLink,
      },
      existingPlaces
    );

    if (dupCheck.isDuplicate) {
      setDuplicateResult(dupCheck);
    } else {
      executeSubmission();
    }
  };

  const executeSubmission = () => {
    AppStore.addPlace(
      {
        name,
        category_id: categoryId,
        subcategory_id: subcategoryId || null,
        description,
        address_text: addressText,
        neighborhood,
        city,
        google_maps_link: googleMapsLink || `https://maps.google.com/?q=${encodeURIComponent(name)}`,
        phone,
        instagram,
        price_range: priceRange,
        logo_url:
          logoUrl ||
          'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=300&q=80',
        cover_url:
          coverUrl ||
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
        hours,
      },
      currentUser.id
    );

    alert('Thank you! Your place has been submitted and is pending admin moderation review.');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 overflow-y-auto max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Plus size={20} className="text-amber-400" />
            Add New Local Place
          </h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* DUPLICATE DETECTION WARNING OVERLAY */}
        {duplicateResult && duplicateResult.matchedPlace && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border-2 border-amber-500/40 text-left space-y-3 animate-fadeIn">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <AlertTriangle size={18} />
              <span>Duplicate Place Warning ({duplicateResult.confidenceScore}% Match)</span>
            </div>

            <p className="text-xs text-slate-300">
              This place might already exist on the platform:
            </p>

            <div className="p-3 bg-slate-900/90 rounded-lg border border-white/10 flex items-center gap-3">
              <img
                src={duplicateResult.matchedPlace.logo_url}
                alt=""
                className="w-12 h-12 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {duplicateResult.matchedPlace.name}
                </h4>
                <p className="text-xs text-slate-400 truncate">
                  📍 {duplicateResult.matchedPlace.address_text}
                </p>
                <p className="text-[11px] text-amber-400/90 mt-0.5">
                  Reason: {duplicateResult.matchReason}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-medium">Is this the same place?</p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (onPlaceSelect && duplicateResult.matchedPlace) {
                    onPlaceSelect(duplicateResult.matchedPlace);
                  }
                  onClose();
                }}
                className="btn btn-primary btn-sm flex-1 text-xs"
              >
                Yes, take me there
              </button>
              <button
                type="button"
                onClick={() => {
                  setDuplicateResult(null);
                  executeSubmission();
                }}
                className="btn btn-secondary btn-sm flex-1 text-xs"
              >
                No, this is different — continue
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handlePreSubmitCheck} className="space-y-4 text-left">
          {/* Place Name */}
          <div className="form-group">
            <label className="form-label">Place Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Salim Specialty Coffee"
              className="form-input"
            />
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setSubcategoryId('');
                }}
                className="form-select"
              >
                {categories
                  .filter((c) => c.parent_id === null)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <select
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="form-select"
              >
                <option value="">Select Subcategory...</option>
                {availableSubcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the place, ambiance, seating, specials..."
              rows={3}
              className="form-textarea"
            />
          </div>

          {/* Location Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="form-group sm:col-span-2">
              <label className="form-label">Address Text *</label>
              <input
                type="text"
                required
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="e.g. Salim Street, near Rand Gallery"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <select value={city} onChange={(e) => setCity(e.target.value)} className="form-select">
                <option value="Sulaymaniyah">Sulaymaniyah</option>
                <option value="Erbil">Erbil</option>
                <option value="Baghdad">Baghdad</option>
                <option value="Duhok">Duhok</option>
              </select>
            </div>
          </div>

          {/* Google Maps Link & Neighborhood */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">Neighborhood / Area</label>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="e.g. Salim Street, Ankawa"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Google Maps Link</label>
              <input
                type="url"
                value={googleMapsLink}
                onChange={(e) => setGoogleMapsLink(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="form-input"
              />
            </div>
          </div>

          {/* Contact & Price Range */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+964 770 123 4567"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Instagram Handle</label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="@handle"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price Range</label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as any)}
                className="form-select"
              >
                <option value="$">$ (Budget)</option>
                <option value="$$">$$ (Moderate)</option>
                <option value="$$$">$$$ (High End)</option>
              </select>
            </div>
          </div>

          {/* Weekly Opening Hours Config */}
          <div className="border-t border-white/10 pt-4">
            <label className="form-label mb-2 flex items-center gap-1.5">
              <Clock size={16} className="text-amber-400" />
              Opening Hours Schedule
            </label>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {hours.map((h, i) => (
                <div key={h.day} className="flex items-center gap-2 text-xs bg-slate-800/40 p-2 rounded-lg">
                  <span className="w-20 font-bold text-slate-300">{h.day}</span>
                  <input
                    type="time"
                    disabled={h.is_closed}
                    value={h.open_time}
                    onChange={(e) => handleHourChange(i, 'open_time', e.target.value)}
                    className="form-input py-1 px-2 text-xs w-24"
                  />
                  <span className="text-slate-500">to</span>
                  <input
                    type="time"
                    disabled={h.is_closed}
                    value={h.close_time}
                    onChange={(e) => handleHourChange(i, 'close_time', e.target.value)}
                    className="form-input py-1 px-2 text-xs w-24"
                  />
                  <label className="flex items-center gap-1 ml-auto text-rose-400 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.is_closed}
                      onChange={(e) => handleHourChange(i, 'is_closed', e.target.checked)}
                      className="rounded border-slate-700 text-rose-500"
                    />
                    Closed
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1">
              Submit Place for Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
