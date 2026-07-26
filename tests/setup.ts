import { vi, beforeEach } from "vitest";

// --- Deterministic env vars, set BEFORE any project module is imported ---
// shared/db/prisma.ts, shared/auth/auth.ts, shared/rate-limit/limiter.ts read
// these at import time, so they must exist before the first import happens.
process.env.AUTH_SECRET = "test-secret";
process.env.ADMIN_USERNAME = "admin";
process.env.ADMIN_PASSWORD = "test-password";
process.env.STORAGE_DRIVER = "local";
process.env.STORAGE_PUBLIC_BASE_URL = "/uploads";
process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.local";
process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";
process.env.SENTRY_DSN = "";

// --- "server-only" throws outside the Next.js server runtime; stub it out ---
vi.mock("server-only", () => ({}));

// --- next/cache: return the wrapped function untouched, so unit tests exercise
// the callback's real query logic without Next's cache runtime being involved.
// Integration tests that assert *invalidation calls* should re-mock revalidateTag/
// revalidatePath locally with vi.spyOn where needed.
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

// --- next/navigation: redirect() throws in real Next.js; make that explicit
// so action tests can assert on the thrown redirect target instead of a silent no-op.
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

// next-auth internally imports "next/server", which cannot be resolved
// outside a real Next.js runtime. Mock the package itself so shared/auth/auth.ts
// can still be imported for its NextAuth(...) call without crashing.
vi.mock("next-auth", () => {
  class MockAuthError extends Error {
    type: string;

    constructor(message?: string, options?: { type?: string }) {
      super(message);
      this.name = "AuthError";
      this.type = options?.type ?? "AuthError";
    }
  }

  class MockCredentialsSignin extends MockAuthError {
    code = "credentials";

    constructor() {
      super("Credentials sign-in failed", { type: "CredentialsSignin" });
      this.name = "CredentialsSignin";
    }
  }

  return {
    AuthError: MockAuthError,
    CredentialsSignin: MockCredentialsSignin,
    default: () => ({
      handlers: {},
      signIn: vi.fn(),
      signOut: vi.fn(),
      auth: vi.fn(),
    }),
  };
});

vi.mock("next-auth/providers/credentials", () => ({
  default: vi.fn((config: unknown) => config),
}));

// next/server (used directly by Route Handlers) cannot be resolved outside
// a real Next.js runtime either. Provide a minimal real-Response-based stand-in.
vi.mock("next/server", () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) =>
      new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: {
          "content-type": "application/json",
          ...(init?.headers ?? {}),
        },
      }),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});
