import type { NextFunction, Request, Response } from 'express';
import { query } from '../config/database.js';
import { env } from '../config/environment.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import type { UserRole } from '../types/express.js';
import { sendError } from '../utils/apiResponse.js';

async function resolveUserFromToken(token: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return null;
  }

  const userId = data.user.id;
  const email = data.user.email ?? '';
  const metaName =
    typeof data.user.user_metadata?.full_name === 'string'
      ? data.user.user_metadata.full_name
      : 'Citizen Explorer';

  // Ensure profile exists with default 'citizen' role (never accept role from client)
  const existing = await query<{ role: UserRole; full_name: string }>(
    `INSERT INTO public.profiles (id, full_name, role)
     VALUES ($1, $2, 'citizen')
     ON CONFLICT (id) DO UPDATE SET id = EXCLUDED.id
     RETURNING role, full_name`,
    [userId, metaName]
  );

  const profile = existing.rows[0];
  return {
    id: userId,
    email,
    role: profile?.role ?? ('citizen' as UserRole),
    fullName: profile?.full_name ?? metaName,
  };
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Missing or invalid Authorization Bearer token.');
  }

  if (!env.isSupabaseConfigured || !env.isDatabaseConfigured) {
    return sendError(
      res,
      503,
      'SERVICE_UNCONFIGURED',
      'Authentication and database services are not configured in this environment.'
    );
  }

  try {
    const token = authHeader.slice(7).trim();
    const user = await resolveUserFromToken(token);
    if (!user) {
      return sendError(res, 401, 'INVALID_TOKEN', 'Authentication token is invalid or expired.');
    }
    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuthenticate(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  if (!env.isSupabaseConfigured || !env.isDatabaseConfigured) {
    return next();
  }
  try {
    const token = authHeader.slice(7).trim();
    const user = await resolveUserFromToken(token);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore optional token verification failures
  }
  return next();
}
