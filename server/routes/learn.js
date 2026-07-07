// routes/learn.js
// Protected routes for the Learn section (stories and quiz)

const express = require('express');
const router = express.Router();
const { getStories, getQuiz, submitAnswer } = require('../controllers/learnController');
const authMiddleware = require('../middleware/auth');

// All learn routes require authentication
router.use(authMiddleware);

// GET /api/learn/stories — Get all active educational stories
router.get('/stories', getStories);

// GET /api/learn/quiz — Get all active quiz questions (without answers)
router.get('/quiz', getQuiz);

// POST /api/learn/quiz/submit — Submit an answer and get the result
router.post('/quiz/submit', submitAnswer);

module.exports = router;
