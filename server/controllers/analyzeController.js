// controllers/analyzeController.js
// Core fraud analysis engine for text, URL, and call analysis

const Incident = require('../models/Incident');

// ─── Scam Keyword Dictionary ──────────────────────────────────────────────────
/**
 * Each entry contains:
 *   - pattern: RegExp to match
 *   - tag: manipulation tactic label
 *   - weight: how many "signals" this pattern counts as
 */
const SCAM_PATTERNS = [
  { pattern: /\botp\b/i, tag: 'OTP Request', weight: 2 },
  { pattern: /\bkyc\b/i, tag: 'KYC Fraud', weight: 2 },
  { pattern: /\blottery\b/i, tag: 'Lottery Scam', weight: 2 },
  { pattern: /\bprize\b/i, tag: 'Prize / Reward Scam', weight: 2 },
  { pattern: /\burgent\b/i, tag: 'Urgency Tactic', weight: 1 },
  { pattern: /\bblocked\b/i, tag: 'Account Blocked Threat', weight: 1 },
  { pattern: /\bclick\s*(the\s*)?link\b/i, tag: 'Phishing Link', weight: 2 },
  { pattern: /\bbank\s*account\b/i, tag: 'Bank Account Fraud', weight: 1 },
  { pattern: /\bverify\b/i, tag: 'Verification Scam', weight: 1 },
  { pattern: /\bwhatsapp\s*forward\b/i, tag: 'WhatsApp Forward Scam', weight: 2 },
  { pattern: /\belectricity\s*bill\b/i, tag: 'Electricity Bill Scam', weight: 2 },
  { pattern: /\bdelivery\b/i, tag: 'Fake Delivery Scam', weight: 1 },
  { pattern: /\bwin\b/i, tag: 'Winning Scam', weight: 1 },
  { pattern: /\breward\b/i, tag: 'Reward Scam', weight: 1 },
  { pattern: /\bfree\s*(gift|money|cash)\b/i, tag: 'Free Gift Lure', weight: 2 },
  { pattern: /\bsuspend(ed)?\b/i, tag: 'Account Suspension Threat', weight: 1 },
  { pattern: /\bpin\b/i, tag: 'PIN Request', weight: 2 },
  { pattern: /\bcvv\b/i, tag: 'CVV Request', weight: 2 },
  { pattern: /\bpassword\b/i, tag: 'Password Request', weight: 2 },
  { pattern: /\bcard\s*number\b/i, tag: 'Card Number Request', weight: 2 },
  { pattern: /\bincome\s*tax\b/i, tag: 'Tax Fraud', weight: 2 },
  { pattern: /\bcbi\b|\bcid\b|\bpolice\b/i, tag: 'Authority Impersonation', weight: 2 },
  { pattern: /\bnarcotics\b/i, tag: 'Narcotics Scam', weight: 2 },
  { pattern: /\bcustoms\b/i, tag: 'Customs Scam', weight: 2 },
  { pattern: /\bgift\s*card\b/i, tag: 'Gift Card Scam', weight: 2 },
  { pattern: /\bpayment\s*pending\b/i, tag: 'Payment Urgency', weight: 1 },
  { pattern: /\bcongratulations\b/i, tag: 'Lottery / Prize Scam', weight: 1 },
  { pattern: /\bshare\s*(your\s*)?(otp|pin|password)\b/i, tag: 'Credential Theft', weight: 3 },
  { pattern: /\bremote\s*(access|desktop)\b/i, tag: 'Remote Access Scam', weight: 3 },
  { pattern: /\banydesk\b|\bteamviewer\b/i, tag: 'Remote Access Tool Scam', weight: 3 },
];

