import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, FolderOpen, Activity, Users, User, Settings 
} from 'lucide-react';
import { PERMISSIONS } from '../../utils/constants';

const Sidebar = ({ currentUser }) => {
  const location = useLocation();
  const perms = PERMISSIONS[currentUser?.role] || {};

  const sidebarItems = [
    { title: 'Dashboard', icon: BarChart3, path: '/dashboard', show: perms.canViewAllData || perms.canViewTeamDashboard },
    { title: 'Projects', icon: FolderOpen, path: '/projects', show: perms.canViewAllProjects || perms.canViewTeamProjects || perms.canViewAssignedProjects },
    { title: 'Tasks', icon: Activity, path: '/tasks', show: perms.canViewAllTasks || perms.canViewTeamTasks || perms.canViewAssignedTasks },
    { title: 'Teams', icon: Users, path: '/teams', show: perms.canManageTeam || perms.canManageSubTeam },
    { title: 'Users', icon: User, path: '/users', show: perms.canManageUsers },
    { title: 'Settings', icon: Settings, path: '/settings', show: perms.canManageSettings }
  ];

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6 border-b">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
            ARSII
          </div>
          <div className="ml-3">
            <div className="font-semibold text-gray-900">ARSII PMT</div>
            <div className="text-sm text-gray-500 capitalize">{currentUser?.role}</div>
          </div>
        </div>
      </div>
      <nav className="mt-6">
        {sidebarItems.filter(item => item.show).map((item, index) => (
          <Link
            key={index}
            to={item.path}
            className={`w-full flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors ${
              location.pathname.startsWith(item.path) ? 'bg-green-50 text-green-600 border-r-2 border-green-600' : ''
            }`}
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.title}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;