// server.js
// Main entry point for the Sahara Express server

require('dotenv').config(); // Load environment variables first

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import all route modules
const authRoutes = require('./routes/auth');
const analyzeRoutes = require('./routes/analyze');
const contactsRoutes = require('./routes/contacts');
const dashboardRoutes = require('./routes/dashboard');
const learnRoutes = require('./routes/learn');
const reportRoutes = require('./routes/report');
const bankRoutes = require('./routes/bank');
const settingsRoutes = require('./routes/settings');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// ─── Middleware ────────────────────────────────────────────────────────────────

// Enable CORS for the Vite frontend dev server
app.use(
  cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// ─── Health Check Route ────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🌟 Sahara API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/learn', learnRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/bank', bankRoutes);
app.use('/api/settings', settingsRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Sahara server running on http://localhost:${PORT}`);
});
