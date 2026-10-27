export const env = {
  sessionSecret: process.env.SESSION_SECRET ?? "dev-only-insecure-secret-change-me-0123456789",
  jsonServerUrl: process.env.JSON_SERVER_URL ?? "http://127.0.0.1:4000",
};
