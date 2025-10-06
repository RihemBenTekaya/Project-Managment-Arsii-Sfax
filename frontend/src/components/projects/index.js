// src/components/projects/index.js
import React, { useState } from "react";
import { Eye, Pencil, Trash2, Plus, X, Calendar, Users, UserCheck, Clock, Search } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useProjects } from "../../contexts/ProjectContext";
import { USER_ROLES } from "../../utils/constants";
import { mockUsers } from "../../services/mockApi";

const ProjectsPage = () => {
  const { user: currentUser } = useAuth();
  const { projects, createProject, deleteProject, updateProject, loading } = useProjects();
  const [editingProject, setEditingProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const canManageProjects = currentUser?.role === USER_ROLES.ADMIN || currentUser?.role === USER_ROLES.MANAGER;
  const [isAdding, setIsAdding] = useState(false);
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    teamLead: "",
    assignedTo: [],
    status: "pending"
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Filter projects based on user role and search/filter
  const visibleProjects = React.useMemo(() => {
    if (!projects || !currentUser) return [];
    
    let filtered = projects;
    
    // Role-based filtering
    if (!(currentUser.role === USER_ROLES.ADMIN || currentUser.role === USER_ROLES.MANAGER)) {
      filtered = projects.filter(project => 
        project.assignedTo?.includes(currentUser.name) || 
        (currentUser.role === USER_ROLES.TEAM_LEAD && project.teamLead === currentUser.name)
      );
    }
    
    // Search filtering
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Status filtering
    if (statusFilter !== "all") {
      filtered = filtered.filter(project => project.status === statusFilter);
    }
    
    return filtered;
  }, [projects, currentUser, searchTerm, statusFilter]);

  const handleAddProject = () => {
    if (projectForm.name.trim() !== "") {
      createProject({
        ...projectForm,
        createdAt: new Date().toISOString(),
        createdBy: currentUser.name
      });
      setProjectForm({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        teamLead: "",
        assignedTo: [],
        status: "pending"
      });
      setIsAdding(false);
    }
  };

  const handleDeleteProject = (projectId) => {
    deleteProject(projectId);
    setDeleteConfirm(null);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      name: project.name,
      description: project.description || "",
      startDate: project.startDate || "",
      endDate: project.endDate || "",
      teamLead: project.teamLead || "",
      assignedTo: project.assignedTo || [],
      status: project.status || "pending"
    });
    setIsAdding(true);
  };

  const handleUpdateProject = () => {
    if (projectForm.name.trim() !== "") {
      updateProject(editingProject.id, projectForm);
      setProjectForm({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        teamLead: "",
        assignedTo: [],
        status: "pending"
      });
      setIsAdding(false);
      setEditingProject(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'on-hold': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isProjectOverdue = (endDate) => {
    if (!endDate) return false;
    return new Date(endDate) < new Date() && new Date(endDate).toDateString() !== new Date().toDateString();
  };

  const getProgressPercentage = (project) => {
    if (!project.startDate || !project.endDate) return 0;
    
    const start = new Date(project.startDate);
    const end = new Date(project.endDate);
    const today = new Date();
    
    if (today >= end) return 100;
    if (today <= start) return 0;
    
    const totalDuration = end - start;
    const elapsed = today - start;
    return Math.min(100, Math.round((elapsed / totalDuration) * 100));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Project Management</h1>
              <p className="text-gray-600 mt-2">Manage and track all your projects</p>
            </div>
            {canManageProjects && (
              <button
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <Plus size={20} />
                <span>Create Project</span>
              </button>
            )}
          </div>

          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On Hold</option>
            </select>
          </div>
        </div>

        {/* Add/Edit Project Form */}
        {isAdding && (
          <div className="mb-8 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gray-900 p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-white">
                  {editingProject ? 'Edit Project' : 'Create New Project'}
                </h2>
                <button
                  onClick={() => {
                    setIsAdding(false);
                    setEditingProject(null);
                    setProjectForm({
                      name: "",
                      description: "",
                      startDate: "",
                      endDate: "",
                      teamLead: "",
                      assignedTo: [],
                      status: "pending"
                    });
                  }}
                  className="p-2 text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Name *</label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({...projectForm, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  placeholder="Project description..."
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({...projectForm, description: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({...projectForm, status: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on-hold">On Hold</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-2" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={projectForm.startDate}
                    onChange={(e) => setProjectForm({...projectForm, startDate: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock size={16} className="inline mr-2" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={projectForm.endDate}
                    onChange={(e) => setProjectForm({...projectForm, endDate: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <UserCheck size={16} className="inline mr-2" />
                    Team Lead
                  </label>
                  <select
                    value={projectForm.teamLead}
                    onChange={(e) => setProjectForm({...projectForm, teamLead: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                  >
                    <option value="">Select Team Lead</option>
                    {Object.values(mockUsers)
                      .filter(user => user.role === USER_ROLES.TEAM_LEAD)
                      .map(user => (
                        <option key={user.id} value={user.name}>{user.name}</option>
                      ))
                    }
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Users size={16} className="inline mr-2" />
                  Assign Team Members
                </label>
                <select
                  multiple
                  value={projectForm.assignedTo}
                  onChange={(e) => setProjectForm({
                    ...projectForm,
                    assignedTo: Array.from(e.target.selectedOptions, option => option.value)
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent h-32"
                >
                  {Object.values(mockUsers)
                    .filter(user => user.role === USER_ROLES.MEMBER)
                    .map(user => (
                      <option key={user.id} value={user.name}>{user.name}</option>
                    ))
                  }
                </select>
                <p className="text-sm text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple members</p>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={editingProject ? handleUpdateProject : handleAddProject}
                  disabled={!projectForm.name.trim()}
                  className="flex-1 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
                >
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
                <button
                  onClick={() => {
                    setIsAdding(false);
                    setEditingProject(null);
                    setProjectForm({
                      name: "",
                      description: "",
                      startDate: "",
                      endDate: "",
                      teamLead: "",
                      assignedTo: [],
                      status: "pending"
                    });
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Projects Grid */}
        <div className="grid grid-cols-1 gap-6">
          {visibleProjects.length > 0 ? (
            visibleProjects.map((project) => {
              const progress = getProgressPercentage(project);
              const isOverdue = isProjectOverdue(project.endDate);
              
              return (
                <div
                  key={project.id}
                  className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow"
                >
                  <div className="p-6">
                    {/* Project Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{project.name}</h3>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(project.status)}`}>
                            {project.status?.replace('-', ' ') || 'pending'}
                          </span>
                        </div>
                        {project.description && (
                          <p className="text-gray-600">{project.description}</p>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-full bg-gray-700 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Project Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} />
                          <span><strong>Start:</strong> {formatDate(project.startDate)}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-sm ${isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
                          <Clock size={16} />
                          <span><strong>End:</strong> {formatDate(project.endDate)}</span>
                          {isOverdue && <span className="text-red-500 text-xs">(Overdue)</span>}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {project.teamLead && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <UserCheck size={16} />
                            <span><strong>Team Lead:</strong> {project.teamLead}</span>
                          </div>
                        )}
                        {project.assignedTo && project.assignedTo.length > 0 && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Users size={16} />
                            <span><strong>Team:</strong> {project.assignedTo.length} members</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Team Members */}
                    {project.assignedTo && project.assignedTo.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {project.assignedTo.map((member, index) => (
                            <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                              {member}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-200">
                      <button 
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Project Details"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {(currentUser.role === USER_ROLES.ADMIN || 
                        currentUser.role === USER_ROLES.MANAGER || 
                        (currentUser.role === USER_ROLES.TEAM_LEAD && project.teamLead === currentUser.name)) && (
                        <button 
                          onClick={() => handleEditProject(project)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit Project"
                        >
                          <Pencil size={18} />
                        </button>
                      )}

                      {(currentUser?.role === USER_ROLES.ADMIN || currentUser?.role === USER_ROLES.MANAGER) && (
                        <>
                          {deleteConfirm === project.id ? (
                            <div className="flex items-center gap-2 bg-red-50 px-3 py-1 rounded-lg">
                              <span className="text-sm text-red-600">Delete?</span>
                              <button
                                onClick={() => handleDeleteProject(project.id)}
                                className="px-2 py-1 text-xs text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(project.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Project"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg border border-gray-200">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users size={32} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-600 mb-6">
                  {canManageProjects 
                    ? "Get started by creating your first project" 
                    : "You haven't been assigned to any projects yet"
                  }
                </p>
                {canManageProjects && (
                  <button
                    onClick={() => setIsAdding(true)}
                    className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Create Your First Project
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectsPage;