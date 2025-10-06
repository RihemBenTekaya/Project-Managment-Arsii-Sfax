// =============================
// COLORS
// =============================
export const STATUS_COLORS = {
  'completed': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  'in-progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  'planning': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  'on-hold': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  'pending': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  'review': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
};

export const PRIORITY_COLORS = {
  'high': 'text-red-600 dark:text-red-400',
  'medium': 'text-yellow-600 dark:text-yellow-400',
  'low': 'text-green-600 dark:text-green-400',
  'urgent': 'text-red-700 dark:text-red-300'
};

// =============================
// ROLES
// =============================
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager', 
  TEAM_LEAD: 'team_lead',
  MEMBER: 'member'
};

// =============================
// DEFAULT PERMISSIONS TEMPLATE
// =============================
export const DEFAULT_PERMISSIONS = {
  // DASHBOARD
  canViewDashboard: false,
  
  // USERS
  canManageUsers: false,
  canViewUsers: false,
  
  // TEAMS
  canManageTeams: false,
  canViewTeams: false,
  
  // PROJECTS
  canManageProjects: false,
  canViewAllProjects: false,
  canViewAssignedProjects: false,
  canCreateProject: false,
  canEditProject: false,
  canEditAssignedProjects: false,
  canDeleteProject: false,
  
  // TASKS
  canManageTasks: false,
  canViewAllTasks: false,
  canViewTeamTasks: false,
  canViewMyTasks: false,
  canAssignTasks: false,
  canUpdateTaskStatus: false,
  canUpdateMyTaskStatus: false,
  
  // SETTINGS
  canManageSettings: false,
  
  // SYSTEM
  canViewAllData: false,
  canExportData: false
};

// =============================
// ROLE-BASED PERMISSIONS
// =============================
export const PERMISSIONS = {
  [USER_ROLES.ADMIN]: {
    ...DEFAULT_PERMISSIONS,
    // DASHBOARD
    canViewDashboard: true,
    
    // USERS
    canManageUsers: true,
    canViewUsers: true,
    
    // TEAMS
    canManageTeams: true,
    canViewTeams: true,
    
    // PROJECTS
    canManageProjects: true,
    canViewAllProjects: true,
    canCreateProject: true,
    canEditProject: true,
    canDeleteProject: true,
    
    // TASKS
    canManageTasks: true,
    canViewAllTasks: true,
    canAssignTasks: true,
    
    // SETTINGS
    canManageSettings: true,
    
    // SYSTEM
    canViewAllData: true,
    canExportData: true
  },

  [USER_ROLES.MANAGER]: {
    ...DEFAULT_PERMISSIONS,
    // DASHBOARD
    canViewDashboard: true,
    
    // TEAMS
    canManageTeams: true,
    canViewTeams: true,
    
    // PROJECTS
    canManageProjects: true,
    canViewAllProjects: true,
    canCreateProject: true,
    canEditProject: true,
    canDeleteProject: true,   
    
    // TASKS
    canViewTeamTasks: true,
    canAssignTasks: true
  },

  [USER_ROLES.TEAM_LEAD]: {
    ...DEFAULT_PERMISSIONS,
    // DASHBOARD
    canViewDashboard: true,
    
    // PROJECTS (assigned only)
    canViewAssignedProjects: true,
    canEditAssignedProjects: true,
    
    // TASKS
    canViewTeamTasks: true,
    canAssignTasks: true,
    canUpdateTaskStatus: true
  },

  [USER_ROLES.MEMBER]: {
    ...DEFAULT_PERMISSIONS,
    // DASHBOARD
    canViewDashboard: true,
    
    // PROJECTS (assigned only)
    canViewAssignedProjects: true,
    
    // TASKS (own tasks only)
    canViewMyTasks: true,
    canUpdateMyTaskStatus: true
  }
};

// =============================
// PERMISSION CHECK HELPER
// =============================
export const hasPermission = (user, permission) => {
  if (!user || !user.role) return false;

  // Handle multiple permission keys
  if (Array.isArray(permission)) {
    return permission.some(perm => PERMISSIONS[user.role]?.[perm]);
  }

  return PERMISSIONS[user.role]?.[permission] || false;
};

