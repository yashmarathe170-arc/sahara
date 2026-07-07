// routes/auth.js
// Authentication routes: register, login, get current user

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// POST /api/auth/register — Create new user account
router.post('/register', register);

// POST /api/auth/login — Authenticate user and return JWT
router.post('/login', login);

// GET /api/auth/me — Get current authenticated user's profile (protected)
router.get('/me', authMiddleware, getMe);

module.exports = router;
