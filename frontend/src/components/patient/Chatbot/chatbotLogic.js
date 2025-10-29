// MEDviz AI Medical Assistant - Symptom Classification Logic

// Critical symptoms that require immediate medical attention
const CRITICAL_SYMPTOMS = [
  'chest pain', 'heart attack', 'stroke', 'severe bleeding', 'unconscious',
  'difficulty breathing', 'can\'t breathe', 'severe head injury', 'poisoning',
  'severe burn', 'choking', 'seizure', 'suicide', 'overdose', 'severe allergic reaction',
  'anaphylaxis', 'severe chest pressure', 'paralysis', 'severe abdominal pain',
  'coughing blood', 'vomiting blood', 'severe trauma'
];

// Moderate symptoms that need doctor consultation
const MODERATE_SYMPTOMS = [
  'persistent fever', 'high fever', 'persistent cough', 'severe headache',
  'migraine', 'severe pain', 'infection', 'wound', 'fracture', 'sprain',
  'persistent vomiting', 'diarrhea', 'dehydration', 'rash', 'swelling',
  'dizziness', 'fainting', 'blurred vision', 'ear pain', 'sore throat',
  'urinary problem', 'blood in urine', 'pregnant', 'pregnancy complications'
];

// Helper function to check if text contains any of the keywords
const containsKeyword = (text, keywords) => {
  const lowerText = text.toLowerCase();
  return keywords.some(keyword => lowerText.includes(keyword));
};

// Helper function to extract severity indicators
const analyzeSeverity = (text) => {
  const severityIndicators = {
    severe: ['severe', 'extreme', 'unbearable', 'worst', 'intense', 'excruciating'],
    moderate: ['moderate', 'bad', 'painful', 'uncomfortable', 'concerning'],
    mild: ['mild', 'slight', 'minor', 'little', 'manageable']
  };

  const lowerText = text.toLowerCase();

  if (severityIndicators.severe.some(word => lowerText.includes(word))) {
    return 'severe';
  }
  if (severityIndicators.moderate.some(word => lowerText.includes(word))) {
    return 'moderate';
  }
  return 'mild';
};

// Helper function to extract duration
const analyzeDuration = (text) => {
  const lowerText = text.toLowerCase();

  // Check for specific durations
  if (lowerText.match(/(\d+)\s*(day|days)/)) {
    const days = parseInt(lowerText.match(/(\d+)\s*(day|days)/)[1]);
    if (days > 7) return 'chronic';
    if (days > 3) return 'persistent';
    return 'recent';
  }

  if (lowerText.match(/(\d+)\s*(week|weeks|month|months)/)) {
    return 'chronic';
  }

  // Check for duration keywords
  if (lowerText.includes('weeks') || lowerText.includes('months') || lowerText.includes('long time')) {
    return 'chronic';
  }

  if (lowerText.includes('days') || lowerText.includes('since') || lowerText.includes('ongoing')) {
    return 'persistent';
  }

  return 'recent';
};

