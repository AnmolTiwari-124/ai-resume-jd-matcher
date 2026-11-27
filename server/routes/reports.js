// server/routes/reports.js
const express = require('express');
const router = express.Router();
const { getReports, getReport, createReport, deleteReport } = require('../controllers/reportController');
const browserIdMiddleware = require('../middleware/browserId');

router.use(browserIdMiddleware);

router.get('/', getReports);
router.get('/:id', getReport);
router.post('/', createReport);
router.delete('/:id', deleteReport);

module.exports = router;