// Suspicious URL patterns
const SUSPICIOUS_URL_PATTERNS = [
  { pattern: /bit\.ly|tinyurl|goo\.gl|ow\.ly/i, tag: 'Shortened URL', weight: 1 },
  { pattern: /[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}/i, tag: 'Raw IP Address URL', weight: 3 },
  { pattern: /free.*money|win.*prize|claim.*reward/i, tag: 'Scam Keywords in URL', weight: 2 },
  { pattern: /\.(tk|ml|ga|cf|gq)$/i, tag: 'Suspicious Free Domain', weight: 2 },
  { pattern: /sbi[^.]*\.[^sbi]/i, tag: 'Bank Impersonation URL', weight: 3 },
  { pattern: /hdfc[^.]*\.[^hdfc]/i, tag: 'Bank Impersonation URL', weight: 3 },
  { pattern: /icici[^.]*\.[^icici]/i, tag: 'Bank Impersonation URL', weight: 3 },
  { pattern: /paytm[^.]*\.[^paytm]/i, tag: 'Payment App Impersonation', weight: 3 },
  { pattern: /gov\.in[^.]/i, tag: 'Government Impersonation', weight: 2 },
  { pattern: /kyc|otp|verify|update.*account/i, tag: 'KYC/Verification Scam URL', weight: 2 },
  { pattern: /http:\/\//i, tag: 'Non-HTTPS (Insecure) URL', weight: 1 },
  { pattern: /login|signin|secure.*bank/i, tag: 'Phishing Login Page', weight: 2 },
];

// ─── Heuristic Scam Classifier ────────────────────────────────────────────────
/**
 * Analyzes text against SCAM_PATTERNS.
 * Returns verdict, riskScore, scamType, manipulationTags, recommendedActions, reason.
 *
 * Rules:
 *  - Total weight >= 5 → "Don't Do It", risk 80–95
 *  - Total weight 2–4 → "Verify First", risk 40–70
 *  - Total weight 0–1 → "Safe", risk 5–20
 */
const classifyText = (text, patterns = SCAM_PATTERNS) => {
  const matchedPatterns = [];
  let totalWeight = 0;

  for (const { pattern, tag, weight } of patterns) {
    if (pattern.test(text)) {
      if (!matchedPatterns.find((p) => p.tag === tag)) {
        matchedPatterns.push({ tag, weight });
        totalWeight += weight;
      }
    }
  }

  const manipulationTags = matchedPatterns.map((p) => p.tag);

  let verdict, riskScore, scamType, reason, recommendedActions;

  if (totalWeight >= 5) {
    verdict = "Don't Do It";
    riskScore = Math.min(95, 80 + Math.floor(Math.random() * 15));
    scamType = detectScamType(manipulationTags, 'high');
    reason = buildReason(manipulationTags, 'high');
    recommendedActions = [
      'Do NOT share any personal information or OTP.',
      'Block the sender/number immediately.',
      'Report to National Cybercrime Helpline: 1930.',
      'Alert your family members about this scam.',
      'Visit cybercrime.gov.in to file a formal complaint.',
      'Do NOT click any links in the message.',
    ];
  } else if (totalWeight >= 2) {
    verdict = 'Verify First';
    riskScore = Math.min(70, 40 + Math.floor(Math.random() * 30));
    scamType = detectScamType(manipulationTags, 'medium');
    reason = buildReason(manipulationTags, 'medium');
    recommendedActions = [
      'Do NOT respond immediately — take your time.',
      'Call the organization directly using their official number.',
      'Check the official website before clicking any link.',
      'Ask a trusted family member or friend to review this.',
      'Never share OTP, PIN, or password with anyone.',
    ];
  } else {
    verdict = 'Safe';
    riskScore = Math.max(5, 5 + Math.floor(Math.random() * 15));
    scamType = 'None';
    reason =
      'No major scam indicators were detected. The content appears to be safe, but always stay cautious online.';
    recommendedActions = [
      'Always be cautious with unsolicited messages.',
      'Never share sensitive information online.',
      'Keep your devices and apps updated.',
    ];
  }

  return {
    verdict,
    riskScore,
    scamType,
    reason,
    manipulationTags,
    recommendedActions,
    signalCount: matchedPatterns.length,
    totalWeight,
  };
};

// ─── Helper: Detect Scam Type ─────────────────────────────────────────────────
const detectScamType = (tags, severity) => {
  if (tags.includes('OTP Request') || tags.includes('Credential Theft') || tags.includes('PIN Request'))
    return 'OTP / Credential Theft';
  if (tags.includes('KYC Fraud')) return 'KYC Update Fraud';
  if (tags.includes('Lottery Scam') || tags.includes('Prize / Reward Scam') || tags.includes('Winning Scam'))
    return 'Lottery / Prize Scam';
  if (tags.includes('Electricity Bill Scam')) return 'Utility Bill Scam';
  if (tags.includes('WhatsApp Forward Scam')) return 'WhatsApp Chain Scam';
  if (tags.includes('Fake Delivery Scam')) return 'Fake Delivery Scam';
  if (tags.includes('Remote Access Tool Scam') || tags.includes('Remote Access Scam'))
    return 'Remote Access Scam';
  if (tags.includes('Authority Impersonation') || tags.includes('Narcotics Scam'))
    return 'Authority Impersonation Scam';
  if (tags.includes('Bank Account Fraud') || tags.includes('Card Number Request'))
    return 'Bank / Financial Fraud';
  if (tags.includes('Phishing Link') || tags.includes('Phishing Login Page'))
    return 'Phishing Attack';
  if (tags.includes('Free Gift Lure') || tags.includes('Gift Card Scam'))
    return 'Gift Card / Free Gift Scam';
  if (severity === 'high') return 'Multiple Scam Tactics Detected';
  if (severity === 'medium') return 'Suspicious Activity';
  return 'Unknown';
};

// ─── Helper: Build Reason ─────────────────────────────────────────────────────
const buildReason = (tags, severity) => {
  if (tags.length === 0) {
    return 'No specific scam indicators were detected.';
  }

  const tagList = tags.slice(0, 3).join(', ');

  if (severity === 'high') {
    return `Multiple high-risk scam tactics were detected, including: ${tagList}. This strongly resembles a known fraud pattern targeting Indian citizens. Do NOT engage with this communication.`;
  } else {
    return `The following suspicious patterns were found: ${tagList}. While not conclusive, these are common signals used in scam attempts. Please verify before taking any action.`;
  }
};

// ─── Analyze Text ─────────────────────────────────────────────────────────────
/**
 * POST /api/analyze/text
 * Analyzes a text message for scam indicators.
 */
const analyzeText = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the text message to analyze.',
      });
    }

    // Run the heuristic classifier
    const result = classifyText(text);

    // Persist the incident to the database
    const incident = await Incident.create({
      userId: req.userId,
      inputType: 'text',
      content: text.trim(),
      verdict: result.verdict,
      riskScore: result.riskScore,
      scamType: result.scamType,
      reason: result.reason,
      manipulationTags: result.manipulationTags,
      recommendedActions: result.recommendedActions,
    });

    return res.status(200).json({
      success: true,
      message: 'Text analyzed successfully.',
      incident: {
        id: incident._id,
        verdict: result.verdict,
        riskScore: result.riskScore,
        scamType: result.scamType,
        reason: result.reason,
        manipulationTags: result.manipulationTags,
        recommendedActions: result.recommendedActions,
        analyzedAt: incident.createdAt,
      },
    });
  } catch (error) {
    console.error('Analyze text error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error analyzing text.',
    });
  }
};

