import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const keys = () =>
  createEnv({
    server: {
      OPENROUTER_API_KEY: z.string().min(1),
    },
    client: {},
    runtimeEnv: {
      OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    },
  });
