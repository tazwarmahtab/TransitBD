import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom'; // Added Link
import { fetchLiveNearbyRoutes } from '../api'; 
import './PlanTripPage.css';

const BackIcon = () => <span className="icon-placeholder">←</span>;
const RefreshIcon = () => <span className="icon-placeholder">🔄</span>;
const BusIcon = () => <span className="icon-placeholder">🚌</span>;
const TrackIcon = () => <span className="icon-placeholder">📍</span>; // Placeholder for track icon

const NearbyTransitPage = ({ className }) => {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [liveRoutes, setLiveRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRouteForMap, setSelectedRouteForMap] = useState(null);
  const [searchQuery, setSearchQuery] = useState(location.state?.searchQuery || '');

  const getLiveNearbyRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchLiveNearbyRoutes({ searchQuery }); 
      if (response.success) {
        setLiveRoutes(response.data || []);
        if ((response.data || []).length === 0 && searchQuery) {
            setError(`No nearby routes found matching "${searchQuery}". Showing all available nearby routes.`);
        } else if ((response.data || []).length === 0) {
            setError('No nearby routes found at the moment.');
        }
      } else {
        setError(response.error || 'Failed to fetch nearby routes.');
      }
    } catch (err) {
      console.error('Fetch live nearby routes failed:', err);
      setError('An error occurred while fetching nearby routes.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    getLiveNearbyRoutes();
  }, [getLiveNearbyRoutes]);

  useEffect(() => {
    if (location.state?.searchQuery && location.state.searchQuery !== searchQuery) {
        setSearchQuery(location.state.searchQuery);
    }
  }, [location.state?.searchQuery, searchQuery]);

  const handleRouteItemClick = (route) => {
    console.log('Route map preview selected:', route);
    setSelectedRouteForMap(route); 
  };

  const handleTrackLiveClick = (routeId) => {
    console.log('Track live clicked for routeId:', routeId);
    navigate(`/track-transit/${routeId}`);
  };

  const handleSeeAll = () => {
    console.log('See all routes clicked');
    getLiveNearbyRoutes(); 
  };

  return (
    <div className={`nearby-transit-page ${className || ''}`}>
      <header className="nearby-transit-header">
        <button onClick={() => navigate(-1)} className="back-button">
          <BackIcon /> Back
        </button>
        <h1 className="nearby-transit-title">Nearby Routes</h1>
        <button onClick={getLiveNearbyRoutes} className="refresh-button" aria-label="Refresh routes">
          <RefreshIcon />
        </button>
      </header>

      <div className="map-preview-container">
        <div className="map-placeholder-small">
            {selectedRouteForMap ? 
                <p className="map-route-info-text">
                    Preview: {selectedRouteForMap.name} to {selectedRouteForMap.direction}<br/>
                    ETA: {selectedRouteForMap.eta}, Distance: {selectedRouteForMap.distance}
                </p> :
                <p>Tap a route item below to see its map preview info here</p>
            }
        </div>
      </div>

      {searchQuery && <p className="search-query-display">Showing results for: <strong>{searchQuery}</strong></p>}

      {loading && <p className="feedback-message loading-message">Loading nearby routes...</p>}
      {error && !loading && <p className="feedback-message error-message">{error}</p>} 

      {!loading && liveRoutes.length > 0 && (
        <div className="live-routes-list">
          {liveRoutes.map((route) => (
            <div key={route.id} className="live-route-item">
              <div className="route-info-clickable" onClick={() => handleRouteItemClick(route)}>
                <div className="route-icon-name">
                  <BusIcon />
                  <div className="route-text">
                    <span className="route-name">{route.name}</span>
                    <span className="route-direction">→ {route.direction}</span>
                  </div>
                </div>
                <div className="route-eta-distance">
                  <span className="route-eta">{route.eta}</span>
                </div>
              </div>
              <button className="track-live-button" onClick={() => handleTrackLiveClick(route.id)} title={`Track ${route.name} Live`}>
                <TrackIcon /> Track
              </button>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && liveRoutes.length === 0 && !searchQuery && (
         <p className="feedback-message">No nearby routes found at the moment. Try refreshing.</p>
      )}

      {!loading && liveRoutes.length > 0 && (
        <div className="see-all-container">
          <button onClick={handleSeeAll} className="see-all-button">
            See all / Refresh
          </button>
        </div>
      )}
    </div>
  );
};

export default NearbyTransitPage; 
