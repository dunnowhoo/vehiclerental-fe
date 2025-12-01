import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth.store'
import * as authService from '@/services/auth.service'

// Mock auth service
vi.mock('@/services/auth.service', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
  validateToken: vi.fn(),
}))

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    
    // Reset localStorage mock
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {})
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {})
  })

  describe('Initial State', () => {
    it('should initialize with null token when localStorage is empty', () => {
      const store = useAuthStore()
      expect(store.token).toBeNull()
      expect(store.userInfo).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })

    it('should restore token from localStorage if exists', () => {
      const mockToken = 'mock-jwt-token'
      const mockUserInfo = {
        id: '123',
        userId: '123',
        username: 'testuser',
        name: 'Test User',
        email: 'test@example.com',
        role: 'CUSTOMER',
        roles: ['CUSTOMER']
      }
      
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'token') return mockToken
        if (key === 'userInfo') return JSON.stringify(mockUserInfo)
        return null
      })

      const store = useAuthStore()
      expect(store.token).toBe(mockToken)
      expect(store.userInfo).toEqual(mockUserInfo)
      expect(store.isAuthenticated).toBe(true)
    })
  })

  describe('login()', () => {
    it('should login successfully and store token', async () => {
      const mockResponse = {
        status: 200,
        message: 'Login successful',
        timestamp: new Date().toISOString(),
        data: {
          id: '123',
          username: 'testuser',
          name: 'Test User',
          email: 'test@example.com',
          role: 'CUSTOMER',
          token: 'jwt-token-123'
        }
      }

      vi.mocked(authService.login).mockResolvedValue(mockResponse)

      const store = useAuthStore()
      await store.login({ username: 'testuser', password: 'password123' })

      expect(authService.login).toHaveBeenCalledWith({ username: 'testuser', password: 'password123' })
      expect(store.token).toBe('jwt-token-123')
      expect(store.userInfo?.username).toBe('testuser')
      expect(store.userInfo?.role).toBe('CUSTOMER')
      expect(store.isAuthenticated).toBe(true)
    })

    it('should normalize role to uppercase', async () => {
      const mockResponse = {
        status: 200,
        message: 'Login successful',
        timestamp: new Date().toISOString(),
        data: {
          id: '123',
          username: 'admin',
          name: 'Admin User',
          email: 'admin@example.com',
          role: 'superadmin',
          token: 'jwt-token-admin'
        }
      }

      vi.mocked(authService.login).mockResolvedValue(mockResponse)

      const store = useAuthStore()
      await store.login({ username: 'admin', password: 'adminpass' })

      expect(store.userInfo?.role).toBe('SUPERADMIN')
      expect(store.userInfo?.roles).toContain('SUPERADMIN')
    })

    it('should handle login failure', async () => {
      const mockError = {
        response: {
          data: {
            message: 'Invalid credentials'
          }
        }
      }

      vi.mocked(authService.login).mockRejectedValue(mockError)

      const store = useAuthStore()
      
      await expect(store.login({ username: 'wrong', password: 'wrong' }))
        .rejects
        .toThrow('Invalid credentials')
    })

    it('should handle roles array from response', async () => {
      const mockResponse = {
        status: 200,
        message: 'Login successful',
        timestamp: new Date().toISOString(),
        data: {
          id: '456',
          username: 'vendor',
          name: 'Vendor User',
          email: 'vendor@example.com',
          roles: ['rental_vendor'],
          token: 'jwt-token-vendor'
        }
      }

      vi.mocked(authService.login).mockResolvedValue(mockResponse as any)

      const store = useAuthStore()
      await store.login({ username: 'vendor', password: 'vendorpass' })

      expect(store.userInfo?.role).toBe('RENTAL_VENDOR')
    })
  })

  describe('logout()', () => {
    it('should clear token and userInfo on logout', async () => {
      // Setup initial authenticated state
      const store = useAuthStore()
      store.token = 'existing-token'
      store.userInfo = {
        id: '123',
        userId: '123',
        username: 'testuser',
        name: 'Test User',
        email: 'test@example.com',
        role: 'CUSTOMER',
        roles: ['CUSTOMER']
      }

      vi.mocked(authService.logout).mockResolvedValue({ message: 'Logged out' })

      await store.logout()

      expect(store.token).toBeNull()
      expect(store.userInfo).toBeNull()
      expect(store.isAuthenticated).toBe(false)
    })

    it('should clear state even if logout API fails', async () => {
      const store = useAuthStore()
      store.token = 'existing-token'
      store.userInfo = {
        id: '123',
        userId: '123',
        username: 'testuser',
        name: 'Test User',
        email: 'test@example.com',
        role: 'CUSTOMER',
        roles: ['CUSTOMER']
      }

      vi.mocked(authService.logout).mockRejectedValue(new Error('Network error'))

      await store.logout()

      expect(store.token).toBeNull()
      expect(store.userInfo).toBeNull()
    })
  })

  describe('Role Checking Methods', () => {
    let store: ReturnType<typeof useAuthStore>

    beforeEach(() => {
      store = useAuthStore()
    })

    it('hasRole() should return true if user has the role', () => {
      store.userInfo = {
        id: '123',
        userId: '123',
        username: 'admin',
        name: 'Admin',
        email: 'admin@example.com',
        role: 'SUPERADMIN',
        roles: ['SUPERADMIN']
      }

      expect(store.hasRole('SUPERADMIN')).toBe(true)
      expect(store.hasRole('CUSTOMER')).toBe(false)
    })

    it('hasRole() should return false if userInfo is null', () => {
      store.userInfo = null
      expect(store.hasRole('CUSTOMER')).toBe(false)
    })

    it('isSuperAdmin() should return true for SUPERADMIN role', () => {
      store.userInfo = {
        id: '123',
        userId: '123',
        username: 'admin',
        name: 'Admin',
        email: 'admin@example.com',
        role: 'SUPERADMIN',
        roles: ['SUPERADMIN']
      }

      expect(store.isSuperAdmin()).toBe(true)
      expect(store.isRentalVendor()).toBe(false)
      expect(store.isCustomer()).toBe(false)
    })

    it('isRentalVendor() should return true for RENTAL_VENDOR role', () => {
      store.userInfo = {
        id: '456',
        userId: '456',
        username: 'vendor',
        name: 'Vendor',
        email: 'vendor@example.com',
        role: 'RENTAL_VENDOR',
        roles: ['RENTAL_VENDOR']
      }

      expect(store.isSuperAdmin()).toBe(false)
      expect(store.isRentalVendor()).toBe(true)
      expect(store.isCustomer()).toBe(false)
    })

    it('isCustomer() should return true for CUSTOMER role', () => {
      store.userInfo = {
        id: '789',
        userId: '789',
        username: 'customer',
        name: 'Customer',
        email: 'customer@example.com',
        role: 'CUSTOMER',
        roles: ['CUSTOMER']
      }

      expect(store.isSuperAdmin()).toBe(false)
      expect(store.isRentalVendor()).toBe(false)
      expect(store.isCustomer()).toBe(true)
    })
  })

  describe('restoreFromLocalStorage()', () => {
    it('should restore auth state from localStorage', () => {
      const mockToken = 'stored-token'
      const mockUserInfo = {
        id: '123',
        userId: '123',
        username: 'storeduser',
        name: 'Stored User',
        email: 'stored@example.com',
        role: 'CUSTOMER',
        roles: ['CUSTOMER']
      }

      vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'token') return mockToken
        if (key === 'userInfo') return JSON.stringify(mockUserInfo)
        return null
      })

      const store = useAuthStore()
      const result = store.restoreFromLocalStorage()

      expect(result).toBe(true)
      expect(store.token).toBe(mockToken)
      expect(store.userInfo).toEqual(mockUserInfo)
    })

    it('should return false if no token in localStorage', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null)

      const store = useAuthStore()
      const result = store.restoreFromLocalStorage()

      expect(result).toBe(false)
    })

    it('should handle invalid JSON in localStorage', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (key === 'token') return 'valid-token'
        if (key === 'userInfo') return 'invalid-json'
        return null
      })

      const store = useAuthStore()
      const result = store.restoreFromLocalStorage()

      expect(result).toBe(false)
    })
  })
})
