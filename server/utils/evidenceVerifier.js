// server/utils/evidenceVerifier.js
/**
 * Normalize whitespace and case for exact substring comparison.
 * @param {string} str
 * @returns {string}
 */
function normalize(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Verify that each requirement's evidence exists verbatim in the resume text.
 * - Ignores capitalization and normalizes whitespace.
 * - Verifies against resumeText only (rejects invented or JD-only quotes).
 * - If evidence is missing or unverified, status becomes 'Missing', evidence becomes '', evidenceType becomes null.
 * - If status is 'Missing', ensures evidence is '' and evidenceType is null.
 *
 * @param {object} analysis
 * @param {string} resumeText
 * @returns {object}
 */
function verifyEvidence(analysis, resumeText) {
  const resumeNorm = normalize(resumeText);

  const updatedRequirements = (analysis.requirements || []).map((req) => {
    if (req.status === 'Missing') {
      return {
        ...req,
        status: 'Missing',
        evidence: '',
        evidenceType: null,
      };
    }

    const rawEvidence = typeof req.evidence === 'string' ? req.evidence.trim() : '';
    const evidenceNorm = normalize(rawEvidence);

    if (!evidenceNorm || !resumeNorm.includes(evidenceNorm)) {
      return {
        ...req,
        status: 'Missing',
        evidence: '',
        evidenceType: null,
        reason: 'No verbatim supporting evidence was verified in the resume.',
        suggestion:
          req.suggestion ||
          `If you have real experience with ${req.name}, add a concrete project or role bullet describing it.`,
      };
    }

    return {
      ...req,
      evidence: rawEvidence,
      evidenceType: req.evidenceType || 'other',
    };
  });

  return {
    ...analysis,
    requirements: updatedRequirements,
  };
}

module.exports = { verifyEvidence, normalize };
