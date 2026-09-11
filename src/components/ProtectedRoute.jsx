import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ element, requiredRole }) => {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If a requiredRole is specified and the user's role doesn't match
  if (requiredRole && user.role !== requiredRole) {
    // Redirect to a generic page (e.g., home) or an "Unauthorized" page
    // For now, redirecting to home. Consider adding an alert or a dedicated page.
    // alert('You are not authorized to view this page.'); 
    return <Navigate to="/" replace />;
  }

  return element; // Render the component if logged in and authorized (or no specific role required beyond login)
};

export default ProtectedRoute;
