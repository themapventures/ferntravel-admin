// Typed wrapper around every /admin/* (and /auth/me-adjacent) endpoint this panel uses.
// Response shapes are copied verbatim from D:\github repos\fern-backend\src\services\*.js —
// see the comments on the types in src/types/admin.ts for the specific gaps this had to work
// around (no actor/target names on audit_log, no per-user counts on listUsers, etc).
import type { Feature, Geometry, Point, Polygon } from 'geojson';
import { apiFetch, apiFetchEnvelope } from './api';
import type {
  TrailLocation,
  TourOperator,
  AdminStats,
  AuditLogEntry,
  UserAccount,
  FlaggedReview,
  Category,
  AdminAccount,
  VerificationStatus,
  OperatorStatus,
  AdminSubRole,
} from '@/types/admin';

interface Page<T> {
  data: T[];
  nextCursor: string | null;
}

function qs(params: Record<string, string | number | undefined>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') usp.set(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : '';
}

// Trails (Verification Queue)
export function listTrails(params: { limit?: number; cursor?: string; verification_status?: VerificationStatus }) {
  return apiFetchEnvelope<Page<TrailLocation>>(`/admin/trails${qs(params)}`);
}
export function getTrail(id: string) {
  return apiFetch<TrailLocation>(`/admin/trails/${id}`);
}
export function editTrail(id: string, body: Record<string, unknown>) {
  return apiFetch<TrailLocation>(`/admin/trails/${id}`, { method: 'PATCH', body });
}
export function approveTrail(id: string) {
  return apiFetch<TrailLocation>(`/admin/trails/${id}/approve`, { method: 'POST' });
}
export function rejectTrail(id: string, reason: string) {
  return apiFetch<TrailLocation>(`/admin/trails/${id}/reject`, { method: 'POST', body: { reason } });
}

// Operators
export function listOperators(params: { limit?: number; cursor?: string; verification_status?: OperatorStatus }) {
  return apiFetchEnvelope<Page<TourOperator>>(`/admin/operators${qs(params)}`);
}
export function getOperator(id: string) {
  return apiFetch<TourOperator>(`/admin/operators/${id}`);
}
export function approveOperator(id: string) {
  return apiFetch<TourOperator>(`/admin/operators/${id}/approve`, { method: 'POST' });
}
export function rejectOperator(id: string, reason: string) {
  return apiFetch<TourOperator>(`/admin/operators/${id}/reject`, { method: 'POST', body: { reason } });
}
export function suspendOperator(id: string, reason: string) {
  return apiFetch<TourOperator>(`/admin/operators/${id}/suspend`, { method: 'POST', body: { reason } });
}
export function reinstateOperator(id: string) {
  return apiFetch<TourOperator>(`/admin/operators/${id}/reinstate`, { method: 'POST' });
}

// Users
interface ListUsersResponse {
  data: UserAccount[];
  nextCursor: string | null;
  totalCount: number;
}
export function listUsers(params: {
  limit?: number;
  cursor?: string;
  search?: string;
  sort?: 'newest' | 'name';
  role?: 'customer' | 'operator' | 'admin';
  is_active?: 'true' | 'false';
  auth_provider?: 'email' | 'google';
}) {
  return apiFetchEnvelope<ListUsersResponse>(`/admin/users${qs(params)}`);
}
export function getUser(id: string) {
  return apiFetch<UserAccount>(`/admin/users/${id}`);
}
export function createUser(body: {
  full_name: string;
  email: string;
  phone_number: string;
  role: 'customer' | 'operator';
  password: string;
}) {
  return apiFetch<UserAccount>('/admin/users', { method: 'POST', body });
}
export function blockUser(id: string) {
  return apiFetch<UserAccount>(`/admin/users/${id}/block`, { method: 'PATCH' });
}
export function unblockUser(id: string) {
  return apiFetch<UserAccount>(`/admin/users/${id}/unblock`, { method: 'PATCH' });
}
export function deleteUser(id: string) {
  return apiFetch<UserAccount>(`/admin/users/${id}`, { method: 'DELETE' });
}
export function sendPasswordReset(id: string) {
  return apiFetch<{ sent: boolean }>(`/admin/users/${id}/send-password-reset`, { method: 'POST' });
}

// Categories
// Admin-only listing — includes inactive categories (unlike the public /categories endpoint,
// which only returns active ones for the customer-facing filter chips).
export function listCategoriesAdmin(type?: 'tour' | 'trail') {
  return apiFetch<Category[]>(`/admin/categories${qs({ type })}`);
}
export function createCategory(body: { name: string; slug: string; type: 'tour' | 'trail' }) {
  return apiFetch<Category>('/admin/categories', { method: 'POST', body });
}
export function updateCategory(id: string, body: Partial<{ name: string; slug: string; type: 'tour' | 'trail'; is_active: boolean }>) {
  return apiFetch<Category>(`/admin/categories/${id}`, { method: 'PATCH', body });
}
export function deactivateCategory(id: string) {
  return apiFetch<Category>(`/admin/categories/${id}`, { method: 'DELETE' });
}

// Reviews & Moderation
export function listFlaggedReviews() {
  return apiFetch<FlaggedReview[]>('/admin/reviews/flagged');
}
export function moderateReview(id: string, action: 'keep' | 'remove') {
  return apiFetch<FlaggedReview>(`/admin/reviews/${id}/moderate`, { method: 'POST', body: { action } });
}

