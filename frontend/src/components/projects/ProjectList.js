import React from 'react';
import { FolderOpen, Plus } from 'lucide-react';
import ProjectCard from './ProjectCard';
import ProjectFilters from './ProjectFilters';

const ProjectList = ({ 
  filteredProjects, 
  onTaskClick, 
  searchTerm,
  setSearchTerm,
  showFilters,
  setShowFilters,
  filters,
  setFilters,
  uniqueTeamLeads,
  activeFilterCount,
  clearFilters,
  permissions,
  setShowCreateModal
}) => {
  return (
    <div className="space-y-6">
      <ProjectFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        filters={filters}
        setFilters={setFilters}
        uniqueTeamLeads={uniqueTeamLeads}
        activeFilterCount={activeFilterCount}
        clearFilters={clearFilters}
      />

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || activeFilterCount > 0 
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first project'
            }
          </p>
          {permissions.canCreate && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectList;