import { useState, useMemo, useCallback } from 'react';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'mention',
      title: 'You were mentioned in a comment',
      message: '@Sarah Johnson can you review the authentication endpoints?',
      project: 'ARSII Security Dashboard',
      task: 'Backend API Development',
      author: 'Ahmed Ben Salem',
      timestamp: '2025-02-13T10:30:00Z',
      read: false,
      avatar: 'AB'
    }
  ]);

  const unreadCount = useMemo(() => 
    notifications.filter(n => !n.read).length, 
    [notifications]
  );

  const markAsRead = useCallback((notificationId) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  const deleteNotification = useCallback((notificationId) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
};