// Team & Permissions
export function listAdminTeam() {
  return apiFetch<AdminAccount[]>('/admin/team');
}
export function inviteAdmin(email: string, admin_sub_role: AdminSubRole) {
  return apiFetch<AdminAccount>('/admin/team/invite', { method: 'POST', body: { email, admin_sub_role } });
}
export function createAdminUser(body: {
  full_name: string;
  email: string;
  phone_number: string;
  password: string;
  admin_sub_role: AdminSubRole;
}) {
  return apiFetch<AdminAccount>('/admin/team/create', { method: 'POST', body });
}
export function changeAdminRole(id: string, admin_sub_role: AdminSubRole) {
  return apiFetch<AdminAccount>(`/admin/team/${id}/role`, { method: 'PATCH', body: { admin_sub_role } });
}

// Dashboard / stats / audit
export function getAdminStats() {
  return apiFetch<AdminStats>('/admin/stats');
}
export function getAuditLog(params: { limit?: number; cursor?: string; actor_id?: string; action?: string } = {}) {
  return apiFetchEnvelope<Page<AuditLogEntry>>(`/admin/audit-log${qs(params)}`);
}

// Analytics — matches analytics.service.js exactly. Only top-destinations and top-operators
// exist server-side; there is no daily-traffic, daily-signups, funnel, or top-pins endpoint,
// so those sections of the Analytics screen stay clearly-labeled synthetic data.
export interface TopDestination {
  destination: string;
  bookings_count: number;
  seats_booked: number;
}
export interface TopOperator {
  operator_id: string;
  operator_name: string;
  bookings_count: number;
  seats_booked: number;
}
export function topDestinations() {
  return apiFetch<TopDestination[]>('/admin/analytics/top-destinations');
}
export function topOperators(params: { from?: string; to?: string } = {}) {
  return apiFetch<TopOperator[]>(`/admin/analytics/top-operators${qs(params)}`);
}
export function dauMau() {
  return apiFetch<{ dau: number; mau: number }>('/admin/analytics/dau-mau');
}
export interface DailySeriesPoint {
  date: string;
  value: number;
}
export function dailyActiveUsers(days: number) {
  return apiFetch<DailySeriesPoint[]>(`/admin/analytics/daily-active-users${qs({ days })}`);
}
export function dailySignups(days: number) {
  return apiFetch<DailySeriesPoint[]>(`/admin/analytics/daily-signups${qs({ days })}`);
}
export function viewToBookingFunnel(days: number) {
  return apiFetch<{ name: string; value: number }[]>(`/admin/analytics/funnel${qs({ days })}`);
}
export function topPins(days: number) {
  return apiFetch<{ id: string; name: string; views: number }[]>(`/admin/analytics/top-pins${qs({ days })}`);
}

// Self-service profile (auth/me is shared with the customer/operator apps, reused here)
export function updateOwnProfile(body: { full_name?: string; profile_photo_url?: string }) {
  return apiFetch<import('@/types/api').Profile>('/auth/me', { method: 'PATCH', body });
}
export function uploadAvatar(file: File) {
  const form = new FormData();
  form.append('file', file);
  form.append('purpose', 'profile_photo');
  return apiFetch<{ url: string }>('/media/upload', { method: 'POST', body: form });
}

// Spatial analysis — matches spatialAnalytics.service.js. Backed by the analytics_booking_points
// view, which unions live bookings (tours with destination_coordinates) with the spatial_demo_*
// seed tables from migration 042; `source` picks which side is counted.
export type SpatialSource = 'all' | 'live' | 'demo';

interface SpatialFeatureCollection<G extends Geometry, P> {
  type: 'FeatureCollection';
  features: Feature<G, P>[];
}

export interface HeatmapCellProps {
  bookings: number;
  seats: number;
}
export interface SpatialHeatmap extends SpatialFeatureCollection<Point, HeatmapCellProps> {
  summary: { bookings: number; seats: number; cells: number };
}

export interface HotspotProps {
  rank: number;
  bookings: number;
  seats: number;
  share_pct: number | null;
  top_destination: string | null;
  center: [number, number];
}
export interface SpatialHotspots extends SpatialFeatureCollection<Polygon, HotspotProps> {
  summary: { cell_km: number; cell_area_km2: number; cells: number };
}

export interface SpatialPlace {
  source: 'live' | 'demo';
  kind: 'trail' | 'location' | 'tour' | 'destination';
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface BufferAnalysis {
  center: { lat: number; lng: number };
  radius_km: number;
  area_km2: number;
  geometry: Polygon;
  bookings: number;
  seats: number;
  avg_distance_km: number | null;
  bookings_per_100km2: number;
  share_of_period_pct: number;
  rings: { from_km: number; to_km: number; bookings: number; seats: number }[];
  destinations: { name: string; bookings: number; seats: number }[];
  places: (SpatialPlace & { distance_km: number })[];
}

export interface Catchment extends SpatialPlace {
  bookings: number;
  seats: number;
}

export function spatialHeatmap(params: { days: number; source: SpatialSource }) {
  return apiFetch<SpatialHeatmap>(`/admin/analytics/spatial/heatmap${qs(params)}`);
}
export function spatialHotspots(params: { days: number; source: SpatialSource; cell_km: number }) {
  return apiFetch<SpatialHotspots>(`/admin/analytics/spatial/hotspots${qs(params)}`);
}
export function spatialBuffer(params: { lat: number; lng: number; radius_km: number; days: number; source: SpatialSource }) {
  return apiFetch<BufferAnalysis>(`/admin/analytics/spatial/buffer${qs(params)}`);
}
export function spatialCatchments(params: { radius_km: number; days: number; source: SpatialSource; limit?: number }) {
  return apiFetch<Catchment[]>(`/admin/analytics/spatial/catchments${qs(params)}`);
}
