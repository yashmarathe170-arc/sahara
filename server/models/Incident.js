// models/Incident.js
// Mongoose schema for storing fraud analysis incidents

const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  // The user who triggered this analysis
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },

  // The type of input analyzed
  inputType: {
    type: String,
    enum: ['text', 'url', 'image', 'qr', 'call'],
    required: [true, 'Input type is required'],
  },

  // The raw content that was analyzed (message, URL, transcript, etc.)
  content: {
    type: String,
    default: '',
  },

  // The final verdict of the analysis
  verdict: {
    type: String,
    enum: ['Safe', 'Verify First', "Don't Do It"],
    required: [true, 'Verdict is required'],
  },

  // Numeric risk score from 0 (safe) to 100 (very dangerous)
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },

  // Category/type of the detected scam
  scamType: {
    type: String,
    default: 'Unknown',
  },

  // Human-readable explanation for the verdict
  reason: {
    type: String,
    default: '',
  },

  // Tags describing psychological manipulation tactics detected
  manipulationTags: {
    type: [String],
    default: [],
  },

  // Suggested actions for the user to take
  recommendedActions: {
    type: [String],
    default: [],
  },

  // Timestamp of analysis
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Incident', incidentSchema);
