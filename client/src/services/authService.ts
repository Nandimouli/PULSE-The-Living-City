import { apiRequest } from './apiClient';
import { getSupabaseClient } from './supabaseClient';

export interface AuthUser {
  id: string;
  email: string;
  role: 'citizen' | 'moderator' | 'admin';
  fullName: string;
}

export async function signUpWithEmail(email: string, password: string, fullName: string) {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase Auth is not configured.');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase Auth is not configured.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const res = await apiRequest<{ user: AuthUser }>('/auth/me');
  return res.user;
}
