import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAllRoutes, fetchAllVehicles, fetchAllSchedules } from '../api'; 
import './Admin.css'; // Import global admin styles

// Import Manager Components
import RoutesManager from './RoutesManager';
import VehiclesManager from './VehiclesManager';
import SchedulesManager from './SchedulesManager';

const TransitManagementPage = () => {
  const { user } = useAuth(); 

  const [routes, setRoutes] = useState([]);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [errorRoutes, setErrorRoutes] = useState(null);

  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [errorVehicles, setErrorVehicles] = useState(null);

  const [schedules, setSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [errorSchedules, setErrorSchedules] = useState(null);

  const getRoutesData = useCallback(async () => {
    if (!user || user.role !== 'Admin') {
        setErrorRoutes('You do not have permission to view routes.');
        setLoadingRoutes(false);
        return;
    }
    setLoadingRoutes(true);
    setErrorRoutes(null);
    try {
      const response = await fetchAllRoutes(); 
      if (response.success) {
        setRoutes(response.data || []); 
      } else {
        setErrorRoutes(response.error || 'Failed to fetch routes data.');
      }
    } catch {
      setErrorRoutes('Failed to fetch routes data. Please try again.');
    } finally {
      setLoadingRoutes(false);
    }
  }, [user]);

  const getVehiclesData = useCallback(async () => {
    if (!user || user.role !== 'Admin') {
      setErrorVehicles('You do not have permission to view vehicles.');
      setLoadingVehicles(false);
      return;
    }
    setLoadingVehicles(true);
    setErrorVehicles(null);
    try {
      const response = await fetchAllVehicles();
      if (response.success) {
        setVehicles(response.data || []);
      } else {
        setErrorVehicles(response.error || 'Failed to fetch vehicles data.');
      }
    } catch {
      setErrorVehicles('Failed to fetch vehicles data. Please try again.');
    } finally {
      setLoadingVehicles(false);
    }
  }, [user]);

  const getSchedulesData = useCallback(async () => {
    if (!user || user.role !== 'Admin') {
      setErrorSchedules('You do not have permission to view schedules.');
      setLoadingSchedules(false);
      return;
    }
    setLoadingSchedules(true);
    setErrorSchedules(null);
    try {
      const response = await fetchAllSchedules();
      if (response.success) {
        setSchedules(response.data || []);
      } else {
        setErrorSchedules(response.error || 'Failed to fetch schedules data.');
      }
    } catch {
      setErrorSchedules('Failed to fetch schedules data. Please try again.');
    } finally {
      setLoadingSchedules(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'Admin') {
      getRoutesData();
      getVehiclesData(); 
      getSchedulesData();
    } else {
        let commonError = 'Please log in as an Admin to view this page.';
        if (user && user.role !== 'Admin') {
            commonError = 'Access Denied: You must be an Admin to view this page.';
        }
        setErrorRoutes(commonError);
        setErrorVehicles(commonError);
        setErrorSchedules(commonError);
        setLoadingRoutes(false);
        setLoadingVehicles(false);
        setLoadingSchedules(false);
    }
  }, [user, getRoutesData, getVehiclesData, getSchedulesData]);

  if (!user) {
    return <div className="admin-page-message">Please log in as an Admin to view this page.</div>;
  }
  if (user.role !== 'Admin') {
    return <div className="admin-page-message">Access Denied: You must be an Admin to view this page.</div>;
  }

  return (
    <div className="admin-transit-management-page"> {/* Updated class name */}
      <h2>Admin Transit Management</h2>

      <RoutesManager 
        user={user} 
        routes={routes} 
        loadingRoutes={loadingRoutes} 
        errorRoutes={errorRoutes} 
        getRoutesData={getRoutesData} 
      />

      <VehiclesManager 
        user={user} 
        vehicles={vehicles} 
        loadingVehicles={loadingVehicles} 
        errorVehicles={errorVehicles} 
        getVehiclesData={getVehiclesData}
        routes={routes}
      />

      <SchedulesManager 
        user={user}
        schedules={schedules}
        loadingSchedules={loadingSchedules}
        errorSchedules={errorSchedules}
        getSchedulesData={getSchedulesData}
        routes={routes}
        vehicles={vehicles}
      />

    </div>
  );
};

export default TransitManagementPage;
