// models/Contact.js
// Mongoose schema for trusted emergency contacts

const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  // The user who owns this contact
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },

  // Name of the trusted contact
  contactName: {
    type: String,
    required: [true, 'Contact name is required'],
    trim: true,
  },

  // Relationship to the user (e.g., Son, Daughter, Neighbor)
  relationship: {
    type: String,
    required: [true, 'Relationship is required'],
    trim: true,
  },

  // Phone number of the trusted contact
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },

  // Optional email of the trusted contact
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: '',
  },

  // Whether this is the primary emergency contact
  isPrimary: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model('Contact', contactSchema);
