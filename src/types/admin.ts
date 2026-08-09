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
  submitter_approved_count: number;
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

export interface AdminStats {
  active_users: number;
  pending_operator_verifications: number;
  pending_trail_verifications: number;
  active_tours: number;
  approved_operators: number;
  pending_bookings: number;
  flagged_reviews: number;
}

export interface AuditLogEntry {
  id: string;
  actor_id: string;
  actor_name: string;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  reason: string | null;
  created_at: string;
}
