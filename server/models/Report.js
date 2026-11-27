// server/models/Report.js
const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Matched', 'Weak', 'Hidden', 'Missing'],
      required: true,
    },
    evidence: { type: String, default: '' },
    evidenceType: { type: String, default: null },
    reason: { type: String, default: '' },
    suggestion: { type: String, default: '' },
  },
  { _id: false }
);

const summaryCountsSchema = new mongoose.Schema(
  {
    total: { type: Number, required: true, min: 0 },
    matched: { type: Number, required: true, min: 0 },
    weak: { type: Number, required: true, min: 0 },
    hidden: { type: Number, required: true, min: 0 },
    missing: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema({
  browserId: { type: String, required: true, index: true },
  jobTitle: { type: String, required: true, trim: true },
  resumeText: { type: String, required: true, maxlength: 30000 },
  jdText: { type: String, required: true, maxlength: 20000 },
  matchPercentage: { type: Number, required: true, min: 0, max: 100 },
  requirements: { type: [requirementSchema], required: true },
  summaryCounts: { type: summaryCountsSchema, required: true },
  overallSummary: { type: String, required: true },
  strengths: { type: [String], default: [] },
  skillGaps: { type: [String], default: [] },
  improvementPriorities: { type: [String], default: [] },
  generalSuggestions: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now, index: true },
});

reportSchema.index({ browserId: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
