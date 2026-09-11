import React, { useEffect, useState, useCallback } from 'react';
import "./TripsPage.css"; 
import { fetchTrips } from '../api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom'; 

export const TripsPage = ({ className }) => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  const getTripsData = useCallback(async () => {
    if (!user) {
      setError('User not logged in. Please login to see your trips.');
      setLoading(false);
      setTrips([]); // Clear trips if user logs out
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchTrips(user.userId); 
      if (response.success) {
        setTrips(response.data || []); 
      } else {
        setError(response.error || 'Failed to fetch trips data.');
      }
    } catch (err) {
      console.error('Fetch trips API call failed:', err);
      setError('Failed to fetch trips data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    getTripsData();
  }, [getTripsData]); // user dependency is in getTripsData useCallback

  // Enhanced filtering for upcoming/past and grouping by date
  const now = new Date();
  const upcomingTripsRaw = trips.filter(trip => new Date(trip.date + ' ' + trip.time) >= now);
  const pastTripsRaw = trips.filter(trip => new Date(trip.date + ' ' + trip.time) < now);

  const groupTripsByDate = (tripList) => {
    return tripList.reduce((acc, trip) => {
      const tripDate = new Date(trip.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      if (!acc[tripDate]) {
        acc[tripDate] = [];
      }
      acc[tripDate].push(trip);
      return acc;
    }, {});
  };

  const upcomingTripsByDate = groupTripsByDate(upcomingTripsRaw);
  const pastTripsByDate = groupTripsByDate(pastTripsRaw);

  const renderTripList = (groupedTrips) => {
    if (Object.keys(groupedTrips).length === 0) {
      return <p className="feedback-message">No {activeTab} trips.</p>;
    }
    return Object.entries(groupedTrips).map(([date, dateTrips]) => (
      <div key={date} className="date-group-container">
        <p className="date-separator">{date}</p>
        {dateTrips.map(trip => (
          <div key={trip.id} className="trip-item-card">
            <div className="trip-item-main-info">
              <div className="trip-time-status">
                <span className="trip-time">{trip.time}</span>
                <span className={`trip-status ${trip.status?.toLowerCase()}`}>{trip.status}</span>
              </div>
              <div className="trip-route-details">{trip.origin} to {trip.destination}</div>
              <Link to={`/trips/${trip.id}`} className="trip-view-details-link">View Details</Link>
            </div>
            <div className="trip-item-meta-info">
              <div className="trip-date-short">{new Date(trip.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div> 
              {/* Assuming trip.price or some other numeric detail for the badge */}
              {trip.price && <span className="trip-price-badge">{trip.price}</span>}
            </div>
          </div>
        ))}
      </div>
    ));
  };

  return (
    <div className={`trips-page ${className || ''}`}>
      <header className="trips-header-container">
        <h1 className="trips-title">Trips</h1>
        <Link to="/profile" className="trips-profile-link">
          <img src="/ellipse-360.png" alt="Profile" className="trips-profile-icon" />
        </Link>
      </header>

      <div className="trips-tabs">
        <button
          className={`tab-button ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
          disabled={loading}
        >
          Upcoming
        </button>
        <button
          className={`tab-button ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
          disabled={loading}
        >
          Past
        </button>
      </div>

      <div className="trips-list-container">
        {loading && <p className="feedback-message loading-message">Loading trips...</p>}
        {error && <p className="feedback-message error-message">{error}</p>}
        {!loading && !error && (
          activeTab === 'upcoming' ? renderTripList(upcomingTripsByDate) : renderTripList(pastTripsByDate)
        )}
      </div>
    </div>
  );
};
