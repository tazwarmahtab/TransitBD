import React, { useState, useEffect } from 'react'; // Added useEffect
import { createRoute, updateRoute, deleteRoute } from '../api';

const RoutesManager = ({ user, routes, loadingRoutes, errorRoutes, getRoutesData }) => {
  // States for Route Forms & Operations
  const [newRouteNumber, setNewRouteNumber] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [addingRouteLoading, setAddingRouteLoading] = useState(false);
  const [addingRouteError, setAddingRouteError] = useState(null);
  const [addingRouteSuccess, setAddingRouteSuccess] = useState(false);

  const [editingRoute, setEditingRoute] = useState(null);
  const [editRouteNumber, setEditRouteNumber] = useState('');
  const [editOrigin, setEditOrigin] = useState('');
  const [editDestination, setEditDestination] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editingRouteLoading, setEditingRouteLoading] = useState(false);
  const [editingRouteError, setEditingRouteError] = useState(null);
  const [editingRouteSuccess, setEditingRouteSuccess] = useState(false);

  const [deletingRouteLoading, setDeletingRouteLoading] = useState(false);
  const [deletingRouteError, setDeletingRouteError] = useState(null);
  const [deletingRouteSuccess, setDeletingRouteSuccess] = useState(false); // Added success state for delete

  // Clear success messages after a timeout
  useEffect(() => {
    if (addingRouteSuccess) {
      const timer = setTimeout(() => setAddingRouteSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [addingRouteSuccess]);

  useEffect(() => {
    if (editingRouteSuccess) {
      const timer = setTimeout(() => setEditingRouteSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [editingRouteSuccess]);

  useEffect(() => {
    if (deletingRouteSuccess) {
      const timer = setTimeout(() => setDeletingRouteSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [deletingRouteSuccess]);

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    if (!newRouteNumber || !newOrigin || !newDestination || !newDuration || !newPrice) {
      setAddingRouteError('Please fill in all route details.');
      return;
    }
    setAddingRouteLoading(true);
    setAddingRouteError(null);
    setAddingRouteSuccess(false);
    // Clear other op messages
    setEditingRouteSuccess(false);
    setDeletingRouteSuccess(false);
    setEditingRouteError(null);
    setDeletingRouteError(null);
    try {
      const newRouteData = { routeNumber: newRouteNumber, origin: newOrigin, destination: newDestination, duration: newDuration, price: newPrice };
      const response = await createRoute(newRouteData);
      if (response.success) {
        setAddingRouteSuccess(true);
        setNewRouteNumber(''); setNewOrigin(''); setNewDestination(''); setNewDuration(''); setNewPrice('');
        getRoutesData();
      } else {
        setAddingRouteError(response.error || 'An error occurred during route creation.');
      }
    } catch {
      setAddingRouteError('Failed to create route. Please try again.');
    } finally {
      setAddingRouteLoading(false);
    }
  };

  const startEditingRoute = (route) => {
    setEditingRoute(route);
    setEditRouteNumber(route.routeNumber);
    setEditOrigin(route.origin);
    setEditDestination(route.destination);
    setEditDuration(route.duration);
    setEditPrice(route.price);
    setEditingRouteError(null);
    setEditingRouteSuccess(false);
    // Clear other messages
    setAddingRouteError(null);
    setAddingRouteSuccess(false);
    setDeletingRouteError(null);
    setDeletingRouteSuccess(false);
  };

  const cancelEditingRoute = () => {
    setEditingRoute(null);
    setEditingRouteError(null);
    setEditingRouteSuccess(false);
  };

  const handleUpdateRoute = async (e) => {
    e.preventDefault();
    if (!editingRoute) return;
    if (!editRouteNumber || !editOrigin || !editDestination || !editDuration || !editPrice) {
      setEditingRouteError('Please fill in all fields for editing.');
      return;
    }
    setEditingRouteLoading(true);
    setEditingRouteError(null);
    setEditingRouteSuccess(false);
    try {
      const updatedData = { routeNumber: editRouteNumber, origin: editOrigin, destination: editDestination, duration: editDuration, price: editPrice };
      const response = await updateRoute(editingRoute.id, updatedData);
      if (response.success) {
        setEditingRouteSuccess(true);
        cancelEditingRoute();
        getRoutesData();
      } else {
        setEditingRouteError(response.error || 'An error occurred during route update.');
      }
    } catch {
      setEditingRouteError('Failed to update route. Please try again.');
    } finally {
      setEditingRouteLoading(false);
    }
  };

  const handleDeleteRoute = async (routeId) => {
    if (!user || user.role !== 'Admin') {
      setDeletingRouteError('You do not have permission to perform this action.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this route?')) {
      return;
    }
    setDeletingRouteLoading(true);
    setDeletingRouteError(null);
    setDeletingRouteSuccess(false);
     // Clear other op messages
    setAddingRouteSuccess(false);
    setEditingRouteSuccess(false);
    setAddingRouteError(null);
    setEditingRouteError(null);

    try {
      const response = await deleteRoute(routeId);
      if (response.success) {
        setDeletingRouteSuccess(true);
        getRoutesData();
      } else {
        setDeletingRouteError(response.error || 'An error occurred during deletion.');
      }
    } catch {
      setDeletingRouteError('Failed to delete route. Please try again.');
    } finally {
      setDeletingRouteLoading(false);
    }
  };

  // Common class for feedback messages
  const feedbackMessageBaseClass = "feedback-message"; // Defined in UserManagementPage.css or a global admin CSS
  const errorMessageClass = `${feedbackMessageBaseClass} error-message`;
  const successMessageClass = `${feedbackMessageBaseClass} success-message`;
  const loadingMessageClass = `${feedbackMessageBaseClass} loading-message`;

  return (
    <div className="admin-section routes-manager">
      <h3>Manage Routes</h3>
      
      {/* Add New Route Form */}
      <div className="form-section add-route-form">
        <h4>Add New Route</h4>
        <form onSubmit={handleCreateRoute}>
          <div className="form-group"><label>Route Number: <input type="text" value={newRouteNumber} onChange={(e) => setNewRouteNumber(e.target.value)} disabled={addingRouteLoading || editingRoute} required /></label></div>
          <div className="form-group"><label>Origin: <input type="text" value={newOrigin} onChange={(e) => setNewOrigin(e.target.value)} disabled={addingRouteLoading || editingRoute} required /></label></div>
          <div className="form-group"><label>Destination: <input type="text" value={newDestination} onChange={(e) => setNewDestination(e.target.value)} disabled={addingRouteLoading || editingRoute} required /></label></div>
          <div className="form-group"><label>Duration: <input type="text" value={newDuration} onChange={(e) => setNewDuration(e.target.value)} disabled={addingRouteLoading || editingRoute} required /></label></div>
          <div className="form-group"><label>Price: <input type="text" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} disabled={addingRouteLoading || editingRoute} required /></label></div>
          <button type="submit" disabled={addingRouteLoading || editingRouteLoading || deletingRouteLoading || editingRoute}>
            {addingRouteLoading ? 'Adding...' : 'Add Route'}
          </button>
        </form>
        {addingRouteLoading && <p className={loadingMessageClass}>Adding route...</p>}
        {addingRouteError && <p className={errorMessageClass}>{addingRouteError}</p>}
        {addingRouteSuccess && <p className={successMessageClass}>Route added successfully!</p>}
      </div>

      {/* Edit Route Form (conditionally rendered) */}
      {editingRoute && (
        <div className="form-section edit-route-form">
          <h4>Edit Route: {editingRoute.routeNumber}</h4>
          <form onSubmit={handleUpdateRoute}>
            <div className="form-group"><label>Route Number: <input type="text" value={editRouteNumber} onChange={(e) => setEditRouteNumber(e.target.value)} disabled={editingRouteLoading} required /></label></div>
            <div className="form-group"><label>Origin: <input type="text" value={editOrigin} onChange={(e) => setEditOrigin(e.target.value)} disabled={editingRouteLoading} required /></label></div>
            <div className="form-group"><label>Destination: <input type="text" value={editDestination} onChange={(e) => setEditDestination(e.target.value)} disabled={editingRouteLoading} required /></label></div>
            <div className="form-group"><label>Duration: <input type="text" value={editDuration} onChange={(e) => setEditDuration(e.target.value)} disabled={editingRouteLoading} required /></label></div>
            <div className="form-group"><label>Price: <input type="text" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} disabled={editingRouteLoading} required /></label></div>
            <button type="submit" disabled={editingRouteLoading || addingRouteLoading}>
              {editingRouteLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={cancelEditingRoute} disabled={editingRouteLoading || addingRouteLoading} style={{ marginLeft: '10px' }}>
              Cancel
            </button>
          </form>
          {editingRouteLoading && <p className={loadingMessageClass}>Saving changes...</p>}
          {editingRouteError && <p className={errorMessageClass}>{editingRouteError}</p>}
          {editingRouteSuccess && <p className={successMessageClass}>Route updated successfully!</p>}
        </div>
      )}

      {/* Existing Routes Table */}
      <div className="table-section routes-table-section">
        <h4>Existing Routes:</h4>
        {loadingRoutes && <p className={loadingMessageClass}>Loading routes...</p>}
        {errorRoutes && !editingRoute && <p className={errorMessageClass}>Error fetching routes: {errorRoutes}</p>}
        {deletingRouteError && <p className={errorMessageClass}>Error deleting route: {deletingRouteError}</p>}
        {deletingRouteSuccess && <p className={successMessageClass}>Route deleted successfully!</p>}
        
        {!loadingRoutes && !errorRoutes && routes.length > 0 && (
          <table className="admin-table routes-table">
            <thead>
              <tr>
                <th>ID</th><th>Number</th><th>Origin</th><th>Destination</th><th>Duration</th><th>Price</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route) => (
                <tr key={route.id}>
                  <td>{route.id}</td>
                  <td>{route.routeNumber}</td>
                  <td>{route.origin}</td>
                  <td>{route.destination}</td>
                  <td>{route.duration}</td>
                  <td>{route.price}</td>
                  <td>
                    <button onClick={() => startEditingRoute(route)} disabled={editingRoute || addingRouteLoading || deletingRouteLoading}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteRoute(route.id)} disabled={editingRoute || addingRouteLoading || deletingRouteLoading} style={{ marginLeft: '10px' }}>
                      {deletingRouteLoading ? 'Deleting...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loadingRoutes && !errorRoutes && routes.length === 0 && (
          <p>No routes found.</p>
        )}
      </div>
    </div>
  );
};

export default RoutesManager;
