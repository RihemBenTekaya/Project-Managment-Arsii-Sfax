import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../utils/constants';

const ProtectedRoute = ({ children, requiredRole, requiredPermission }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const role = user?.role;

  if (requiredRole && role !== requiredRole) return <Navigate to="/unauthorized" replace />;

  if (requiredPermission) {
    const rolePermissions = PERMISSIONS[role] || {};
    if (!rolePermissions[requiredPermission]) return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
