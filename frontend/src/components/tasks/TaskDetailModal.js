import React, { useState } from 'react';
import { User, Calendar, XCircle, MessageSquare, Clock, Trash2, Edit, Check, X, Star, AlertCircle } from 'lucide-react';
import { getStatusColor, formatTimeAgo } from '../../utils/helpers';
import { PERMISSIONS } from '../../utils/constants';

const TaskDetailModal = ({ task, project, onClose, onAddComment, onDeleteTask, onEditTask, currentUser }) => {
  const perms = PERMISSIONS[currentUser.role];
  const canEdit = perms?.canManageTasks || perms?.canUpdateTaskStatus || perms?.canUpdateMyTaskStatus;
  const canDelete = perms?.canManageTasks;

  // State for editing
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [editedDescription, setEditedDescription] = useState(task.description || '');
  const [editedStatus, setEditedStatus] = useState(task.status);
  const [editedPriority, setEditedPriority] = useState(task.priority || 'medium');

  const [comment, setComment] = useState('');

  const handleAddComment = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      onAddComment(task.id, comment);
      setComment('');
    }
  };

  const handleSaveEdit = () => {
    onEditTask({
      ...task,
      title: editedTitle,
      description: editedDescription,
      status: editedStatus,
      priority: editedPriority
    });
    setIsEditing(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'in-progress': return '🚧';
      default: return '⏳';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'medium': return <Star className="w-4 h-4 text-yellow-500" />;
      default: return <Star className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusText = (status) => status.replace('-', ' ').toUpperCase();
  const getPriorityText = (priority) => priority ? priority.toUpperCase() : 'MEDIUM';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-gray-50 to-white p-8 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex-1 mr-4">
              {isEditing ? (
                <input
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="text-3xl font-bold bg-transparent border-b-2 border-green-500 focus:outline-none w-full py-2 text-gray-800"
                  autoFocus
                />
              ) : (
                <h2 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">{task.title}</h2>
              )}
              {project && (
                <div className="flex items-center text-gray-600">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {project.title}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {canEdit && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all duration-200 shadow-sm"
                  title="Edit Task"
                >
                  <Edit className="w-5 h-5" />
                </button>
              )}
              {canEdit && isEditing && (
                <>
                  <button 
                    onClick={handleSaveEdit}
                    className="p-2.5 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-all duration-200 shadow-sm"
                    title="Save Changes"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-200 shadow-sm"
                    title="Cancel Edit"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </>
              )}
              {canDelete && (
                <button 
                  onClick={() => onDeleteTask(task.id)}
                  className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-200 shadow-sm"
                  title="Delete Task"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <button 
                onClick={onClose}
                className="p-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-all duration-200 shadow-sm"
                title="Close"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
          {/* Metadata Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status & Priority Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Task Status
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Status</span>
                  {isEditing ? (
                    <select
                      value={editedStatus}
                      onChange={(e) => setEditedStatus(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 focus:ring-2 focus:ring-green-500"
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="in-progress">🚧 In Progress</option>
                      <option value="completed">✅ Completed</option>
                    </select>
                  ) : (
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(task.status)} shadow-sm`}>
                      {getStatusIcon(task.status)} {getStatusText(task.status)}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Priority</span>
                  {isEditing ? (
                    <select
                      value={editedPriority}
                      onChange={(e) => setEditedPriority(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 focus:ring-2 focus:ring-green-500"
                    >
                      <option value="low">🟢 Low</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="high">🔴 High</option>
                    </select>
                  ) : (
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-2 ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    } shadow-sm`}>
                      {getPriorityIcon(task.priority)}
                      <span>{getPriorityText(task.priority)}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Task Details
              </h3>
              <div className="space-y-3">
                {task.assignee && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">Assignee</span>
                    <span className="font-medium text-gray-900 bg-white px-3 py-1 rounded-lg shadow-sm">
                      {task.assignee}
                    </span>
                  </div>
                )}
                {task.dueDate && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">Due Date</span>
                    <span className="font-medium text-gray-900 bg-white px-3 py-1 rounded-lg shadow-sm flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {task.estimatedHours && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-600">Estimated Time</span>
                    <span className="font-medium text-gray-900 bg-white px-3 py-1 rounded-lg shadow-sm flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {task.estimatedHours} hours
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Description
            </h3>
            {isEditing ? (
              <textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                rows={4}
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none transition-all duration-200"
                placeholder="Add a detailed description..."
              />
            ) : (
              <div className="bg-gray-50 rounded-xl p-4 min-h-[100px]">
                <p className="text-gray-700 leading-relaxed">
                  {task.description || 'No description provided.'}
                </p>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center mb-6">
              <MessageSquare className="w-6 h-6 mr-3 text-green-600" />
              <h3 className="text-xl font-semibold text-gray-800">Comments</h3>
              {task.comments && (
                <span className="ml-3 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full font-medium">
                  {task.comments.length}
                </span>
              )}
            </div>

            {/* Comments List */}
            {task.comments && task.comments.length > 0 ? (
              <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2">
                {task.comments.map(comment => (
                  <div key={comment.id} className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-4 shadow-sm border border-gray-100">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-semibold shadow-md">
                        {comment.avatar || comment.author?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-gray-900">{comment.author}</div>
                          <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                            {formatTimeAgo(comment.timestamp)}
                          </div>
                        </div>
                        <div className="text-gray-700 leading-relaxed">{comment.message}</div>
                        {comment.mentions && comment.mentions.length > 0 && (
                          <div className="mt-2 flex items-center flex-wrap gap-1">
                            <span className="text-xs text-gray-500">Mentioned:</span>
                            {comment.mentions.map((mention, index) => (
                              <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                @{mention}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-xl mb-6">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No comments yet. Be the first to comment!</p>
              </div>
            )}

            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-4 shadow-sm border border-gray-100">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none transition-all duration-200 bg-white"
              />
              <div className="flex justify-between items-center mt-3">
                <span className="text-sm text-gray-500">
                  Press Enter to submit, Shift+Enter for new line
                </span>
                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Post Comment
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;