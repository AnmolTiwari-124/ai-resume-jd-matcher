// server/tests/api.test.js
const request = require('supertest');
const mongoose = require('mongoose');

jest.mock('../services/geminiService', () => ({
  analyze: jest.fn(),
}));

jest.mock('../services/pdfService', () => ({
  extractText: jest.fn(),
}));

jest.mock('../models/Report');

const app = require('../app');
const geminiService = require('../services/geminiService');
const pdfService = require('../services/pdfService');
const Report = require('../models/Report');

const BROWSER_A = '11111111-1111-4111-8111-111111111111';
const BROWSER_B = '22222222-2222-4222-8222-222222222222';

const VALID_RESUME =
  'MCA graduate with strong experience building React.js and Node.js applications using Express and MongoDB.';
const VALID_JD =
  'Seeking a MERN stack developer proficient in React.js, Node.js, Express, MongoDB, and Docker.';

const VALID_AI_RESPONSE = {
  jobTitle: 'MERN Stack Developer',
  overallSummary: 'Good alignment with core MERN skills; missing Docker.',
  requirements: [
    {
      name: 'React.js',
      description: 'Frontend development with React.js',
      status: 'Matched',
      evidence: 'building React.js and Node.js applications',
      evidenceType: 'experience',
      reason: 'Directly evidenced in resume.',
      suggestion: 'Highlight component architecture.',
    },
    {
      name: 'Docker',
      description: 'Containerization with Docker',
      status: 'Matched', // Intentionally hallucinated evidence to test verifier
      evidence: 'Deployed 10 Docker containers in production',
      evidenceType: 'experience',
      reason: 'Claimed by AI',
      suggestion: 'Learn Docker fundamentals if interested.',
    },
  ],
  strengths: ['React.js', 'Node.js'],
  skillGaps: ['Docker'],
  improvementPriorities: ['Docker'],
  generalSuggestions: ['Quantify project impact where accurate.'],
};

