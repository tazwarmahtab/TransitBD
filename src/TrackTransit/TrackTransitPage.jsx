import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchLiveTransitData } from '../api';
import './TrackTransitPage.css'; // To be created

// Placeholder for Back Icon
const BackIcon = () => <span className="icon-placeholder">←</span>;

const TrackTransitPage = () => {
  const { transitId } = useParams(); // Assuming an ID is passed via route param like /track-transit/:transitId
  const { user } = useAuth();
  const navigate = useNavigate();

  const [transitData, setTransitData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getLiveData = useCallback(async () => {
    if (!user) {
      setError('Please log in to track transit.');
      setLoading(false);
      return;
    }
    if (!transitId) {
      setError('No transit ID provided to track.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetchLiveTransitData(transitId);
      if (response.success) {
        setTransitData(response.data);
      } else {
        setError(response.error || 'Failed to fetch live transit data.');
      }
    } catch (err) {
      console.error('Fetch live transit data API call failed:', err);
      setError('An error occurred while fetching live data.');
    } finally {
      setLoading(false);
    }
  }, [user, transitId]);

  useEffect(() => {
    getLiveData();
    // Optional: Set up an interval to re-fetch data periodically for live updates
    const intervalId = setInterval(getLiveData, 30000); // Refresh every 30 seconds
    return () => clearInterval(intervalId); // Cleanup interval on unmount
  }, [getLiveData]); // Rerun if getLiveData (i.e., transitId or user) changes

  return (
    <div className="track-transit-page">
      <header className="track-transit-header-container">
        <button onClick={() => navigate(-1)} className="back-button">
          <BackIcon /> Back
        </button>
        <h1 className="track-transit-title">
          {transitData ? `Tracking: ${transitData.routeId || transitId}` : 'Track Transit'}
        </h1>
        <Link to="/profile" className="track-transit-profile-link">
          <img src="/ellipse-360.png" alt="Profile" className="track-transit-profile-icon" />
        </Link>
      </header>

      <div className="track-transit-content">
        <div className="live-map-container-large">
          {/* TODO: Integrate actual map and plot vehicle location */}
          <div className="map-placeholder-large">
            Live Map Area for Tracking {transitData ? transitData.routeId : transitId}
            {transitData && (
                <div className="vehicle-marker-placeholder" title={`Current Location: ${transitData.currentLocation}`}>📍</div>
            )}
          </div>
        </div>

        {loading && !transitData && <p className="feedback-message loading-message">Loading live transit data...</p>}
        {error && <p className="feedback-message error-message">{error}</p>}

        {!loading && !error && !transitData && (
            <p className="feedback-message">Could not load tracking data for the selected transit.</p>
        )}

        {transitData && (
          <div className="transit-info-panel">
            <h3>Route: {transitData.routeId || 'N/A'}</h3>
            <p><strong>Current Location:</strong> {transitData.currentLocation || 'Updating...'}</p>
            <p><strong>Status:</strong> <span className={`status-${transitData.status?.toLowerCase().replace(/\s+/g, '-')}`}>{transitData.status || 'N/A'}</span></p>
            <p><strong>Estimated Arrival:</strong> {transitData.estimatedArrivalTime || 'N/A'}</p>
            {/* Add more details as available from API, e.g., next stop, vehicle number */}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackTransitPage;
