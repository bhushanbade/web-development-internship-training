import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4020),
    CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
    JWT_SECRET: z
      .string()
      .trim()
      .default('capstone-dev-secret-change-in-production-32chars'),
    JWT_EXPIRES_IN: z.string().trim().default('2h'),
    DATABASE_URL: z.string().trim().optional().default(''),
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
      if (env.JWT_SECRET.length < 24 || env.JWT_SECRET.includes('dev-secret')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'Production JWT_SECRET must be at least 24 non-default characters.'
        });
      }
    }
  });

export type CapstoneEnv = z.infer<typeof envSchema>;

export function loadEnv(raw: Record<string, string | undefined> = process.env): CapstoneEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
  }
  return parsed.data;
}
