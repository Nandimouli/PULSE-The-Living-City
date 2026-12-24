import { apiRequest } from './apiClient';

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: 'citizen' | 'moderator' | 'admin';
  created_at: string;
}

export async function fetchProfile(): Promise<UserProfile> {
  const res = await apiRequest<{ profile: UserProfile }>('/profile');
  return res.profile;
}

export async function updateProfile(updates: { full_name?: string; avatar_url?: string | null }) {
  const res = await apiRequest<{ profile: UserProfile }>('/profile', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return res.profile;
}

export interface ImpactPassportData {
  totalSubmitted: number;
  verifiedReports: number;
  resolvedReports: number;
  confirmationsGiven: number;
  communityContributions: number;
  badges: {
    id: string;
    label: string;
    earned: boolean;
    criteria: string;
  }[];
}

export async function fetchImpactPassport(): Promise<ImpactPassportData> {
  const res = await apiRequest<{ passport: ImpactPassportData }>('/profile/passport');
  return res.passport;
}
