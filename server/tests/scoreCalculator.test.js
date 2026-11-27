// server/tests/scoreCalculator.test.js
const { calculateScore, calculateSummaryCounts } = require('../utils/scoreCalculator');

describe('scoreCalculator', () => {
  test('returns 100 when all requirements are Matched', () => {
    const reqs = [{ status: 'Matched' }, { status: 'Matched' }, { status: 'Matched' }];
    expect(calculateScore(reqs)).toBe(100);
  });

  test('returns 50 when all requirements are Weak', () => {
    const reqs = [{ status: 'Weak' }, { status: 'Weak' }];
    expect(calculateScore(reqs)).toBe(50);
  });

  test('returns 50 when all requirements are Hidden', () => {
    const reqs = [{ status: 'Hidden' }, { status: 'Hidden' }];
    expect(calculateScore(reqs)).toBe(50);
  });

  test('returns 0 when all requirements are Missing', () => {
    const reqs = [{ status: 'Missing' }, { status: 'Missing' }];
    expect(calculateScore(reqs)).toBe(0);
  });

  test('calculates mixed statuses accurately (5 Matched, 2 Weak, 1 Hidden, 2 Missing = 65%)', () => {
    const reqs = [
      { status: 'Matched' },
      { status: 'Matched' },
      { status: 'Matched' },
      { status: 'Matched' },
      { status: 'Matched' },
      { status: 'Weak' },
      { status: 'Weak' },
      { status: 'Hidden' },
      { status: 'Missing' },
      { status: 'Missing' },
    ];
    expect(calculateScore(reqs)).toBe(65);
  });

  test('handles zero requirements safely', () => {
    expect(calculateScore([])).toBe(0);
    expect(calculateScore(null)).toBe(0);
    expect(calculateScore(undefined)).toBe(0);
  });

  test('calculateSummaryCounts returns accurate counts', () => {
    const reqs = [
      { status: 'Matched' },
      { status: 'Weak' },
      { status: 'Hidden' },
      { status: 'Missing' },
      { status: 'Matched' },
    ];
    expect(calculateSummaryCounts(reqs)).toEqual({
      total: 5,
      matched: 2,
      weak: 1,
      hidden: 1,
      missing: 1,
    });
  });
});

