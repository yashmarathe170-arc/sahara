// controllers/learnController.js
// Manages educational stories and quiz questions for the Learn section

const Story = require('../models/Story');
const Quiz = require('../models/Quiz');

// ─── Default Stories Seed Data ────────────────────────────────────────────────
const DEFAULT_STORIES = [
  {
    title: 'The Fake KYC Call That Fooled Rameshji',
    storyText: `Rameshji, 68, received a call from someone claiming to be from his bank. The caller said his account would be blocked unless he completed his "KYC update" immediately. The caller sounded very professional and used the bank's real name.\n\nThe caller asked Rameshji to share a One-Time Password (OTP) that came to his phone. Trusting the caller, Rameshji shared the OTP. Within minutes, ₹45,000 was withdrawn from his account.\n\nRameshji was devastated. He had worked hard all his life for that money.\n\nLater, when he called the real bank, they told him: "We NEVER ask for OTP over the phone. You were cheated by a fraudster."\n\nRameshji filed a complaint on cybercrime.gov.in and got a partial refund after months of follow-up.`,
    takeaway:
      '🔑 याद रखें (Remember): कोई भी असली बैंक कभी भी फोन पर OTP नहीं मांगता। अगर कोई OTP माँगे — तो वो ज़रूर SCAMMER है। (No real bank ever asks for OTP on the phone. If someone asks — they are definitely a SCAMMER.)',
    imageUrl: '',
    isActive: true,
  },
  {
    title: 'WhatsApp Lottery Fraud — "Aapne 50 Lakh Jeete!"',
    storyText: `Savitri Devi, 72, received a WhatsApp message from an unknown number. The message said she had won ₹50 Lakhs in a government lottery. The message had an official-looking logo and even a "certificate."\n\nExcited, she forwarded it to her son who was away in another city. The son told her not to reply, but curiosity got the better of her.\n\nThe scammer then called her and asked for ₹5,000 as "processing fees" to release the prize. He said "Sirf ek baar fees bhejo, phir 50 lakh aa jayenge" (Just pay the fees once, then ₹50 lakh will come).\n\nSavitri Devi paid ₹5,000. Then ₹10,000 more for "taxes". Then ₹15,000 for "courier". The prize never came. She lost ₹30,000 in total.\n\nReal lotteries never ask you to pay money to claim a prize.`,
    takeaway:
      '🎯 सीख (Lesson): कोई भी सच्ची लॉटरी आपसे पैसे नहीं माँगती। "पहले पैसे दो, बाद में इनाम लो" — यह हमेशा SCAM है! (No real lottery asks you for money. "Pay first, win later" is always a SCAM!)',
    imageUrl: '',
    isActive: true,
  },
  {
    title: 'The Electricity Bill Scam — "Aaj Raat Bijli Kategi"',
    storyText: `Suresh Prasad, 65, got an SMS saying: "Dear Customer, your electricity connection will be disconnected tonight at 9:30 PM due to non-payment. Contact our officer immediately: 9876543210."\n\nSuresh panicked. He called the number. The "officer" asked him to download an app called AnyDesk. He told Suresh it was needed to "verify his bill payment."\n\nAs soon as Suresh installed AnyDesk and shared the access code, the fraudster took remote control of his phone. In minutes, he transferred ₹80,000 from Suresh's bank app.\n\nSuresh had paid his electricity bill the previous week. The SMS was completely fake.\n\nKey warning signs he missed:\n• SMS was from an unknown mobile number, not from the electricity department\n• Real departments use official numbers, not personal mobile numbers\n• AnyDesk / TeamViewer should NEVER be installed for bill payment`,
    takeaway:
      '⚡ सीख (Lesson): बिजली विभाग कभी भी AnyDesk या remote app नहीं माँगता। अगर कोई app install करने के लिए कहे — तुरंत फोन काटें! (Electricity departments NEVER ask for AnyDesk. If someone asks you to install an app — disconnect immediately!)',
    imageUrl: '',
    isActive: true,
  },
];

