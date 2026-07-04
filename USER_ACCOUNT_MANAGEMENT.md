# User Account Management System

## Overview
A comprehensive user account management system has been implemented to improve user profile persistence, data storage, and account management capabilities in the AI Career Compass application.

## Key Improvements

### 1. **File-Based User Persistence** (`src/utils/userPersistence.js`)
- **Location**: `backend/api-gateway/src/utils/userPersistence.js`
- **Purpose**: Provides file-based storage for user accounts and profiles
- **Features**:
  - Automatic data directory creation
  - User account storage with email as key
  - Profile storage with user ID as key
  - JSON file persistence for data durability
  - Fallback mechanism for database unavailability

**Key Functions**:
- `loadUsers()` - Retrieve all saved user accounts
- `saveUser(user)` - Create or update a user account
- `loadProfiles()` - Retrieve all user profiles
- `getUserProfile(userId)` - Get specific user profile
- `saveUserProfile(userId, profile)` - Save/update user profile
- `updateUserSkills(userId, skills)` - Update user skills
- `updateUserInterests(userId, interests)` - Update user interests

### 2. **Backend API Enhancements**

#### A. Authentication Routes (`src/routes/authRoutes.js`)
**Improvements**:
- Integrated file-based persistence with database fallback
- Automatic user profile creation on registration
- Automatic user profile creation on login
- Data persistence in demo mode

**Flow**:
1. User registration → Save to database/file → Create initial profile
2. User login → Check database/file → Create profile if needed
3. All user data is now persisted across sessions

#### B. User Routes (`src/routes/userRoutes.js`)
**Improvements**:
- Profile updates saved to file system
- Skills updates saved to file system
- Interests updates saved to file system
- Database fallback for all operations

**Endpoints**:
- `GET /api/user/profile` - Retrieve user profile with skills
- `PUT /api/user/profile` - Update profile details
- `PUT /api/user/skills` - Update user skills array
- `PUT /api/user/interests` - Update user interests array

#### C. New Admin Routes (`src/routes/adminRoutes.js`)
**Purpose**: Manage and monitor all user accounts

**Endpoints**:
- `GET /api/admin/users` - Get all user accounts
- `GET /api/admin/profiles` - Get all user profiles
- `GET /api/admin/profiles/:userId` - Get specific user profile
- `DELETE /api/admin/users/:userId` - Delete user account
- `GET /api/admin/stats` - Get system statistics

**Responses Include**:
- Total user count
- Total profile count
- Users with skills
- Users with interests

### 3. **Frontend User Management Component**

#### Component: `UserManagement.jsx`
**Location**: `frontend/src/components/UserManagement/UserManagement.jsx`

**Features**:
1. **System Statistics Dashboard**
   - Total users count
   - Total profiles created
   - Users with skills added
   - Users with interests defined

2. **User List Table**
   - Display all registered users
   - Email, full name, creation date
   - Quick actions (View/Delete buttons)
   - Sortable and paginated table

3. **User Details Panel**
   - View complete user profile
   - Display skills with proficiency levels
   - Show interests/hobbies
   - Career field information
   - Contact details (phone, bio)
   - Last update timestamp
   - Delete user option

4. **Data Management**
   - Refresh data button
   - Real-time synchronization
   - Error handling and fallback display

#### Styling: `UserManagement.css`
**Features**:
- Responsive grid layout
- Statistics cards with gradient backgrounds
- Data table with hover effects
- Side-by-side view on desktop
- Stacked layout on mobile
- Color-coded proficiency badges
- Professional styling with consistent design

### 4. **Navigation Integration**

**Updated**: `App.jsx`
- Added "Accounts" menu item to main navigation
- Route: `/accounts` → `<UserManagement />`
- Available after user login

### 5. **API Service Integration**

**Updated**: `src/services/api.js`
**New Admin API**:
```javascript
export const adminAPI = {
  getAllUsers: () => apiClient.get('/admin/users'),
  getAllProfiles: () => apiClient.get('/admin/profiles'),
  getUserProfile: (userId) => apiClient.get(`/admin/profiles/${userId}`),
  deleteUser: (userId) => apiClient.delete(`/admin/users/${userId}`),
  getStats: () => apiClient.get('/admin/stats'),
};
```

## Data Storage Structure

### Users File (`data/users.json`)
```json
{
  "user@example.com": {
    "id": 1234567890,
    "email": "user@example.com",
    "full_name": "User Name",
    "password": "hashed_password",
    "created_at": "2026-03-21T10:30:00Z",
    "updated_at": "2026-03-21T10:30:00Z"
  }
}
```

