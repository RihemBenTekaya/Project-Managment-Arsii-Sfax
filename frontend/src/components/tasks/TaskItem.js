import React from 'react';
import { MessageSquare, Calendar, User } from 'lucide-react';
import { getStatusColor } from '../../utils/helpers';

const TaskItem = ({ task, onClick, showProject }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <div className="w-3 h-3 rounded-full bg-green-500" />;
      case 'in-progress':
        return <div className="w-3 h-3 rounded-full bg-blue-500" />;
      default:
        return <div className="w-3 h-3 rounded-full bg-gray-300" />;
    }
  };

  return (
    <div
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getStatusIcon(task.status)}
          <h4 className="font-medium text-gray-900">{task.title}</h4>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
          {task.status.replace('-', ' ')}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        {task.assignee && (
          <div className="flex items-center">
            <User className="w-4 h-4 mr-2" />
            <span>{task.assignee}</span>
          </div>
        )}
        
        {task.dueDate && (
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
        )}
        
        {task.comments && task.comments.length > 0 && (
          <div className="flex items-center">
            <MessageSquare className="w-4 h-4 mr-2" />
            <span>{task.comments.length} comments</span>
          </div>
        )}
      </div>

      {showProject && task.project && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {task.project}
          </span>
        </div>
      )}
    </div>
  );
};

export default TaskItem;