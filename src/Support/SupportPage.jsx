import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './SupportPage.css'; // To be created

const SupportPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { id: 'ai-1', text: 'Hello! How can I help you today?', sender: 'ai' }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const messagesEndRef = useRef(null); // To auto-scroll to the latest message

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const simulateAiResponse = (userMessageText) => {
    setIsAiTyping(true);
    setTimeout(() => {
      let aiText = "Thanks for your message! An agent will review it shortly.";
      const lowerUserMessage = userMessageText.toLowerCase();

      if (lowerUserMessage.includes('route') || lowerUserMessage.includes('direction')) {
        aiText = 'I can help with routes! Please tell me your origin and destination, or the route number you are interested in.';
      } else if (lowerUserMessage.includes('problem') || lowerUserMessage.includes('issue')) {
        aiText = 'I understand you have an issue. Could you please describe it in more detail so I can assist or escalate it?';
      } else if (lowerUserMessage.includes('fare') || lowerUserMessage.includes('price')) {
        aiText = 'For fare information, please specify the route or check the details when planning a trip.';
      } else if (lowerUserMessage.includes('schedule') || lowerUserMessage.includes('time')) {
        aiText = 'You can find route schedules in the app. Which route are you interested in?';
      } else if (lowerUserMessage.includes('help') || lowerUserMessage.includes('support')) {
        aiText = 'I am here to help! What do you need assistance with?';
      }

      setMessages(prevMessages => [
        ...prevMessages,
        { id: `ai-${Date.now()}`, text: aiText, sender: 'ai' }
      ]);
      setIsAiTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() === '' || isAiTyping) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      text: newMessage.trim(),
      sender: 'user'
    };
    setMessages(prevMessages => [...prevMessages, userMessage]);
    simulateAiResponse(newMessage.trim());
    setNewMessage('');
  };

  return (
    <div className="support-page">
      <header className="support-header-container">
        <h1 className="support-title">Support</h1>
        <Link to="/profile" className="support-profile-link">
          <img src={user?.avatarUrl || "/ellipse-360.png"} alt="Profile" className="support-profile-icon" />
        </Link>
      </header>

      <div className="chat-messages-area">
        {messages.map(msg => (
          <div key={msg.id} className={`chat-message ${msg.sender === 'user' ? 'user-message' : 'ai-message'}`}>
            <p>{msg.text}</p>
          </div>
        ))}
        {isAiTyping && (
            <div className="chat-message ai-message typing-indicator">
                <p><i>TransitBD AI is typing...</i></p>
            </div>
        )}
        <div ref={messagesEndRef} /> {/* For auto-scrolling */}
      </div>

      <form onSubmit={handleSendMessage} className="chat-input-form">
        <input 
          type="text" 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="chat-input"
          disabled={isAiTyping}
        />
        <button type="submit" className="send-button" disabled={isAiTyping || newMessage.trim() === ''}>
          {isAiTyping ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default SupportPage;
