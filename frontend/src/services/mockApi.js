import { INITIAL_PROJECTS, USER_ROLES } from '../utils/constants';

let mockProjects = [...INITIAL_PROJECTS];

export const mockUsers = {
  'admin@arsii.com': {
    id: 1,
    name: 'Admin User',
    email: 'admin@arsii.com',
    password: 'password123',
    role: USER_ROLES.ADMIN,
    avatar: 'AU',
    permissions: { canCreate: true, canViewAllProjects: true, canManageTeams: true }
  },
  'manager@arsiisfax.com': {
    id: 2,
    name: 'Manager User',
    email: 'manager@arsiisfax.com',
    password: 'manager123',
    role: USER_ROLES.MANAGER,
    avatar: 'MU',
    permissions: { canCreate: true, canViewAllProjects: true }
  },
  'lead@arsiisfax.com': {
    id: 3,
    name: 'Team Lead',
    email: 'lead@arsiisfax.com',
    password: 'lead123',
    role: USER_ROLES.TEAM_LEAD,
    avatar: 'TL',
    permissions: { canViewAllProjects: true }
  },
  'member@arsiisfax.com': {
    id: 4,
    name: 'Team Member',
    email: 'member@arsiisfax.com',
    password: 'member123',
    role: USER_ROLES.MEMBER,
    avatar: 'TM',
    permissions: {}
  }
};

// Unified API service (mock implementation)
export const apiService = {
  // Authentication
  login: async (credentials) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = Object.values(mockUsers).find(u =>
          u.email === credentials.email && u.password === credentials.password
        );

        if (user) {
          const { password, ...userWithoutPassword } = user;
          resolve({ data: { user: userWithoutPassword, token: `mock-token-${user.role}` } });
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 500);
    });
  },

  logout: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: { success: true } }), 300);
    });
  },

  getProfile: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: Object.values(mockUsers)[0] }), 500);
    });
  },

  // Projects
  getProjects: async () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ data: mockProjects }), 600);
    });
  },

  createProject: async (projectData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newProject = { 
          ...projectData, 
          id: Date.now(),
          tasks: projectData.tasks || [],
          progress: 0
        };
        mockProjects.push(newProject);
        resolve({ data: newProject });
      }, 800);
    });
  },

  updateProject: async (projectId, projectData) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = mockProjects.findIndex(p => p.id === projectId);
        if (index === -1) {
          reject(new Error('Project not found'));
          return;
        }
        mockProjects[index] = { ...mockProjects[index], ...projectData };
        resolve({ data: mockProjects[index] });
      }, 500);
    });
  },

  deleteProject: async (projectId) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = mockProjects.findIndex(p => p.id === projectId);
        if (index === -1) {
          reject(new Error('Project not found'));
          return;
        }
        mockProjects = mockProjects.filter(p => p.id !== projectId);
        resolve({ data: { success: true } });
      }, 500);
    });
  },

  // Dashboard
  getDashboardStats: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const stats = {
          totalProjects: mockProjects.length,
          activeTasks: mockProjects.reduce((total, project) =>
            total + (project.tasks?.filter(t => t.status !== 'completed').length || 0), 0
          ),
          completedProjects: mockProjects.filter(p => p.status === 'completed').length,
          teamMembers: Object.values(mockUsers).length,
          teamProductivity: 78
        };
        resolve({ data: stats });
      }, 500);
    });
  },
};
