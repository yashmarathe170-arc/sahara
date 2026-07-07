// models/Story.js
// Mongoose schema for educational scam awareness stories

const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
  // Title of the story
  title: {
    type: String,
    required: [true, 'Story title is required'],
    trim: true,
  },

  // Full story narrative text
  storyText: {
    type: String,
    required: [true, 'Story text is required'],
  },

  // Key lesson or takeaway from the story
  takeaway: {
    type: String,
    default: '',
  },

  // Optional image URL for the story card
  imageUrl: {
    type: String,
    default: '',
  },

  // Whether this story should be shown to users
  isActive: {
    type: Boolean,
    default: true,
  },

  // When the story was added
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Story', storySchema);
