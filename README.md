# AI Resume–JD Evidence Matcher

An evidence-first MERN + Google Gemini application that compares a candidate's resume against a job description, extracts key requirements, verifies every AI-cited quote verbatim against the resume text, and computes a transparent **JD Match Estimate** without ever encouraging fabricated experience.

---

## Features

- **Resume Input & Safe PDF Extraction**: Paste resume text directly or drag-and-drop a PDF (up to 2 MB). PDFs are validated by MIME type and `%PDF` signature, parsed in memory (never saved to disk), and editable before analysis.
- **Structured AI Requirement Analysis**: Uses the official `@google/genai` SDK with `responseSchema` structured JSON output, prompt-injection separation, Zod validation, and one corrective retry.
- **Server-Side Evidence Verification**: Every AI-quoted snippet is normalized (case-insensitive, collapsed whitespace) and checked verbatim against the resume text only. Unverified or JD-only quotes are discarded and downgraded to `Missing`.
- **4-Category Requirement Classification**:
  - **Matched (1.0 pt)**: Explicitly mentioned and backed by project/work experience.
  - **Weak (0.5 pt)**: Mentioned in the resume (e.g., skills list) without supporting context.
  - **Hidden (0.5 pt)**: Underlying capability is evidenced even if the exact JD keyword is absent.
  - **Missing (0.0 pt)**: No verified evidence in the resume.
- **Deterministic JD Match Estimate**: Calculated on the backend—never by the LLM.
- **Explicit Save & History**: Reports are saved to MongoDB only when the user clicks **Save Report**, scoped by a browser UUID (`X-Browser-ID`).

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, `@google/genai`, Zod, Multer, `pdf-parse`, Helmet, CORS, Express Rate Limit
- **Testing**: Jest, Supertest, Vitest, React Testing Library

---

## Architecture Diagram

```
+-----------------------+        HTTP + X-Browser-ID        +----------------------------+
|   React + Vite UI     | --------------------------------> |    Express.js REST API     |
|  (Dashboard, Results, |                                   |  (Helmet, CORS, RateLimit) |
|   History, About)     | <-------------------------------- |                            |
+-----------------------+         JSON Responses            +----------------------------+
                                                               |          |           |
                                      +------------------------+          |           +----------------------+
                                      v                                   v                                  v
                        +---------------------------+       +---------------------------+      +---------------------------+
                        |  PDF Extraction Service   |       |  Google Gemini (@genai)   |      |   MongoDB + Mongoose      |
                        |  (Multer Memory +         |       |  Structured JSON + Zod    |      |   (Report Collection,     |
                        |   pdf-parse)              |       |  + Evidence Verifier      |      |    Explicit Save Only)    |
                        +---------------------------+       +---------------------------+      +---------------------------+
```

---

## Folder Structure

```
ai-resume-jd-matcher/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── __tests__/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── setupTests.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.cjs
│   ├── tailwind.config.cjs
│   └── vite.config.js
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── .gitignore
├── INTERVIEW_PREPARATION.md
├── package.json
└── README.md
```

---

## Installation & Environment Setup

### 1. Install Dependencies

From the root `ai-resume-jd-matcher/` directory:

```bash
npm install
```

### 2. Backend Environment (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/resume_jd_matcher
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
CLIENT_URL=http://localhost:5173
```

- **MongoDB**: Run MongoDB locally or create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and paste the connection string into `MONGODB_URI`.
- **Gemini API**: Generate an API key in [Google AI Studio](https://aistudio.google.com/) and set `GEMINI_API_KEY` and `GEMINI_MODEL`.

### 3. Frontend Environment (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Running Locally

- **Run both frontend & backend concurrently**:
  ```bash
  npm run dev
  ```
- **Run backend only**:
  ```bash
  npm run dev --workspace=server
  ```
- **Run frontend only**:
  ```bash
  npm run dev --workspace=client
  ```
- **Build**:
  ```bash
  npm run build
  ```

---

## Testing

- **Run all tests**:
  ```bash
  npm test
  ```
- **Backend tests (Jest + Supertest, Gemini mocked)**:
  ```bash
  npm run test:server
  ```
- **Frontend tests (Vitest + React Testing Library)**:
  ```bash
  npm run test:client
  ```

---

## API Documentation

### `POST /api/extract-pdf`
Extracts text from an uploaded PDF (`multipart/form-data`, field name `file`, max 2 MB).
- **Response `200`**: `{ "success": true, "text": "..." }`
- **Errors**: `400` (missing file, invalid MIME, invalid `%PDF` signature, >2 MB), `422` (encrypted, malformed, or empty/image-only PDF).

### `POST /api/analyze`
Analyzes `resumeText` (50–30,000 chars) against `jdText` (50–20,000 chars).
- **Request**: `{ "resumeText": "...", "jdText": "..." }`
- **Response `200`**: `{ "success": true, "data": { jobTitle, overallSummary, matchPercentage, summaryCounts, requirements, strengths, skillGaps, improvementPriorities, generalSuggestions } }`

### `POST /api/reports`
Saves a report explicitly. Requires `X-Browser-ID` (UUID v4) header.
- **Response `201`**: `{ "success": true, "data": { ...savedReport } }`

### `GET /api/reports`
Lists saved reports for the `X-Browser-ID` header, sorted newest first.

### `GET /api/reports/:id`
Fetches a single saved report owned by `X-Browser-ID`.

### `DELETE /api/reports/:id`
Deletes a saved report owned by `X-Browser-ID`.

---

## Data Flow & Security

1. **Untrusted Input Isolation**: Resume and JD text are passed in user content blocks separate from Gemini `systemInstruction`, instructing the model to ignore embedded prompt-injection attempts.
2. **Evidence Verification**: The server verifies every quoted snippet against `resumeText` only. Fabricated or JD-only quotes are discarded.
3. **Security Middleware**: `helmet`, restricted `cors` (`CLIENT_URL`), `express-rate-limit` (100 req / 15 min on `/api`), `1mb` JSON body limit, UUID validation on `X-Browser-ID`, and production error masking (no stack traces in `production`).
4. **No Sensitive Logging**: Resume text and API keys are never logged.

---

## Deployment Guide

- **Database (MongoDB Atlas)**: Create a cluster, add a database user, allow network access (`0.0.0.0/0` for Render or specific IPs), and copy the `mongodb+srv://...` URI.
- **Backend (Render)**: Deploy `server/` as a Web Service (`npm install`, `npm start`), set `NODE_ENV=production`, `MONGODB_URI`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and `CLIENT_URL=https://your-vercel-app.vercel.app`.
- **Frontend (Vercel)**: Deploy `client/` (`npm run build`, output `dist`), set `VITE_API_BASE_URL=https://your-render-api.onrender.com/api`.

---

## Limitations & Future Enhancements

- Scanned/image-only PDFs without selectable text require OCR (future enhancement).
- `X-Browser-ID` is a lightweight browser identifier for convenience, not user authentication. Adding JWT/OAuth accounts would enable cross-device report sync.
- Future enhancements: side-by-side diff view, DOCX upload support, and exportable PDF reports.

