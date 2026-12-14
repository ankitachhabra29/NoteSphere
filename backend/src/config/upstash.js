import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import dotenv from "dotenv";
dotenv.config();

const hasUpstashCredentials =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

let ratelimit;

if (hasUpstashCredentials) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(100, "60 s"),
  });
} else if (process.env.NODE_ENV === "production") {
  throw new Error("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are required in production.");
} else {
  const windows = new Map();
  const windowMs = 60_000;

  ratelimit = {
    async limit(key) {
      const now = Date.now();
      let window = windows.get(key);

      if (!window || window.resetAt <= now) {
        window = { count: 0, resetAt: now + windowMs };
        windows.set(key, window);
      }

      window.count += 1;
      return { success: window.count <= 100 };
    },
  };

  console.warn("Upstash credentials are missing; using an in-memory development rate limit.");
}

export default ratelimit;
