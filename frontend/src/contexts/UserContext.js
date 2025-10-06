import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { USER_ROLES, PERMISSIONS } from '../utils/constants';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]); 
  const [projects, setProjects] = useState([]); 
  const [loading, setLoading] = useState(true);

  // Load data from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('currentUser');
    const projectData = localStorage.getItem('projects');
    const usersData = localStorage.getItem('users');
    
    if (userData) setCurrentUser(JSON.parse(userData));
    if (projectData) setProjects(JSON.parse(projectData));
    if (usersData) setUsers(JSON.parse(usersData));
    
    setLoading(false);
  }, []);

  // Save data to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  // Fetch users from localStorage or create dummy data
  const fetchUsers = useCallback(() => {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      
      const dummyUsers = [
        { id: 1, name: 'Alice', email: 'alice@example.com', role: 'ADMIN', status: 'active' },
        { id: 2, name: 'Bob', email: 'bob@example.com', role: 'MANAGER', status: 'active' },
        { id: 3, name: 'Charlie', email: 'charlie@example.com', role: 'TEAM_LEAD', status: 'active' },
        { id: 4, name: 'Dave', email: 'dave@example.com', role: 'MEMBER', status: 'active' },
      ];
      setUsers(dummyUsers);
      localStorage.setItem('users', JSON.stringify(dummyUsers));
    }
  }, []);

  // Add a new user
  const addUser = useCallback((userData) => {
    const newUser = {
      id: Date.now(), // Simple ID generation
      name: userData.name,
      email: userData.email,
      role: userData.role || 'MEMBER',
      status: 'active',
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.id || null
    };
    
    setUsers(prev => [...prev, newUser]);
    return newUser;
  }, [currentUser]);

  // Update a user by ID
  const updateUser = useCallback((id, updatedData) => {
    setUsers((prev) =>
      prev.map((u) => 
        u.id === id ? { 
          ...u, 
          ...updatedData, 
          updatedAt: new Date().toISOString() 
        } : u
      )
    );
  }, []);

  // Delete a user by ID
  const deleteUser = useCallback((id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  // Get user by ID
  const getUserById = useCallback((id) => {
    return users.find(user => user.id === id);
  }, [users]);

  // Project management functions
  const addProject = useCallback((projectData) => {
    const newProject = {
      id: Date.now(), // Simple ID generation
      name: projectData.name,
      description: projectData.description || '',
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.id || null
    };
    setProjects(prev => [...prev, newProject]);
    return newProject;
  }, [currentUser]);

  const updateProject = useCallback((id, updatedData) => {
    setProjects(prev => 
      prev.map(project => 
        project.id === id ? { ...project, ...updatedData } : project
      )
    );
  }, []);

  const deleteProject = useCallback((id) => {
    setProjects(prev => prev.filter(project => project.id !== id));
  }, []);

  const getProjectById = useCallback((id) => {
    return projects.find(project => project.id === id);
  }, [projects]);

  // Login & Logout functions
  const login = useCallback((userData) => {
    setCurrentUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  }, []);

  // Check permissions for current user
  const hasPermission = useCallback(
    (permission) => {
      if (!currentUser) return false;
      return PERMISSIONS[currentUser.role]?.[permission] || false;
    },
    [currentUser]
  );

  // Check if user can manage projects
  const canManageProjects = useCallback(() => {
    if (!currentUser) return false;
    return currentUser.role === USER_ROLES.ADMIN || currentUser.role === USER_ROLES.MANAGER;
  }, [currentUser]);

  // Check if user can manage users (admin only)
  const canManageUsers = useCallback(() => {
    if (!currentUser) return false;
    return currentUser.role === USER_ROLES.ADMIN;
  }, [currentUser]);

  return (
    <UserContext.Provider
      value={{
        // User data
        currentUser,
        users,
        projects,
        loading,
        
        // User management functions
        fetchUsers,
        addUser, // ✅ Now included!
        updateUser,
        deleteUser,
        getUserById,
        
        // Project management functions
        addProject,
        updateProject,
        deleteProject,
        getProjectById,
        
        // Auth functions
        login,
        logout,
        
        // Permission functions
        hasPermission,
        canManageProjects,
        canManageUsers,
        
        // Role checkers
        isAdmin: currentUser?.role === USER_ROLES.ADMIN,
        isManager: currentUser?.role === USER_ROLES.MANAGER,
        isTeamLead: currentUser?.role === USER_ROLES.TEAM_LEAD,
        isMember: currentUser?.role === USER_ROLES.MEMBER,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};