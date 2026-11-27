// server/utils/scoreCalculator.js
/**
 * Calculate JD Match Estimate percentage.
 * Weights: Matched = 1, Weak = 0.5, Hidden = 0.5, Missing = 0
 * @param {Array} requirements
 * @returns {number} rounded integer percentage (0-100)
 */
function calculateScore(requirements) {
  if (!Array.isArray(requirements) || requirements.length === 0) return 0;

  const total = requirements.length;
  const sum = requirements.reduce((acc, req) => {
    switch (req.status) {
      case 'Matched':
        return acc + 1;
      case 'Weak':
      case 'Hidden':
        return acc + 0.5;
      case 'Missing':
      default:
        return acc;
    }
  }, 0);

  return Math.round((sum / total) * 100);
}

/**
 * Compute requirement status counts.
 * @param {Array} requirements
 * @returns {{ total: number, matched: number, weak: number, hidden: number, missing: number }}
 */
function calculateSummaryCounts(requirements) {
  const counts = {
    total: 0,
    matched: 0,
    weak: 0,
    hidden: 0,
    missing: 0,
  };

  if (!Array.isArray(requirements)) return counts;

  counts.total = requirements.length;
  for (const req of requirements) {
    if (req.status === 'Matched') counts.matched += 1;
    else if (req.status === 'Weak') counts.weak += 1;
    else if (req.status === 'Hidden') counts.hidden += 1;
    else counts.missing += 1;
  }

  return counts;
}

module.exports = { calculateScore, calculateSummaryCounts };
