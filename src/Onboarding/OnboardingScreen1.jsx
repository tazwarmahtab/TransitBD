import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Onboarding.css'; // Common styles

// Placeholder for Back Icon
const BackIcon = () => <span className="icon-placeholder">←</span>;

const OnboardingScreen1 = ({ onNext, onBack, onSkip }) => {
  return (
    <div className="onboarding-screen screen-1">
      <div className="onboarding-header">
        <button onClick={onBack} className="back-button-onboarding">
          <BackIcon /> Back
        </button>
        <button onClick={onSkip} className="skip-button">Skip</button>
      </div>

      <div className="onboarding-content-area">
        {/* Placeholder for the card image - replace with actual <img> tag */}
        {/* <img src="/path/to/onboarding-card-image.png" alt="Payment Card" className="onboarding-card-image" /> */}
        <div className="onboarding-card-image-placeholder" 
             style={{width: '280px', height: '180px', backgroundColor: '#333', borderRadius: '12px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'30px', boxShadow: '0 10px 20px rgba(0,0,0,0.2)'}}
        >
            <p style={{color: 'white', fontSize: '12px'}}>TransitBD Card Visual Placeholder</p>
        </div>
        
        <div className="onboarding-text-content">
          <h2>Easy Payment Method</h2>
          <p>We have various methods of payments available for you. Ewallet, Credit/Debit cards, and USSD.</p>
        </div>
      </div>

      <div className="onboarding-footer">
        <div className="dot-indicators">
          <span className="dot"></span>
          <span className="dot active"></span>
          <span className="dot"></span>
        </div>
        <button onClick={onNext} className="next-button">Next →</button>
      </div>
    </div>
  );
};

export default OnboardingScreen1;
