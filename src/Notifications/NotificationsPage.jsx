import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchNotifications } from '../api';
import { Link } from 'react-router-dom';
import './NotificationsPage.css'; // To be created

// Icon placeholders
const NotificationIcon = ({ type }) => {
  // Example: could return different icons based on notification type
  return <span className="notification-item-icon">🔔</span>;
};

const NotificationsPage = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getNotifications = useCallback(async () => {
    if (!user || !user.userId) {
      setError('Please log in to view notifications.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchNotifications(user.userId);
      if (response.success) {
        setNotifications(response.data || []);
      } else {
        setError(response.error || 'Failed to fetch notifications.');
      }
    } catch (err) {
      console.error('Fetch notifications API call failed:', err);
      setError('An error occurred while fetching notifications.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    getNotifications();
  }, [getNotifications]);

  const formatTimestamp = (isoString) => {
    if (!isoString) return 'No date';
    try {
        const date = new Date(isoString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
        return 'Invalid date';
    }
  };

  return (
    <div className="notifications-page">
      <header className="notifications-header-container">
        <h1 className="notifications-title">Notifications</h1>
        <Link to="/profile" className="notifications-profile-link">
          <img src="/ellipse-360.png" alt="Profile" className="notifications-profile-icon" />
        </Link>
      </header>

      <div className="notifications-list-container">
        {loading && <p className="feedback-message loading-message">Loading notifications...</p>}
        {error && <p className="feedback-message error-message">{error}</p>}
        {!loading && !error && notifications.length === 0 && (
          <p className="feedback-message">You have no notifications.</p>
        )}
        {!loading && !error && notifications.length > 0 && (
          <ul className="notifications-list">
            {notifications.map(notif => (
              <li key={notif.id} className={`notification-item ${notif.read ? 'read' : 'unread'}`}>
                <NotificationIcon type={notif.type} />
                <div className="notification-content">
                  <p className="notification-message">{notif.message}</p>
                  <p className="notification-timestamp">{formatTimestamp(notif.timestamp)}</p>
                </div>
                {!notif.read && <span className="unread-dot"></span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
