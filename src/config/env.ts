import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "Database URL is required"),
  ACCESS_TOKEN_SECRET: z.string().min(32, "Access token secret must be at least 32 characters"),
  REFRESH_TOKEN_SECRET: z.string().min(32, "Refresh token secret must be at least 32 characters"),
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export const env = envSchema.parse(process.env);