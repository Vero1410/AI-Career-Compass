/**
 * User Management Component
 * Displays and manages all user accounts and profiles
 */

import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import '../../styles/UserManagement.css';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [usersRes, profilesRes, statsRes] = await Promise.all([
        adminAPI.getAllUsers().catch(() => ({ data: { users: [] } })),
        adminAPI.getAllProfiles().catch(() => ({ data: { profiles: [] } })),
        adminAPI.getStats().catch(() => ({ data: {} }))
      ]);

      setUsers(usersRes.data.users || []);
      setProfiles(profilesRes.data.profiles || []);
      setStats(statsRes.data || {});
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load user management data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (e, userId) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Delete button clicked for user:', userId);
    
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await adminAPI.deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      setProfiles(profiles.filter(p => p.id !== userId));
      setSelectedUser(null);
      setShowDetails(false);
      alert('User deleted successfully!');
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user');
    }
  };

  const getUserProfile = (userId) => {
    return profiles.find(p => p.id === userId);
  };

  const handleViewDetails = (e, user) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('View button clicked for user:', user.email);
    
    setSelectedUser(user);
    setShowDetails(true);
  };

  if (loading) {
    return <div className="user-mgmt-loading">Loading user management...</div>;
  }

  return (
    <div className="user-management-container">
      <header className="user-mgmt-header">
        <h1>📊 User Account Management</h1>
        <p>Manage and monitor all user accounts and profiles</p>
      </header>

      {error && (
        <div className="user-mgmt-error">
          ⚠️ {error}
        </div>
      )}

      {/* Statistics Section */}
      {stats && (
        <section className="user-stats-section">
          <h2>System Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{stats.total_users || 0}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.total_profiles || 0}</div>
              <div className="stat-label">User Profiles</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.users_with_skills || 0}</div>
              <div className="stat-label">Users with Skills</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.users_with_interests || 0}</div>
              <div className="stat-label">Users with Interests</div>
            </div>
          </div>
        </section>
      )}

      <div className="user-mgmt-grid">
        {/* Users List */}
        <section className="users-list-section">
          <h2>Users ({users.length})</h2>
          
          {users.length === 0 ? (
            <div className="no-users">No users found</div>
          ) : (
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Full Name</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} className={selectedUser?.id === user.id ? 'highlighted' : ''}>
                      <td className="email-cell">{user.email}</td>
                      <td>{user.full_name || 'N/A'}</td>
                      <td className="date-cell">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="actions-cell">
                        <button 
                          type="button"
                          className="btn-view"
                          onClick={(e) => handleViewDetails(e, user)}
                          title="View user details"
                        >
                          👁️ View
                        </button>
                        <button 
                          type="button"
                          className="btn-delete"
                          onClick={(e) => handleDeleteUser(e, user.id)}
                          title="Delete this user"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* User Details Section */}
        {showDetails && selectedUser && (
          <section className="user-details-section">
            <div className="details-header">
              <h2>User Details</h2>
              <button 
                type="button"
                className="btn-close" 
                onClick={(e) => {
                  e.preventDefault();
                  setShowDetails(false);
                }}
                title="Close details"
              >
                ✕</button>
            </div>

            {(() => {
              const profile = getUserProfile(selectedUser.id);
              return (
                <div className="details-content">
                  <div className="detail-group">
                    <label>Email</label>
                    <p>{selectedUser.email}</p>
                  </div>

                  <div className="detail-group">
                    <label>Full Name</label>
                    <p>{selectedUser.full_name || 'Not provided'}</p>
                  </div>

                  {profile && (
                    <>
                      <div className="detail-group">
                        <label>Phone</label>
                        <p>{profile.phone || 'Not provided'}</p>
                      </div>

                      <div className="detail-group">
                        <label>Bio</label>
                        <p className="bio-text">{profile.bio || 'Not provided'}</p>
                      </div>

                      <div className="detail-group">
                        <label>Career Field</label>
                        <p>{profile.career_field || 'Not specified'}</p>
                      </div>

                      <div className="detail-group">
                        <label>Skills ({profile.skills?.length || 0})</label>
                        <div className="skills-list">
                          {profile.skills && profile.skills.length > 0 ? (
                            profile.skills.map((skill, idx) => (
                              <span key={idx} className={`skill-tag skill-${skill.proficiency_level || 'intermediate'}`}>
                                {skill.skill_name}
                                <span className="proficiency">({skill.proficiency_level || 'intermediate'})</span>
                              </span>
                            ))
                          ) : (
                            <span className="no-data">No skills added</span>
                          )}
                        </div>
                      </div>

                      <div className="detail-group">
                        <label>Interests ({profile.interests?.length || 0})</label>
                        <div className="interests-list">
                          {profile.interests && profile.interests.length > 0 ? (
                            profile.interests.map((interest, idx) => (
                              <span key={idx} className="interest-tag">{interest}</span>
                            ))
                          ) : (
                            <span className="no-data">No interests added</span>
                          )}
                        </div>
                      </div>

                      <div className="detail-group">
                        <label>Last Updated</label>
                        <p>{new Date(profile.updated_at).toLocaleString()}</p>
                      </div>
                    </>
                  )}

                  <div className="details-actions">
                    <button 
                      type="button"
                      className="btn btn-delete"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteUser(e, selectedUser.id);
                        setShowDetails(false);
                      }}
                    >
                      🗑️ Delete User
                    </button>
                  </div>
                </div>
              );
            })()}
          </section>
        )}
      </div>

      <div className="user-mgmt-footer">
        <button 
          type="button"
          className="btn btn-primary" 
          onClick={(e) => {
            e.preventDefault();
            fetchAllData();
          }}
          title="Refresh all data"
        >
          🔄 Refresh Data
        </button>
      </div>
    </div>
  );
};

export default UserManagement;