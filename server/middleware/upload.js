// server/middleware/upload.js
const multer = require('multer');

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

// Memory storage only; uploaded PDFs are never written to disk
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    const err = new Error('Invalid file type. Only PDF files are allowed.');
    err.status = 400;
    cb(err, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
}).single('file');

module.exports = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          err.message = 'PDF file size exceeds the 2 MB limit.';
        }
        err.status = 400;
      } else if (!err.status) {
        err.status = 400;
      }
      return next(err);
    }

    // Verify PDF magic bytes (%PDF)
    if (req.file && req.file.buffer) {
      const signature = req.file.buffer.subarray(0, 4).toString('utf8');
      if (signature !== '%PDF') {
        const sigErr = new Error('Invalid PDF file signature.');
        sigErr.status = 400;
        return next(sigErr);
      }
    }

    next();
  });
};