describe('API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/analyze', () => {
    test('returns verified analysis and backend-calculated score', async () => {
      geminiService.analyze.mockResolvedValueOnce(VALID_AI_RESPONSE);

      const res = await request(app)
        .post('/api/analyze')
        .send({ resumeText: VALID_RESUME, jdText: VALID_JD });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.requirements[0].status).toBe('Matched');
      // Fabricated Docker quote must be downgraded to Missing
      expect(res.body.data.requirements[1].status).toBe('Missing');
      expect(res.body.data.requirements[1].evidence).toBe('');
      expect(res.body.data.matchPercentage).toBe(50);
    });

    test('retries once on invalid AI response and succeeds if retry is valid', async () => {
      geminiService.analyze
        .mockResolvedValueOnce({ invalid: true })
        .mockResolvedValueOnce(VALID_AI_RESPONSE);

      const res = await request(app)
        .post('/api/analyze')
        .send({ resumeText: VALID_RESUME, jdText: VALID_JD });

      expect(geminiService.analyze).toHaveBeenCalledTimes(2);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('returns 502 if both AI attempts fail validation', async () => {
      geminiService.analyze
        .mockResolvedValueOnce({ invalid: true })
        .mockResolvedValueOnce({ stillInvalid: true });

      const res = await request(app)
        .post('/api/analyze')
        .send({ resumeText: VALID_RESUME, jdText: VALID_JD });

      expect(geminiService.analyze).toHaveBeenCalledTimes(2);
      expect(res.status).toBe(502);
      expect(res.body.success).toBe(false);
    });

    test('rejects short or missing inputs with 400', async () => {
      const res = await request(app)
        .post('/api/analyze')
        .send({ resumeText: 'Too short', jdText: 'Too short' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects oversized inputs with 400', async () => {
      const huge = 'a'.repeat(30005);
      const res = await request(app)
        .post('/api/analyze')
        .send({ resumeText: huge, jdText: VALID_JD });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/extract-pdf', () => {
    test('rejects missing file with 400', async () => {
      const res = await request(app).post('/api/extract-pdf');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects non-PDF MIME type with 400', async () => {
      const res = await request(app)
        .post('/api/extract-pdf')
        .attach('file', Buffer.from('plain text'), {
          filename: 'resume.txt',
          contentType: 'text/plain',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid PDF signature with 400', async () => {
      const res = await request(app)
        .post('/api/extract-pdf')
        .attach('file', Buffer.from('NOT_A_PDF_HEADER'), {
          filename: 'fake.pdf',
          contentType: 'application/pdf',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/signature/i);
    });

    test('extracts text from a valid PDF', async () => {
      pdfService.extractText.mockResolvedValueOnce(VALID_RESUME);

      const res = await request(app)
        .post('/api/extract-pdf')
        .attach('file', Buffer.from('%PDF-1.4\n...'), {
          filename: 'resume.pdf',
          contentType: 'application/pdf',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.text).toBe(VALID_RESUME);
    });
  });

  describe('Reports CRUD & Browser Ownership', () => {
    const validReportBody = {
      jobTitle: 'MERN Stack Developer',
      resumeText: VALID_RESUME,
      jdText: VALID_JD,
      matchPercentage: 50,
      requirements: [
        {
          name: 'React.js',
          description: 'Frontend React',
          status: 'Matched',
          evidence: 'building React.js and Node.js applications',
          evidenceType: 'experience',
          reason: 'Evidenced',
          suggestion: 'Keep highlighting metrics.',
        },
      ],
      overallSummary: 'Good fit.',
      strengths: ['React.js'],
      skillGaps: [],
      improvementPriorities: [],
      generalSuggestions: [],
    };

    test('rejects missing or invalid X-Browser-ID', async () => {
      const resMissing = await request(app).get('/api/reports');
      expect(resMissing.status).toBe(400);

      const resInvalid = await request(app)
        .get('/api/reports')
        .set('X-Browser-ID', 'not-a-uuid');
      expect(resInvalid.status).toBe(400);
    });

    test('POST /api/reports saves report for browserId', async () => {
      const saveMock = jest.fn().mockResolvedValueOnce(true);
      Report.mockImplementation((data) => ({
        ...data,
        _id: new mongoose.Types.ObjectId().toString(),
        save: saveMock,
      }));

      const res = await request(app)
        .post('/api/reports')
        .set('X-Browser-ID', BROWSER_A)
        .send(validReportBody);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(saveMock).toHaveBeenCalledTimes(1);
    });

    test('GET /api/reports returns reports for current browserId', async () => {
      const mockReports = [{ _id: '1', jobTitle: 'MERN Dev', matchPercentage: 80 }];
      const selectMock = jest.fn().mockResolvedValueOnce(mockReports);
      const sortMock = jest.fn().mockReturnValue({ select: selectMock });
      Report.find.mockReturnValue({ sort: sortMock });

      const res = await request(app)
        .get('/api/reports')
        .set('X-Browser-ID', BROWSER_A);

      expect(res.status).toBe(200);
      expect(Report.find).toHaveBeenCalledWith({ browserId: BROWSER_A });
      expect(res.body.data).toEqual(mockReports);
    });

    test('GET /api/reports/:id enforces ownership and rejects cross-browser access', async () => {
      const reportId = new mongoose.Types.ObjectId().toString();
      Report.findOne.mockResolvedValueOnce(null);

      const res = await request(app)
        .get(`/api/reports/${reportId}`)
        .set('X-Browser-ID', BROWSER_B);

      expect(res.status).toBe(404);
      expect(Report.findOne).toHaveBeenCalledWith({
        _id: reportId,
        browserId: BROWSER_B,
      });
    });

    test('DELETE /api/reports/:id deletes owned report and rejects cross-browser delete', async () => {
      const reportId = new mongoose.Types.ObjectId().toString();
      Report.findOneAndDelete.mockResolvedValueOnce({ _id: reportId });

      const resOwned = await request(app)
        .delete(`/api/reports/${reportId}`)
        .set('X-Browser-ID', BROWSER_A);

      expect(resOwned.status).toBe(200);
      expect(resOwned.body.success).toBe(true);

      Report.findOneAndDelete.mockResolvedValueOnce(null);
      const resOther = await request(app)
        .delete(`/api/reports/${reportId}`)
        .set('X-Browser-ID', BROWSER_B);

      expect(resOther.status).toBe(404);
    });
  });
});

