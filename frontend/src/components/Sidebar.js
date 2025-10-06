import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PERMISSIONS } from '../utils/constants';
import { Home, Users, Settings, FileText, Briefcase, Users as TeamsIcon } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();

  // 🚨 DEBUG - DON'T REMOVE
  React.useEffect(() => {
    console.log('=== SIDEBAR DEBUG ===');
    console.log('User:', user);
    console.log('User role:', user?.role);
    console.log('Permissions for role:', PERMISSIONS[user?.role]);
    console.log('Can view tasks?', PERMISSIONS[user?.role]?.canViewMyTasks);
    console.log('=====================');
  }, [user]);

  if (!user) {
    return (
      <div className="w-64 bg-white shadow-lg h-full p-4">
        <div className="text-red-500">No user loaded</div>
      </div>
    );
  }

  const userPermissions = PERMISSIONS[user.role] || {};

  // 🎯 SIMPLE HARDCODED LOGIC - NO MORE COMPLEX CHECKS
  const showProjects = userPermissions.canViewAllProjects || userPermissions.canViewAssignedProjects;
  const showTasks = userPermissions.canViewAllTasks || userPermissions.canViewTeamTasks || userPermissions.canViewMyTasks;

  console.log('Show Projects:', showProjects);
  console.log('Show Tasks:', showTasks);

  const menuItems = [
    {
      tab: 'dashboard',
      icon: Home,
      label: 'Dashboard',
      show: userPermissions.canViewDashboard
    },
    {
      tab: 'projects',
      icon: Briefcase,
      label: 'Projects',
      show: showProjects
    },
    {
      tab: 'tasks',
      icon: FileText,
      label: 'Tasks',
      show: showTasks
    },
    {
      tab: 'teams',
      icon: TeamsIcon,
      label: 'Teams',
      show: userPermissions.canManageTeams
    },
    {
      tab: 'users',
      icon: Users,
      label: 'Users',
      show: userPermissions.canManageUsers
    },
    {
      tab: 'settings',
      icon: Settings,
      label: 'Settings',
      show: userPermissions.canManageSettings
    }
  ];

  return (
    <div className="w-64 bg-white shadow-lg h-full">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">ARSII Platform</h2>
        <p className="text-sm text-gray-500 mt-1">
          {user.name} • <span className="capitalize">{user.role}</span>
        </p>
        {/* 🎯 VISUAL DEBUG */}
        <div className="mt-2 p-2 bg-yellow-50 text-xs text-yellow-700 rounded">
          <strong>Debug:</strong> Role={user.role} | Tasks={showTasks ? '✅' : '❌'}
        </div>
      </div>

      <div className="p-4">
        <nav className="space-y-1">
          {menuItems.map(item => 
            item.show ? (
              <button
                key={item.tab}
                onClick={() => setActiveTab(item.tab)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-left ${
                  activeTab === item.tab
                    ? 'bg-green-50 text-green-700 border-l-4 border-green-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
                {item.tab === 'tasks' && !showTasks && (
                  <span className="ml-auto text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                    Hidden
                  </span>
                )}
              </button>
            ) : null
          )}
        </nav>

        <div className="mt-8 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 text-center">
            Visible: {menuItems.filter(item => item.show).map(item => item.label).join(', ')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;