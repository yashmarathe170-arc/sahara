// routes/report.js
// Protected route for generating a cybercrime complaint draft

const express = require('express');
const router = express.Router();
const { generateDraft } = require('../controllers/reportController');
const authMiddleware = require('../middleware/auth');

// All report routes require authentication
router.use(authMiddleware);

// POST /api/report/generate — Generate a formatted complaint draft for an incident
router.post('/generate', generateDraft);

module.exports = router;
