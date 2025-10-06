import { STATUS_COLORS, PRIORITY_COLORS, PERMISSIONS } from './constants';

export const getStatusColor = (status) => STATUS_COLORS[status] || STATUS_COLORS['pending'];
export const getPriorityColor = (priority) => PRIORITY_COLORS[priority] || PRIORITY_COLORS['medium'];
export const getPermissions = (role) => PERMISSIONS[role] || PERMISSIONS.member;

export const formatTimeAgo = (timestamp) => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'just now';
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInHours < 48) return 'yesterday';
  return `${Math.floor(diffInHours / 24)}d ago`;
};