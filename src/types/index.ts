export type UserRole = 'guest' | 'user' | 'business_owner' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  verified_business_id?: string;
  created_at: string;
  updated_at?: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  parent_id: string | null;
  created_at?: string;
};

export type PlaceHours = {
  id?: string;
  place_id?: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  open_time: string;
  close_time: string;
  is_closed: boolean;
};

export type PlacePhoto = {
  id: string;
  place_id: string;
  url: string;
  caption?: string;
  uploaded_by: string;
  created_at: string;
};

export type MenuItem = {
  id: string;
  place_id: string;
  name: string;
  price: number;
  currency: string;
  description: string;
  photo_url?: string;
  category?: string;
  created_at?: string;
  updated_at?: string;
};

export type Review = {
  id: string;
  place_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at?: string;
};

export type Favorite = {
  id: string;
  user_id: string;
  place_id: string;
  created_at: string;
};

export type ReportReason =
  | 'Wrong Information'
  | 'Duplicate Place'
  | 'Fake Place'
  | 'Closed Permanently'
  | 'Inappropriate Content'
  | 'Spam'
  | 'Other';

export type Report = {
  id: string;
  user_id: string;
  user_name?: string;
  place_id: string;
  place_name?: string;
  reason: ReportReason;
  description: string;
  status: 'open' | 'investigating' | 'resolved';
  created_at: string;
  resolved_at?: string;
};

export type PlaceEditSuggestion = {
  id: string;
  place_id: string;
  place_name?: string;
  user_id: string;
  user_name?: string;
  field_name: string;
  old_value: string;
  new_value: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
};

export type NotificationType =
  | 'place_approved'
  | 'place_rejected'
  | 'edit_approved'
  | 'edit_rejected'
  | 'report_resolved'
  | 'verification_approved'
  | 'verification_rejected';

export type NotificationItem = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  related_place_id?: string;
  is_read: boolean;
  created_at: string;
};

export type UserRateLimit = {
  id: string;
  user_id: string;
  action_type: 'report' | 'edit_suggestion';
  count: number;
  max_allowed: number;
  window_start: string;
};

export type Place = {
  id: string;
  owner_id: string | null;
  name: string;
  category_id: string;
  subcategory_id: string | null;
  description: string;
  address_text: string;
  city: string;
  neighborhood: string;
  google_maps_link: string;
  phone: string;
  instagram: string;
  price_range: '$' | '$$' | '$$$';
  status: 'pending' | 'approved' | 'rejected';
  is_verified: boolean;
  timezone: string;
  logo_url: string;
  cover_url: string;
  hours: PlaceHours[];
  photos: PlacePhoto[];
  menu_items: MenuItem[];
  avg_rating: number;
  review_count: number;
  favorite_count: number;
  views_30d: number;
  maps_clicks_count: number;
  created_at: string;
  updated_at: string;
};

export type BusinessAnalytics = {
  place_id: string;
  place_name: string;
  views_30d: number;
  maps_clicks: number;
  total_favorites: number;
  avg_rating: number;
  review_count: number;
  rating_breakdown: { [stars: number]: number };
  daily_views: { date: string; views: number; clicks: number }[];
};
