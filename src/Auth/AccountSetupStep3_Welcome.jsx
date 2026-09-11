import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // To potentially get avatar
import './Auth.css'; 

const AccountSetupStep3_Welcome = ({ userName }) => {
  const navigate = useNavigate();
  const { user } = useAuth(); // Get user to potentially display avatar

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/', { replace: true }); 
    }, 3500); // Slightly longer delay for welcome message
    return () => clearTimeout(timer);
  }, [navigate]);

  // Placeholder for starburst effect, can be done with CSS or SVG
  const renderStars = () => {
    const starPositions = [
      { top: '10%', left: '15%', size: '12px', delay: '0.1s' },
      { top: '20%', left: '80%', size: '8px', delay: '0.3s' },
      { top: '75%', left: '10%', size: '10px', delay: '0.5s' },
      { top: '60%', left: '85%', size: '14px', delay: '0.2s' },
      { top: '40%', left: '5%', size: '9px', delay: '0.4s' },
      { top: '85%', left: '60%', size: '11px', delay: '0.1s' },
    ];
    return starPositions.map((star, index) => (
      <span key={index} className="welcome-star" 
            style={{ top: star.top, left: star.left, fontSize: star.size, animationDelay: star.delay }}>
        ★
      </span>
    ));
  };

  return (
    <div className="auth-page-container account-setup-page welcome-screen">
      <div className="auth-form-container welcome-content-container">
        <div className="welcome-avatar-container">
          {renderStars()}
          <img 
            src={user?.avatarUrl || "/ellipse-360.png"} // Use placeholder from previous steps or a default
            alt="User Avatar" 
            className="welcome-avatar-large" 
          />
        </div>
        
        <h2 className="welcome-title">Welcome, {userName || 'User'}!</h2>
        <p className="auth-subtitle welcome-subtitle">
          Your account is ready for use, you will be redirected to the homepage in a few seconds.
        </p>
      </div>
    </div>
  );
};

export default AccountSetupStep3_Welcome;
