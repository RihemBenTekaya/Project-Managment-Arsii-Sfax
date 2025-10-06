import axios from 'axios';

// Configuration de base
const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});

// Fonction pour rafraîchir le token
const refreshToken = async () => {
  try {
    const response = await axios.post(`${process.env.REACT_APP_API_URL}/auth/refresh`, {}, {
      withCredentials: true
    });
    localStorage.setItem('token', response.data.accessToken);
    return response.data.accessToken;
  } catch (error) {
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw error;
  }
};

// Intercepteur pour les requêtes
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour les réponses
apiClient.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const newToken = await refreshToken();
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(originalRequest);
    }
    return Promise.reject(error);
  }
);

// API modules
export const authAPI = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  logout: () => apiClient.post('/auth/logout'),
  getProfile: () => apiClient.get('/auth/profile')
};

export const dashboardAPI = {
  getStats: () => apiClient.get('/dashboard/stats'),
  getActivity: () => apiClient.get('/dashboard/activity'),
  getChartsData: () => apiClient.get('/dashboard/charts')
};

export const projectsAPI = {
  getAll: () => apiClient.get('/projects'),
  create: (projectData) => apiClient.post('/projects', projectData),
  getById: (id) => apiClient.get(`/projects/${id}`),
  update: (id, projectData) => apiClient.put(`/projects/${id}`, projectData),
  delete: (id) => apiClient.delete(`/projects/${id}`)
};

export const tasksAPI = {
  getByProject: (projectId) => apiClient.get(`/tasks?project=${projectId}`),
  create: (taskData) => apiClient.post('/tasks', taskData),
  updateStatus: (id, status) => apiClient.patch(`/tasks/${id}/status`, { status }),
  delete: (id) => apiClient.delete(`/tasks/${id}`)
};

// Fonction utilitaire pour le dashboard
export const fetchDashboardData = async () => {
  try {
    const [stats, activity, charts] = await Promise.all([
      dashboardAPI.getStats(),
      dashboardAPI.getActivity(),
      dashboardAPI.getChartsData()
    ]);
    return {
      stats: stats.data,
      activity: activity.data,
      charts: charts.data
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};