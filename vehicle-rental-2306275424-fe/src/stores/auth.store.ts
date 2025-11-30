import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { LoginRequest, UserInfo } from '@/interfaces/auth.interface';
import { login as loginApi, logout as logoutApi } from '@/services/auth.service';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'));

  // Safe parse userInfo from localStorage
  const getUserInfoFromStorage = (): UserInfo | null => {
    try {
      const stored = localStorage.getItem('userInfo');
      if (!stored || stored === 'undefined' || stored === 'null') {
        return null;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error parsing userInfo from localStorage:', error);
      localStorage.removeItem('userInfo');
      return null;
    }
  };

  const userInfo = ref<UserInfo | null>(getUserInfoFromStorage());

  // Debug: Log loaded user info
  console.log('Auth Store Initialized:', {
    hasToken: !!token.value,
    userInfo: userInfo.value,
    roles: userInfo.value?.roles
  });

  // Make isAuthenticated reactive using computed
  const isAuthenticated = computed(() => !!token.value && !!userInfo.value);

  const login = async (credentials: LoginRequest): Promise<void> => {
    try {
      const response = await loginApi(credentials);

      // Extract data from BaseResponse wrapper
      const loginData = response.data;

      console.log('Login API Response:', { loginData });

      // Ensure id is a string (handle if it comes as UUID object)
      const idStr = typeof loginData.id === 'string' ? loginData.id : String(loginData.id);

      // Normalize role to uppercase (but keep underscores to match backend)
      // Backend sends: "RENTAL_VENDOR", "TOUR_PACKAGE_VENDOR", etc.
      let normalizedRole = 'CUSTOMER'; // default role
      if (loginData.role) {
        const roleStr = String(loginData.role);
        // Just convert to uppercase, keep underscores
        normalizedRole = roleStr.toUpperCase();
      } else if (loginData.roles && Array.isArray(loginData.roles) && loginData.roles.length > 0) {
        const roleStr = String(loginData.roles[0]);
        normalizedRole = roleStr.toUpperCase();
      }

      console.log('🔄 Role normalization:', {
        originalRole: loginData.role,
        originalRoles: loginData.roles,
        normalizedRole
      });

      // Convert auth service response to userInfo format
      const convertedUserInfo: UserInfo = {
        id: idStr,
        userId: idStr,
        username: loginData.username,
        name: loginData.name,
        email: loginData.email,
        role: normalizedRole,
        roles: [normalizedRole] // Convert single role to array
      };

      console.log('Converted UserInfo:', convertedUserInfo);

      // Update reactive refs FIRST
      token.value = loginData.token;
      userInfo.value = convertedUserInfo;

      // Then persist to localStorage
      localStorage.setItem('token', loginData.token);
      localStorage.setItem('userInfo', JSON.stringify(convertedUserInfo));

      console.log('Login successful:', {
        username: convertedUserInfo.username,
        roles: convertedUserInfo.roles,
        isAuthenticatedAfterLogin: isAuthenticated.value
      });

      // Verify localStorage was written
      console.log('Verify localStorage:', {
        token: localStorage.getItem('token')?.substring(0, 20) + '...',
        userInfo: localStorage.getItem('userInfo')
      });
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      throw new Error(errorMessage);
    }
  };

  const logout = async (): Promise<void> => {
    // Only call logout API if we have a token
    if (token.value) {
      try {
        await logoutApi();
      } catch (error) {
        console.error('Logout API error (ignored):', error);
        // Ignore logout API errors, we'll clear local state anyway
      }
    }

    // Always clear state and localStorage
    token.value = null;
    userInfo.value = null;

    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
  };

  const hasRole = (role: string): boolean => {
    if (!userInfo.value || !userInfo.value.roles) {
      console.log('hasRole check failed:', { role, hasUserInfo: !!userInfo.value, roles: userInfo.value?.roles });
      return false;
    }
    const result = userInfo.value.roles.includes(role);
    console.log('hasRole check:', { role, userRoles: userInfo.value.roles, result });
    return result;
  };

  const isRole = (role: string): boolean => {
    return hasRole(role);
  };

  const isSuperAdmin = (): boolean => {
    return hasRole('SUPERADMIN');
  };

  const isRentalVendor = (): boolean => {
    return hasRole('RENTAL_VENDOR');
  };

  const isCustomer = (): boolean => {
    return hasRole('CUSTOMER');
  };

  // Restore auth state from localStorage
  const restoreFromLocalStorage = (): boolean => {
    const storedToken = localStorage.getItem('token');
    const storedUserInfo = getUserInfoFromStorage();

    console.log('restoreFromLocalStorage called:', {
      hasStoredToken: !!storedToken,
      tokenPreview: storedToken?.substring(0, 20) + '...',
      hasStoredUserInfo: !!storedUserInfo,
      storedUserInfo
    });

    if (storedToken && storedUserInfo) {
      console.log('Restoring auth state from localStorage');
      token.value = storedToken;
      userInfo.value = storedUserInfo;
      console.log('Auth state restored:', {
        hasToken: !!token.value,
        hasUserInfo: !!userInfo.value,
        isAuthenticated: isAuthenticated.value
      });
      return true;
    }

    console.warn('Failed to restore: missing token or userInfo');
    return false;
  };

  return {
    token,
    userInfo,
    isAuthenticated,
    login,
    logout,
    hasRole,
    isRole,
    isSuperAdmin,
    isRentalVendor,
    isCustomer,
    restoreFromLocalStorage,
  };
});
