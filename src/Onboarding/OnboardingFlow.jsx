import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OnboardingScreenInitial from './OnboardingScreenInitial';
import OnboardingScreen1 from './OnboardingScreen1';
import OnboardingScreen2 from './OnboardingScreen2';

const ONBOARDING_COMPLETED_KEY = 'transitbdOnboardingCompleted';

const OnboardingFlow = () => {
  const [currentScreen, setCurrentScreen] = useState(0); // 0: Initial, 1: Screen1, 2: Screen2
  const navigate = useNavigate();

  // Check if onboarding was already completed
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem(ONBOARDING_COMPLETED_KEY);
    if (onboardingCompleted === 'true') {
      navigate('/login', { replace: true }); // Or to '/' if auto-login logic exists
    }
  }, [navigate]);

  const handleNext = () => {
    setCurrentScreen((prevScreen) => prevScreen + 1);
  };

  const handleBack = () => {
    setCurrentScreen((prevScreen) => prevScreen - 1);
  };

  const handleSkipOrGetStarted = () => {
    localStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    navigate('/signup', { replace: true }); // Navigate to signup after onboarding
  };

  if (currentScreen === 0) {
    return <OnboardingScreenInitial onNext={handleNext} onSkip={handleSkipOrGetStarted} />;
  }
  if (currentScreen === 1) {
    return <OnboardingScreen1 onNext={handleNext} onBack={handleBack} onSkip={handleSkipOrGetStarted} />;
  }
  if (currentScreen === 2) {
    return <OnboardingScreen2 onGetStarted={handleSkipOrGetStarted} onBack={handleBack} onSkip={handleSkipOrGetStarted} />;
  }

  return null; // Should not happen if logic is correct
};

export default OnboardingFlow;
