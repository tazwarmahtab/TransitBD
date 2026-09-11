import React from 'react';
import { NavLink } from 'react-router-dom';
import './NavigationBar.css';

// Import icons (assuming you'll use an icon library like react-icons or SVGs)
// For now, using placeholder text/emojis if actual icons aren't set up.
// You can replace these with actual icon components e.g. <IconHome />
const IconHome = () => <span className="nav-icon">🏠</span>; // Placeholder
const IconWallet = () => <span className="nav-icon">💳</span>; // Placeholder
const IconTrips = () => <span className="nav-icon">🎟️</span>; // Placeholder
const IconProfile = () => <span className="nav-icon">👤</span>; // Placeholder

const navItems = [
  { path: '/home', label: 'Home', icon: <IconHome /> },
  { path: '/wallet', label: 'Wallet', icon: <IconWallet /> },
  { path: '/trips', label: 'Trips', icon: <IconTrips /> },
  { path: '/profile', label: 'Profile', icon: <IconProfile /> },
];

const NavigationBar = () => {
  return (
    <nav className="bottom-nav-bar">
      {navItems.map((item) => (
        <NavLink
          key={item.label}
          to={item.path}
          className={({ isActive }) =>
            isActive ? 'bottom-nav-item active' : 'bottom-nav-item'
          }
        >
          {item.icon}
          <span className="bottom-nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default NavigationBar;