// Main classification function
export const classifySymptoms = (userMessage, conversationHistory = []) => {
  const severity = analyzeSeverity(userMessage);
  const duration = analyzeDuration(userMessage);

  // CRITICAL CONDITION
  if (containsKeyword(userMessage, CRITICAL_SYMPTOMS) || severity === 'severe') {
    return {
      level: 'CRITICAL',
      category: 'Critical Condition',
      color: '#dc3545',
      emoji: '🔴',
      urgency: 'IMMEDIATE',
      action: 'EMERGENCY',
      message: "⚠️ This sounds serious and requires immediate medical attention!",
      recommendations: [
        "🚨 Please call emergency services (911 or local emergency number) immediately",
        "🏥 If possible, have someone drive you to the nearest emergency room",
        "💊 Do not wait - seek help right away",
        "📞 If alone, call emergency services first before doing anything else"
      ],
      suggestedActions: [
        { label: 'Find Nearest Hospital', action: 'FIND_CLINIC', icon: '🏥' },
        { label: 'Emergency Hotline', action: 'CALL_EMERGENCY', icon: '📞' }
      ]
    };
  }

  // MODERATE CONDITION
  if (containsKeyword(userMessage, MODERATE_SYMPTOMS) ||
      (severity === 'moderate' && duration !== 'recent') ||
      duration === 'persistent' || duration === 'chronic') {
    return {
      level: 'MODERATE',
      category: 'Moderate Condition',
      color: '#ffc107',
      emoji: '🟡',
      urgency: 'SOON',
      action: 'CONSULT_DOCTOR',
      message: "I recommend consulting with a doctor about your symptoms.",
      recommendations: [
        "👨‍⚕️ Please schedule an appointment with a doctor soon",
        "📋 Keep track of your symptoms and when they occur",
        "🌡️ Monitor your temperature if you have fever",
        "💧 Stay hydrated and get plenty of rest",
        "📝 Make a list of all symptoms to discuss with your doctor"
      ],
      suggestedActions: [
        { label: 'Find a Doctor', action: 'FIND_DOCTOR', icon: '👨‍⚕️' },
        { label: 'Book Appointment', action: 'BOOK_APPOINTMENT', icon: '📅' },
        { label: 'Find Nearby Clinic', action: 'FIND_CLINIC', icon: '🏥' }
      ]
    };
  }

  // NEUTRAL CONDITION
  return {
    level: 'NEUTRAL',
    category: 'Mild Condition',
    color: '#28a745',
    emoji: '🟢',
    urgency: 'LOW',
    action: 'SELF_CARE',
    message: "Your symptoms appear to be mild. Here are some self-care tips:",
    recommendations: [
      "💧 Stay well hydrated - drink plenty of water",
      "😴 Get adequate rest and sleep",
      "🍎 Maintain a balanced, nutritious diet",
      "🌡️ Monitor your symptoms - note if they worsen",
      "💊 Over-the-counter medication may help (consult pharmacist if unsure)",
      "⚠️ If symptoms persist for more than 3 days or worsen, consult a doctor"
    ],
    suggestedActions: [
      { label: 'Self-Care Tips', action: 'SELF_CARE_TIPS', icon: '💡' },
      { label: 'Find a Doctor (if needed)', action: 'FIND_DOCTOR', icon: '👨‍⚕️' },
      { label: 'Track Symptoms', action: 'TRACK_SYMPTOMS', icon: '📊' }
    ]
  };
};

// Generate empathetic response based on classification
export const generateResponse = (classification) => {
  const responses = {
    CRITICAL: [
      "I understand you're experiencing something serious. Your safety is the top priority.",
      "This requires immediate attention. Please don't delay seeking help.",
      "I'm concerned about your symptoms. Let's make sure you get emergency care right away."
    ],
    MODERATE: [
      "I understand this must be uncomfortable for you. Let's get you the right care.",
      "These symptoms deserve professional medical attention. I can help you find a doctor.",
      "Thank you for sharing. A healthcare professional should evaluate these symptoms."
    ],
    NEUTRAL: [
      "I'm here to help you feel better. Let's start with some helpful tips.",
      "These symptoms are usually manageable at home, but I'm here if you need guidance.",
      "I understand you're not feeling well. Here's what you can do to help yourself feel better."
    ]
  };

  const responseList = responses[classification.level];
  return responseList[Math.floor(Math.random() * responseList.length)];
};

// Extract key symptoms from user message
export const extractSymptoms = (message) => {
  const commonSymptoms = [
    'fever', 'cough', 'headache', 'pain', 'nausea', 'vomiting',
    'diarrhea', 'fatigue', 'weakness', 'dizziness', 'rash',
    'swelling', 'bleeding', 'shortness of breath', 'chest pain'
  ];

  const lowerMessage = message.toLowerCase();
  const foundSymptoms = commonSymptoms.filter(symptom =>
    lowerMessage.includes(symptom)
  );

  return foundSymptoms;
};

// Generate follow-up questions
export const generateFollowUpQuestions = (symptoms) => {
  const questions = [];

  if (symptoms.includes('fever')) {
    questions.push("What is your current temperature?");
    questions.push("How long have you had the fever?");
  }

  if (symptoms.includes('pain')) {
    questions.push("On a scale of 1-10, how severe is the pain?");
    questions.push("Where exactly is the pain located?");
  }

  if (symptoms.includes('cough')) {
    questions.push("Is it a dry cough or are you coughing up mucus?");
    questions.push("When did the cough start?");
  }

  if (questions.length === 0) {
    questions.push("Can you describe your symptoms in more detail?");
    questions.push("How long have you been experiencing this?");
    questions.push("Have you noticed any other symptoms?");
  }

  return questions;
};

export default {
  classifySymptoms,
  generateResponse,
  extractSymptoms,
  generateFollowUpQuestions
};
