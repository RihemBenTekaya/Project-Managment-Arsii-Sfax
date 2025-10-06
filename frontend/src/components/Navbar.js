import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, Settings, ChevronDown, Bell } from 'lucide-react';
import NotificationItem from './NotificationItem'; // make sure this exists

// ✅ permissions mapping by role
const ROLE_PERMISSIONS = {
  ADMIN: { canCreate: true },
  MANAGER: { canCreate: true },
  MEMBER: { canCreate: false }
};

const Navbar = ({ showNotifications, setShowNotifications }) => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (loading || !user) return null;

  const role = user.role || 'MEMBER';
  const canCreate = ROLE_PERMISSIONS[role]?.canCreate || false;

  const userName = user.name || 'Utilisateur';
  const userRole = role;
  const userEmail = user.email || '';
  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout?.();
    navigate('/login');
  };

  const goToProfile = () => {
    navigate('/profile');
    setIsDropdownOpen(false);
  };

  const goToSettings = () => {
    navigate('/settings');
    setIsDropdownOpen(false);
  };

  // Example notifications (replace with real data)
  const notifications = [
    { id: 1, type: 'comment', title: 'New comment', message: 'You have a new comment', read: false, timestamp: new Date(), project: 'Project A' },
    { id: 2, type: 'deadline', title: 'Task deadline', message: 'Deadline is today', read: true, timestamp: new Date(), project: 'Project B' }
  ];

  const handleDeleteNotification = (id) => console.log('Delete notification', id);
  const handleMarkAsRead = (id) => console.log('Mark as read', id);

  return (
    <nav className="bg-white shadow-sm px-4 py-2 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-800">ARSII Project Management</h1>

      <div className="flex items-center gap-4 relative">
        {/* ✅ Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(prev => !prev)}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <Bell size={20} />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white shadow-lg rounded-md border border-gray-200 z-50">
              {notifications.length === 0 ? (
                <p className="text-center text-gray-500 p-4">No notifications</p>
              ) : (
                notifications.map(n => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onDelete={handleDeleteNotification}
                    onMarkAsRead={handleMarkAsRead}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* User avatar + dropdown */}
        <div
          className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-sm">{userInitial}</span>
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-800">{userName}</p>
            <p className="text-xs text-gray-500">{userRole}</p>
          </div>
          <ChevronDown size={16} className="text-gray-500" />
        </div>

        {/* Dropdown */}
        {isDropdownOpen && (
          <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
            <div className="px-4 py-2 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-800">{userName}</p>
              <p className="text-xs text-gray-500 truncate">{userEmail}</p>
            </div>

            {canCreate && (
              <button
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => console.log('Create Project')}
              >
                + Create Project
              </button>
            )}

            <button
              onClick={goToProfile}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <User size={16} className="mr-2" />
              Mon Profil
            </button>

            <button
              onClick={goToSettings}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Settings size={16} className="mr-2" />
              Paramètres
            </button>

            <div className="border-t border-gray-100 my-1"></div>

            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut size={16} className="mr-2" />
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