### Profiles File (`data/profiles.json`)
```json
{
  "1234567890": {
    "id": 1234567890,
    "email": "user@example.com",
    "full_name": "User Name",
    "phone": "+1-555-0123",
    "bio": "User biography",
    "career_field": "Software Development",
    "skills": [
      {
        "skill_name": "JavaScript",
        "proficiency_level": "advanced"
      }
    ],
    "interests": ["Web Development", "AI/ML"],
    "personality_traits": ["analytical"],
    "created_at": "2026-03-21T10:30:00Z",
    "updated_at": "2026-03-21T10:30:00Z"
  }
}
```

## Workflow

### Registration Flow
1. User enters email, password, full name
2. System validates input
3. User saved to `data/users.json`
4. Initial profile created in `data/profiles.json`
5. JWT token generated
6. User redirected to dashboard

### Profile Update Flow
1. User edits profile details
2. Changes sent to `/api/user/profile`
3. Data persisted to file system
4. Profile retrieved on next load
5. Changes reflected in User Management dashboard

### Account Management Flow
1. Admin accesses `/accounts` page
2. System loads all users and profiles
3. Statistics calculated
4. User list displayed with options
5. Admin can view details or delete accounts
6. Changes immediately reflected in system

## Features Summary

### For Users
✅ Profile data persists across sessions
✅ Skills with proficiency levels saved
✅ Interests/hobbies saved
✅ Career field preferences stored
✅ All details visible in dashboard

### For Administrators
✅ View all user accounts
✅ Monitor user engagement
✅ View detailed user profiles
✅ Delete inactive accounts
✅ System statistics and insights
✅ Real-time data updates

## Persistence Hierarchy

The system follows this fallback hierarchy:
1. **Primary**: PostgreSQL Database
2. **Secondary**: File-based JSON storage
3. **Tertiary**: In-memory demo data

This ensures data persistence even if the database is unavailable.

## API Endpoints Reference

### User Management
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login user
GET /api/user/profile - Get user profile
PUT /api/user/profile - Update profile
PUT /api/user/skills - Update skills
PUT /api/user/interests - Update interests
```

### Admin Management
```
GET /api/admin/users - List all users
GET /api/admin/profiles - List all profiles
GET /api/admin/profiles/:userId - Get user profile
DELETE /api/admin/users/:userId - Delete user
GET /api/admin/stats - Get statistics
```

## Testing Checklist

- [ ] Create new user account
- [ ] Edit profile details
- [ ] Add/remove skills
- [ ] Add/remove interests
- [ ] Verify data persists on reload
- [ ] Access User Management page
- [ ] View all users
- [ ] View specific user details
- [ ] Delete user account
- [ ] Check statistics update
- [ ] Test on multiple browsers
- [ ] Test on mobile devices

## Files Modified/Created

### Backend
- ✅ `src/utils/userPersistence.js` - NEW
- ✅ `src/routes/adminRoutes.js` - NEW
- ✅ `src/routes/authRoutes.js` - UPDATED
- ✅ `src/routes/userRoutes.js` - UPDATED
- ✅ `src/index.js` - UPDATED

### Frontend
- ✅ `src/components/UserManagement/UserManagement.jsx` - NEW
- ✅ `src/styles/UserManagement.css` - NEW
- ✅ `src/services/api.js` - UPDATED
- ✅ `src/App.jsx` - UPDATED

### Data Storage
- ✅ `data/users.json` - Auto-created
- ✅ `data/profiles.json` - Auto-created

## Future Enhancements

1. **Database Migration**: Migrate to full PostgreSQL storage
2. **Data Export**: Export user data as CSV/PDF
3. **Bulk Actions**: Bulk delete, export multiple users
4. **Search & Filter**: Search users by email, name, skills
5. **Advanced Analytics**: User engagement metrics, skill distribution
6. **Backup & Recovery**: Automated data backups
7. **User Verification**: Email verification for new accounts
8. **Password Reset**: Secure password reset functionality
9. **Role Management**: Admin/User roles
10. **Audit Logs**: Track all account changes

## Support

For issues or questions about the user account management system:
1. Check the browser console for error messages
2. Verify backend is running on port 3000
3. Ensure JSON files in `data/` directory have proper permissions
4. Check API responses in network tab of browser dev tools
