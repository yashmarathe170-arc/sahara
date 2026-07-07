// routes/settings.js
// Protected routes for reading and updating user accessibility settings

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// All settings routes require authentication
router.use(authMiddleware);

// ─── GET /api/settings ────────────────────────────────────────────────────────
// Returns current settings for the authenticated user
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      'name email preferredLanguage fontSize voiceEnabled createdAt'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      settings: {
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
        fontSize: user.fontSize,
        voiceEnabled: user.voiceEnabled,
        memberSince: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Get settings error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching settings.',
    });
  }
});

// ─── POST /api/settings ───────────────────────────────────────────────────────
// Updates accessibility and preference settings for the authenticated user
router.post('/', async (req, res) => {
  try {
    const { preferredLanguage, fontSize, voiceEnabled, name } = req.body;

    // Build an update object with only fields that were provided
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty.',
        });
      }
      updates.name = name.trim();
    }

    if (preferredLanguage !== undefined) {
      const validLanguages = ['en', 'hi', 'ta', 'te', 'kn', 'ml', 'bn', 'mr', 'gu', 'pa'];
      if (!validLanguages.includes(preferredLanguage)) {
        return res.status(400).json({
          success: false,
          message: `Invalid language. Choose from: ${validLanguages.join(', ')}`,
        });
      }
      updates.preferredLanguage = preferredLanguage;
    }

    if (fontSize !== undefined) {
      const validSizes = ['small', 'medium', 'large', 'extra-large'];
      if (!validSizes.includes(fontSize)) {
        return res.status(400).json({
          success: false,
          message: `Invalid font size. Choose from: ${validSizes.join(', ')}`,
        });
      }
      updates.fontSize = fontSize;
    }

    if (voiceEnabled !== undefined) {
      if (typeof voiceEnabled !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'voiceEnabled must be a boolean (true or false).',
        });
      }
      updates.voiceEnabled = voiceEnabled;
    }

    // No valid fields provided
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid settings fields provided. You can update: name, preferredLanguage, fontSize, voiceEnabled.',
      });
    }

    // Apply the updates
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('name email preferredLanguage fontSize voiceEnabled');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully.',
      settings: {
        name: updatedUser.name,
        email: updatedUser.email,
        preferredLanguage: updatedUser.preferredLanguage,
        fontSize: updatedUser.fontSize,
        voiceEnabled: updatedUser.voiceEnabled,
      },
    });
  } catch (error) {
    console.error('Update settings error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error updating settings.',
    });
  }
});

module.exports = router;
