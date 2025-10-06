import React from 'react';
import { User, MessageSquare, Clock, Activity, Target, Bell, Trash2 } from 'lucide-react';
import { formatTimeAgo } from '../../utils/helpers';

const NotificationItem = ({ notification, onMarkAsRead, onDelete }) => {
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'mention': return <User className="w-4 h-4 text-green-600" />;
      case 'comment': return <MessageSquare className="w-4 h-4 text-blue-600" />;
      case 'deadline': return <Clock className="w-4 h-4 text-red-600" />;
      case 'status': return <Activity className="w-4 h-4 text-purple-600" />;
      case 'assignment': return <Target className="w-4 h-4 text-orange-600" />;
      default: return <Bell className="w-4 h-4 text-gray-600" />;
    }
  };

  const getNotificationColor = (type, read) => {
    if (read) return 'bg-white border-gray-200';
    switch (type) {
      case 'mention': return 'bg-green-50 border-green-200';
      case 'comment': return 'bg-blue-50 border-blue-200';
      case 'deadline': return 'bg-red-50 border-red-200';
      case 'status': return 'bg-purple-50 border-purple-200';
      case 'assignment': return 'bg-orange-50 border-orange-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div
      className={`p-4 hover:bg-gray-50 cursor-pointer border-l-4 ${getNotificationColor(notification.type, notification.read)}`}
      onClick={() => onMarkAsRead(notification.id)}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-1">
          {getNotificationIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className={`text-sm font-medium ${!notification.read ? 'text-gray-900' : 'text-gray-600'}`}>
              {notification.title}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(notification.id);
              }}
              className="text-gray-400 hover:text-red-500"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {notification.message}
          </p>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-gray-500">
              {notification.project} {notification.task && `• ${notification.task}`}
            </p>
            <p className="text-xs text-gray-500">
              {formatTimeAgo(notification.timestamp)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;