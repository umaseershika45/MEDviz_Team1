import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../PatientHeader/Header';
import BackButton from '../../common/BackButton/BackButton';
import {
  classifySymptoms,
  generateResponse,
  extractSymptoms,
  generateFollowUpQuestions
} from './chatbotLogic';
import './Chatbot.css';

const Chatbot = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: "Hello! I'm MEDviz, your AI medical assistant. 👋",
      timestamp: new Date()
    },
    {
      type: 'bot',
      text: "I'm here to help you understand your symptoms and guide you to the right care. How are you feeling today?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle sending message
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage = {
      type: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Add to conversation history
    setConversationHistory(prev => [...prev, inputMessage]);

    // Simulate typing delay
    setTimeout(() => {
      // Analyze symptoms
      const classification = classifySymptoms(inputMessage, conversationHistory);
      const empathyResponse = generateResponse(classification);
      const symptoms = extractSymptoms(inputMessage);

      // Add empathy response
      const botMessage1 = {
        type: 'bot',
        text: empathyResponse,
        timestamp: new Date()
      };

      // Add classification result
      const botMessage2 = {
        type: 'bot',
        text: classification.message,
        timestamp: new Date(),
        classification: classification
      };

      setMessages(prev => [...prev, botMessage1, botMessage2]);

      // Add follow-up questions if symptoms detected
      if (symptoms.length > 0 && classification.level === 'NEUTRAL') {
        const questions = generateFollowUpQuestions(symptoms);
        const questionMessage = {
          type: 'bot',
          text: "To better assist you, could you tell me:",
          questions: questions.slice(0, 2),
          timestamp: new Date()
        };
        setMessages(prev => [...prev, questionMessage]);
      }

      setIsTyping(false);
    }, 1500);
  };

  // Handle action buttons
  const handleAction = (action) => {
    switch (action) {
      case 'FIND_DOCTOR':
      case 'BOOK_APPOINTMENT':
        navigate('/patient/find-doctors');
        break;
      case 'FIND_CLINIC':
      case 'EMERGENCY':
        navigate('/patient/find-clinic');
        break;
      case 'SELF_CARE_TIPS':
        const tipsMessage = {
          type: 'bot',
          text: "Here are some general wellness tips:",
          tips: [
            "Drink 8 glasses of water daily",
            "Get 7-8 hours of sleep",
            "Exercise for 30 minutes daily",
            "Eat a balanced diet",
            "Practice stress management"
          ],
          timestamp: new Date()
        };
        setMessages(prev => [...prev, tipsMessage]);
        break;
      case 'CALL_EMERGENCY':
        window.location.href = 'tel:911';
        break;
      default:
        break;
    }
  };

  // Handle quick reply
  const handleQuickReply = (reply) => {
    setInputMessage(reply);
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chatbot-page">
      <Header />
      <div className="chatbot-container">
        <BackButton />
        <div className="chatbot-header">
          <div className="chatbot-header-content">
            <div className="chatbot-avatar">🤖</div>
            <div>
              <h1>Talk to MEDviz</h1>
              <p>Your AI Medical Assistant</p>
            </div>
          </div>
          <div className="chatbot-status">
            <span className="status-dot"></span>
            <span>Online</span>
          </div>
        </div>

        <div className="chatbot-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`message ${message.type === 'user' ? 'message-user' : 'message-bot'}`}
            >
              {message.type === 'bot' && (
                <div className="message-avatar">🤖</div>
              )}

              <div className="message-content">
                <p className="message-text">{message.text}</p>

                {/* Show recommendations */}
                {message.classification && message.classification.recommendations && (
                  <div className={`classification-box classification-${message.classification.level.toLowerCase()}`}>
                    <div className="classification-header">
                      <span className="classification-emoji">{message.classification.emoji}</span>
                      <span className="classification-title">{message.classification.category}</span>
                    </div>
                    <ul className="recommendations-list">
                      {message.classification.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                    {message.classification.suggestedActions && (
                      <div className="action-buttons">
                        {message.classification.suggestedActions.map((actionItem, i) => (
                          <button
                            key={i}
                            className="action-btn"
                            onClick={() => handleAction(actionItem.action)}
                          >
                            <span>{actionItem.icon}</span>
                            {actionItem.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Show follow-up questions */}
                {message.questions && (
                  <div className="quick-replies">
                    {message.questions.map((question, i) => (
                      <button
                        key={i}
                        className="quick-reply-btn"
                        onClick={() => handleQuickReply(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}

                {/* Show tips */}
                {message.tips && (
                  <ul className="tips-list">
                    {message.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                )}

                <span className="message-time">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {message.type === 'user' && (
                <div className="message-avatar user-avatar">👤</div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="message message-bot">
              <div className="message-avatar">🤖</div>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-input-container">
          <div className="quick-actions">
            <button onClick={() => handleQuickReply("I have a fever")}>Fever</button>
            <button onClick={() => handleQuickReply("I have a headache")}>Headache</button>
            <button onClick={() => handleQuickReply("I have a cough")}>Cough</button>
            <button onClick={() => handleQuickReply("I feel pain")}>Pain</button>
          </div>

          <div className="chatbot-input-wrapper">
            <textarea
              className="chatbot-input"
              placeholder="Describe your symptoms..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              rows="2"
            />
            <button
              className="chatbot-send-btn"
              onClick={handleSendMessage}
              disabled={!inputMessage.trim()}
            >
              <span>Send</span>
              <span className="send-icon">➤</span>
            </button>
          </div>

          <p className="chatbot-disclaimer">
            This is an AI assistant for guidance only. For medical emergencies, call emergency services immediately.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
