import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAllUsers, createUser, updateUser, deleteUser } from '../api';
import './Admin.css'; // Import global admin styles

const UserManagementPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true); 
  const [error, setError] = useState(null);     

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('Rider');
  const [addingUserLoading, setAddingUserLoading] = useState(false);
  const [addingUserError, setAddingUserError] = useState(null);
  const [addingUserSuccess, setAddingUserSuccess] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editingLoading, setEditingLoading] = useState(false);
  const [editingError, setEditingError] = useState(null);
  const [editingSuccess, setEditingSuccess] = useState(false);

  const [deletingLoading, setDeletingLoading] = useState(false);
  const [deletingError, setDeletingError] = useState(null);
  const [deletingSuccess, setDeletingSuccess] = useState(false);

  const getUsersData = useCallback(async () => {
    if (!user || user.role !== 'Admin') {
      setError('You do not have permission to view this page.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetchAllUsers();
      if (response.success) {
        setUsers(response.data || []);
      } else {
        setError(response.error || 'Failed to fetch users data.');
      }
    } catch (err) {
      console.error('Fetch all users API call failed:', err);
      setError('Failed to fetch users data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'Admin') {
      getUsersData();
    } else if (!user) {
      setLoading(false);
      setError('Please log in as an Admin to view this page.');
    } else if (user.role !== 'Admin') {
      setLoading(false);
      setError('Access Denied: You must be an Admin to view this page.');
    }
  }, [user, getUsersData]);

  // Auto-clear success messages
  useEffect(() => {
    if (addingUserSuccess) {
      const timer = setTimeout(() => setAddingUserSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [addingUserSuccess]);

  useEffect(() => {
    if (editingSuccess) {
      const timer = setTimeout(() => setEditingSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [editingSuccess]);

  useEffect(() => {
    if (deletingSuccess) {
      const timer = setTimeout(() => setDeletingSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [deletingSuccess]);
  
  const clearAllActionStates = () => {
    setAddingUserError(null); setAddingUserSuccess(false);
    setEditingError(null); setEditingSuccess(false);
    setDeletingError(null); setDeletingSuccess(false);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword || !newUserRole) {
      setAddingUserError('Please fill in all fields for the new user.');
      return;
    }
    clearAllActionStates();
    setAddingUserLoading(true);
    try {
      const userData = { name: newUserName, email: newUserEmail, password: newUserPassword, role: newUserRole };
      const response = await createUser(userData);
      if (response.success) {
        setAddingUserSuccess(true);
        setNewUserName(''); setNewUserEmail(''); setNewUserPassword(''); setNewUserRole('Rider');
        getUsersData();
      } else {
        setAddingUserError(response.error || 'An error occurred while creating the user.');
      }
    } catch (err) {
      console.error('Create user API call failed:', err);
      setAddingUserError('Failed to create user. Please try again.');
    } finally {
      setAddingUserLoading(false);
    }
  };

  const startEditing = (u) => {
    clearAllActionStates();
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditRole(u.role);
  };

  const cancelEditing = () => {
    setEditingUser(null);
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    if (!editName || !editEmail || !editRole) {
      setEditingError('Please fill in all fields.');
      return;
    }
    clearAllActionStates();
    setEditingLoading(true);
    try {
      const updatedData = { name: editName, email: editEmail, role: editRole };
      const response = await updateUser(editingUser.id, updatedData);
      if (response.success) {
        setEditingSuccess(true);
        cancelEditing();
        getUsersData();
      } else {
        setEditingError(response.error || 'An error occurred during update.');
      }
    } catch (err) {
      console.error('Update user API call failed:', err);
      setEditingError('Failed to update user. Please try again.');
    } finally {
      setEditingLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!user || user.role !== 'Admin') {
      setDeletingError('You do not have permission to perform this action.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    clearAllActionStates();
    setDeletingLoading(true);
    try {
      const response = await deleteUser(userId);
      if (response.success) {
        setDeletingSuccess(true);
        getUsersData();
      } else {
        setDeletingError(response.error || 'An error occurred during deletion.');
      }
    } catch (err) {
      console.error('Delete user API call failed:', err);
      setDeletingError('Failed to delete user. Please try again.');
    } finally {
      setDeletingLoading(false);
    }
  };
  
  const anyLoading = addingUserLoading || editingLoading || deletingLoading;

  if (!user) return <div className="admin-page-message">Please log in as an Admin to view this page.</div>;
  if (user.role !== 'Admin') return <div className="admin-page-message">Access Denied: You must be an Admin to view this page.</div>;

  return (
    <div className="admin-page-container"> {/* Uses global admin class */}
      <h2>Admin User Management</h2>

      <div className="form-section add-user-form">
        <h3>Add New User</h3>
        <form onSubmit={handleCreateUser}>
          <div className="form-group">
            <label htmlFor="newUserName">Name:</label>
            <input type="text" id="newUserName" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} disabled={anyLoading || editingUser} required />
          </div>
          <div className="form-group">
            <label htmlFor="newUserEmail">Email:</label>
            <input type="email" id="newUserEmail" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} disabled={anyLoading || editingUser} required />
          </div>
          <div className="form-group">
            <label htmlFor="newUserPassword">Password:</label>
            <input type="password" id="newUserPassword" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} disabled={anyLoading || editingUser} required />
          </div>
          <div className="form-group">
            <label htmlFor="newUserRole">Role:</label>
            <select id="newUserRole" value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)} disabled={anyLoading || editingUser}>
              <option value="Rider">Rider</option>
              <option value="Operator">Operator</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <button type="submit" disabled={anyLoading || editingUser}>
            {addingUserLoading ? 'Adding User...' : 'Add User'}
          </button>
          {addingUserLoading && <p className="feedback-message loading-message">Adding user...</p>}
          {addingUserError && <p className="feedback-message error-message">Error: {addingUserError}</p>}
          {addingUserSuccess && <p className="feedback-message success-message">User added successfully!</p>}
        </form>
      </div>

      {editingUser && (
        <div className="form-section edit-user-form">
          <h3>Edit User: {editingUser.name} (ID: {editingUser.id})</h3>
          <div className="form-group">
            <label htmlFor="editName">Name:</label>
            <input type="text" id="editName" value={editName} onChange={(e) => setEditName(e.target.value)} disabled={editingLoading} />
          </div>
          <div className="form-group">
            <label htmlFor="editEmail">Email:</label>
            <input type="email" id="editEmail" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} disabled={editingLoading} />
          </div>
          <div className="form-group">
            <label htmlFor="editRole">Role:</label>
            <select id="editRole" value={editRole} onChange={(e) => setEditRole(e.target.value)} disabled={editingLoading}>
              <option value="Rider">Rider</option>
              <option value="Operator">Operator</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <button onClick={handleUpdateUser} disabled={anyLoading}>
            {editingLoading ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={cancelEditing} disabled={anyLoading} className="cancel-button" style={{ marginLeft: '10px' }}>
            Cancel
          </button>
          {editingLoading && <p className="feedback-message loading-message">Saving changes...</p>}
          {editingError && <p className="feedback-message error-message">Error: {editingError}</p>}
          {editingSuccess && <p className="feedback-message success-message">User updated successfully!</p>}
        </div>
      )}

      <div className="table-section users-table-section">
        <h3>All Users</h3>
        {loading && <p className="feedback-message loading-message">Loading users...</p>}
        {error && <p className="feedback-message error-message">Error: {error}</p>}
        {deletingError && <p className="feedback-message error-message">Delete Error: {deletingError}</p>}
        {deletingSuccess && <p className="feedback-message success-message">User deleted successfully!</p>} 

        {!loading && !error && users.length > 0 && (
          <table className="admin-table users-table">
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <button onClick={() => startEditing(u)} disabled={anyLoading || editingUser != null}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteUser(u.id)} disabled={anyLoading || editingUser != null} className="delete-button" style={{ marginLeft: '10px' }}>
                      {deletingLoading && editingUser?.id !== u.id ? 'Deleting...' : 'Delete'} {/* Simplification: only one delete at a time */} 
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && !error && users.length === 0 && <p>No users found.</p>}
      </div>
    </div>
  );
};

export default UserManagementPage;
