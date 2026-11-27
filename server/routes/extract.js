// server/routes/extract.js
const express = require('express');
const router = express.Router();
const { extractPdf } = require('../controllers/extractController');

router.post('/', require('../middleware/upload'), extractPdf);

module.exports = router;
