import * as Sentry from "@sentry/nextjs";

export function reportUnexpectedError(error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error(error);
    return;
  }

  Sentry.captureException(error);
}
