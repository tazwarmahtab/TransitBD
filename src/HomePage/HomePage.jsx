import React from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Import useNavigate
import './HomePage.css'; 

const MagnifyingGlassIcon = () => <span role="img" aria-label="search">🔍</span>;
const MicrophoneIcon = () => <span role="img" aria-label="voice search">🎤</span>;
const BusIcon = () => <span role="img" aria-label="bus">🚌</span>;
const WalkIcon = () => <span role="img" aria-label="walk">🚶</span>;
const CarIcon = () => <span role="img" aria-label="car">🚗</span>;
const TrainIcon = () => <span role="img" aria-label="train">🚆</span>;
const RightArrowIcon = () => <span role="img" aria-label="arrow right">➔</span>;

export const HomePage = ({ className }) => {
  const navigate = useNavigate(); // Initialize useNavigate

  const handleTransportTypeSelect = (type) => {
    console.log('Selected transport type:', type);
  };

  const handleSearch = () => {
    const searchQuery = document.querySelector('.home-search-input')?.value;
    console.log('Search initiated for:', searchQuery);
    if (searchQuery && searchQuery.trim() !== '') {
      // Navigate to PlanTripPage (Nearby Transit 2) with search query
      // This page will need to be adapted to use this query if desired
      navigate('/plan-trip', { state: { searchQuery: searchQuery.trim() } });
    } else {
      // Optionally, navigate to plan-trip even with no query, or show a message
      navigate('/plan-trip');
    }
  };

  const handleVoiceSearch = () => {
    console.log('Voice search activated');
  };

  const transportTypes = [
    { type: 'Bus', icon: <BusIcon />, label: 'Bus' }, 
    { type: 'Walk', icon: <WalkIcon />, label: 'Walk' }, 
    { type: 'Car', icon: <CarIcon />, label: 'Car' }, 
    { type: 'Train', icon: <TrainIcon />, label: 'Train' }
  ];

  return (
    <div className={`home-page ${className || ''}`}>
      <div className="home-map-background-placeholder">
        <p style={{color: '#333', backgroundColor: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '5px'}}>Live Interactive Map Area</p>
      </div>

      <div className="home-floating-ui-container">
        <header className="home-header-container">
          <h1 className="home-title-transitbd">TransitBD</h1>
          <Link to="/profile" className="home-profile-link">
            <img src="/ellipse-360.png" alt="Profile" className="home-profile-icon" />
          </Link>
        </header>

        <div className="home-search-bar-container">
          <MagnifyingGlassIcon />
          <input 
            type="text" 
            placeholder="Where would you like to go?" 
            className="home-search-input" 
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()} 
          />
          <button className="home-voice-search-button" onClick={handleVoiceSearch} aria-label="Voice Search">
            <MicrophoneIcon />
          </button>
        </div>

        <div className="home-transport-selector-container">
          {transportTypes.map((item) => (
            <button 
              key={item.type} 
              onClick={() => handleTransportTypeSelect(item.type)} 
              className="home-transport-type-button"
              title={item.label}
              aria-label={item.label}
            >
              <span className="transport-icon-placeholder">{item.icon}</span> 
            </button>
          ))}
        </div>
      </div>
      
      {/* "Nearby Transit" button still links to /plan-trip directly */}
      <Link to="/plan-trip" className="home-nearby-transit-button-floating">
        <span>Nearby Transit</span>
        <RightArrowIcon />
      </Link>
    </div>
  );
};

export default HomePage; 
