import React from 'react';
import "./ProfilePage.css"; 
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export const ProfilePage = ({ className }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Using more descriptive placeholders or actual SVG/Image components would be better here.
  const profileOptions = [
    { name: 'Preference', icon: '#️⃣', path: '/profile/preferences' }, 
    { name: 'Payment Methods', icon: '💳', path: '/profile/payment-methods' },
    { name: 'Notifications', icon: '🔔', path: '/profile/notifications-settings' },
    { name: 'Help', icon: '❓', path: '/support' },
  ];

  return (
    <div className={`profile-page ${className || ''}`}>
      <div className="profile-header-section">
        <img 
          src={user?.avatarUrl || "/ellipse-360.png"} 
          alt="Profile Avatar" 
          className="profile-avatar-large" 
        />
        <div className="user-name-large">{user?.name || 'User Name'}</div>
        <div className="user-email-small">{user?.email || 'user@example.com'}</div>
      </div>

      <div className="profile-options-list">
        {profileOptions.map((option) => (
          <Link to={option.path} key={option.name} className="profile-option-item" style={{textDecoration: 'none'}}>
            <div className="option-content">
              <span className="option-icon-placeholder">{option.icon}</span>
              <span className="option-text">{option.name}</span>
            </div>
            <span className="arrow-icon">❯</span>
          </Link>
        ))}
        {user?.role === 'Operator' && (
            <Link to="/operator/dashboard" className="profile-option-item" style={{textDecoration: 'none'}}>
                <div className="option-content">
                    <span className="option-icon-placeholder">🛠️</span>
                    <span className="option-text">Operator Dashboard</span>
                </div>
                <span className="arrow-icon">❯</span>
            </Link>
        )}
      </div>

      <div className="logout-button-container">
        <button className="logout-button" onClick={handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
};
