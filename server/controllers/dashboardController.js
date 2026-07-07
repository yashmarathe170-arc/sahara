// controllers/dashboardController.js
// Provides summary statistics and incident history for the dashboard

const Incident = require('../models/Incident');
const Contact = require('../models/Contact');

// ─── Get Summary ──────────────────────────────────────────────────────────────
/**
 * GET /api/dashboard/summary
 * Returns aggregated statistics: total incidents, safety %, scam breakdown.
 */
const getSummary = async (req, res) => {
  try {
    const userId = req.userId;

    // Count all incidents for this user
    const totalIncidents = await Incident.countDocuments({ userId });

    // Count by verdict
    const safeCount = await Incident.countDocuments({ userId, verdict: 'Safe' });
    const verifyCount = await Incident.countDocuments({ userId, verdict: 'Verify First' });
    const dangerCount = await Incident.countDocuments({ userId, verdict: "Don't Do It" });

    // Calculate safety percentage (Safe incidents / Total)
    const safetyPercentage =
      totalIncidents > 0 ? Math.round((safeCount / totalIncidents) * 100) : 100;

    // Average risk score
    const riskAgg = await Incident.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString
        ? require('mongoose').Types.ObjectId.createFromHexString(userId.toString())
        : require('mongoose').Types.ObjectId(userId.toString()) } },
      { $group: { _id: null, avgRisk: { $avg: '$riskScore' } } },
    ]);
    const averageRiskScore =
      riskAgg.length > 0 ? Math.round(riskAgg[0].avgRisk) : 0;

    // Get the most recent incident date
    const latestIncident = await Incident.findOne({ userId })
      .sort({ createdAt: -1 })
      .select('createdAt verdict');

    // Trusted contacts count
    const trustedContactsCount = await Contact.countDocuments({ userId });

    return res.status(200).json({
      success: true,
      summary: {
        totalIncidents,
        safeCount,
        verifyCount,
        dangerCount,
        safetyPercentage,
        averageRiskScore,
        trustedContactsCount,
        latestIncident: latestIncident
          ? {
              date: latestIncident.createdAt,
              verdict: latestIncident.verdict,
            }
          : null,
        // Placeholder for quiz progress (extend when quiz tracking is added)
        quizProgress: {
          questionsAttempted: 0,
          correctAnswers: 0,
          message: 'Start the quiz to track your progress!',
        },
      },
    });
  } catch (error) {
    console.error('Get summary error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard summary.',
    });
  }
};

// ─── Get Recent Incidents ─────────────────────────────────────────────────────
/**
 * GET /api/dashboard/incidents
 * Returns the last 10 incidents for the authenticated user, formatted for display.
 */
const getIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select(
        'inputType content verdict riskScore scamType reason manipulationTags recommendedActions createdAt'
      );

    // Format incidents for frontend display
    const formatted = incidents.map((inc) => ({
      id: inc._id,
      type: inc.inputType,
      // Truncate long content for the card preview
      preview:
        inc.content && inc.content.length > 80
          ? inc.content.substring(0, 80) + '...'
          : inc.content || 'N/A',
      verdict: inc.verdict,
      riskScore: inc.riskScore,
      scamType: inc.scamType,
      reason: inc.reason,
      manipulationTags: inc.manipulationTags,
      recommendedActions: inc.recommendedActions,
      date: inc.createdAt,
      // Human-readable relative time label
      timeAgo: getTimeAgo(inc.createdAt),
      // Color code for UI badge
      verdictColor:
        inc.verdict === 'Safe'
          ? 'green'
          : inc.verdict === 'Verify First'
          ? 'yellow'
          : 'red',
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      incidents: formatted,
    });
  } catch (error) {
    console.error('Get incidents error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching incidents.',
    });
  }
};

// ─── Get Dashboard Contacts ───────────────────────────────────────────────────
/**
 * GET /api/dashboard/contacts
 * Returns trusted contacts for display on the dashboard.
 */
const getDashboardContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.userId }).sort({
      isPrimary: -1,
      contactName: 1,
    });

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error('Get dashboard contacts error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard contacts.',
    });
  }
};

// ─── Utility: Time Ago ────────────────────────────────────────────────────────
/**
 * Returns a human-readable "time ago" string for a given date.
 */
const getTimeAgo = (date) => {
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

module.exports = { getSummary, getIncidents, getDashboardContacts };
