// routes/bank.js
// Public route for looking up bank fraud helplines

const express = require('express');
const router = express.Router();

/**
 * Hardcoded bank helpline database.
 * Keys are lowercase normalized bank name strings.
 */
const BANK_HELPLINES = {
  sbi: {
    fullName: 'State Bank of India (SBI)',
    fraudHelpline: '1800 11 2211',
    customerCare: '1800 425 3800',
    altNumber: '080-26599990',
    smsNumber: '567676',
    website: 'https://www.onlinesbi.sbi',
    email: 'contactcentre@sbi.co.in',
    note: 'Block your card by calling 1800 11 2211 immediately if you suspect fraud.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  hdfc: {
    fullName: 'HDFC Bank',
    fraudHelpline: '1800 202 6161',
    customerCare: '1800 1600',
    altNumber: '1800 266 4332',
    smsNumber: '5676712',
    website: 'https://www.hdfcbank.com',
    email: 'support@hdfcbank.com',
    note: 'Report fraud 24x7 at 1800 202 6161. Block card via SMS: BLOCK to 5676712.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  icici: {
    fullName: 'ICICI Bank',
    fraudHelpline: '1800 200 3344',
    customerCare: '1800 1080',
    altNumber: '022-33667777',
    smsNumber: '9215676766',
    website: 'https://www.icicibank.com',
    email: 'customer.care@icicibank.com',
    note: 'Block card via SMS: BLOCK XXXX (last 4 digits) to 9215676766.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  axis: {
    fullName: 'Axis Bank',
    fraudHelpline: '1800 419 5555',
    customerCare: '1800 209 5577',
    altNumber: '022-27648000',
    smsNumber: '5676782',
    website: 'https://www.axisbank.com',
    email: 'support@axisbank.com',
    note: 'For card fraud: SMS BLOCK to 5676782 or call 1800 419 5555.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  pnb: {
    fullName: 'Punjab National Bank (PNB)',
    fraudHelpline: '1800 180 2222',
    customerCare: '1800 103 2222',
    altNumber: '011-28044907',
    smsNumber: '5607040',
    website: 'https://www.pnbindia.in',
    email: 'care@pnb.co.in',
    note: 'Call 1800 180 2222 immediately to block your account/card if fraud is detected.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  bob: {
    fullName: 'Bank of Baroda (BOB)',
    fraudHelpline: '1800 5700',
    customerCare: '1800 258 4455',
    altNumber: '079-44021000',
    smsNumber: '8422009988',
    website: 'https://www.bankofbaroda.in',
    email: 'customercare@bankofbaroda.com',
    note: 'Block your BOB debit/credit card: call 1800 5700 anytime.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  'bank of baroda': {
    fullName: 'Bank of Baroda (BOB)',
    fraudHelpline: '1800 5700',
    customerCare: '1800 258 4455',
    altNumber: '079-44021000',
    smsNumber: '8422009988',
    website: 'https://www.bankofbaroda.in',
    email: 'customercare@bankofbaroda.com',
    note: 'Block your BOB debit/credit card: call 1800 5700 anytime.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  canara: {
    fullName: 'Canara Bank',
    fraudHelpline: '1800 425 0018',
    customerCare: '1800 103 0018',
    altNumber: '080-22064232',
    smsNumber: '9015734734',
    website: 'https://www.canarabank.com',
    email: 'headoffice@canarabank.com',
    note: 'Report fraud or block card: 1800 425 0018 (toll free, 24x7).',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
  kotak: {
    fullName: 'Kotak Mahindra Bank',
    fraudHelpline: '1860 266 0811',
    customerCare: '1860 266 2666',
    altNumber: '022-62075000',
    smsNumber: '5676788',
    website: 'https://www.kotak.com',
    email: 'customercare@kotak.com',
    note: 'Block Kotak card immediately via SMS: BLOCK to 5676788.',
    cybercrimePortal: 'https://cybercrime.gov.in',
    nationalHelpline: '1930',
  },
};

// GET /api/bank/lookup?bank_name=X
// Returns helpline information for the requested bank (public, no auth required)
router.get('/lookup', (req, res) => {
  const { bank_name } = req.query;

  if (!bank_name || bank_name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a bank_name query parameter.',
      availableBanks: Object.keys(BANK_HELPLINES).filter(
        (k) => !k.includes(' ') // Remove duplicates like 'bank of baroda'
      ),
    });
  }

  const normalizedName = bank_name.trim().toLowerCase();

  // Try exact match first
  let bankData = BANK_HELPLINES[normalizedName];

  // If no exact match, try partial match
  if (!bankData) {
    const matchKey = Object.keys(BANK_HELPLINES).find((key) =>
      key.includes(normalizedName) || normalizedName.includes(key)
    );
    if (matchKey) {
      bankData = BANK_HELPLINES[matchKey];
    }
  }

  if (!bankData) {
    return res.status(404).json({
      success: false,
      message: `No helpline data found for "${bank_name}".`,
      suggestion: 'Try one of: SBI, HDFC, ICICI, Axis, PNB, BOB, Canara, Kotak',
      universalHelpline: {
        name: 'National Cybercrime Helpline',
        number: '1930',
        portal: 'https://cybercrime.gov.in',
        note: 'This works for ALL banks. Call immediately after any fraud.',
      },
    });
  }

  return res.status(200).json({
    success: true,
    bank: bankData,
    universalHelpline: {
      name: 'National Cybercrime Helpline',
      number: '1930',
      portal: 'https://cybercrime.gov.in',
      note: 'Call 1930 within the GOLDEN HOUR (first 60 minutes) of a fraud to maximize chances of money recovery.',
    },
  });
});

// GET /api/bank/all — Returns all supported banks list
router.get('/all', (req, res) => {
  const banks = Object.entries(BANK_HELPLINES)
    .filter(([key]) => !key.includes(' ')) // Skip alias entries
    .map(([key, val]) => ({
      key,
      fullName: val.fullName,
      fraudHelpline: val.fraudHelpline,
      website: val.website,
    }));

  return res.status(200).json({
    success: true,
    count: banks.length,
    banks,
    universalHelpline: '1930',
    cybercrimePortal: 'https://cybercrime.gov.in',
  });
});

module.exports = router;
