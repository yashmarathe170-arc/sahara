// controllers/reportController.js
// Generates a formatted police/cybercrime complaint draft from an incident

const Incident = require('../models/Incident');
const User = require('../models/User');

// ─── Generate Draft ───────────────────────────────────────────────────────────
/**
 * POST /api/report/generate
 * Accepts an incidentId, looks up the incident, and returns a formatted
 * complaint draft that the user can take to a police station or cybercrime portal.
 */
const generateDraft = async (req, res) => {
  try {
    const { incidentId } = req.body;

    if (!incidentId) {
      return res.status(400).json({
        success: false,
        message: 'incidentId is required.',
      });
    }

    // Find the incident and verify it belongs to this user
    const incident = await Incident.findOne({
      _id: incidentId,
      userId: req.userId,
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found or access denied.',
      });
    }

    // Fetch the user's name for the complaint
    const user = await User.findById(req.userId).select('name email');

    const dateStr = new Date(incident.createdAt).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const timeStr = new Date(incident.createdAt).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    // Map input type to a human-readable description
    const inputTypeLabels = {
      text: 'a suspicious text message / WhatsApp message',
      url: 'a suspicious website link / URL',
      image: 'a suspicious image or screenshot',
      qr: 'a suspicious QR code',
      call: 'a suspicious phone call',
    };
    const inputTypeLabel = inputTypeLabels[incident.inputType] || 'suspicious content';

    // Build the formatted complaint draft
    const complaintDraft = `
TO,
The Station House Officer / Cybercrime Cell,
[Your Local Police Station / National Cybercrime Reporting Portal: cybercrime.gov.in]
[City, State, PIN Code]

Date: ${dateStr}

SUBJECT: Complaint Regarding Attempted Cyber Fraud / Scam

Respected Sir/Madam,

I, ${user ? user.name : 'the complainant'}, humbly submit this complaint regarding an incident of attempted cyber fraud that I encountered on ${dateStr} at approximately ${timeStr}.

─────────────────────────────────────────────────────
INCIDENT DETAILS
─────────────────────────────────────────────────────

Type of Suspicious Content: ${inputTypeLabel.charAt(0).toUpperCase() + inputTypeLabel.slice(1)}

Date & Time of Incident: ${dateStr} at ${timeStr}

Scam Category Detected: ${incident.scamType || 'Suspected Fraud'}

Risk Assessment: ${incident.riskScore}/100 (${incident.verdict})

Content / Description of the Suspicious Material:
"${incident.content || '[Content as analyzed by Sahara app]'}"

Reason for Suspicion (as analyzed by Sahara app):
${incident.reason || 'The content contained multiple indicators of a fraudulent scheme.'}

Psychological Manipulation Tactics Used:
${
  incident.manipulationTags && incident.manipulationTags.length > 0
    ? incident.manipulationTags.map((tag) => `  • ${tag}`).join('\n')
    : '  • Not specified'
}

─────────────────────────────────────────────────────
NATURE OF THE FRAUD
─────────────────────────────────────────────────────

The above-mentioned content appears to be part of a ${incident.scamType || 'cyber fraud'} scheme. 
The fraudsters used ${incident.inputType === 'call' ? 'a phone call' : 'digital messaging'} to attempt to deceive me.

I request that an FIR / Complaint be registered under the relevant provisions of the:
  • Information Technology Act, 2000 (Sections 66, 66C, 66D)
  • Indian Penal Code (Sections 415, 420 – Cheating and Fraud)
  • Any other applicable sections as deemed fit

─────────────────────────────────────────────────────
PRAYER
─────────────────────────────────────────────────────

I therefore request your good office to:
  1. Register this complaint and take appropriate legal action.
  2. Investigate the source of this fraudulent communication.
  3. Take steps to prevent others from being victimized by the same scam.

I declare that the information provided above is true and correct to the best of my knowledge.

Yours faithfully,

Name    : ${user ? user.name : '___________________'}
Email   : ${user ? user.email : '___________________'}
Phone   : _____________________
Address : _____________________
          _____________________

Signature: ___________________
Date     : ${dateStr}

─────────────────────────────────────────────────────
USEFUL HELPLINES
─────────────────────────────────────────────────────
  • National Cybercrime Helpline  : 1930
  • Cybercrime Portal             : https://cybercrime.gov.in
  • RBI Fraud Helpline            : 14440
  • TRAI DND                      : 1909
─────────────────────────────────────────────────────
`.trim();

    return res.status(200).json({
      success: true,
      message: 'Complaint draft generated successfully.',
      draft: complaintDraft,
      incident: {
        id: incident._id,
        verdict: incident.verdict,
        riskScore: incident.riskScore,
        scamType: incident.scamType,
        createdAt: incident.createdAt,
      },
    });
  } catch (error) {
    console.error('Generate draft error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error generating complaint draft.',
    });
  }
};

module.exports = { generateDraft };
