// server/middleware/browserId.js
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validates X-Browser-ID header as a UUID v4.
 * Note: Browser ID is a lightweight client identifier for report ownership, NOT secure authentication.
 */
module.exports = (req, res, next) => {
  const browserId = req.header('X-Browser-ID');
  if (!browserId || typeof browserId !== 'string') {
    return res.status(400).json({ success: false, message: 'Missing X-Browser-ID header.' });
  }

  const trimmed = browserId.trim();
  if (!UUID_V4_REGEX.test(trimmed)) {
    return res.status(400).json({ success: false, message: 'Invalid X-Browser-ID format. Expected UUID v4.' });
  }

  req.browserId = trimmed.toLowerCase();
  next();
};
