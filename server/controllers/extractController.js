// server/controllers/extractController.js
const pdfService = require('../services/pdfService');

const MIN_EXTRACTED_CHARS = 30;
const MAX_EXTRACTED_CHARS = 50000;

exports.extractPdf = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
    }

    const rawText = await pdfService.extractText(req.file.buffer);
    const cleanedText = rawText.replace(/\r\n/g, '\n').trim();

    if (!cleanedText || cleanedText.length < MIN_EXTRACTED_CHARS) {
      return res.status(422).json({
        success: false,
        message: 'Could not extract readable text from this PDF. It may be scanned or image-only.',
      });
    }

    if (cleanedText.length > MAX_EXTRACTED_CHARS) {
      return res.status(422).json({
        success: false,
        message: `Extracted text exceeds the ${MAX_EXTRACTED_CHARS.toLocaleString()} character limit.`,
      });
    }

    res.json({ success: true, text: cleanedText });
  } catch (err) {
    next(err);
  }
};
