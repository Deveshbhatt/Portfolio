import 'dotenv/config';
import { z } from 'zod';

// Some hosts insist on a value, so "none" also means empty.
const optional = z.string().trim().optional().default('').transform((v) => (v.toLowerCase() === 'none' ? '' : v));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().trim().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
  MONGODB_DB: z.string().trim().min(1).default('devesh_portfolio'),
  FRONTEND_URL: z.string().trim().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().trim().default('12h'),
  ADMIN_CODE: z.string().trim().min(4, 'must be at least 4 characters'),
  ADMIN_PASSWORD: z.string().min(10, 'must be at least 10 characters').max(72),
  ADMIN_RESET: z.string().optional().default('false').transform((v) => v === 'true'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),
  CLOUDINARY_CLOUD_NAME: optional,
  CLOUDINARY_API_KEY: optional,
  CLOUDINARY_API_SECRET: optional,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  console.error(`Cannot start: fix these environment variables\n${lines.join('\n')}`);
  process.exit(1);
}

const data = parsed.data;

export const env = {
  ...data,
  isProduction: data.NODE_ENV === 'production',
  // Comma-separated list. Trailing slashes are removed because browsers never send them.
  allowedOrigins: data.FRONTEND_URL.split(',').map((o) => o.trim().replace(/\/+$/, '')).filter(Boolean),
  cloudinaryReady: Boolean(
    data.CLOUDINARY_CLOUD_NAME && data.CLOUDINARY_API_KEY && data.CLOUDINARY_API_SECRET
  ),
};
