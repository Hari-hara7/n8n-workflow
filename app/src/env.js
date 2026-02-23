import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Server-side environment variables schema.
   * DATABASE_URL: PostgreSQL connection string for Prisma
   * N8N_WEBHOOK_URL: n8n webhook endpoint for daily accountability reminders
   */
  server: {
    DATABASE_URL: z.string().url(),
    N8N_WEBHOOK_URL: z.string().url(),
    NODE_ENV: z.enum(["development", "test", "production"]),
  },

  /**
   * Client-side environment variables schema.
   */
  client: {
    // NEXT_PUBLIC_CLIENTVAR: z.string(),
  },

  /**
   * Manual destructure for edge runtimes and client-side.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
