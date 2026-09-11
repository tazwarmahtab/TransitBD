import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css'; // Using common Auth styles

const AccountSetupStep1_Language = ({ onNext }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('en'); // Default to English

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    // Add more languages here if needed
  ];

  const handleLanguageSelect = (langCode) => {
    setSelectedLanguage(langCode);
    // Here you would typically set the language in a global state/context for i18n
    // For now, we'll just pass it to the next step or save it when flow completes.
    console.log('Selected language:', langCode);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext({ language: selectedLanguage });
  };

  return (
    <div className="auth-page-container account-setup-page">
      <div className="auth-form-container">
        <div className="auth-logo-placeholder">T</div>
        <h2>Choose Your Language</h2>
        <p className="auth-subtitle">Select your preferred language for the app.</p>
        
        <form onSubmit={handleSubmit} className="auth-form language-select-form">
          <div className="language-options-container">
            {languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                className={`language-option-button ${selectedLanguage === lang.code ? 'active' : ''}`}
                onClick={() => handleLanguageSelect(lang.code)}
              >
                {lang.name}
              </button>
            ))}
          </div>
          
          <button type="submit" className="auth-button" style={{ marginTop: '30px' }}>
            Next
          </button>
        </form>
      </div>
    </div>
  );
};

export default AccountSetupStep1_Language;
