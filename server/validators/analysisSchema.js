// server/validators/analysisSchema.js
const { z } = require('zod');

const requirementSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().min(1).max(600),
  status: z.enum(['Matched', 'Weak', 'Hidden', 'Missing']),
  evidence: z.string().max(1000).default(''),
  evidenceType: z.string().max(100).nullable().optional().default(null),
  reason: z.string().min(1).max(1000),
  suggestion: z.string().min(1).max(1000),
});

const analysisSchema = z.object({
  jobTitle: z.string().min(1).max(200),
  overallSummary: z.string().min(1).max(2500),
  requirements: z.array(requirementSchema).min(1).max(50),
  strengths: z.array(z.string().max(500)).max(20).default([]),
  skillGaps: z.array(z.string().max(500)).max(20).default([]),
  improvementPriorities: z.array(z.string().max(500)).max(20).default([]),
  generalSuggestions: z.array(z.string().max(500)).max(20).default([]),
});

const analyzeRequestSchema = z.object({
  resumeText: z
    .string({ required_error: 'Resume text is required.' })
    .trim()
    .min(50, 'Resume text must be at least 50 characters.')
    .max(30000, 'Resume text cannot exceed 30,000 characters.'),
  jdText: z
    .string({ required_error: 'Job description is required.' })
    .trim()
    .min(50, 'Job description must be at least 50 characters.')
    .max(20000, 'Job description cannot exceed 20,000 characters.'),
});

const summaryCountsSchema = z.object({
  total: z.number().int().min(0),
  matched: z.number().int().min(0),
  weak: z.number().int().min(0),
  hidden: z.number().int().min(0),
  missing: z.number().int().min(0),
});

const createReportSchema = z.object({
  jobTitle: z.string().trim().min(1).max(200),
  resumeText: z.string().trim().min(50).max(30000),
  jdText: z.string().trim().min(50).max(20000),
  matchPercentage: z.number().min(0).max(100),
  requirements: z.array(requirementSchema).min(1).max(50),
  summaryCounts: summaryCountsSchema.optional(),
  overallSummary: z.string().trim().min(1).max(2500),
  strengths: z.array(z.string().max(500)).max(20).default([]),
  skillGaps: z.array(z.string().max(500)).max(20).default([]),
  improvementPriorities: z.array(z.string().max(500)).max(20).default([]),
  generalSuggestions: z.array(z.string().max(500)).max(20).default([]),
});

module.exports = {
  requirementSchema,
  analysisSchema,
  analyzeRequestSchema,
  summaryCountsSchema,
  createReportSchema,
};
