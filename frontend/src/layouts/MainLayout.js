import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/ui/Sidebar';
import Navbar from '../components/ui/Navbar';

const MainLayout = () => {
  const { user } = useAuth();

  // ✅ Notification toggle state
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar currentUser={user} />
      <div className="flex-1 flex flex-col">
        {/* Pass notification state to Navbar */}
        <Navbar
          currentUser={user}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
        />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet /> {/* Nested routes render here */}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
