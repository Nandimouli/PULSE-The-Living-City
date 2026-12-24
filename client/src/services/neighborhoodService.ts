import { apiRequest } from './apiClient';

export interface ApiNeighborhood {
  id: string;
  slug: string;
  name: string;
  description: string;
  city: string;
  latitude: number;
  longitude: number;
}

export async function fetchNeighborhoods(): Promise<ApiNeighborhood[]> {
  const res = await apiRequest<{ neighborhoods: ApiNeighborhood[] }>('/neighborhoods');
  return res.neighborhoods;
}
