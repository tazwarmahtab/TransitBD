import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAssignedRoutes, updateTripStatus } from '../api'; // Added updateTripStatus
import './OperatorDashboardPage.css';

const OperatorDashboardPage = () => {
  const { user } = useAuth();
  const [assignedRoutes, setAssignedRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for managing status updates for individual routes
  const [updatingStatus, setUpdatingStatus] = useState({}); // Key: routeId, Value: boolean
  const [updateError, setUpdateError] = useState(null);

  // Define available statuses
  const availableStatuses = ["On Time", "Delayed", "Cancelled", "Departed", "Arrived"];

  const getAssignedRoutesData = useCallback(async () => {
    if (!user || user.role !== 'Operator') {
      setError(user ? 'You do not have permission to view this page.' : 'User not logged in.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchAssignedRoutes(user.userId);
      if (response.success) {
        // Ensure each route has a status, default to 'On Time' if not present from API
        const routesWithStatus = (response.data || []).map(route => ({
          ...route,
          status: route.status || 'On Time', // Use existing status or default
          time: route.time || '--:--', // Preserve time if already set, or default
          // Add a temporary selectedStatus for the dropdown, initialized to current status
          selectedStatus: route.status || 'On Time' 
        }));
        setAssignedRoutes(routesWithStatus);
      } else {
        setError(response.error || 'Failed to fetch assigned routes.');
      }
    } catch (err) {
      console.error('Fetch assigned routes API call failed:', err);
      setError('Failed to fetch assigned routes. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    getAssignedRoutesData();
  }, [getAssignedRoutesData]);

  const handleStatusSelectionChange = (routeId, newSelectedStatus) => {
    setAssignedRoutes(prevRoutes =>
      prevRoutes.map(route =>
        route.id === routeId ? { ...route, selectedStatus: newSelectedStatus } : route
      )
    );
  };

  const handleUpdateRouteStatus = async (routeId, newStatus) => {
    if (!newStatus) {
        setUpdateError(`No status selected for route ${routeId}`);
        return;
    }
    setUpdatingStatus(prev => ({ ...prev, [routeId]: true }));
    setUpdateError(null);
    try {
      const response = await updateTripStatus(routeId, newStatus);
      if (response.success) {
        // alert('Status updated successfully!'); // Optional: use a more subtle notification
        getAssignedRoutesData(); // Re-fetch to get the latest data including the updated status
      } else {
        setUpdateError(response.error || 'Failed to update status.');
        // Optionally, revert optimistic UI update if any, or alert user
      }
    } catch (err) {
      console.error('Update trip status API call failed:', err);
      setUpdateError('Failed to update status. Please try again.');
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [routeId]: false }));
    }
  };

  if (!user) {
    return <div className="operator-dashboard-page">Please log in to view the operator dashboard.</div>;
  }
  if (user.role !== 'Operator') {
    return <div className="operator-dashboard-page">Access Denied: You must be an Operator to view this page.</div>;
  }

  return (
    <div className="operator-dashboard-page">
      <div className="dashboard-header">
        <h2>Transit Control Center</h2>
        {/* ... other header elements ... */}
      </div>
      <div className="dashboard-content">
        <div className="left-panel">
          {/* ... Live Map and Controls ... */}
           <div className="live-map-section">Live Map Placeholder</div>
           <div className="map-controls"><button>Send Alert</button><button>Mark Inspection</button></div>
        </div>
        <div className="right-panel">
          {/* ... Stats Cards ... */}
          <div className="stats-card"><h3>Buses</h3>{/* ... */}<div style={{height: '50px', backgroundColor: '#3a3a3a', marginTop: '10px'}}>Graph Placeholder</div></div>
          <div className="stats-card"><h3>Revenue</h3>{/* ... */}<div style={{height: '50px', backgroundColor: '#3a3a3a', marginBottom: '10px'}}>Graph Placeholder</div><div style={{fontSize: '20px', fontWeight: 'bold'}}>2,070,000</div></div>
          
          <div className="routes-card">
            <h3>Routes</h3>
            <div style={{marginBottom: '15px'}}>
                <input type="text" placeholder="Search Route" style={{width: '80%', padding: '8px', borderRadius: '5px', border: 'none'}}/>
                <button style={{padding: '8px'}}>Search</button>
             </div>
            {loading && <p>Loading assigned routes...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {updateError && <p style={{ color: 'red', marginTop: '10px' }}>Update Error: {updateError}</p>}

            {!loading && !error && assignedRoutes.length > 0 && (
              <div className="routes-list">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ borderBottom: '1px solid #3a3a3a', padding: '8px', textAlign: 'left' }}>Route</th>
                      <th style={{ borderBottom: '1px solid #3a3a3a', padding: '8px', textAlign: 'left' }}>Current Status</th>
                      <th style={{ borderBottom: '1px solid #3a3a3a', padding: '8px', textAlign: 'left' }}>Update Status</th>
                      {/* <th style={{ borderBottom: '1px solid #3a3a3a', padding: '8px', textAlign: 'left' }}>Time</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {assignedRoutes.map((route) => (
                      <tr key={route.id} className="route-item">
                        <td style={{ padding: '8px', fontSize: '14px' }}>
                           <strong>{route.routeNumber}</strong><br/>
                           <span style={{fontSize: '12px', color: '#cccccc'}}>{route.description || `${route.origin} - ${route.destination}`}</span>
                        </td>
                        <td style={{ padding: '8px', fontSize: '14px' }}>{route.status}</td>
                        {/* <td style={{ padding: '8px', fontSize: '14px' }} className={route.status === 'On Time' ? 'status-on-time' : 'status-delay'}>{route.time}</td> */}
                        <td style={{ padding: '8px'}}>
                          <select 
                            value={route.selectedStatus} 
                            onChange={(e) => handleStatusSelectionChange(route.id, e.target.value)}
                            disabled={updatingStatus[route.id]}
                            style={{marginRight: '10px'}}
                          >
                            {availableStatuses.map(statusOption => (
                              <option key={statusOption} value={statusOption}>{statusOption}</option>
                            ))}
                          </select>
                          <button 
                            onClick={() => handleUpdateRouteStatus(route.id, route.selectedStatus)}
                            disabled={updatingStatus[route.id] || route.status === route.selectedStatus}
                          >
                            {updatingStatus[route.id] ? 'Updating...' : 'Update'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && !error && assignedRoutes.length === 0 && <p>No routes assigned.</p>}
          </div>
          <div className="stats-card"><h3>Incidents</h3>{/* ... */}</div>
        </div>
      </div>
      <div className="metrics-section">
        {/* ... Metrics Cards ... */}
        <div className="metrics-card"><h3>Alerts</h3>{/* ... */}<div style={{height: '50px', backgroundColor: '#3a3a3a', marginTop: '10px'}}>Graph Placeholder</div></div>
        <div className="metrics-card"><h3>Delays</h3>{/* ... */}<div style={{height: '50px', backgroundColor: '#3a3a3a', marginBottom: '10px'}}>Graph Placeholder</div><div style={{fontSize: '20px', fontWeight: 'bold'}}>215</div></div>
      </div>
    </div>
  );
};

export default OperatorDashboardPage;
