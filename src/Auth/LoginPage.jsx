import React, { useState } from 'react';
import { login, sendOtp, verifyOtp } from '../api'; // login might still be needed for password flow
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import './Auth.css'; // Shared styles

const LoginPage = () => {
  const [loginMode, setLoginMode] = useState('password'); // 'password' or 'otp'
  
  const [identifier, setIdentifier] = useState(''); 
  const [password, setPassword] = useState('');

  const [phoneNumberForOtp, setPhoneNumberForOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { login: authLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const clearFormStates = () => {
    setIdentifier('');
    setPassword('');
    setPhoneNumberForOtp('');
    setOtp('');
    setOtpSent(false);
    setError(null);
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await login({ identifier, password });
      if (response && response.success) {
        authLogin(response.data);
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else {
        setError(response?.error || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err?.error || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtpForLogin = async (e) => {
    e.preventDefault();
    if (!phoneNumberForOtp.match(/^\+?[1-9]\d{1,14}$/)) {
        setError('Please enter a valid phone number (e.g., +1234567890).');
        return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await sendOtp(phoneNumberForOtp);
      if (response.success) {
        setOtpSent(true);
        setError(null); // Clear previous errors
        // Optionally set a temporary success message if needed, but error field is for errors
        // setSuccessMessage('OTP sent successfully! Please check your messages.'); 
      } else {
        setError(response.error || 'Failed to send OTP.');
      }
    } catch (err) {
      setError(err?.error || 'Error sending OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    if (otp.length < 4) {
        setError('Please enter a valid OTP.');
        return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await verifyOtp(phoneNumberForOtp, otp);
      // verifyOtp now returns the full user object in response.data if successful for an existing user
      if (response.success && response.data?.isExistingUser && response.data?.id) {
        console.log('LoginPage: OTP Verified, user data received from verifyOtp:', response.data);
        authLogin(response.data); // Directly use the user data from verifyOtp
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else if (response.success && !response.data?.isExistingUser) {
        setError('This phone number is not registered. Please sign up.');
      } else {
        setError(response.error || 'Invalid OTP or user data issue.');
      }
    } catch (err) {
      console.error("LoginPage: OTP Login catch block error:", err);
      setError(err?.error || 'Error during OTP login.');
    } finally {
      setLoading(false);
    }
  };
  
  const toggleMode = (mode) => {
    setLoginMode(mode);
    clearFormStates();
  }

  return (
    <div className="auth-page-container login-page-container">
      <div className="auth-form-container">
        <div className="auth-logo-placeholder">T</div>
        <h2>Welcome Back!</h2>
        <p className="auth-subtitle">Sign in to continue</p>

        {loginMode === 'password' && (
          <form onSubmit={handlePasswordLogin} className="auth-form login-form">
            <div className="form-group">
              <span className="input-icon">📧</span> 
              <input
                type="text" 
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email or Phone Number"
                required
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <span className="input-icon">🔒</span> 
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                disabled={loading}
              />
            </div>
            <div className="forgot-password-link-container">
              <Link to="/forgot-password" className="forgot-password-link">Forgot Password?</Link>
            </div>
            {error && <p className="auth-feedback-message error-message">{error}</p>}
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            <button type="button" onClick={() => toggleMode('otp')} className="link-button" style={{marginTop: '15px'}} disabled={loading}>
                Login with OTP
            </button>
          </form>
        )}

        {loginMode === 'otp' && (
          <form onSubmit={otpSent ? handleOtpLogin : handleSendOtpForLogin} className="auth-form otp-login-form">
            <div className="form-group">
              <span className="input-icon">📱</span> 
              <input
                type="tel"
                value={phoneNumberForOtp}
                onChange={(e) => setPhoneNumberForOtp(e.target.value)}
                placeholder="Enter your phone number"
                required
                disabled={loading || otpSent}
              />
            </div>
            {otpSent && (
              <div className="form-group">
                <span className="input-icon">🔑</span> 
                <input
                  type="text" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  required
                  disabled={loading}
                  maxLength={6}
                />
              </div>
            )}
            {error && <p className="auth-feedback-message error-message">{error}</p>}
            <button type="submit" className="auth-button" disabled={loading}>
              {otpSent ? (loading ? 'Verifying OTP...' : 'Login with OTP') : (loading ? 'Sending OTP...' : 'Send OTP')}
            </button>
            <button type="button" onClick={() => toggleMode('password')} className="link-button" style={{marginTop: '15px'}} disabled={loading}>
                Login with Password
            </button>
             {otpSent && !loading && <button type="button" onClick={handleSendOtpForLogin} className="link-button" disabled={loading} style={{marginTop: '10px'}}>Resend OTP</button>}
          </form>
        )}

        <div className="social-login-divider">
          <span className="divider-line"></span>
          <span className="divider-text">Or sign in with</span>
          <span className="divider-line"></span>
        </div>
        <div className="social-login-buttons">
          <button type="button" className="social-button google-button">G</button>
          <button type="button" className="social-button facebook-button">f</button>
        </div>
        <div className="auth-alternate-link">
          <p>Don't have an account? <Link to="/signup" className="link-text">Sign Up</Link></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
