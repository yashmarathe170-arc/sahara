// routes/analyze.js
// Protected routes for fraud analysis (text, URL, call)

const express = require('express');
const router = express.Router();
const { analyzeText, analyzeUrl, analyzeCall } = require('../controllers/analyzeController');
const authMiddleware = require('../middleware/auth');

// All analyze routes require authentication
router.use(authMiddleware);

// POST /api/analyze/text — Analyze a text message for scam indicators
router.post('/text', analyzeText);

// POST /api/analyze/url — Analyze a URL for phishing patterns
router.post('/url', analyzeUrl);

// POST /api/analyze/call — Analyze a phone call based on behavioral flags
router.post('/call', analyzeCall);

module.exports = router;
