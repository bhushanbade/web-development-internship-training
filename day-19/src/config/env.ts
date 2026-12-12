import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4019),
    CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
    JWT_SECRET: z
      .string()
      .trim()
      .default('dev-secret-change-in-production-min24chars'),
    DATABASE_URL: z.string().trim().optional().default(''),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60_000),
    RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10_000).default(60),
    LOG_LEVEL: z.enum(['silent', 'info', 'error']).default('info')
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      if (!env.DATABASE_URL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DATABASE_URL'],
          message: 'DATABASE_URL is required in production.'
        });
      }
      if (
        env.JWT_SECRET.length < 24 ||
        env.JWT_SECRET.includes('dev-secret') ||
        env.JWT_SECRET.includes('replace')
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'Production JWT_SECRET must be a strong non-default secret (>= 24 characters).'
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(rawEnv: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${messages}`);
  }
  return parsed.data;
}
