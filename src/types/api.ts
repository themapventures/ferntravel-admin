export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  phone_number: string | null;
  profile_photo_url: string | null;
  role: 'customer' | 'operator' | 'admin' | 'developer';
  admin_sub_role?: 'super_admin' | 'moderator' | 'support' | null;
}
