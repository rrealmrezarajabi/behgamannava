type SentryInitOptions = Parameters<
  typeof import("@sentry/nextjs").init
>[0];

const isProduction = process.env.NODE_ENV === "production";

export const sharedSentryOptions = {
  dsn: "https://01ce5d4f8342e6cc003f2e34a92431fe@o4511796021886976.ingest.de.sentry.io/4511796030079056",
  enabled: isProduction,
  tracesSampleRate: isProduction ? 0.1 : 0,
  enableLogs: false,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: {
      request: false,
      response: false,
    },
    httpBodies: [],
    urlQueryParams: false,
    graphQL: {
      document: false,
      variables: false,
    },
    genAI: {
      inputs: false,
      outputs: false,
    },
    databaseQueryData: false,
    stackFrameVariables: false,
  },
} satisfies SentryInitOptions;
