// server/tests/evidenceVerifier.test.js
const { verifyEvidence } = require('../utils/evidenceVerifier');

describe('evidenceVerifier', () => {
  const sampleResume =
    'Built a full-stack React.js and Node.js e-commerce platform using MongoDB and Express.';

  test('accepts exact verbatim evidence', () => {
    const analysis = {
      requirements: [
        {
          name: 'React.js',
          status: 'Matched',
          evidence: 'Built a full-stack React.js and Node.js e-commerce platform',
          evidenceType: 'project',
        },
      ],
    };

    const result = verifyEvidence(analysis, sampleResume);
    expect(result.requirements[0].status).toBe('Matched');
    expect(result.requirements[0].evidence).toBe(
      'Built a full-stack React.js and Node.js e-commerce platform'
    );
  });

  test('accepts case-insensitive evidence', () => {
    const analysis = {
      requirements: [
        {
          name: 'MongoDB',
          status: 'Matched',
          evidence: 'USING MONGODB AND EXPRESS.',
          evidenceType: 'project',
        },
      ],
    };

    const result = verifyEvidence(analysis, sampleResume);
    expect(result.requirements[0].status).toBe('Matched');
  });

  test('normalizes extra whitespace during verification', () => {
    const messyResume = 'Built   a   full-stack\nReact.js   application\twith   Redux.';
    const analysis = {
      requirements: [
        {
          name: 'React.js',
          status: 'Matched',
          evidence: 'Built a full-stack React.js application with Redux.',
          evidenceType: 'project',
        },
      ],
    };

    const result = verifyEvidence(analysis, messyResume);
    expect(result.requirements[0].status).toBe('Matched');
  });

  test('rejects fabricated evidence and downgrades to Missing', () => {
    const analysis = {
      requirements: [
        {
          name: 'Kubernetes',
          status: 'Matched',
          evidence: 'Deployed microservices on Kubernetes cluster',
          evidenceType: 'experience',
        },
      ],
    };

    const result = verifyEvidence(analysis, sampleResume);
    expect(result.requirements[0].status).toBe('Missing');
    expect(result.requirements[0].evidence).toBe('');
    expect(result.requirements[0].evidenceType).toBeNull();
  });

  test('clears evidence when status is Missing or evidence is empty', () => {
    const analysis = {
      requirements: [
        {
          name: 'Docker',
          status: 'Weak',
          evidence: '   ',
          evidenceType: 'skill',
        },
        {
          name: 'AWS',
          status: 'Missing',
          evidence: 'Some leftover text',
          evidenceType: 'experience',
        },
      ],
    };

    const result = verifyEvidence(analysis, sampleResume);
    expect(result.requirements[0].status).toBe('Missing');
    expect(result.requirements[0].evidence).toBe('');
    expect(result.requirements[0].evidenceType).toBeNull();

    expect(result.requirements[1].status).toBe('Missing');
    expect(result.requirements[1].evidence).toBe('');
    expect(result.requirements[1].evidenceType).toBeNull();
  });

  test('rejects evidence that appears only in JD and not in resume', () => {
    const jdOnlyQuote = 'Experience with GraphQL and Apollo Server required';
    const analysis = {
      requirements: [
        {
          name: 'GraphQL',
          status: 'Matched',
          evidence: jdOnlyQuote,
          evidenceType: 'experience',
        },
      ],
    };

    const result = verifyEvidence(analysis, sampleResume);
    expect(result.requirements[0].status).toBe('Missing');
    expect(result.requirements[0].evidence).toBe('');
    expect(result.requirements[0].evidenceType).toBeNull();
  });
});

