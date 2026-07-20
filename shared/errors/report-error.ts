export function reportUnexpectedError(error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  }

  // Later:
  // Sentry.captureException(error);
}
