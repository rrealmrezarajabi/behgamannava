import { afterEach, describe, expect, it, vi } from "vitest";

async function loadConfig(nodeEnv: string) {
  vi.stubEnv("NODE_ENV", nodeEnv);
  vi.resetModules();

  return import("../../sentry.shared.config");
}

describe("shared Sentry configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("does not send events or traces outside production", async () => {
    const { sharedSentryOptions } = await loadConfig("development");

    expect(sharedSentryOptions.enabled).toBe(false);
    expect(sharedSentryOptions.tracesSampleRate).toBe(0);
  });

  it("uses conservative tracing and explicit data minimization in production", async () => {
    const { sharedSentryOptions } = await loadConfig("production");

    expect(sharedSentryOptions.enabled).toBe(true);
    expect(sharedSentryOptions.tracesSampleRate).toBe(0.1);
    expect(sharedSentryOptions.enableLogs).toBe(false);
    expect(sharedSentryOptions.dataCollection).toMatchObject({
      userInfo: false,
      cookies: false,
      httpHeaders: { request: false, response: false },
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      stackFrameVariables: false,
    });
  });
});
