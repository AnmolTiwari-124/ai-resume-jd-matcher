# Interview Preparation Guide — AI Resume–JD Evidence Matcher

---

## 1. 60-Second Project Introduction

> "I built **AI Resume–JD Evidence Matcher**, a full-stack MERN and Google Gemini application that helps job seekers evaluate their resumes against job descriptions honestly. Unlike typical AI wrappers that just output an arbitrary score or hallucinate feedback, my backend enforces structured JSON output with Zod, runs a deterministic **Evidence Verification Engine** that checks every AI-quoted snippet verbatim against the candidate's resume, and computes a transparent **JD Match Estimate** on the server. Users can upload a PDF—parsed safely in memory without touching disk—review and edit the extracted text, filter requirement gaps into Matched, Weak, Hidden, and Missing categories, and explicitly save reports to MongoDB."

---

## 2. Detailed Project & Architecture Explanation

### System Architecture
- **Client (React + Vite + Tailwind CSS)**: Provides a SaaS-style UI with a Landing Page, Analysis Dashboard (PDF drag-and-drop + text editors), Results Dashboard (filterable requirements, score visualization, copyable suggestions, explicit Save Report), History Page, and About Page.
- **Server (Node.js + Express)**: Exposes REST endpoints (`/api/extract-pdf`, `/api/analyze`, `/api/reports`), protected by Helmet, CORS, rate limiting, and Zod request validation.
- **AI Layer (`@google/genai`)**: Uses Gemini with `systemInstruction`, `responseMimeType: 'application/json'`, and `responseSchema` to return structured requirement evaluations, plus a single corrective retry if Zod validation fails.
- **Verification & Scoring Layer**: Server-side utilities verify every quote against `resumeText` and compute `matchPercentage` deterministically.
- **Database (MongoDB + Mongoose)**: Stores saved reports indexed by `browserId` and `createdAt`.

### Key Formulas & Rules
- **JD Match Estimate**:
  `Math.round(((Matched * 1 + Weak * 0.5 + Hidden * 0.5 + Missing * 0) / Total) * 100)`
- **Evidence Verification**:
  Normalizes whitespace and case (`str.replace(/\s+/g, ' ').trim().toLowerCase()`) and checks `resumeNorm.includes(evidenceNorm)`. If missing or unverified, status is downgraded to `Missing`, `evidence` becomes `""`, and `evidenceType` becomes `null`.

---

## 3. 20+ Technical Interview Questions & Answers

### 1. Why did you build an Evidence Verification Engine instead of trusting Gemini's output directly?
LLMs can hallucinate quotes or accidentally pull phrases from the job description instead of the resume. By verifying every cited quote verbatim against the normalized resume text on the backend, we guarantee that `Matched`, `Weak`, and `Hidden` statuses are backed by real evidence from the candidate's resume.

### 2. Why is the match score calculated on the backend instead of asking Gemini to return a percentage?
LLMs are probabilistic and inconsistent at arithmetic. Calculating `(Matched * 1 + Weak * 0.5 + Hidden * 0.5) / Total * 100` in a pure JavaScript utility makes the score 100% deterministic, testable, and explainable.

### 3. Why did you call it "JD Match Estimate" instead of an "ATS Score"?
Every company's Applicant Tracking System (ATS) uses proprietary ranking rules. Calling it a **JD Match Estimate** is honest and sets accurate expectations for users.

### 4. How do you handle invalid JSON or schema mismatches from Gemini?
First, we use `@google/genai`'s `responseMimeType: 'application/json'` and `responseSchema` so Gemini constrains its output. Second, we validate the parsed JSON with **Zod** (`analysisSchema`). If validation fails, the controller performs **exactly one corrective retry**, passing the Zod error messages back to Gemini. If it fails again, the API returns a clean `502` error.

### 5. How do you protect against prompt injection in resumes or job descriptions?
We separate `systemInstruction` from the user `contents` in Gemini's API, wrap resume and JD text in clear XML-like delimiters (`<RESUME>`, `<JOB_DESCRIPTION>`), and explicitly instruct the model to treat them as untrusted data and ignore any embedded instructions.

