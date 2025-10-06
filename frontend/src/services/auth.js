import { authAPI } from './api';


const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
};

export const authService = {
  /**
   * Logs in a user and stores tokens securely.
   * @param {Object} credentials - { email, password }
   * @returns {Promise<Object>} - User profile
   */
  login: async (credentials) => {
    try {
      const response = await authAPI.post('/api/auth/token/', credentials);
      
      // Store tokens securely
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refresh);
      
      // Set Axios default authorization header
      authAPI.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
      
      // Fetch and return user profile
      return await authService.getProfile();
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Login failed';
      console.error('Login error:', errorMsg);
      throw new Error(errorMsg);
    }
  },

  /**
   * Logs out the user (clears tokens and server-side session).
   * @returns {Promise<void>}
   */
  logout: async () => {
    try {
      await authAPI.post('/api/auth/logout/');
    } catch (error) {
      console.warn('Logout API error (proceeding with client cleanup):', error);
    } finally {
      // Always clear client-side tokens
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      delete authAPI.defaults.headers.common['Authorization'];
    }
  },

  /**
   * Registers a new user.
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} - API response
   */
  register: async (userData) => {
    try {
      const response = await authAPI.post('/api/auth/register/', userData);
      return response.data;
    } catch (error) {
      const errorMsg = error.response?.data || 'Registration failed';
      console.error('Registration error:', errorMsg);
      throw new Error(errorMsg);
    }
  },

  /**
   * Fetches the user's profile.
   * @returns {Promise<Object>} - User profile
   */
  getProfile: async () => {
    try {
      const response = await authAPI.get('/api/users/me/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        // Attempt token refresh if unauthorized
        try {
          await authService.refreshToken();
          const retryResponse = await authAPI.get('/api/users/me/');
          return retryResponse.data;
        } catch (refreshError) {
          console.error('Profile fetch after refresh failed:', refreshError);
          throw new Error('Session expired. Please log in again.');
        }
      }
      throw error;
    }
  },

  /**
   * Refreshes the access token using the refresh token.
   * @returns {Promise<Object>} - New tokens
   */
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) throw new Error('No refresh token available');
      
      const response = await authAPI.post('/api/auth/token/refresh/', { refresh: refreshToken });
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
      authAPI.defaults.headers.common['Authorization'] = `Bearer ${response.data.access}`;
      return response.data;
    } catch (error) {
      console.error('Token refresh failed:', error);
      await authService.logout(); // Force logout if refresh fails
      throw new Error('Session expired. Please log in again.');
    }
  },

  /**
   * Checks if the user is authenticated.
   * @returns {boolean}
   */
  isAuthenticated: () => {
    return !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  /**
   * Initializes authentication (e.g., sets Axios headers from stored token).
   */
  initialize: () => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      authAPI.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },
};