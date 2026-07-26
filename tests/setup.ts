import { vi, beforeEach } from "vitest";

process.env.AUTH_SECRET ??= "test-secret";
process.env.ADMIN_USERNAME ??= "admin";
process.env.ADMIN_PASSWORD ??= "test-password";
process.env.STORAGE_DRIVER ??= "local";
process.env.STORAGE_PUBLIC_BASE_URL ??= "/uploads";
process.env.UPSTASH_REDIS_REST_URL ??= "https://mock.upstash.local";
process.env.UPSTASH_REDIS_REST_TOKEN ??= "mock-token";
process.env.SENTRY_DSN ??= "";

vi.mock("server-only", () => ({}));

vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
});
