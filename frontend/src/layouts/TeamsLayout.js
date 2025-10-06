import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { USER_ROLES } from '../utils/constants';

const TeamsLayout = () => {
  const { user } = useAuth();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Teams Management</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Team Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Team Overview</h2>
          <p className="text-gray-600">Manage your teams and members here.</p>
          
          {user?.role === USER_ROLES.ADMIN && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Admin Access:</strong> You can manage all teams in the system.
              </p>
            </div>
          )}
          
          {user?.role === USER_ROLES.MANAGER && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                <strong>Manager Access:</strong> You can manage your assigned teams.
              </p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <button className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
              Create New Team
            </button>
            <button className="w-full bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600">
              View All Teams
            </button>
            <button className="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">
              Assign Members
            </button>
          </div>
        </div>
      </div>

      {/* Team List Table */}
      <div className="mt-6 bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Team List</h3>
        </div>
        <div className="p-4">
          <p className="text-gray-500 text-center py-8">
            Team list will be displayed here. Under development.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TeamsLayout;