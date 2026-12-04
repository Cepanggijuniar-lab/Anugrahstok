import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase belum dikonfigurasi.');
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

// app_metadata can only be written with the service-role key, so self-registered
// accounts never pass this check — only accounts created/approved by the admin do.
export function isApprovedUser(user: User | null | undefined): boolean {
  return user?.app_metadata?.approved === true;
}

export function getUserRoleLabel(user: User): string {
  const role = user.app_metadata?.role;
  return role === 'admin' ? 'Admin Gudang' : 'Operator Gudang';
}
