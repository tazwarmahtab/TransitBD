import React, { useState, useEffect } from 'react';
import { createSchedule, updateSchedule, deleteSchedule } from '../api';

const SchedulesManager = ({ user, schedules, loadingSchedules, errorSchedules, getSchedulesData, routes, vehicles }) => {
  // States for New Schedule Form
  const [newScheduleRouteId, setNewScheduleRouteId] = useState('');
  const [newScheduleVehicleId, setNewScheduleVehicleId] = useState('');
  const [newScheduleDepartureTime, setNewScheduleDepartureTime] = useState('');
  const [newScheduleArrivalTime, setNewScheduleArrivalTime] = useState('');
  const [newScheduleFrequency, setNewScheduleFrequency] = useState('Daily');
  const [addingScheduleLoading, setAddingScheduleLoading] = useState(false);
  const [addingScheduleError, setAddingScheduleError] = useState(null);
  const [addingScheduleSuccess, setAddingScheduleSuccess] = useState(false);

  // States for Editing Schedule Form
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [editScheduleRouteId, setEditScheduleRouteId] = useState('');
  const [editScheduleVehicleId, setEditScheduleVehicleId] = useState('');
  const [editScheduleDepartureTime, setEditScheduleDepartureTime] = useState('');
  const [editScheduleArrivalTime, setEditScheduleArrivalTime] = useState('');
  const [editScheduleFrequency, setEditScheduleFrequency] = useState('');
  const [editingScheduleLoading, setEditingScheduleLoading] = useState(false);
  const [editingScheduleError, setEditingScheduleError] = useState(null);
  const [editingScheduleSuccess, setEditingScheduleSuccess] = useState(false);

  // States for Deleting Schedule
  const [deletingScheduleId, setDeletingScheduleId] = useState(null); // To target specific row for loading
  const [deletingScheduleError, setDeletingScheduleError] = useState(null);
  const [deletingScheduleSuccess, setDeletingScheduleSuccess] = useState(false);

  // Auto-clear success messages
  useEffect(() => {
    if (addingScheduleSuccess) {
      const timer = setTimeout(() => setAddingScheduleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [addingScheduleSuccess]);

  useEffect(() => {
    if (editingScheduleSuccess) {
      const timer = setTimeout(() => setEditingScheduleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [editingScheduleSuccess]);

  useEffect(() => {
    if (deletingScheduleSuccess) {
      const timer = setTimeout(() => setDeletingScheduleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [deletingScheduleSuccess]);

  // Populate edit form when editingSchedule changes
  useEffect(() => {
    if (editingSchedule) {
      setEditScheduleRouteId(editingSchedule.routeId || '');
      setEditScheduleVehicleId(editingSchedule.vehicleId || '');
      setEditScheduleDepartureTime(editingSchedule.departureTime || '');
      setEditScheduleArrivalTime(editingSchedule.arrivalTime || '');
      setEditScheduleFrequency(editingSchedule.frequency || '');
      setEditingScheduleError(null); // Clear previous edit errors
      setEditingScheduleSuccess(false);
    } else {
      // Clear edit form fields when not editing
      setEditScheduleRouteId('');
      setEditScheduleVehicleId('');
      setEditScheduleDepartureTime('');
      setEditScheduleArrivalTime('');
      setEditScheduleFrequency('');
    }
  }, [editingSchedule]);

  const clearAllActionStates = () => {
    setAddingScheduleError(null);
    setAddingScheduleSuccess(false);
    setEditingScheduleError(null);
    setEditingScheduleSuccess(false);
    setDeletingScheduleError(null);
    setDeletingScheduleSuccess(false);
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    if (!newScheduleRouteId || !newScheduleVehicleId || !newScheduleDepartureTime || !newScheduleArrivalTime || !newScheduleFrequency) {
      setAddingScheduleError('Please fill in all schedule details.');
      return;
    }
    clearAllActionStates();
    setAddingScheduleLoading(true);
    try {
      const newScheduleData = { routeId: newScheduleRouteId, vehicleId: newScheduleVehicleId, departureTime: newScheduleDepartureTime, arrivalTime: newScheduleArrivalTime, frequency: newScheduleFrequency };
      const response = await createSchedule(newScheduleData);
      if (response.success) {
        setAddingScheduleSuccess(true);
        setNewScheduleRouteId(''); setNewScheduleVehicleId(''); setNewScheduleDepartureTime(''); setNewScheduleArrivalTime(''); setNewScheduleFrequency('Daily');
        getSchedulesData();
      } else {
        setAddingScheduleError(response.error || 'An error occurred during schedule creation.');
      }
    } catch (err) {
      console.error('Create schedule API call failed:', err);
      setAddingScheduleError('Failed to create schedule. Please try again.');
    } finally {
      setAddingScheduleLoading(false);
    }
  };

  const startEditingSchedule = (schedule) => {
    clearAllActionStates();
    setEditingSchedule(schedule);
  };

  const cancelEditingSchedule = () => {
    setEditingSchedule(null);
    // Clear form fields via useEffect on editingSchedule
  };

  const handleUpdateSchedule = async (e) => {
    e.preventDefault();
    if (!editingSchedule) return;
    if (!editScheduleRouteId || !editScheduleVehicleId || !editScheduleDepartureTime || !editScheduleArrivalTime || !editScheduleFrequency) {
      setEditingScheduleError('Please fill in all fields for editing schedule.');
      return;
    }
    clearAllActionStates();
    setEditingScheduleLoading(true);
    try {
      const updatedData = { routeId: editScheduleRouteId, vehicleId: editScheduleVehicleId, departureTime: editScheduleDepartureTime, arrivalTime: editScheduleArrivalTime, frequency: editScheduleFrequency };
      const response = await updateSchedule(editingSchedule.id, updatedData);
      if (response.success) {
        setEditingScheduleSuccess(true);
        cancelEditingSchedule();
        getSchedulesData();
      } else {
        setEditingScheduleError(response.error || 'An error occurred during schedule update.');
      }
    } catch (err) {
      console.error('Update schedule API call failed:', err);
      setEditingScheduleError('Failed to update schedule. Please try again.');
    } finally {
      setEditingScheduleLoading(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    if (!user || user.role !== 'Admin') {
      setDeletingScheduleError('You do not have permission to perform this action.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this schedule?')) return;
    
    clearAllActionStates();
    setDeletingScheduleId(scheduleId); // For specific loading state on button
    setDeletingScheduleLoading(true); // General loading for disabling other actions

    try {
      const response = await deleteSchedule(scheduleId);
      if (response.success) {
        setDeletingScheduleSuccess(true);
        getSchedulesData();
      } else {
        setDeletingScheduleError(response.error || 'An error occurred during deletion.');
      }
    } catch (err) {
      console.error('Delete schedule API call failed:', err);
      setDeletingScheduleError('Failed to delete schedule. Please try again.');
    } finally {
      setDeletingScheduleLoading(false);
      setDeletingScheduleId(null);
    }
  };
  
  const anyLoading = addingScheduleLoading || editingScheduleLoading || deletingScheduleLoading;

  // Common class for feedback messages
  const feedbackMessageBaseClass = "feedback-message"; 
  const errorMessageClass = `${feedbackMessageBaseClass} error-message`;
  const successMessageClass = `${feedbackMessageBaseClass} success-message`;
  const loadingMessageClass = `${feedbackMessageBaseClass} loading-message`;

  return (
    <div className="admin-section schedules-manager">
      <h3>Manage Schedules</h3>

      {!editingSchedule && (
        <div className="form-section add-schedule-form">
          <h4>Add New Schedule</h4>
          <form onSubmit={handleCreateSchedule}>
            <div className="form-group">
              <label>Route: 
                <select value={newScheduleRouteId} onChange={(e) => setNewScheduleRouteId(e.target.value)} disabled={anyLoading} required>
                  <option value="">Select Route</option>
                  {routes.map(route => <option key={route.id} value={route.id}>{route.routeNumber} - {route.origin} to {route.destination}</option>)}
                </select>
              </label>
            </div>
            <div className="form-group">
              <label>Vehicle: 
                <select value={newScheduleVehicleId} onChange={(e) => setNewScheduleVehicleId(e.target.value)} disabled={anyLoading} required>
                  <option value="">Select Vehicle</option>
                  {vehicles.map(vehicle => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleNumber} ({vehicle.type})</option>)}
                </select>
              </label>
            </div>
            <div className="form-group"><label>Departure Time: <input type="time" value={newScheduleDepartureTime} onChange={(e) => setNewScheduleDepartureTime(e.target.value)} disabled={anyLoading} required /></label></div>
            <div className="form-group"><label>Arrival Time: <input type="time" value={newScheduleArrivalTime} onChange={(e) => setNewScheduleArrivalTime(e.target.value)} disabled={anyLoading} required /></label></div>
            <div className="form-group">
              <label>Frequency: 
                <input type="text" value={newScheduleFrequency} onChange={(e) => setNewScheduleFrequency(e.target.value)} disabled={anyLoading} placeholder="e.g., Daily, Weekdays" required />
              </label>
            </div>
            <button type="submit" disabled={anyLoading} style={{ marginTop: '10px' }}>
              {addingScheduleLoading ? 'Adding...' : 'Add Schedule'}
            </button>
          </form>
          {addingScheduleLoading && <p className={loadingMessageClass}>Adding schedule...</p>}
          {addingScheduleError && <p className={errorMessageClass}>{addingScheduleError}</p>}
          {addingScheduleSuccess && <p className={successMessageClass}>Schedule added successfully!</p>}
        </div>
      )}

      {editingSchedule && (
        <div className="form-section edit-schedule-form">
          <h4>Edit Schedule: ID {editingSchedule.id}</h4>
          <form onSubmit={handleUpdateSchedule}>
             <div className="form-group">
              <label>Route: 
                <select value={editScheduleRouteId} onChange={(e) => setEditScheduleRouteId(e.target.value)} disabled={editingScheduleLoading} required>
                  <option value="">Select Route</option>
                  {routes.map(route => <option key={route.id} value={route.id}>{route.routeNumber} - {route.origin} to {route.destination}</option>)}
                </select>
              </label>
            </div>
            <div className="form-group">
              <label>Vehicle: 
                <select value={editScheduleVehicleId} onChange={(e) => setEditScheduleVehicleId(e.target.value)} disabled={editingScheduleLoading} required>
                  <option value="">Select Vehicle</option>
                  {vehicles.map(vehicle => <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicleNumber} ({vehicle.type})</option>)}
                </select>
              </label>
            </div>
            <div className="form-group"><label>Departure Time: <input type="time" value={editScheduleDepartureTime} onChange={(e) => setEditScheduleDepartureTime(e.target.value)} disabled={editingScheduleLoading} required /></label></div>
            <div className="form-group"><label>Arrival Time: <input type="time" value={editScheduleArrivalTime} onChange={(e) => setEditScheduleArrivalTime(e.target.value)} disabled={editingScheduleLoading} required /></label></div>
            <div className="form-group">
              <label>Frequency: 
                <input type="text" value={editScheduleFrequency} onChange={(e) => setEditScheduleFrequency(e.target.value)} disabled={editingScheduleLoading} placeholder="e.g., Daily, Weekdays" required />
              </label>
            </div>
            <button type="submit" disabled={anyLoading} style={{ marginTop: '10px' }}>
              {editingScheduleLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={cancelEditingSchedule} disabled={anyLoading} style={{ marginLeft: '10px' }}>
              Cancel
            </button>
          </form>
          {editingScheduleLoading && <p className={loadingMessageClass}>Saving changes...</p>}
          {editingScheduleError && <p className={errorMessageClass}>{editingScheduleError}</p>}
          {editingScheduleSuccess && <p className={successMessageClass}>Schedule updated successfully!</p>}
        </div>
      )}

      <div className="table-section schedules-table-section">
        <h4>Existing Schedules:</h4>
        {loadingSchedules && <p className={loadingMessageClass}>Loading schedules...</p>}
        {errorSchedules && !editingSchedule && <p className={errorMessageClass}>Error fetching schedules: {errorSchedules}</p>}
        {deletingScheduleError && <p className={errorMessageClass}>Delete Error: {deletingScheduleError}</p>}
        {deletingScheduleSuccess && <p className={successMessageClass}>Schedule deleted successfully!</p>}
        
        {!loadingSchedules && !errorSchedules && schedules.length > 0 && (
          <table className="admin-table schedules-table">
            <thead>
              <tr>
                <th>ID</th><th>Route</th><th>Vehicle</th><th>Departure</th><th>Arrival</th><th>Frequency</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((schedule) => {
                const routeInfo = routes.find(r => r.id === schedule.routeId);
                const vehicleInfo = vehicles.find(v => v.id === schedule.vehicleId);
                return (
                  <tr key={schedule.id}>
                    <td>{schedule.id}</td>
                    <td>{routeInfo ? `${routeInfo.routeNumber} (${routeInfo.origin}-${routeInfo.destination})` : schedule.routeId}</td>
                    <td>{vehicleInfo ? `${vehicleInfo.vehicleNumber} (${vehicleInfo.type})` : schedule.vehicleId}</td>
                    <td>{schedule.departureTime}</td>
                    <td>{schedule.arrivalTime}</td>
                    <td>{schedule.frequency}</td>
                    <td>
                      <button onClick={() => startEditingSchedule(schedule)} disabled={anyLoading || editingSchedule != null}>
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteSchedule(schedule.id)} 
                        disabled={anyLoading || editingSchedule != null}
                        style={{ marginLeft: '10px' }}
                      >
                        {deletingScheduleId === schedule.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loadingSchedules && !errorSchedules && schedules.length === 0 && !editingSchedule && (
          <p>No schedules found.</p>
        )}
      </div>
    </div>
  );
};

export default SchedulesManager;
