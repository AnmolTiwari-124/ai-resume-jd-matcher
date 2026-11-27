// server/services/pdfService.js
const pdfParse = require('pdf-parse');

/**
 * Extract text from a PDF buffer.
 * Rejects malformed or encrypted PDFs with clean 422 errors.
 * @param {Buffer} dataBuffer
 * @returns {Promise<string>}
 */
async function extractText(dataBuffer) {
  try {
    const data = await pdfParse(dataBuffer);
    return typeof data?.text === 'string' ? data.text : '';
  } catch (err) {
    const msg = (err.message || '').toLowerCase();
    if (msg.includes('password') || msg.includes('encrypt')) {
      const encErr = new Error('Encrypted or password-protected PDFs are not supported.');
      encErr.status = 422;
      throw encErr;
    }
    const parseErr = new Error('Unable to parse PDF. The file may be corrupted or malformed.');
    parseErr.status = 422;
    throw parseErr;
  }
}

module.exports = { extractText };
