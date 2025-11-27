import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import router from '@/router';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token to all requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const authStore = useAuthStore();
    
    console.log('Request interceptor - Initial state:', {
      url: config.url,
      hasTokenInStore: !!authStore.token,
      isAuthenticated: authStore.isAuthenticated
    });
    
    // If no token in store, try to restore from localStorage
    if (!authStore.token) {
      console.log('No token in store, attempting to restore from localStorage');
      const restored = authStore.restoreFromLocalStorage();
      console.log('Restore result:', restored);
    }
    
    // Get token after potential restoration
    const token = authStore.token;
    
    console.log('API Request:', {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      isAuthenticated: authStore.isAuthenticated,
      tokenPreview: token ? token.substring(0, 50) + '...' : 'NO TOKEN',
      tokenLength: token?.length || 0,
      userInfo: authStore.userInfo,
      fullToken: token // ADD THIS to see full token in console
    });
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Authorization header set:', config.headers.Authorization);
      console.log('Full Authorization value:', `Bearer ${token}`); // Verify exact value
    } else {
      console.warn('No token available for request!');
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle 401 unauthorized and 403 forbidden errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message
    });
    
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - NOT auto-logging out to prevent race condition');
      const authStore = useAuthStore();
      const currentPath = router.currentRoute.value.path;
      
      // Check if token exists in localStorage
      const tokenInStorage = localStorage.getItem('token');
      
      console.log('401 Error Analysis:', {
        hasTokenInStorage: !!tokenInStorage,
        hasTokenInStore: !!authStore.token,
        isAuthenticated: authStore.isAuthenticated,
        currentPath,
        url: error.config?.url
      });
      
      // DO NOT auto-logout here to prevent race condition
      // Let the component handle 401 errors
      // If truly unauthenticated, router guard will redirect to login
    } else if (error.response?.status === 403) {
      // Access denied - show error message from backend
      const errorMessage = error.response?.data?.message || 'You do not have permission to access this resource.';
      console.error('Access Denied:', errorMessage);
      
      // Don't redirect here, let the component handle the error
      // Component can show error message or navigate as needed
    }
    
    return Promise.reject(error);
  }
);

export default api;
