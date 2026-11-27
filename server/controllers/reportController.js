// server/controllers/reportController.js
const mongoose = require('mongoose');
const Report = require('../models/Report');
const { createReportSchema } = require('../validators/analysisSchema');
const { calculateScore, calculateSummaryCounts } = require('../utils/scoreCalculator');

// GET /api/reports
exports.getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ browserId: req.browserId })
      .sort({ createdAt: -1 })
      .select('jobTitle matchPercentage summaryCounts overallSummary createdAt');
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/:id
exports.getReport = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID.' });
    }

    const report = await Report.findOne({ _id: req.params.id, browserId: req.browserId });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const validation = createReportSchema.safeParse(req.body);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return res.status(400).json({
        success: false,
        message: firstIssue?.message || 'Invalid report payload.',
      });
    }

    const payload = validation.data;
    const summaryCounts = calculateSummaryCounts(payload.requirements);
    const matchPercentage = calculateScore(payload.requirements);

    const report = new Report({
      browserId: req.browserId,
      jobTitle: payload.jobTitle,
      resumeText: payload.resumeText,
      jdText: payload.jdText,
      matchPercentage,
      requirements: payload.requirements,
      summaryCounts,
      overallSummary: payload.overallSummary,
      strengths: payload.strengths,
      skillGaps: payload.skillGaps,
      improvementPriorities: payload.improvementPriorities,
      generalSuggestions: payload.generalSuggestions,
    });

    await report.save();
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/reports/:id
exports.deleteReport = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID.' });
    }

    const report = await Report.findOneAndDelete({ _id: req.params.id, browserId: req.browserId });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    res.json({ success: true, message: 'Report deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
