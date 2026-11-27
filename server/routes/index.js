// server/routes/index.js
const express = require('express');
const router = express.Router();

const extractRouter = require('./extract');
const analyzeRouter = require('./analyze');
const reportsRouter = require('./reports');

router.use('/extract-pdf', extractRouter);
router.use('/analyze', analyzeRouter);
router.use('/reports', reportsRouter);

module.exports = router;

