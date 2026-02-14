import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PCO_CLIENT_ID: z.string().min(1, 'Planning Center client id is required'),
  PCO_CLIENT_SECRET: z.string().min(1, 'Planning Center client secret is required'),
  PORT: z
    .string()
    .default('3333')
    .transform((val) => Number(val))
    .refine((val) => Number.isInteger(val) && val > 0, 'Port must be a positive integer'),
  HOST: z.string().default('0.0.0.0'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info')
});

export type EnvShape = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse({
  PCO_CLIENT_ID: process.env.PCO_CLIENT_ID,
  PCO_CLIENT_SECRET: process.env.PCO_CLIENT_SECRET,
  PORT: process.env.PORT ?? '3333',
  HOST: process.env.HOST ?? '0.0.0.0',
  LOG_LEVEL: process.env.LOG_LEVEL ?? 'info'
});

if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors);
  throw new Error('Cannot start server due to invalid environment variables');
}

export const env: EnvShape = parsed.data;
