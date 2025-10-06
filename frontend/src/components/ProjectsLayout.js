import React from 'react';
import { useUser } from '../contexts/UserContext';
import Sidebar from './ui/Sidebar';
import Navbar from './ui/Navbar';
import Dashboard from '../pages/Dashboard';
import Projects from '../pages/Projects';
import Tasks from '../pages/Tasks';
import UsersPage from '../pages/UsersPage';
import { USER_ROLES } from '../utils/constants';

const ProjectsLayout = () => {
  const { currentUser } = useUser();
  const [activeTab, setActiveTab] = React.useState('dashboard');


  const availableTabs = ['dashboard', 'projects', 'tasks'];
  if (currentUser.role === USER_ROLES.ADMIN) {
    availableTabs.push('users');
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'projects':
        return <Projects />;
      case 'tasks':
        return <Tasks />;
      case 'users':
        return currentUser.role === USER_ROLES.ADMIN ? <UsersPage /> : <Dashboard />;
      default:
        return <Dashboard />;
    }
  };

  // Prevent Team Lead from selecting tabs they can't access
  React.useEffect(() => {
    if (!availableTabs.includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [activeTab, availableTabs]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser} 
        availableTabs={availableTabs} // pass filtered tabs to Sidebar
      />
      
      <div className="flex-1 overflow-hidden">
        <Navbar 
          currentUser={currentUser} 
          activeTab={activeTab} 
        />
        
        <main className="flex-1 overflow-y-auto p-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default ProjectsLayout;
