import dotenv from 'dotenv';
import { z } from 'zod';

if (!process.env.VITEST) {
  dotenv.config();
}

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.preprocess(
    (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
    z.enum(['development', 'test', 'production']).default('development')
  ),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  ...raw,
  isDatabaseConfigured: Boolean(
    raw.DATABASE_URL && !raw.DATABASE_URL.includes('your-password')
  ),
  isSupabaseConfigured: Boolean(
    raw.SUPABASE_URL &&
      !raw.SUPABASE_URL.includes('your-project-ref') &&
      raw.SUPABASE_SERVICE_ROLE_KEY &&
      !raw.SUPABASE_SERVICE_ROLE_KEY.includes('your-supabase')
  ),
  isAiConfigured: Boolean(raw.OPENAI_API_KEY && raw.OPENAI_API_KEY.trim().length > 10),
};
