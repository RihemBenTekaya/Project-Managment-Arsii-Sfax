import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/mockApi';

const ProjectContext = createContext();

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await apiService.getProjects(); 
      setProjects(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (projectData) => {
    try {
      const response = await apiService.createProject(projectData);
      setProjects(prev => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // FONCTION UPDATE AJOUTÉE
  const updateProject = async (projectId, projectData) => {
    try {
      const response = await apiService.updateProject(projectId, projectData);
      setProjects(prev => prev.map(project => 
        project.id === projectId ? response.data : project
      ));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // FONCTION DELETE AJOUTÉE
  const deleteProject = async (projectId) => {
    try {
      await apiService.deleteProject(projectId);
      setProjects(prev => prev.filter(project => project.id !== projectId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    projects,
    loading,
    error,
    createProject,
    updateProject, 
    deleteProject, 
    refreshProjects: loadProjects
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};