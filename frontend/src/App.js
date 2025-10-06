import './index.css';
import './App.css';
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserProvider } from './contexts/UserContext';
import { ProjectProvider } from './contexts/ProjectContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Admininterface from "./components/Admininterface";
import ProjectsLayout from './components/projects/index';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Unauthorized from './components/Unauthorized';
import { USER_ROLES } from './utils/constants';
import MainLayout from './layouts/MainLayout';
import TasksLayout from './components/TasksLayout';
import Profile from './pages/Profile';
import TeamsLayout from './layouts/TeamsLayout';
import SettingsLayout from './layouts/SettingsLayout';
import UsersPage from './pages/UsersPage';

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Login */}
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />

      {/* Unauthorized */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected with MainLayout */}
      <Route path="/*" element={<MainLayout />}>
        {/* Dashboard */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="admin/*"
          element={
            <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
              <Admininterface />
            </ProtectedRoute>
          }
        />

        {/* Projects (fixed) */}
        <Route
          path="projects/*"
          element={
            <ProtectedRoute>
              <ProjectsLayout />
            </ProtectedRoute>
          }
        />

        {/* Tasks */}
        <Route
          path="tasks/*"
          element={
            <ProtectedRoute>
              <TasksLayout />
            </ProtectedRoute>
          }
        />

        {/* Teams */}
        <Route
          path="teams/*"
          element={
            <ProtectedRoute requiredPermission="canManageTeams">
              <TeamsLayout />
            </ProtectedRoute>
          }
        />

        {/* Users */}
        <Route
          path="users/*"
          element={
            <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        {/* Settings */}
        <Route
          path="settings/*"
          element={
            <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
              <SettingsLayout />
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Global fallback */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <ProjectProvider>
          <AppRoutes />
        </ProjectProvider>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;
