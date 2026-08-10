export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type OperatorStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface TrailLocation {
  id: string;
  name: string;
  type: 'trail' | 'location';
  coordinates: { lat: number; lng: number };
  photos: string[];
  length_distance: string | null;
  difficulty_level: 'easy' | 'moderate' | 'hard' | null;
  route_from_islamabad_lahore: string | null;
  description: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  verified_by: string | null;
  uploaded_by: string;
  uploaded_by_name: string;
  submitter_stats: { approved_count: number; is_first_submission: boolean };
  created_at: string;
}

export interface TourOperator {
  id: string;
  user_id: string;
  operator_name: string;
  bio: string | null;
  region: string | null;
  service_region: string | null;
  rating_avg: number;
  total_passengers_taken: number;
  total_tours_completed: number;
  verification_status: OperatorStatus;
  verified_at: string | null;
  verified_by: string | null;
  created_at: string;
}

// Matches the real getAdminStats() return exactly — no flagged_reviews count exists
// server-side (that queue is sized from GET /admin/reviews/flagged.length client-side instead).
export interface AdminStats {
  active_users: number;
  pending_operator_verifications: number;
  pending_trail_verifications: number;
  active_tours: number;
  approved_operators: number;
  pending_bookings: number;
}

// Matches the real audit_log table exactly (D:\github repos\fern-backend\src\db\migrations\010_audit_log.sql) —
// no actor_name/target_label columns exist server-side, so the UI derives display text from
// action + metadata instead of expecting a pre-joined row.
export interface AuditLogEntry {
  id: string;
  actor_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

// Matches the real listUsers() SELECT exactly — the per-row counts (bookings/trails/reviews)
// aren't computed by that query (would be an N+1 or a heavier aggregate join); the detail
// page fetches those separately for a single user instead of the list carrying them.
export interface UserAccount {
  id: string;
  full_name: string | null;
  email: string;
  phone_number: string | null;
  role: 'customer' | 'operator' | 'admin' | 'developer';
  is_active: boolean;
  auth_provider: 'email' | 'google';
  created_at: string;
  last_login_at: string | null;
}

export type TrustSignalKey =
  | 'no_verified_booking'
  | 'review_velocity'
  | 'duplicate_text'
  | 'new_account_fast_review'
  | 'extreme_rating_short_text'
  | 'prior_moderation_history';

export interface TrustSignal {
  key: TrustSignalKey;
  label: string;
  weight: number;
}

export const TRUST_SIGNAL_DEFS: Record<TrustSignalKey, { label: string; weight: number }> = {
  no_verified_booking: { label: 'No verified booking', weight: 50 },
  review_velocity: { label: 'Rapid-fire reviews (3+ in 24h)', weight: 20 },
  duplicate_text: { label: 'Duplicate/near-duplicate text', weight: 20 },
  new_account_fast_review: { label: 'New account, reviewed within 1h', weight: 15 },
  extreme_rating_short_text: { label: 'Extreme rating + short text', weight: 10 },
  prior_moderation_history: { label: 'Prior removed review', weight: 25 },
};

// Matches the real listModerationQueue() row exactly — no target_label (only target_type +
// target_id; resolving the operator/tour name would need a per-row join the backend doesn't
// do), and comment can be null.
export interface FlaggedReview {
  id: string;
  reviewer_id: string;
  reviewer_name: string;
  target_type: 'tour_operator' | 'trail_location';
  target_id: string;
  rating: number;
  comment: string | null;
  is_verified_booking: boolean;
  flagged: boolean;
  flagged_by: string | null;
  flagged_by_name: string | null;
  flagged_reason: string | null;
  trust_score: number;
  signals: TrustSignalKey[];
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'tour' | 'trail';
  is_active: boolean;
  created_at: string;
}

export type AdminSubRole = 'super_admin' | 'moderator' | 'support';

export interface AdminAccount {
  id: string;
  full_name: string | null;
  email: string;
  profile_photo_url: string | null;
  admin_sub_role: AdminSubRole | null;
  last_active: string | null;
}
