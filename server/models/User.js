// models/User.js
// Mongoose schema for Sahara app users

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Full name of the user
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },

  // Unique email address used for login
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },

  // Bcrypt hashed password
  password: {
    type: String,
    required: [true, 'Password is required'],
  },

  // UI language preference
  preferredLanguage: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa'],
  },

  // Accessibility: font size preference
  fontSize: {
    type: String,
    default: 'medium',
    enum: ['small', 'medium', 'large', 'extra-large'],
  },

  // Accessibility: voice assistant enabled
  voiceEnabled: {
    type: Boolean,
    default: true,
  },

  // Timestamp of account creation
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
