import type {
  User,
  Place,
  Category,
  Review,
  Favorite,
  Report,
  PlaceEditSuggestion,
  NotificationItem,
  UserRateLimit,
  UserRole,
  MenuItem,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PLACES,
  MOCK_USERS,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
} from '../data/seedData';
import { incrementRateLimit, checkRateLimit } from './rateLimiter';

const STORAGE_KEYS = {
  USERS: 'restcaffe_users_v2',
  PLACES: 'restcaffe_places_v2',
  CATEGORIES: 'restcaffe_categories_v2',
  REVIEWS: 'restcaffe_reviews_v2',
  FAVORITES: 'restcaffe_favorites_v2',
  REPORTS: 'restcaffe_reports_v2',
  EDIT_SUGGESTIONS: 'restcaffe_edit_suggestions_v2',
  NOTIFICATIONS: 'restcaffe_notifications_v2',
  RATE_LIMITS: 'restcaffe_rate_limits_v2',
  CURRENT_USER_ID: 'restcaffe_current_user_id_v2',
};

// Helper for initial load
function loadInitial<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    notifyListeners();
  } catch (e) {
    console.error('Storage save error:', e);
  }
}

type StorageListener = () => void;
const listeners: Set<StorageListener> = new Set();

export function subscribeStorage(listener: StorageListener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export class AppStore {
  // Current user session management
  static getCurrentUser(): User {
    const users = AppStore.getUsers();
    const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || 'user_guest';
    const found = users.find((u) => u.id === currentId);
    return (
      found || {
        id: 'user_guest',
        name: 'Guest Visitor',
        email: 'guest@localplaces.app',
        role: 'guest',
        created_at: new Date().toISOString(),
      }
    );
  }

  static setCurrentUserRole(role: UserRole) {
    const users = AppStore.getUsers();
    let target = users.find((u) => u.role === role);

    if (!target && role === 'guest') {
      target = MOCK_USERS[0];
    } else if (!target) {
      target = users.find((u) => u.id === 'user_regular_1') || MOCK_USERS[1];
    }

    if (target) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, target.id);
      notifyListeners();
    }
  }

  static switchUserAccount(userId: string) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    notifyListeners();
  }

  // Getters
  static getUsers(): User[] {
    return loadInitial<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
  }

  static getPlaces(): Place[] {
    return loadInitial<Place[]>(STORAGE_KEYS.PLACES, INITIAL_PLACES);
  }

  static getCategories(): Category[] {
    return loadInitial<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }

  static getReviews(): Review[] {
    return loadInitial<Review[]>(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
  }

  static getFavorites(): Favorite[] {
    return loadInitial<Favorite[]>(STORAGE_KEYS.FAVORITES, []);
  }

  static getReports(): Report[] {
    return loadInitial<Report[]>(STORAGE_KEYS.REPORTS, []);
  }

  static getEditSuggestions(): PlaceEditSuggestion[] {
    return loadInitial<PlaceEditSuggestion[]>(STORAGE_KEYS.EDIT_SUGGESTIONS, []);
  }

  static getNotifications(): NotificationItem[] {
    return loadInitial<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  }

  static getUserRateLimits(): UserRateLimit[] {
    return loadInitial<UserRateLimit[]>(STORAGE_KEYS.RATE_LIMITS, []);
  }

  // Actions
  static addPlace(draft: Partial<Place>, creatorId: string): Place {
    const places = AppStore.getPlaces();
    const newId = `place_${Date.now()}`;
    const currentUser = AppStore.getCurrentUser();

    const newPlace: Place = {
      id: newId,
      owner_id: currentUser.role === 'business_owner' ? creatorId : null,
      name: draft.name || 'Untitled Place',
      category_id: draft.category_id || 'cat_cafes',
      subcategory_id: draft.subcategory_id || null,
      description: draft.description || '',
      address_text: draft.address_text || '',
      city: draft.city || 'Sulaymaniyah',
      neighborhood: draft.neighborhood || 'Central',
      google_maps_link: draft.google_maps_link || 'https://maps.google.com',
      phone: draft.phone || '',
      instagram: draft.instagram || '',
      price_range: draft.price_range || '$$',
      status: 'pending', // Requires admin approval
      is_verified: false,
      timezone: draft.timezone || 'Asia/Baghdad',
      logo_url:
        draft.logo_url ||
        'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=300&q=80',
      cover_url:
        draft.cover_url ||
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      hours: draft.hours || [],
      photos: draft.photos || [],
      menu_items: draft.menu_items || [],
      avg_rating: 0,
      review_count: 0,
      favorite_count: 0,
      views_30d: 1,
      maps_clicks_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    places.unshift(newPlace);
    save(STORAGE_KEYS.PLACES, places);
    return newPlace;
  }

  static incrementPlaceViews(placeId: string) {
    const places = AppStore.getPlaces();
    const idx = places.findIndex((p) => p.id === placeId);
    if (idx >= 0) {
      places[idx].views_30d = (places[idx].views_30d || 0) + 1;
      save(STORAGE_KEYS.PLACES, places);
    }
  }

  static incrementMapsClicks(placeId: string) {
    const places = AppStore.getPlaces();
    const idx = places.findIndex((p) => p.id === placeId);
    if (idx >= 0) {
      places[idx].maps_clicks_count = (places[idx].maps_clicks_count || 0) + 1;
      save(STORAGE_KEYS.PLACES, places);
    }
  }

  static updatePlaceStatus(placeId: string, status: 'approved' | 'rejected') {
    const places = AppStore.getPlaces();
    const idx = places.findIndex((p) => p.id === placeId);
    if (idx >= 0) {
      const place = places[idx];
      place.status = status;
      place.updated_at = new Date().toISOString();
      save(STORAGE_KEYS.PLACES, places);

      // Create notification for place submitter/owner if available
      if (place.owner_id) {
        AppStore.addNotification({
          user_id: place.owner_id,
          type: status === 'approved' ? 'place_approved' : 'place_rejected',
          title: status === 'approved' ? 'Place Approved! 🎉' : 'Place Request Status',
          body:
            status === 'approved'
              ? `Your listing "${place.name}" has been approved and is now live!`
              : `Your submitted place "${place.name}" was not approved by moderation.`,
          related_place_id: place.id,
        });
      }
    }
  }

  static toggleFavorite(userId: string, placeId: string): boolean {
    const favorites = AppStore.getFavorites();
    const places = AppStore.getPlaces();
    const existingIndex = favorites.findIndex(
      (f) => f.user_id === userId && f.place_id === placeId
    );

    let isFav = false;
    if (existingIndex >= 0) {
      favorites.splice(existingIndex, 1);
      isFav = false;
    } else {
      favorites.push({
        id: `fav_${Date.now()}`,
        user_id: userId,
        place_id: placeId,
        created_at: new Date().toISOString(),
      });
      isFav = true;
    }

    save(STORAGE_KEYS.FAVORITES, favorites);

    // Update place favorite count
    const pIdx = places.findIndex((p) => p.id === placeId);
    if (pIdx >= 0) {
      const count = favorites.filter((f) => f.place_id === placeId).length;
      places[pIdx].favorite_count = count;
      save(STORAGE_KEYS.PLACES, places);
    }

    return isFav;
  }

  static addReview(placeId: string, userId: string, rating: number, comment: string): Review {
    const reviews = AppStore.getReviews();
    const users = AppStore.getUsers();
    const places = AppStore.getPlaces();
    const currentUser = users.find((u) => u.id === userId) || AppStore.getCurrentUser();

    // Check if user already reviewed
    const existingIdx = reviews.findIndex((r) => r.place_id === placeId && r.user_id === userId);

    let review: Review;
    if (existingIdx >= 0) {
      review = {
        ...reviews[existingIdx],
        rating,
        comment,
        updated_at: new Date().toISOString(),
      };
      reviews[existingIdx] = review;
    } else {
      review = {
        id: `rev_${Date.now()}`,
        place_id: placeId,
        user_id: userId,
        user_name: currentUser.name || 'Anonymous User',
        user_avatar: currentUser.avatar_url,
        rating,
        comment,
        created_at: new Date().toISOString(),
      };
      reviews.unshift(review);
    }

    save(STORAGE_KEYS.REVIEWS, reviews);

    // Recalculate place avg rating and count
    const placeRevs = reviews.filter((r) => r.place_id === placeId);
    const avg = placeRevs.reduce((sum, r) => sum + r.rating, 0) / placeRevs.length;

    const pIdx = places.findIndex((p) => p.id === placeId);
    if (pIdx >= 0) {
      places[pIdx].avg_rating = Number(avg.toFixed(1));
      places[pIdx].review_count = placeRevs.length;
      save(STORAGE_KEYS.PLACES, places);
    }

    return review;
  }

  static addReport(
    userId: string,
    placeId: string,
    reason: Report['reason'],
    description: string
  ): { success: boolean; message?: string; report?: Report } {
    const rateLimits = AppStore.getUserRateLimits();
    const check = checkRateLimit(userId, 'report', rateLimits);

    if (!check.allowed) {
      return { success: false, message: check.message };
    }

    const newLimits = incrementRateLimit(userId, 'report', rateLimits);
    save(STORAGE_KEYS.RATE_LIMITS, newLimits);

    const reports = AppStore.getReports();
    const places = AppStore.getPlaces();
    const users = AppStore.getUsers();
    const place = places.find((p) => p.id === placeId);
    const user = users.find((u) => u.id === userId);

    const report: Report = {
      id: `rep_${Date.now()}`,
      user_id: userId,
      user_name: user?.name,
      place_id: placeId,
      place_name: place?.name,
      reason,
      description,
      status: 'open',
      created_at: new Date().toISOString(),
    };

    reports.unshift(report);
    save(STORAGE_KEYS.REPORTS, reports);

    return { success: true, report };
  }

  static addEditSuggestion(
    userId: string,
    placeId: string,
    fieldName: string,
    oldValue: string,
    newValue: string,
    reason: string
  ): { success: boolean; message?: string; suggestion?: PlaceEditSuggestion } {
    const rateLimits = AppStore.getUserRateLimits();
    const check = checkRateLimit(userId, 'edit_suggestion', rateLimits);

    if (!check.allowed) {
      return { success: false, message: check.message };
    }

    const newLimits = incrementRateLimit(userId, 'edit_suggestion', rateLimits);
    save(STORAGE_KEYS.RATE_LIMITS, newLimits);

    const suggestions = AppStore.getEditSuggestions();
    const places = AppStore.getPlaces();
    const users = AppStore.getUsers();
    const place = places.find((p) => p.id === placeId);
    const user = users.find((u) => u.id === userId);

    const suggestion: PlaceEditSuggestion = {
      id: `sug_${Date.now()}`,
      place_id: placeId,
      place_name: place?.name,
      user_id: userId,
      user_name: user?.name,
      field_name: fieldName,
      old_value: oldValue,
      new_value: newValue,
      reason,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    suggestions.unshift(suggestion);
    save(STORAGE_KEYS.EDIT_SUGGESTIONS, suggestions);

    return { success: true, suggestion };
  }

  static resolveReport(reportId: string, newStatus: 'investigating' | 'resolved') {
    const reports = AppStore.getReports();
    const idx = reports.findIndex((r) => r.id === reportId);
    if (idx >= 0) {
      reports[idx].status = newStatus;
      if (newStatus === 'resolved') {
        reports[idx].resolved_at = new Date().toISOString();
      }
      save(STORAGE_KEYS.REPORTS, reports);

      // Notify report submitter
      if (newStatus === 'resolved') {
        AppStore.addNotification({
          user_id: reports[idx].user_id,
          type: 'report_resolved',
          title: 'Report Resolved',
          body: `Your report regarding "${reports[idx].place_name || 'Place'}" has been resolved by our moderation team.`,
          related_place_id: reports[idx].place_id,
        });
      }
    }
  }

  static reviewEditSuggestion(suggestionId: string, action: 'approved' | 'rejected') {
    const suggestions = AppStore.getEditSuggestions();
    const places = AppStore.getPlaces();
    const idx = suggestions.findIndex((s) => s.id === suggestionId);

    if (idx >= 0) {
      const sug = suggestions[idx];
      sug.status = action;
      sug.reviewed_at = new Date().toISOString();
      save(STORAGE_KEYS.EDIT_SUGGESTIONS, suggestions);

      if (action === 'approved') {
        // Apply edit to place
        const pIdx = places.findIndex((p) => p.id === sug.place_id);
        if (pIdx >= 0) {
          const field = sug.field_name as keyof Place;
          (places[pIdx] as any)[field] = sug.new_value;
          places[pIdx].updated_at = new Date().toISOString();
          save(STORAGE_KEYS.PLACES, places);
        }
      }

      // Notify user
      AppStore.addNotification({
        user_id: sug.user_id,
        type: action === 'approved' ? 'edit_approved' : 'edit_rejected',
        title: action === 'approved' ? 'Suggested Edit Approved!' : 'Edit Suggestion Reviewed',
        body:
          action === 'approved'
            ? `Your edit suggestion for "${sug.place_name}" was approved and updated.`
            : `Your suggested edit for "${sug.place_name}" was reviewed.`,
        related_place_id: sug.place_id,
      });
    }
  }

  static verifyBusiness(placeId: string, verified: boolean) {
    const places = AppStore.getPlaces();
    const pIdx = places.findIndex((p) => p.id === placeId);
    if (pIdx >= 0) {
      places[pIdx].is_verified = verified;
      places[pIdx].updated_at = new Date().toISOString();
      save(STORAGE_KEYS.PLACES, places);

      if (places[pIdx].owner_id) {
        AppStore.addNotification({
          user_id: places[pIdx].owner_id!,
          type: verified ? 'verification_approved' : 'verification_rejected',
          title: verified ? 'Business Verified ✓' : 'Verification Update',
          body: verified
            ? `Your place "${places[pIdx].name}" is now officially verified!`
            : `Verification request for "${places[pIdx].name}" was not approved.`,
          related_place_id: placeId,
        });
      }
    }
  }

  static addNotification(item: Omit<NotificationItem, 'id' | 'created_at' | 'is_read'>) {
    const notifs = AppStore.getNotifications();
    const newNotif: NotificationItem = {
      ...item,
      id: `notif_${Date.now()}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    notifs.unshift(newNotif);
    save(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }

  static markNotificationRead(notifId: string) {
    const notifs = AppStore.getNotifications();
    const idx = notifs.findIndex((n) => n.id === notifId);
    if (idx >= 0) {
      notifs[idx].is_read = true;
      save(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  }

  static markAllNotificationsRead(userId: string) {
    const notifs = AppStore.getNotifications();
    notifs.forEach((n) => {
      if (n.user_id === userId) n.is_read = true;
    });
    save(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }

  static addMenuItem(placeId: string, item: Omit<MenuItem, 'id' | 'place_id'>) {
    const places = AppStore.getPlaces();
    const idx = places.findIndex((p) => p.id === placeId);
    if (idx >= 0) {
      const newItem: MenuItem = {
        ...item,
        id: `menu_${Date.now()}`,
        place_id: placeId,
        created_at: new Date().toISOString(),
      };
      places[idx].menu_items = places[idx].menu_items || [];
      places[idx].menu_items.push(newItem);
      save(STORAGE_KEYS.PLACES, places);
    }
  }

  static resetToDefaultSeedData() {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.PLACES);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.REVIEWS);
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
    localStorage.removeItem(STORAGE_KEYS.REPORTS);
    localStorage.removeItem(STORAGE_KEYS.EDIT_SUGGESTIONS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.RATE_LIMITS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    notifyListeners();
  }
}
