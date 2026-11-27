// server/tests/analysisSchema.test.js
const { analysisSchema } = require('../validators/analysisSchema');

describe('analysisSchema Zod validation', () => {
  const validPayload = {
    jobTitle: 'Software Developer',
    overallSummary: 'Strong MERN stack fit with minor cloud gaps.',
    requirements: [
      {
        name: 'React.js',
        description: 'Build interactive UIs with React',
        status: 'Matched',
        evidence: 'Developed React dashboard',
        evidenceType: 'project',
        reason: 'Demonstrated in project work',
        suggestion: 'Mention state management details',
      },
    ],
    strengths: ['React.js', 'Node.js'],
    skillGaps: ['Docker'],
    improvementPriorities: ['Add Docker experience if applicable'],
    generalSuggestions: ['Keep bullet points concise'],
  };

  test('accepts valid structured analysis JSON', () => {
    const result = analysisSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  test('rejects missing required properties', () => {
    const invalid = { jobTitle: 'Dev' };
    const result = analysisSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  test('rejects invalid requirement status', () => {
    const invalid = {
      ...validPayload,
      requirements: [{ ...validPayload.requirements[0], status: 'Perfect' }],
    };
    const result = analysisSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  test('rejects wrong data types', () => {
    const invalid = {
      ...validPayload,
      strengths: 'React.js',
    };
    const result = analysisSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  test('rejects excessive requirements (> 50)', () => {
    const tooMany = Array.from({ length: 51 }, (_, i) => ({
      ...validPayload.requirements[0],
      name: `Skill ${i}`,
    }));
    const result = analysisSchema.safeParse({
      ...validPayload,
      requirements: tooMany,
    });
    expect(result.success).toBe(false);
  });
});

