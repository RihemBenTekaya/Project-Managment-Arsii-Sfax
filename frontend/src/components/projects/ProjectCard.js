import React from 'react';
import { User, Users, Calendar, ChevronRight } from 'lucide-react';
import { getStatusColor, getPriorityColor } from '../../utils/helpers';

const ProjectCard = ({ project, onTaskClick }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
    <div className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{project.title}</h3>
          <p className="text-gray-600 text-sm line-clamp-2">{project.description}</p>
        </div>
        <button className="text-gray-400 hover:text-gray-600 ml-2">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center space-x-4 mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
          {project.status.replace('-', ' ').toUpperCase()}
        </span>
        <span className={`text-xs font-medium ${getPriorityColor(project.priority)}`}>
          {project.priority.toUpperCase()} PRIORITY
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Progress</span>
          <span className="font-medium">{project.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <User className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-sm text-gray-600">{project.teamLead}</span>
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 text-gray-400 mr-2" />
            <span className="text-sm text-gray-600">{project.team.length} members</span>
          </div>
        </div>
        <div className="flex items-center mt-2">
          <Calendar className="w-4 h-4 text-gray-400 mr-2" />
          <span className="text-sm text-gray-600">
            Due {new Date(project.dueDate).toLocaleDateString()}
          </span>
        </div>
      </div>

      {project.tasks.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Tasks</span>
            <span className="text-xs text-gray-500">{project.tasks.length} total</span>
          </div>
          <div className="space-y-2">
            {project.tasks.slice(0, 3).map(task => (
              <div 
                key={task.id}
                className="flex items-center justify-between p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                onClick={() => onTaskClick(task)}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    task.status === 'completed' ? 'bg-green-500' :
                    task.status === 'in-progress' ? 'bg-blue-500' :
                    'bg-gray-300'
                  }`} />
                  <span className="text-sm text-gray-700">{task.title}</span>
                </div>
                <span className="text-xs text-gray-500">{task.assignee}</span>
              </div>
            ))}
            {project.tasks.length > 3 && (
              <div className="text-center">
                <button className="text-xs text-green-600 hover:text-green-700">
                  +{project.tasks.length - 3} more tasks
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);

export default ProjectCard;