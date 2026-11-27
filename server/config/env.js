// server/config/env.js
const REQUIRED_ENV_VARS = [
  'MONGODB_URI',
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'CLIENT_URL',
];

/**
 * Validate required environment variables on server startup.
 * Throws a clear error if any required variable is missing.
 */
function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter(
    (key) => !process.env[key] || !String(process.env[key]).trim()
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. Check server/.env`
    );
  }
}

module.exports = { validateEnv, REQUIRED_ENV_VARS };

