import { getSupabaseClient } from './supabaseClient';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(
  /\/$/,
  ''
);

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Single shared backend-availability circuit breaker to prevent 20+ ERR_CONNECTION_REFUSED console errors
let backendOfflineUntil = 0;
let healthProbePromise: Promise<boolean> | null = null;
const inflightGetRequests = new Map<string, Promise<unknown>>();

async function ensureBackendReachable(): Promise<boolean> {
  if (Date.now() < backendOfflineUntil) {
    return false;
  }
  if (!healthProbePromise) {
    healthProbePromise = fetch(`${API_BASE_URL}/health`, { method: 'GET' })
      .then((res) => res.ok)
      .catch(() => {
        backendOfflineUntil = Date.now() + 10_000;
        return false;
      })
      .finally(() => {
        healthProbePromise = null;
      });
  }
  return healthProbePromise;
}

async function getAuthHeader(): Promise<Record<string, string>> {
  const supabase = getSupabaseClient();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();

  // Detect misconfigured localhost API URL when deployed on Vercel/production
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    API_BASE_URL.includes('localhost')
  ) {
    throw new ApiError(
      503,
      'API_URL_MISCONFIGURED',
      'VITE_API_URL is not configured for production (still pointing to localhost). Add VITE_API_URL in Vercel Environment Variables and redeploy.'
    );
  }

  // Only short-circuit background GETs (never block explicit user auth/write actions)
  if (method === 'GET' && path !== '/health' && path !== '/auth/me') {
    if (Date.now() < backendOfflineUntil) {
      throw new ApiError(503, 'BACKEND_OFFLINE', 'Backend API is offline.');
    }
    const reachable = await ensureBackendReachable();
    if (!reachable) {
      throw new ApiError(503, 'BACKEND_OFFLINE', 'Backend API is offline.');
    }
  }

  const dedupeKey = method === 'GET' ? path : null;
  if (dedupeKey && inflightGetRequests.has(dedupeKey)) {
    return inflightGetRequests.get(dedupeKey) as Promise<T>;
  }

  const run = (async () => {
    const authHeader = await getAuthHeader();
    const isFormData = options.body instanceof FormData;

    const headers: Record<string, string> = {
      ...authHeader,
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers as Record<string, string> | undefined),
    };

    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
      });
    } catch {
      backendOfflineUntil = Date.now() + 10_000;
      throw new ApiError(503, 'BACKEND_OFFLINE', 'Backend API is offline.');
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.success) {
      const code = payload?.error?.code ?? 'API_ERROR';
      const message = payload?.error?.message ?? `Request failed (${response.status})`;
      throw new ApiError(response.status, code, message);
    }

    return payload.data as T;
  })();

  if (dedupeKey) {
    inflightGetRequests.set(dedupeKey, run);
    run.finally(() => inflightGetRequests.delete(dedupeKey));
  }

  return run;
}
