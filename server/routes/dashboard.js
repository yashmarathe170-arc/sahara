// routes/dashboard.js
// Protected routes for the main dashboard

const express = require('express');
const router = express.Router();
const {
  getSummary,
  getIncidents,
  getDashboardContacts,
} = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// All dashboard routes require authentication
router.use(authMiddleware);

// GET /api/dashboard/summary — Get aggregated stats (total incidents, safety %, etc.)
router.get('/summary', getSummary);

// GET /api/dashboard/incidents — Get last 10 incidents (formatted)
router.get('/incidents', getIncidents);

// GET /api/dashboard/contacts — Get trusted contacts for dashboard display
router.get('/contacts', getDashboardContacts);

module.exports = router;