// ─── Analyze URL ──────────────────────────────────────────────────────────────
/**
 * POST /api/analyze/url
 * Analyzes a URL for phishing and suspicious patterns.
 */
const analyzeUrl = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || url.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a URL to analyze.',
      });
    }

    const cleanUrl = url.trim();

    // Run URL-specific patterns + general text patterns on the URL string
    const urlResult = classifyText(cleanUrl, SUSPICIOUS_URL_PATTERNS);

    // Also check the URL text itself against scam keywords
    const textResult = classifyText(cleanUrl, SCAM_PATTERNS);

    // Combine weights from both checks
    const combinedWeight = urlResult.totalWeight + textResult.totalWeight;
    const combinedTags = [
      ...new Set([...urlResult.manipulationTags, ...textResult.manipulationTags]),
    ];

    let verdict, riskScore, scamType, reason, recommendedActions;

    if (combinedWeight >= 4) {
      verdict = "Don't Do It";
      riskScore = Math.min(95, 75 + combinedWeight * 2);
      scamType = detectScamType(combinedTags, 'high') || 'Phishing Website';
      reason = `This URL contains ${combinedTags.length} suspicious indicator(s): ${combinedTags.slice(0, 3).join(', ')}. It is likely a phishing or scam website.`;
      recommendedActions = [
        'Do NOT open this link.',
        'Do NOT enter any personal information on this website.',
        'Report this URL to cybercrime.gov.in.',
        'Warn your contacts about this link.',
        'If you already clicked — change your passwords immediately.',
      ];
    } else if (combinedWeight >= 2) {
      verdict = 'Verify First';
      riskScore = Math.min(70, 35 + combinedWeight * 5);
      scamType = detectScamType(combinedTags, 'medium') || 'Suspicious URL';
      reason = `This URL has some suspicious characteristics: ${combinedTags.join(', ')}. Proceed with caution.`;
      recommendedActions = [
        'Check the full URL carefully before clicking.',
        'Verify the website is official by searching for it on Google.',
        'Look for HTTPS (padlock icon) before entering any information.',
        'Ask a trusted person to check this link for you.',
      ];
    } else {
      verdict = 'Safe';
      riskScore = Math.max(5, 5 + combinedWeight * 3);
      scamType = 'None';
      reason = 'No obvious suspicious patterns were found in this URL. It appears to be safe, but always be careful.';
      recommendedActions = [
        'Always verify websites before sharing personal data.',
        'Keep your antivirus software updated.',
      ];
    }

    // Save incident
    const incident = await Incident.create({
      userId: req.userId,
      inputType: 'url',
      content: cleanUrl,
      verdict,
      riskScore,
      scamType,
      reason,
      manipulationTags: combinedTags,
      recommendedActions,
    });

    return res.status(200).json({
      success: true,
      message: 'URL analyzed successfully.',
      incident: {
        id: incident._id,
        verdict,
        riskScore,
        scamType,
        reason,
        manipulationTags: combinedTags,
        recommendedActions,
        analyzedAt: incident.createdAt,
      },
    });
  } catch (error) {
    console.error('Analyze URL error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error analyzing URL.',
    });
  }
};

