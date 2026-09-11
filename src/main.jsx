import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import App from './App'; // Main app layout shell

// Onboarding
import OnboardingFlow from './Onboarding/OnboardingFlow';

// Page Components
import HomePage from './HomePage/HomePage';
import { ProfilePage } from './ProfilePage/ProfilePage';
import { TripsPage } from './TripsPage/TripsPage';
import { WalletPage } from './WalletPage/WalletPage';
import PlanTripPage from './PlanTrip/PlanTripPage'; // "Nearby Transit 2" page
import TrackTransitPage from './TrackTransit/TrackTransitPage';
import NotificationsPage from './Notifications/NotificationsPage';
import SupportPage from './Support/SupportPage';

// Auth Components
import SignupPage from './Auth/SignupPage';
import LoginPage from './Auth/LoginPage';
import AccountSetupFlow from './Auth/AccountSetupFlow'; // Import the new flow component

// Admin Components
import UserManagementPage from './Admin/UserManagementPage';
import TransitManagementPage from './Admin/TransitManagementPage';

// Operator Components
import OperatorDashboardPage from './OperatorDashboard/OperatorDashboardPage';

// Context & ProtectedRoute
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Onboarding Route - should be checked first or handled by OnboardingFlow itself */}
          <Route path="/onboarding" element={<OnboardingFlow />} />

          {/* Auth routes are typically outside the main App layout that might have navbars */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          {/* Account Setup flow route, protected as user should be 'pre-registered' via OTP */}
          <Route path="/auth/setup" element={<AccountSetupFlow />} />

          {/* Main application routes nested under App for layout (navbar, etc.) */}
          <Route element={<App />}> 
            <Route path="/" element={<ProtectedRoute element={<HomePage />} />} />
            <Route path="/home" element={<Navigate to="/" replace />} /> 
            
            <Route path="/profile" element={<ProtectedRoute element={<ProfilePage />} />} />
            <Route path="/trips" element={<ProtectedRoute element={<TripsPage />} />} />
            <Route path="/wallet" element={<ProtectedRoute element={<WalletPage />} />} />
            
            <Route path="/plan-trip" element={<ProtectedRoute element={<PlanTripPage />} />} />
            <Route path="/nearby-transit" element={<Navigate to="/plan-trip" replace />} />

            <Route path="/track-transit" element={<ProtectedRoute element={<TrackTransitPage />} />} />
            <Route path="/notifications" element={<ProtectedRoute element={<NotificationsPage />} />} />
            <Route path="/support" element={<ProtectedRoute element={<SupportPage />} />} />

            <Route 
              path="/admin/users" 
              element={<ProtectedRoute element={<UserManagementPage />} requiredRole="Admin" />}
            />
            <Route 
              path="/admin/transit" 
              element={<ProtectedRoute element={<TransitManagementPage />} requiredRole="Admin" />}
            />
            <Route 
              path="/operator/dashboard" 
              element={<ProtectedRoute element={<OperatorDashboardPage />} requiredRole="Operator" />}
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
