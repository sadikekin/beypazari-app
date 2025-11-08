import { config } from "dotenv";
import { z } from "zod";
 
if (process.env.NODE_ENV !== "production") {
  const result = config({ path: ".env.local" });
  if (result.error) {
    console.error(`Error loading .env.local file: ${result.error}`);
  }
}

const DEFAULT_PORT = 3002;

const envSchema = z
  .object({
    // Node environment
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().default(DEFAULT_PORT),

    // Logging
    LOG_LEVEL: z
      .enum(["trace", "debug", "info", "warn", "error", "fatal"])
      .default("info"),

    // Frontend URL for CORS
    FRONTEND_URL: z.url().default("http://localhost:3001"),

    // OpenRouter API Key
    OPENROUTER_API_KEY: z.string().min(1),

    // OpenRouter Model
    OPENROUTER_MODEL: z.string().default("openai/gpt-3.5-turbo"),

    // Runware API Key
    RUNWARE_API_KEY: z.string().min(1),
  })
  .catchall(z.any());

const parsedEnv = envSchema.parse(process.env);
export const env = Object.freeze(parsedEnv);

Object.defineProperty(exports, "env", {
  enumerable: true,
  configurable: false,
  writable: false,
});

export type Env = z.infer<typeof envSchema>;