// ─── Analyze Call ─────────────────────────────────────────────────────────────
/**
 * POST /api/analyze/call
 * Accepts 5 boolean flags about a phone call and returns a verdict.
 *
 * Flags:
 *   - askedForOTP       : Caller asked for OTP or password
 *   - createdUrgency    : Caller created urgency/panic (e.g., "account will be blocked")
 *   - askedForPayment   : Caller asked for money transfer or gift card payment
 *   - toldSecret        : Caller told you to keep the call secret from family
 *   - claimedAuthority  : Caller claimed to be from bank, police, TRAI, CBI, etc.
 */
const analyzeCall = async (req, res) => {
  try {
    const {
      askedForOTP = false,
      createdUrgency = false,
      askedForPayment = false,
      toldSecret = false,
      claimedAuthority = false,
      callDescription = '',
    } = req.body;

    // Count how many red flags were raised
    const flags = [askedForOTP, createdUrgency, askedForPayment, toldSecret, claimedAuthority];
    const flagCount = flags.filter(Boolean).length;

    // Build manipulation tags from flags
    const manipulationTags = [];
    if (askedForOTP) manipulationTags.push('OTP / Credential Request');
    if (createdUrgency) manipulationTags.push('Urgency / Fear Tactic');
    if (askedForPayment) manipulationTags.push('Payment Demand');
    if (toldSecret) manipulationTags.push('Secrecy Demand');
    if (claimedAuthority) manipulationTags.push('Authority Impersonation');

    let verdict, riskScore, scamType, reason, recommendedActions;

    if (flagCount >= 3) {
      // 3 or more flags → very likely a scam call
      verdict = "Don't Do It";
      riskScore = Math.min(95, 70 + flagCount * 5);
      scamType = askedForPayment
        ? 'Vishing / Financial Fraud Call'
        : claimedAuthority
        ? 'Authority Impersonation Call'
        : 'Vishing / Scam Call';
      reason = `This call shows ${flagCount} out of 5 major scam warning signs: ${manipulationTags.join(', ')}. Legitimate organizations NEVER ask for OTPs, payment, or secrecy over the phone. This is almost certainly a scam.`;
      recommendedActions = [
        'Hang up immediately if you are still on the call.',
        'Do NOT share your OTP, PIN, or card number with anyone.',
        'Do NOT make any payment asked for by the caller.',
        'Call back the organization on their official helpline to verify.',
        'Report this call to 1930 (National Cybercrime Helpline).',
        'Warn your family and neighbors about this scam.',
        'Block the caller\'s number.',
      ];
    } else if (flagCount >= 1) {
      // 1-2 flags → suspicious, verify first
      verdict = 'Verify First';
      riskScore = Math.min(65, 30 + flagCount * 15);
      scamType = 'Suspicious Phone Call';
      reason = `This call shows ${flagCount} suspicious behavior(s): ${manipulationTags.join(', ')}. Proceed with caution and verify the caller's identity independently.`;
      recommendedActions = [
        'Do NOT share any sensitive information during this call.',
        'Note the caller\'s number and look it up online.',
        'Call the organization\'s official helpline to verify the claim.',
        'Consult a trusted family member before taking any action.',
        'Remember: Real banks and police never ask for OTP or payment on calls.',
      ];
    } else {
      // 0 flags → appears safe
      verdict = 'Safe';
      riskScore = Math.max(5, 5 + Math.floor(Math.random() * 10));
      scamType = 'None';
      reason = 'No red flags were detected for this call. It appears to be a legitimate communication.';
      recommendedActions = [
        'Still, never share sensitive information over the phone.',
        'If unsure, always call back on the official number.',
      ];
    }

    // Save incident with call transcript / description
    const callContent =
      callDescription ||
      `Call Flags — OTP:${askedForOTP}, Urgency:${createdUrgency}, Payment:${askedForPayment}, Secret:${toldSecret}, Authority:${claimedAuthority}`;

    const incident = await Incident.create({
      userId: req.userId,
      inputType: 'call',
      content: callContent,
      verdict,
      riskScore,
      scamType,
      reason,
      manipulationTags,
      recommendedActions,
    });

    return res.status(200).json({
      success: true,
      message: 'Call analyzed successfully.',
      incident: {
        id: incident._id,
        verdict,
        riskScore,
        scamType,
        reason,
        flagCount,
        manipulationTags,
        recommendedActions,
        analyzedAt: incident.createdAt,
      },
    });
  } catch (error) {
    console.error('Analyze call error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error analyzing call.',
    });
  }
};

module.exports = { analyzeText, analyzeUrl, analyzeCall };
