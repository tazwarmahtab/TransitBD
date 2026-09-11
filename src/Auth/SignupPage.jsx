import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp } from '../api'; // We will create these in api.js
import './Auth.css'; // Using common Auth styles

const SignupPage = () => {
  const [stage, setStage] = useState('enter-phone'); // 'enter-phone', 'enter-otp'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const navigate = useNavigate();
  // const { login: authLogin } = useAuth(); // Not logging in directly after OTP, will go to account finalization

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phoneNumber.match(/^\+?[1-9]\d{1,14}$/)) { // Basic E.164 format check
        setError('Please enter a valid phone number (e.g., +1234567890).');
        return;
    }
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      // In a real app, sendOtp would also take country code or have it handled
      const response = await sendOtp(phoneNumber);
      if (response.success) {
        setSuccessMessage('OTP sent successfully! Please check your messages.');
        setStage('enter-otp');
      } else {
        setError(response.error || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      console.error('Send OTP API call failed:', err);
      setError(err.error || 'An unexpected error occurred while sending OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 4) { // Basic OTP length check
        setError('Please enter a valid OTP.');
        return;
    }
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await verifyOtp(phoneNumber, otp);
      if (response.success) {
        setSuccessMessage('Phone number verified successfully!');
        // Navigate to the next step of account setup, passing phone number
        // The response from verifyOtp might include a temporary token or pre-registered user ID
        navigate('/auth/setup', { state: { phoneNumber: phoneNumber, verificationData: response.data } });
      } else {
        setError(response.error || 'Invalid OTP. Please try again.');
      }
    } catch (err) {
      console.error('Verify OTP API call failed:', err);
      setError(err.error || 'An unexpected error occurred during OTP verification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container signup-page-container">
      <div className="auth-form-container">
        <div className="auth-logo-placeholder">T</div>
        
        {stage === 'enter-phone' && (
          <>
            <h2>Create Account</h2>
            <p className="auth-subtitle">Enter your phone number to get started.</p>
            <form onSubmit={handleSendOtp} className="auth-form">
              <div className="form-group">
                <span className="input-icon">📱</span>
                <input
                  type="tel" // Use tel for phone numbers
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Enter your phone number"
                  required
                  disabled={loading}
                />
              </div>
              {error && <p className="auth-feedback-message error-message">{error}</p>}
              {successMessage && <p className="auth-feedback-message success-message">{successMessage}</p>}
              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          </>
        )}

        {stage === 'enter-otp' && (
          <>
            <h2>Verify Phone Number</h2>
            <p className="auth-subtitle">Enter the OTP sent to {phoneNumber}</p>
            <form onSubmit={handleVerifyOtp} className="auth-form">
              <div className="form-group">
                <span className="input-icon">🔑</span>
                <input
                  type="text" // Or number, with pattern for length
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  required
                  disabled={loading}
                  maxLength={6} // Common OTP length
                />
              </div>
              {error && <p className="auth-feedback-message error-message">{error}</p>}
              {successMessage && <p className="auth-feedback-message success-message">{successMessage}</p>}
              <button type="submit" className="auth-button" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button 
                type="button" 
                onClick={handleSendOtp} // Re-send OTP to the same number
                className="link-button" // Style like a link
                disabled={loading}
                style={{marginTop: '15px'}}
              >
                Resend OTP
              </button>
            </form>
          </>
        )}

        <div className="auth-alternate-link" style={{marginTop: '30px'}}>
          <p>Already have an account? <Link to="/login" className="link-text">Sign In</Link></p>
        </div>
         {/* Social login can be an alternative to phone OTP */}
        <div className="social-login-divider">
          <span className="divider-line"></span>
          <span className="divider-text">Or sign up with</span>
          <span className="divider-line"></span>
        </div>
        <div className="social-login-buttons">
          <button type="button" className="social-button google-button">G</button>
          <button type="button" className="social-button facebook-button">f</button>
        </div>

      </div>
    </div>
  );
};

export default SignupPage;
