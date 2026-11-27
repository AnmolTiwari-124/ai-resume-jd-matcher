// server/controllers/analyzeController.js
const { analysisSchema, analyzeRequestSchema } = require('../validators/analysisSchema');
const geminiService = require('../services/geminiService');
const { verifyEvidence } = require('../utils/evidenceVerifier');
const { calculateScore, calculateSummaryCounts } = require('../utils/scoreCalculator');

exports.analyze = async (req, res, next) => {
  try {
    const inputValidation = analyzeRequestSchema.safeParse(req.body);
    if (!inputValidation.success) {
      const firstIssue = inputValidation.error.issues[0];
      return res.status(400).json({
        success: false,
        message: firstIssue?.message || 'Invalid resume or job description input.',
      });
    }

    const { resumeText, jdText } = inputValidation.data;

    // First Gemini attempt
    let rawResult = await geminiService.analyze(resumeText, jdText);
    let parsed = analysisSchema.safeParse(rawResult);

    // Exactly one corrective retry if Zod validation fails
    if (!parsed.success) {
      const feedback = parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; ');

      rawResult = await geminiService.analyze(resumeText, jdText, feedback);
      parsed = analysisSchema.safeParse(rawResult);

      if (!parsed.success) {
        return res.status(502).json({
          success: false,
          message: 'AI response failed validation after retry. Please try again.',
        });
      }
    }

    // Verify all evidence quotes against resumeText only
    const verified = verifyEvidence(parsed.data, resumeText);

    // Calculate score and summary counts on backend
    const matchPercentage = calculateScore(verified.requirements);
    const summaryCounts = calculateSummaryCounts(verified.requirements);

    res.json({
      success: true,
      data: {
        ...verified,
        matchPercentage,
        summaryCounts,
      },
    });
  } catch (err) {
    next(err);
  }
};
