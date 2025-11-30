import axios from 'axios';
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, LogoutResponse } from '@/interfaces/auth.interface';

// Auth service menggunakan external auth microservice (tidak pakai api instance karena baseURL berbeda)
const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || "http://2306275576-be.hafizmuh.site";

/**
 * Authenticates a user with the provided credentials.
 * @param credentials - The login credentials (username/email and password).
 * @returns Promise resolving to the login response containing the JWT token.
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  console.log('Auth Service - Calling login API:', { credentials: { username: credentials.username, email: credentials.email } });
  const response = await axios.post<LoginResponse>(`${AUTH_SERVICE_URL}/api/auth/login`, credentials);
  console.log('Auth Service - Login response:', response.data);
  return response.data; // Returns BaseResponse wrapper
};

/**
 * Registers a new user.
 * @param userData - The registration data.
 * @returns Promise resolving to the registration response.
 */
export const register = async (userData: RegisterRequest): Promise<RegisterResponse> => {
  const response = await axios.post<RegisterResponse>(`${AUTH_SERVICE_URL}/api/auth/register`, userData);
  return response.data; // Returns BaseResponse wrapper
};

/**
 * Logs out the current user.
 * @returns Promise resolving to the logout response.
 */
export const logout = async (): Promise<LogoutResponse> => {
  const token = localStorage.getItem('token');
  const response = await axios.post<LogoutResponse>(
    `${AUTH_SERVICE_URL}/api/auth/logout`,
    {},
    {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }
  );
  return response.data;
};

/**
 * Validates a JWT token.
 * @param token - The JWT token to validate.
 * @returns Promise resolving to true if valid, false otherwise.
 */
export const validateToken = async (token: string): Promise<boolean> => {
  try {
    const response = await axios.get(`${AUTH_SERVICE_URL}/api/auth/validate`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};
