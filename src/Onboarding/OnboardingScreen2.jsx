import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Onboarding.css'; // Common styles

// Placeholder for Back Icon
const BackIcon = () => <span className="icon-placeholder">←</span>;

const OnboardingScreen2 = ({ onGetStarted, onBack, onSkip }) => {
  return (
    <div className="onboarding-screen screen-2">
      <div className="onboarding-header">
        <button onClick={onBack} className="back-button-onboarding">
          <BackIcon /> Back
        </button>
        <button onClick={onSkip} className="skip-button">Skip</button>
      </div>

      <div className="onboarding-content-area">
        {/* Placeholder for the character + phone image - replace with actual <img> tag */}
        {/* <img src="/path/to/onboarding-character-phone.png" alt="Character with phone" className="onboarding-character-image" /> */}
        <div className="onboarding-character-image-placeholder" 
             style={{width: '200px', height: '280px', backgroundColor: '#333', borderRadius: '12px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'30px', boxShadow: '0 10px 20px rgba(0,0,0,0.2)'}}
        >
            <p style={{color: 'white', fontSize: '12px', textAlign: 'center'}}>Character with Phone <br/>& Map UI Placeholder</p>
        </div>

        <div className="onboarding-text-content">
          <h2>Let's make your day with TransitBD</h2>
          <p>Create an account to start tracking your trips, nearby transit and also new live traffic updates. It's easy to register.</p>
        </div>
      </div>

      <div className="onboarding-footer">
        <div className="dot-indicators">
          <span className="dot"></span>
          <span className="dot"></span>
          <span className="dot active"></span>
        </div>
        <button onClick={onGetStarted} className="get-started-button">Get Started</button>
      </div>
    </div>
  );
};

export default OnboardingScreen2;
