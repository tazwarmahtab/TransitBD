import React, { useState, useEffect } from 'react';
import './Auth.css'; // Using common Auth styles

const AccountSetupStep2_ProfileInfo = ({ onNext, initialData, error, loading }) => {
  const [username, setUsername] = useState(initialData?.username || '');
  const [fullName, setFullName] = useState(initialData?.name || '');
  const [dob, setDob] = useState(initialData?.dateOfBirth || '');
  const [email, setEmail] = useState(initialData?.email || ''); 
  const [gender, setGender] = useState(initialData?.gender || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (error) {
        setFormError(error); 
    }
  }, [error]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null); 
    if (!fullName) {
      setFormError('Full Name is required.');
      return;
    }
    if (!username) {
        setFormError('Username is required.');
        return;
    }
    if (!password) {
      setFormError('Password is required.');
      return;
    }
    if (password.length < 6) { 
        setFormError('Password must be at least 6 characters.');
        return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    if (email && !/\S+@\S+\.\S+/.test(email)) {
        setFormError('Please enter a valid email address.');
        return;
    }

    onNext({ 
        name: fullName, 
        username: username,
        dateOfBirth: dob,
        email: email, 
        gender: gender,
        password: password 
    });
  };

  return (
    <div className="auth-page-container account-setup-page">
      <div className="auth-form-container">
        <div className="auth-logo-placeholder">T</div>
        <h2>Tell Us About Yourself</h2>
        <p className="auth-subtitle">Let's get your profile set up.</p>
        
        <form onSubmit={handleSubmit} className="auth-form profile-info-form">
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username"
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="dob">Date of Birth (Optional)</label>
            <input
              type="date"
              id="dob"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address (Optional)</label>
            {/* No icon span, direct input */}
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number (Verified)</label>
            <input
              type="tel"
              id="phoneNumber"
              value={initialData?.phoneNumber || ''}
              readOnly 
              disabled 
              style={{ backgroundColor: '#e9ecef', cursor: 'not-allowed'}}
            />
          </div>
           <div className="form-group">
            <label htmlFor="gender">Gender (Optional)</label>
            <select id="gender" value={gender} onChange={(e) => setGender(e.target.value)} disabled={loading}>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="password">Create Password</label>
            {/* No icon span, direct input */}
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a strong password"
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            {/* No icon span, direct input */}
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
              disabled={loading}
            />
          </div>

          {(formError || error) && <p className="auth-feedback-message error-message">{formError || error}</p>}
          {loading && <p className="auth-feedback-message loading-message">Saving profile...</p>}
          
          <button type="submit" className="auth-button" disabled={loading} style={{ marginTop: '20px' }}>
            {loading ? 'Saving...' : 'Complete Setup'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AccountSetupStep2_ProfileInfo;
