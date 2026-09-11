import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NavigationBar from './components/NavigationBar';
import './App.css'; // Main app styles

function App() {
  const location = useLocation();
  // Routes where the main bottom navigation bar should NOT be shown
  const noMainNavbarRoutes = ['/login', '/signup', '/auth/setup']; 
  // Admin and Operator routes might have their own side/top navigation later,
  // but for now, they might also hide the main rider-centric bottom NavigarionBar.
  if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/operator')) {
    // For admin/operator sections, we typically don't show the main user navbar
    noMainNavbarRoutes.push(location.pathname);
  }

  const showMainNavbar = !noMainNavbarRoutes.some(path => location.pathname.startsWith(path));

  return (
    <div className="app-container">
      <main className="main-content">
        <Outlet /> {/* Child routes defined in main.jsx will render here */}
      </main>
      {showMainNavbar && <NavigationBar />}
    </div>
  );
}

export default App;
