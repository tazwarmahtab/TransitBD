import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);
const USER_STORAGE_KEY = 'transitAppLoggedInUser'; // For persisting login state

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true); // To check persisted login state initially

  // Check for persisted login state on initial load
  useEffect(() => {
    try {
      const persistedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (persistedUser) {
        const parsedUser = JSON.parse(persistedUser);
        if (parsedUser && parsedUser.userId) { // Ensure it has userId
          setUser(parsedUser);
          setIsLoggedIn(true);
          console.log('AuthContext: User restored from localStorage:', parsedUser);
        } else { // Corrected: removed backslash before else
          localStorage.removeItem(USER_STORAGE_KEY); // Clear invalid persisted user
        }
      }
    } catch (error) {
      console.error('AuthContext: Error reading persisted user from localStorage:', error);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
    setLoadingAuth(false); // Done checking persisted state
  }, []);

  const login = (apiResponseData) => {
    console.log("AuthContext: login function called with API data:", apiResponseData);
    if (apiResponseData) {
      const userToStore = {
        ...apiResponseData,
        userId: apiResponseData.userId || apiResponseData.id, 
      };

      if (!userToStore.userId) {
        console.error("AuthContext: Critical error - User ID (userId or id) is missing in API response data.", apiResponseData);
        setUser(null);
        setIsLoggedIn(false);
        localStorage.removeItem(USER_STORAGE_KEY);
        return; 
      }
      
      console.log("AuthContext: Storing user in context and localStorage:", userToStore);
      setUser(userToStore);
      setIsLoggedIn(true);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userToStore));
      } catch (error) {
        console.error('AuthContext: Failed to save user to localStorage:', error);
      }
    } else {
      console.error("AuthContext: login function called with undefined data.");
    }
  };

  const logout = () => {
    console.log('AuthContext: User logging out.');
    setUser(null);
    setIsLoggedIn(false);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.error('AuthContext: Failed to remove user from localStorage:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, login, logout, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
