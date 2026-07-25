import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

// یک limiter مجزا برای هر عملیات، چون سقف‌های متفاوتی می‌خوان
export const loginRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "60 s"), // ۵ تلاش در دقیقه
  prefix: "ratelimit:login",
});

export const contactFormRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "60 s"), // ۳ پیام در دقیقه
  prefix: "ratelimit:contact",
});

export const imageUploadRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "60 s"), // ۱۰ آپلود در دقیقه
  prefix: "ratelimit:upload",
});
