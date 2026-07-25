import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

export const loginRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "15 m"),
  prefix: "ratelimit:login",
});

export const contactFormRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(2, "1 h"),
  prefix: "ratelimit:contact",
});