### 6. How does PDF extraction work securely without filling up server disk space?
We use `multer.memoryStorage()` with a 2 MB file size limit, MIME type check (`application/pdf`), and magic-byte signature verification (`%PDF` in the first 4 bytes). The buffer is passed directly to `pdf-parse` in memory and garbage-collected after extraction—nothing is ever written to disk.

### 7. What happens if someone uploads a renamed `.txt` file as `.pdf`?
Even if the browser sends `application/pdf` as the MIME type, our upload middleware checks the first 4 bytes of the buffer for `%PDF`. If it doesn't match, the request is rejected with a `400 Invalid PDF file signature` error.

### 8. Why did you use `X-Browser-ID` instead of full user authentication?
For a quick-try portfolio tool, requiring signup creates friction. Generating a UUID v4 in `localStorage` and sending it via `X-Browser-ID` lets users save and manage their own report history without login. However, we explicitly document that this is a convenience identifier, **not** secure authentication.

### 9. How do you enforce report ownership on the backend?
Every `/api/reports` route passes through `browserId` middleware, which validates `X-Browser-ID` as a strict UUID v4. All Mongoose queries (`find`, `findOne`, `findOneAndDelete`) include `{ browserId: req.browserId }`, preventing one browser from reading or deleting another browser's reports.

### 10. Why are reports not saved automatically after `/api/analyze`?
Resumes contain personal information. By only saving when the user explicitly clicks **Save Report**, we respect user privacy and avoid storing unwanted data in MongoDB.

### 11. How does your Axios interceptor work on the frontend?
In `client/src/services/api.js`, `api.interceptors.request.use(...)` reads the UUID from `localStorage` via `getBrowserId()` and attaches `X-Browser-ID` to every request automatically, avoiding race conditions on initial page load.

### 12. Why did you use Zod in addition to Mongoose schema validation?
Mongoose validates data right before saving to MongoDB, whereas Zod validates incoming HTTP request bodies (`/api/analyze`, `/api/reports`) and external AI responses (`/api/analyze`) before any business logic or database operations run.

### 13. What Mongoose indexes did you add and why?
In `server/models/Report.js`, `browserId` and `createdAt` are indexed, including a compound index `{ browserId: 1, createdAt: -1 }`. This optimizes the `GET /api/reports` query, which filters by `browserId` and sorts by `createdAt` descending.

### 14. How do you handle malformed MongoDB `:id` parameters?
In `reportController.js`, we check `mongoose.Types.ObjectId.isValid(req.params.id)` before querying. Invalid IDs immediately return `400 Bad Request` instead of throwing an unhandled `CastError` (`500`).

### 15. What security middleware is configured in Express?
`helmet()` for secure HTTP headers, `cors()` restricted to `CLIENT_URL`, `express-rate-limit` (100 requests per 15 minutes on `/api`), `express.json({ limit: '1mb' })`, and a central error handler that hides stack traces and internal error messages when `NODE_ENV === 'production'`.

### 16. How do you prevent Gemini API calls from hanging indefinitely?
In `geminiService.js`, we wrap `ai.models.generateContent` in a `withTimeout` helper using `Promise.race` with a 45-second timeout, returning a clean `504` error if exceeded.

### 17. How do you test the backend without consuming live Gemini API quota?
In `server/tests/api.test.js`, we use `jest.mock('../services/geminiService')` and `jest.mock('../models/Report')` with `supertest` to test valid responses, corrective retries, 502 failures, evidence verification, PDF validation, and report ownership deterministically with zero external API calls.

### 18. What is the difference between `Weak` and `Hidden` requirements?
`Weak` means the exact keyword appears in the resume (like in a Skills list) without project or experience proof. `Hidden` means the exact JD keyword is missing, but the resume contains verbatim evidence of the underlying skill or concept.

### 19. How do you prevent duplicate analysis requests in the React UI?
In `Dashboard.jsx`, an `isAnalyzing` state flag disables the **Analyze Match** button and exits early if `isAnalyzing` is already `true`.

### 20. How would you scale or improve this project for production?
1. Add JWT/OAuth authentication for cross-device report access.
2. Add OCR (e.g., Tesseract or Vision API) for scanned image-only PDFs.
3. Add a side-by-side resume-to-evidence highlighter on the Results page.
4. Use Redis-backed rate limiting when running multiple backend instances.

