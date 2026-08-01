import { afterEach, describe, expect, it, vi } from "vitest";
import * as Sentry from "@sentry/nextjs";

import { reportUnexpectedError } from "./report-error";

vi.mock("@sentry/nextjs", () => ({
  captureException: vi.fn(),
}));

const captureExceptionMock = vi.mocked(Sentry.captureException);

describe("reportUnexpectedError", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    captureExceptionMock.mockReset();
  });

  it("logs locally without sending to Sentry", () => {
    vi.stubEnv("NODE_ENV", "development");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("local failure");

    reportUnexpectedError(error);

    expect(consoleError).toHaveBeenCalledWith(error);
    expect(captureExceptionMock).not.toHaveBeenCalled();
  });

  it("sends unexpected production errors to Sentry", () => {
    vi.stubEnv("NODE_ENV", "production");
    const error = new Error("production failure");

    reportUnexpectedError(error);

    expect(captureExceptionMock).toHaveBeenCalledExactlyOnceWith(error);
  });
});
