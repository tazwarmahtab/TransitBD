import React, { useState, useEffect } from 'react'; // Added useEffect
import { createVehicle, updateVehicle, deleteVehicle } from '../api';

const VehiclesManager = ({ user, vehicles, loadingVehicles, errorVehicles, getVehiclesData, routes }) => {
  // States for Vehicle Forms & Operations
  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('Bus');
  const [newVehicleCapacity, setNewVehicleCapacity] = useState('');
  const [newAssignedRouteId, setNewAssignedRouteId] = useState('');
  const [addingVehicleLoading, setAddingVehicleLoading] = useState(false);
  const [addingVehicleError, setAddingVehicleError] = useState(null);
  const [addingVehicleSuccess, setAddingVehicleSuccess] = useState(false);

  const [editingVehicle, setEditingVehicle] = useState(null);
  const [editVehicleNumber, setEditVehicleNumber] = useState('');
  const [editVehicleType, setEditVehicleType] = useState('');
  const [editVehicleCapacity, setEditVehicleCapacity] = useState('');
  const [editAssignedRouteId, setEditAssignedRouteId] = useState('');
  const [editingVehicleLoading, setEditingVehicleLoading] = useState(false);
  const [editingVehicleError, setEditingVehicleError] = useState(null);
  const [editingVehicleSuccess, setEditingVehicleSuccess] = useState(false);

  const [deletingVehicleLoading, setDeletingVehicleLoading] = useState(false);
  const [deletingVehicleError, setDeletingVehicleError] = useState(null);
  const [deletingVehicleSuccess, setDeletingVehicleSuccess] = useState(false); // Added success state for delete

  // Clear success messages after a timeout
  useEffect(() => {
    if (addingVehicleSuccess) {
      const timer = setTimeout(() => setAddingVehicleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [addingVehicleSuccess]);

  useEffect(() => {
    if (editingVehicleSuccess) {
      const timer = setTimeout(() => setEditingVehicleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [editingVehicleSuccess]);

  useEffect(() => {
    if (deletingVehicleSuccess) {
      const timer = setTimeout(() => setDeletingVehicleSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [deletingVehicleSuccess]);


  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicleNumber || !newVehicleType || !newVehicleCapacity) {
      setAddingVehicleError('Please fill in all vehicle details.');
      return;
    }
    setAddingVehicleLoading(true);
    setAddingVehicleError(null);
    setAddingVehicleSuccess(false);
    // Clear other op messages
    setEditingVehicleSuccess(false);
    setDeletingVehicleSuccess(false);
    setEditingVehicleError(null);
    setDeletingVehicleError(null);
    try {
      const newVehicleData = { vehicleNumber: newVehicleNumber, type: newVehicleType, capacity: newVehicleCapacity, assignedRouteId: newAssignedRouteId || null };
      const response = await createVehicle(newVehicleData);
      if (response.success) {
        setAddingVehicleSuccess(true);
        setNewVehicleNumber(''); setNewVehicleType('Bus'); setNewVehicleCapacity(''); setNewAssignedRouteId('');
        getVehiclesData();
      } else {
        setAddingVehicleError(response.error || 'An error occurred during vehicle creation.');
      }
    } catch {
      setAddingVehicleError('Failed to create vehicle. Please try again.');
    } finally {
      setAddingVehicleLoading(false);
    }
  };

  const startEditingVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
    setEditVehicleNumber(vehicle.vehicleNumber);
    setEditVehicleType(vehicle.type);
    setEditVehicleCapacity(vehicle.capacity);
    setEditAssignedRouteId(vehicle.assignedRouteId || '');
    setEditingVehicleError(null);
    setEditingVehicleSuccess(false);
    // Clear other messages
    setAddingVehicleError(null);
    setAddingVehicleSuccess(false);
    setDeletingVehicleError(null);
    setDeletingVehicleSuccess(false);
  };

  const cancelEditingVehicle = () => {
    setEditingVehicle(null);
    setEditingVehicleError(null);
    setEditingVehicleSuccess(false);
  };

  const handleUpdateVehicle = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;
    if (!editVehicleNumber || !editVehicleType || !editVehicleCapacity) {
      setEditingVehicleError('Please fill in all fields for editing vehicle.');
      return;
    }
    setEditingVehicleLoading(true);
    setEditingVehicleError(null);
    setEditingVehicleSuccess(false);
    try {
      const updatedData = { vehicleNumber: editVehicleNumber, type: editVehicleType, capacity: editVehicleCapacity, assignedRouteId: editAssignedRouteId || null };
      const response = await updateVehicle(editingVehicle.id, updatedData);
      if (response.success) {
        setEditingVehicleSuccess(true);
        cancelEditingVehicle();
        getVehiclesData();
      } else {
        setEditingVehicleError(response.error || 'An error occurred during vehicle update.');
      }
    } catch {
      setEditingVehicleError('Failed to update vehicle. Please try again.');
    } finally {
      setEditingVehicleLoading(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId) => {
    if (!user || user.role !== 'Admin') {
      setDeletingVehicleError('You do not have permission to perform this action.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this vehicle?')) {
      return;
    }
    setDeletingVehicleLoading(true);
    setDeletingVehicleError(null);
    setDeletingVehicleSuccess(false);
    // Clear other op messages
    setAddingVehicleSuccess(false);
    setEditingVehicleSuccess(false);
    setAddingVehicleError(null);
    setEditingVehicleError(null);
    try {
      const response = await deleteVehicle(vehicleId);
      if (response.success) {
        setDeletingVehicleSuccess(true);
        getVehiclesData();
      } else {
        setDeletingVehicleError(response.error || 'An error occurred during deletion.');
      }
    } catch {
      setDeletingVehicleError('Failed to delete vehicle. Please try again.');
    } finally {
      setDeletingVehicleLoading(false);
    }
  };

  // Common class for feedback messages
  const feedbackMessageBaseClass = "feedback-message";
  const errorMessageClass = `${feedbackMessageBaseClass} error-message`;
  const successMessageClass = `${feedbackMessageBaseClass} success-message`;
  const loadingMessageClass = `${feedbackMessageBaseClass} loading-message`;

  return (
    <div className="admin-section vehicles-manager">
      <h3>Manage Vehicles</h3>
      {/* Add New Vehicle Form */}
      <div className="form-section add-vehicle-form">
        <h4>Add New Vehicle</h4>
        <form onSubmit={handleCreateVehicle}>
          <div className="form-group"><label>Vehicle Number: <input type="text" value={newVehicleNumber} onChange={(e) => setNewVehicleNumber(e.target.value)} disabled={addingVehicleLoading || editingVehicle} required /></label></div>
          <div className="form-group"><label>Type: 
            <select value={newVehicleType} onChange={(e) => setNewVehicleType(e.target.value)} disabled={addingVehicleLoading || editingVehicle} required>
              <option value="Bus">Bus</option>
              <option value="Minibus">Minibus</option>
              <option value="Van">Van</option>
            </select>
          </label></div>
          <div className="form-group"><label>Capacity: <input type="number" value={newVehicleCapacity} onChange={(e) => setNewVehicleCapacity(e.target.value)} disabled={addingVehicleLoading || editingVehicle} required /></label></div>
          <div className="form-group"><label>Assign to Route: 
            <select value={newAssignedRouteId} onChange={(e) => setNewAssignedRouteId(e.target.value)} disabled={addingVehicleLoading || editingVehicle}>
              <option value="">None</option>
              {routes.map(route => <option key={route.id} value={route.id}>{route.routeNumber} - {route.origin} to {route.destination}</option>)}
            </select>
          </label></div>
          <button type="submit" disabled={addingVehicleLoading || editingVehicleLoading || deletingVehicleLoading || editingVehicle}>
            {addingVehicleLoading ? 'Adding...' : 'Add Vehicle'}
          </button>
        </form>
        {addingVehicleLoading && <p className={loadingMessageClass}>Adding vehicle...</p>}
        {addingVehicleError && <p className={errorMessageClass}>{addingVehicleError}</p>}
        {addingVehicleSuccess && <p className={successMessageClass}>Vehicle added successfully!</p>}
      </div>

      {/* Edit Vehicle Form (conditionally rendered) */}
      {editingVehicle && (
        <div className="form-section edit-vehicle-form">
          <h4>Edit Vehicle: {editingVehicle.vehicleNumber}</h4>
          <form onSubmit={handleUpdateVehicle}>
            <div className="form-group"><label>Vehicle Number: <input type="text" value={editVehicleNumber} onChange={(e) => setEditVehicleNumber(e.target.value)} disabled={editingVehicleLoading} required /></label></div>
            <div className="form-group"><label>Type: 
              <select value={editVehicleType} onChange={(e) => setEditVehicleType(e.target.value)} disabled={editingVehicleLoading} required>
                <option value="Bus">Bus</option>
                <option value="Minibus">Minibus</option>
                <option value="Van">Van</option>
              </select>
            </label></div>
            <div className="form-group"><label>Capacity: <input type="number" value={editVehicleCapacity} onChange={(e) => setEditVehicleCapacity(e.target.value)} disabled={editingVehicleLoading} required /></label></div>
            <div className="form-group"><label>Assign to Route: 
              <select value={editAssignedRouteId} onChange={(e) => setEditAssignedRouteId(e.target.value)} disabled={editingVehicleLoading}>
                <option value="">None</option>
                {routes.map(route => <option key={route.id} value={route.id}>{route.routeNumber} - {route.origin} to {route.destination}</option>)}
              </select>
            </label></div>
            <button type="submit" disabled={editingVehicleLoading || addingVehicleLoading}>
              {editingVehicleLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={cancelEditingVehicle} disabled={editingVehicleLoading || addingVehicleLoading} style={{ marginLeft: '10px' }}>
              Cancel
            </button>
          </form>
          {editingVehicleLoading && <p className={loadingMessageClass}>Saving changes...</p>}
          {editingVehicleError && <p className={errorMessageClass}>{editingVehicleError}</p>}
          {editingVehicleSuccess && <p className={successMessageClass}>Vehicle updated successfully!</p>}
        </div>
      )}

      {/* Existing Vehicles Table */}
      <div className="table-section vehicles-table-section">
        <h4>Existing Vehicles:</h4>
        {loadingVehicles && <p className={loadingMessageClass}>Loading vehicles...</p>}
        {errorVehicles && !editingVehicle && <p className={errorMessageClass}>Error fetching vehicles: {errorVehicles}</p>}
        {deletingVehicleError && <p className={errorMessageClass}>Error deleting vehicle: {deletingVehicleError}</p>}
        {deletingVehicleSuccess && <p className={successMessageClass}>Vehicle deleted successfully!</p>}
        
        {!loadingVehicles && !errorVehicles && vehicles.length > 0 && (
          <table className="admin-table vehicles-table">
            <thead>
              <tr>
                <th>ID</th><th>Number</th><th>Type</th><th>Capacity</th><th>Assigned Route</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>{vehicle.id}</td>
                  <td>{vehicle.vehicleNumber}</td>
                  <td>{vehicle.type}</td>
                  <td>{vehicle.capacity}</td>
                  <td>{vehicle.assignedRouteId ? (routes.find(r => r.id === vehicle.assignedRouteId)?.routeNumber || 'N/A') : 'N/A'}</td>
                  <td>
                    <button onClick={() => startEditingVehicle(vehicle)} disabled={editingVehicle || addingVehicleLoading || deletingVehicleLoading}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteVehicle(vehicle.id)} disabled={editingVehicle || addingVehicleLoading || deletingVehicleLoading} style={{ marginLeft: '10px' }}>
                      {deletingVehicleLoading ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loadingVehicles && !errorVehicles && vehicles.length === 0 && (
          <p>No vehicles found.</p>
        )}
      </div>
    </div>
  );
};

export default VehiclesManager;
