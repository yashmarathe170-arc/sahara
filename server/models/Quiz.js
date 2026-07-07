// models/Quiz.js
// Mongoose schema for fraud awareness quiz questions

const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  // The scenario/question text shown to the user
  scenarioText: {
    type: String,
    required: [true, 'Scenario text is required'],
  },

  // First answer option
  optionA: {
    type: String,
    required: [true, 'Option A is required'],
  },

  // Second answer option
  optionB: {
    type: String,
    required: [true, 'Option B is required'],
  },

  // Optional third answer option
  optionC: {
    type: String,
    default: '',
  },

  // Which option is the correct answer
  correctOption: {
    type: String,
    required: [true, 'Correct option is required'],
    enum: ['a', 'b', 'c'],
  },

  // Explanation shown after answering
  explanation: {
    type: String,
    required: [true, 'Explanation is required'],
  },

  // Whether this question is active/visible
  isActive: {
    type: Boolean,
    default: true,
  },
});

module.exports = mongoose.model('Quiz', quizSchema);
