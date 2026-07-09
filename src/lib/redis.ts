import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL || "";
const token = process.env.UPSTASH_REDIS_REST_TOKEN || "";

const isConfigured =
  url.startsWith("https://") &&
  !url.includes("placeholder") &&
  token.length > 10 &&
  !token.includes("placeholder");

if (!isConfigured) {
  console.warn("[Redis] Upstash credentials missing or placeholder. Caching disabled.");
}

// No-op Redis stub used when credentials aren't configured
const noopRedis = {
  get: async () => null,
  set: async () => null,
  del: async () => null,
} as unknown as Redis;

export const redis: Redis = isConfigured
  ? new Redis({ url, token })
  : noopRedis;
