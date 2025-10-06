import React from 'react';
import { useProjects } from '../hooks/useProjects';
import { useNotifications } from '../hooks/useNotifications';
import { getPermissions } from '../utils/helpers';

// Components
import Sidebar from './ui/Sidebar';
import Navbar from './ui/Navbar';
import DashboardStats from './dashboard/DashboardStats';
import ProjectStatusChart from './dashboard/ProjectStatusChart';
import ProjectProgressChart from './dashboard/ProjectProgressChart';
import RecentActivity from './dashboard/RecentActivity';
import ProjectList from './projects/ProjectList';
import { TaskDetailModal } from './tasks';

const ProjectAssignmentSystem = () => {
  const [currentUser] = React.useState({
    role: 'manager',
    name: 'Sarah Johnson',
    avatar: 'SJ'
  });

  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [showNotifications, setShowNotifications] = React.useState(false);
  
  const {
    projects,
    showCreateModal,
    setShowCreateModal,
    searchTerm,
    setSearchTerm,
    showFilters,
    setShowFilters,
    filters,
    setFilters,
    selectedTask,
    setSelectedTask,
    filteredProjects,
    uniqueTeamLeads,
    activeFilterCount,
    clearFilters,
    addComment
  } = useProjects();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications();

  const permissions = React.useMemo(() => getPermissions(currentUser.role), [currentUser.role]);

  // Memoized dashboard data
  const dashboardData = React.useMemo(() => {
    const statusData = [
      { name: 'Completed', value: projects.filter(p => p.status === 'completed').length, color: '#10B981' },
      { name: 'In Progress', value: projects.filter(p => p.status === 'in-progress').length, color: '#3B82F6' },
      { name: 'Planning', value: projects.filter(p => p.status === 'planning').length, color: '#F59E0B' },
      { name: 'Pending', value: projects.filter(p => p.status === 'pending').length, color: '#EF4444' }
    ];

    const progressData = projects.map(p => ({
      name: p.title.split(' ').slice(0, 2).join(' '),
      progress: p.progress
    }));

    const activeTasks = projects.reduce((total, project) => 
      total + project.tasks.filter(t => t.status === 'in-progress').length, 0
    );

    return { statusData, progressData, activeTasks };
  }, [projects]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal 
          task={selectedTask} 
          project={projects.find(p => p.tasks.some(t => t.id === selectedTask.id))} 
          onClose={() => setSelectedTask(null)}
          onAddComment={(taskId, comment) => addComment(taskId, comment, currentUser)}
        />
      )}
      
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} currentUser={currentUser} />
      
      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {/* Header */}
        <Navbar
          currentUser={currentUser}
          activeTab={activeTab}
          permissions={permissions}
          setShowCreateModal={setShowCreateModal}
          unreadCount={unreadCount}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          notifications={notifications}
          markAsRead={markAsRead}
          markAllAsRead={markAllAsRead}
          deleteNotification={deleteNotification}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-8">
          {activeTab === 'dashboard' ? (
            // Dashboard Content
            <div className="space-y-8">
              <DashboardStats projects={projects} activeTasks={dashboardData.activeTasks} />
              
              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ProjectStatusChart statusData={dashboardData.statusData} />
                <ProjectProgressChart progressData={dashboardData.progressData} />
              </div>

              <RecentActivity notifications={notifications} />
            </div>
          ) : (
            // Projects Content
            <ProjectList
              filteredProjects={filteredProjects}
              onTaskClick={setSelectedTask}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              showFilters={showFilters}
              setShowFilters={setShowFilters}
              filters={filters}
              setFilters={setFilters}
              uniqueTeamLeads={uniqueTeamLeads}
              activeFilterCount={activeFilterCount}
              clearFilters={clearFilters}
              permissions={permissions}
              setShowCreateModal={setShowCreateModal}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default ProjectAssignmentSystem;