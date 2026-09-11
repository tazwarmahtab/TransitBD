import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Onboarding.css'; // Common styles for onboarding flow

const OnboardingScreenInitial = ({ onNext, onSkip }) => {
  return (
    <div className="onboarding-screen initial-screen">
      {/* Background image will be handled by CSS */}
      <div className="onboarding-header">
        <button onClick={onSkip} className="skip-button">Skip</button>
      </div>

      <div className="initial-screen-content">
        <div className="app-logo-large">T</div> {/* Placeholder for large T logo */}
        <h1 className="app-title-main">TransitBD</h1>
        <p className="app-subtitle-main">All-in-One Transit Solution In Bangladesh</p>
      </div>

      <div className="onboarding-footer">
        <div className="dot-indicators">
          <span className="dot active"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
        {/* The first screen in mockup doesn't show a next button, but implied by dots. Adding one for flow. */}
        {/* Alternatively, this screen could auto-advance or be swipable */}
        <button onClick={onNext} className="next-button">Next →</button>
      </div>
    </div>
  );
};

export default OnboardingScreenInitial;
