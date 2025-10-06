import React from 'react';
import { Bell, BellRing, Plus, LogOut, XCircle, User } from 'lucide-react';
import NotificationItem from '../notifications/NotificationItem';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ 
  activeTab, 
  showCreateModal, 
  setShowCreateModal,
  unreadCount = 0, // 🔥 Valeur par défaut
  showNotifications,
  setShowNotifications,
  notifications = [], // 🔥 Valeur par défaut
  markAsRead,
  markAllAsRead,
  deleteNotification
}) => {
  const { user: authUser, logout } = useAuth(); // 🔥 Utiliser useAuth() comme source principale
  const navigate = useNavigate();

  // 🔥 CORRECTION CRITIQUE: Utiliser l'utilisateur de useAuth() avec valeurs par défaut
  const currentUser = authUser || {};
  const permissions = currentUser.permissions || {};
  
  // 🔥 Vérifications sécurisées
  const userName = currentUser.name || 'Utilisateur';
  const userInitial = userName.charAt(0).toUpperCase();
  const canCreate = Boolean(permissions.canCreate);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="flex items-center justify-between px-8 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {activeTab === 'dashboard' ? 'Dashboard' : 'Project Management'}
          </h1>
          <p className="text-gray-600">
            {activeTab === 'dashboard' ? 'ARSII Project Analytics & Overview' : 'Track and manage ARSII projects'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {canCreate && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </button>
          )}
          
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {unreadCount > 0 ? (
                <BellRing className="w-6 h-6" />
              ) : (
                <Bell className="w-6 h-6" />
              )}
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute top-full right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border z-50 max-h-96 overflow-hidden">
                <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">Notifications</h3>
                  <div className="flex space-x-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-xs text-green-600 hover:text-green-700 font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {notifications.map((notification) => (
                        <NotificationItem
                          key={notification.id}
                          notification={notification}
                          onMarkAsRead={markAsRead}
                          onDelete={deleteNotification}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-gray-500">
                      <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No notifications</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {userInitial}
            </div>
            <span className="text-sm font-medium text-gray-700">{userName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
            title="Déconnexion"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;