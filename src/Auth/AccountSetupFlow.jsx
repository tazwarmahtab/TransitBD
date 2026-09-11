import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AccountSetupStep1_Language from './AccountSetupStep1_Language';
import AccountSetupStep2_ProfileInfo from './AccountSetupStep2_ProfileInfo';
import AccountSetupStep3_Welcome from './AccountSetupStep3_Welcome';
import { useAuth } from '../context/AuthContext';
import { signup } from '../api'; // Used to finalize account

const AccountSetupFlow = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [setupData, setSetupData] = useState(() => {
    const initialState = {
      phoneNumber: location.state?.phoneNumber || '',
      // verificationData might contain userId or tempVerificationId from OTP step
      verificationData: location.state?.verificationData || null, 
      language: 'en', 
      name: '',
      email: '',
      password: '',
      role: 'Rider',
    };
    console.log('AccountSetupFlow: Initial setupData from location state:', initialState);
    return initialState;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Essential check: If no phone number (primary identifier for this flow) is present,
    // and no verification data exists, redirect away.
    if (!setupData.phoneNumber && !setupData.verificationData?.tempVerificationId && !setupData.verificationData?.userId) {
      console.warn('AccountSetupFlow: Missing phone number or verification data. Redirecting to signup.');
      navigate('/signup', { replace: true });
    }
  }, [setupData.phoneNumber, setupData.verificationData, navigate]);

  const handleNextStep = (stepData) => {
    console.log(`AccountSetupFlow: Data from Step ${currentStep}:`, stepData);
    setSetupData(prevData => ({ ...prevData, ...stepData }));
    setCurrentStep(prev => prev + 1);
    setError(null); 
  };

  const handleFinalizeAccount = async (profileInfoData) => {
    setError(null); // Clear previous errors specific to this step
    const currentSetupData = { ...setupData, ...profileInfoData };
    setSetupData(currentSetupData); // Update state before API call

    console.log('AccountSetupFlow: Attempting to finalize account with data:', currentSetupData);
    setLoading(true);

    try {
      const apiPayload = {
        phoneNumber: currentSetupData.phoneNumber,
        language: currentSetupData.language,
        name: currentSetupData.name,
        email: currentSetupData.email, // API handles if it's empty
        password: currentSetupData.password,
        role: currentSetupData.role,
        // Pass any ID from OTP verification if available (e.g., existing user ID for this phone)
        userIdFromOtp: currentSetupData.verificationData?.userId 
      };
      console.log('AccountSetupFlow: Payload for API signup:', apiPayload);

      const response = await signup(apiPayload);
      console.log('AccountSetupFlow: API signup response:', response);

      if (response.success && response.data) {
        // The API's signup function should return the full user object upon success
        authLogin(response.data); 
        setCurrentStep(3); // Move to Welcome screen
      } else {
        setError(response.error || 'Failed to finalize account setup.');
      }
    } catch (err) {
      console.error('AccountSetupFlow: Account finalization API call failed:', err);
      let uiErrorMessage = 'An unexpected error occurred during account setup.';
      if (err && typeof err.error === 'string') {
        uiErrorMessage = err.error;
      } else if (err && typeof err.message === 'string') {
        uiErrorMessage = err.message;
      }
      setError(uiErrorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (currentStep === 1) {
    return <AccountSetupStep1_Language onNext={handleNextStep} />;
  }
  if (currentStep === 2) {
    return <AccountSetupStep2_ProfileInfo onNext={handleFinalizeAccount} initialData={setupData} error={error} loading={loading} />;
  }
  if (currentStep === 3) {
    return <AccountSetupStep3_Welcome userName={setupData.name} />;
  }

  // Fallback if state is somehow invalid or still loading initial check
  // (useEffect for redirect might not have fired yet)
  if (!setupData.phoneNumber && !setupData.verificationData?.tempVerificationId && !setupData.verificationData?.userId) {
      return <p>Loading setup or redirecting...</p>;
  }

  return <p>Loading setup step...</p>; 
};

export default AccountSetupFlow;