// ─── Default Quiz Seed Data ───────────────────────────────────────────────────
const DEFAULT_QUIZ = [
  {
    scenarioText:
      'You receive a WhatsApp message: "Congratulations! You have won ₹25 Lakh in the Government Lucky Draw. Forward this message to 10 people and click this link to claim your prize." What do you do?',
    optionA: 'Forward the message and click the link to claim the prize',
    optionB: 'Ignore and delete the message — it is a scam',
    optionC: 'Pay the processing fee to claim the prize',
    correctOption: 'b',
    explanation:
      '✅ This is a classic WhatsApp lottery scam. Real government lotteries never notify winners via WhatsApp, never ask you to forward messages, and never have you click random links. The "click link" instruction leads to a phishing website that steals your bank details. Always delete such messages.',
    isActive: true,
  },
  {
    scenarioText:
      'You get a call: "Main aapke bank ka officer bol raha hoon. Aapka account verify karna hai — OTP share karein." (I am calling from your bank. We need to verify your account — please share the OTP.) What do you do?',
    optionA: 'Share the OTP because it is your bank calling',
    optionB: 'Never share the OTP — hang up and call the bank on the official number',
    optionC: 'Share only the first 3 digits of the OTP',
    correctOption: 'b',
    explanation:
      '✅ Real banks NEVER ask for OTP over the phone. OTP (One Time Password) is your secret code and should never be shared with anyone — not even bank employees. If you share an OTP, fraudsters can transfer money from your account. Always hang up and call the official bank helpline to verify.',
    isActive: true,
  },
  {
    scenarioText:
      'You receive an SMS: "Your KYC is expired. Your account will be blocked in 24 hours. Click here to update: http://sbi-kyc-update.xyz" What should you do?',
    optionA: 'Click the link and update your KYC to avoid being blocked',
    optionB: 'Call the bank on the official number and ask if KYC needs updating',
    optionC: 'Ignore it — KYC is not important',
    correctOption: 'b',
    explanation:
      '✅ This is a KYC fraud SMS. Notice the link "sbi-kyc-update.xyz" — the real SBI website is onlinesbi.sbi. Scammers create fake websites that look real. Always visit your bank\'s official website or go to the branch in person for KYC updates. Never click links in SMS messages.',
    isActive: true,
  },
  {
    scenarioText:
      'A caller says: "Main TRAI (Telecom Regulatory Authority) se bol raha hoon. Aapka phone number 2 ghante mein band ho jayega. Ek government officer se baat karein." They then connect you to a "police officer." What do you do?',
    optionA: 'Stay on the call and cooperate — it must be an official matter',
    optionB: 'Hang up — TRAI never calls individuals to disconnect numbers',
    optionC: 'Pay the fine they ask to keep your number active',
    correctOption: 'b',
    explanation:
      '✅ This is a "Digital Arrest" scam — one of the fastest growing scams in India targeting senior citizens. TRAI, CBI, police, and customs do NOT call you to "arrest" you digitally or demand payment over the phone. Hang up immediately. These calls create panic to make you pay money. Report to 1930.',
    isActive: true,
  },
  {
    scenarioText:
      'You ordered a package online. You receive a call: "Aapka parcel deliver nahi ho sakta. ₹50 ka delivery verification fee bhejein is UPI ID par." The caller knows your name and order details. What do you do?',
    optionA: 'Pay ₹50 — it is a small amount and seems legitimate',
    optionB: 'Refuse — delivery companies never ask for verification fees via random UPI IDs',
    optionC: 'Ask for more details before deciding',
    correctOption: 'b',
    explanation:
      '✅ Delivery companies like Amazon, Flipkart, India Post NEVER ask for payment via random UPI IDs to deliver a package. Scammers get your order details from leaked data. Once you pay ₹50, they ask for ₹500, then ₹5000. The package never comes. Always contact the delivery company\'s official customer care to resolve delivery issues.',
    isActive: true,
  },
];

// ─── Get Stories ──────────────────────────────────────────────────────────────
/**
 * GET /api/learn/stories
 * Returns all active stories. Seeds default stories if none exist.
 */
const getStories = async (req, res) => {
  try {
    // Check if any stories exist
    let stories = await Story.find({ isActive: true }).sort({ createdAt: -1 });

    // Seed defaults if the collection is empty
    if (stories.length === 0) {
      console.log('📚 Seeding default stories...');
      await Story.insertMany(DEFAULT_STORIES);
      stories = await Story.find({ isActive: true }).sort({ createdAt: -1 });
    }

    return res.status(200).json({
      success: true,
      count: stories.length,
      stories,
    });
  } catch (error) {
    console.error('Get stories error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching stories.',
    });
  }
};

// ─── Get Quiz ─────────────────────────────────────────────────────────────────
/**
 * GET /api/learn/quiz
 * Returns all active quiz questions. Seeds defaults if none exist.
 */
const getQuiz = async (req, res) => {
  try {
    let questions = await Quiz.find({ isActive: true });

    // Seed defaults if the collection is empty
    if (questions.length === 0) {
      console.log('🧠 Seeding default quiz questions...');
      await Quiz.insertMany(DEFAULT_QUIZ);
      questions = await Quiz.find({ isActive: true });
    }

    // Return questions WITHOUT the correct answer (to prevent cheating)
    const sanitized = questions.map((q) => ({
      id: q._id,
      scenarioText: q.scenarioText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC || null,
    }));

    return res.status(200).json({
      success: true,
      count: sanitized.length,
      questions: sanitized,
    });
  } catch (error) {
    console.error('Get quiz error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching quiz questions.',
    });
  }
};

// ─── Submit Answer ────────────────────────────────────────────────────────────
/**
 * POST /api/learn/quiz/submit
 * Checks if the submitted answer is correct and returns the explanation.
 * Body: { questionId, selectedOption } where selectedOption is 'a', 'b', or 'c'
 */
const submitAnswer = async (req, res) => {
  try {
    const { questionId, selectedOption } = req.body;

    if (!questionId || !selectedOption) {
      return res.status(400).json({
        success: false,
        message: 'questionId and selectedOption are required.',
      });
    }

    // Validate the selected option
    if (!['a', 'b', 'c'].includes(selectedOption.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'selectedOption must be "a", "b", or "c".',
      });
    }

    // Find the question
    const question = await Quiz.findById(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    const isCorrect =
      question.correctOption.toLowerCase() === selectedOption.toLowerCase();

    // Map option letter to text for clear response
    const optionTextMap = {
      a: question.optionA,
      b: question.optionB,
      c: question.optionC,
    };
    const selectedText = optionTextMap[selectedOption.toLowerCase()];
    const correctText = optionTextMap[question.correctOption.toLowerCase()];

    return res.status(200).json({
      success: true,
      isCorrect,
      selectedOption: selectedOption.toLowerCase(),
      correctOption: question.correctOption,
      selectedText,
      correctText,
      explanation: question.explanation,
      message: isCorrect
        ? '🎉 Correct! Well done — you are becoming more fraud-aware!'
        : '❌ Incorrect. Learn from this — scammers are clever but you can outsmart them!',
    });
  } catch (error) {
    console.error('Submit answer error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error submitting answer.',
    });
  }
};

module.exports = { getStories, getQuiz, submitAnswer };