// =============================
// ROLE ROUTES
// =============================
export const ROLE_ROUTES = {
  [USER_ROLES.ADMIN]: '/dashboard',
  [USER_ROLES.MANAGER]: '/dashboard',
  [USER_ROLES.TEAM_LEAD]: '/dashboard',
  [USER_ROLES.MEMBER]: '/dashboard',
  'default': '/dashboard'
};

export const getRouteForRole = (role) => {
  return ROLE_ROUTES[role] || ROLE_ROUTES.default;
};

// =============================
// MENU ITEMS
// =============================
export const MENU_ITEMS = {
  DASHBOARD: 'canViewDashboard',
  USERS: 'canManageUsers',
  TEAMS: 'canManageTeams',
  PROJECTS: ['canViewAllProjects', 'canViewAssignedProjects'],
  TASKS: ['canViewAllTasks', 'canViewTeamTasks', 'canViewMyTasks'],
  SETTINGS: 'canManageSettings'
};

// =============================
// TASK STATUS & PRIORITY
// =============================
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  REVIEW: 'review',
  COMPLETED: 'completed',
  ON_HOLD: 'on-hold'
};

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

// =============================
// OPTIONS
// =============================
export const STATUS_OPTIONS = [
  { value: TASK_STATUS.PENDING, label: 'En attente', color: STATUS_COLORS.pending },
  { value: TASK_STATUS.IN_PROGRESS, label: 'En cours', color: STATUS_COLORS['in-progress'] },
  { value: TASK_STATUS.REVIEW, label: 'En revue', color: STATUS_COLORS.review },
  { value: TASK_STATUS.COMPLETED, label: 'Terminé', color: STATUS_COLORS.completed },
  { value: TASK_STATUS.ON_HOLD, label: 'En pause', color: STATUS_COLORS['on-hold'] }
];

export const PRIORITY_OPTIONS = [
  { value: TASK_PRIORITY.LOW, label: 'Basse', color: PRIORITY_COLORS.low },
  { value: TASK_PRIORITY.MEDIUM, label: 'Moyenne', color: PRIORITY_COLORS.medium },
  { value: TASK_PRIORITY.HIGH, label: 'Haute', color: PRIORITY_COLORS.high },
  { value: TASK_PRIORITY.URGENT, label: 'Urgente', color: PRIORITY_COLORS.urgent }
];

// =============================
// ROLE OPTIONS
// =============================
export const ROLE_OPTIONS = [
  { value: USER_ROLES.ADMIN, label: 'Administrateur' },
  { value: USER_ROLES.MANAGER, label: 'Manager' },
  { value: USER_ROLES.TEAM_LEAD, label: 'Chef d\'équipe' },
  { value: USER_ROLES.MEMBER, label: 'Membre' }
];

// =============================
// INITIAL PROJECTS (DUMMY DATA)
// =============================
export const INITIAL_PROJECTS = [
  {
    id: 1,
    title: 'ARSII Security Dashboard',
    description: 'Develop comprehensive security monitoring dashboard for SOC team',
    status: 'in-progress',
    priority: 'high',
    startDate: '2025-01-15',
    dueDate: '2025-03-15',
    progress: 65,
    teamLead: 'Ahmed Ben Salem',
    team: ['Mohamed Triki', 'Fatma Hadj Ali', 'Youssef Ben Salah'],
    tasks: [
      { 
        id: 1, 
        title: 'UI/UX Design', 
        assignee: 'Fatma Hadj Ali', 
        status: 'completed', 
        dueDate: '2025-02-01',
        comments: [
          {
            id: 1,
            author: 'Ahmed Ben Salem',
            avatar: 'AB',
            message: 'Great work on the mockups! The color scheme looks perfect for our security theme.',
            timestamp: '2025-01-20T10:30:00Z',
            mentions: []
          }
        ]
      }
    ]
  }
];

// =============================
// VALUE EXPORTS
// =============================
export const USER_ROLE_VALUES = Object.values(USER_ROLES);
export const TASK_STATUS_VALUES = Object.values(TASK_STATUS);
export const TASK_PRIORITY_VALUES = Object.values(TASK_PRIORITY);
