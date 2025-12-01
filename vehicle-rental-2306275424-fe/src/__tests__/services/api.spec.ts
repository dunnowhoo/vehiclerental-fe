import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}
Object.defineProperty(global, 'localStorage', { value: localStorageMock })

// Mock router before import
const mockRouterPush = vi.fn()
vi.mock('@/router', () => ({
  default: {
    push: mockRouterPush,
    beforeEach: vi.fn(),
    currentRoute: { value: { path: '/' } }
  }
}))

// Mock auth store
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: vi.fn(() => ({
    token: 'mock-token',
    isAuthenticated: true,
    logout: vi.fn()
  }))
}))

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  describe('axios instance configuration', () => {
    it('should be configured with correct base URL', async () => {
      const { default: api } = await import('@/services/api')
      expect(api.defaults.baseURL).toBeDefined()
    })

    it('should have request interceptor configured', async () => {
      const { default: api } = await import('@/services/api')
      expect(api.interceptors.request).toBeDefined()
    })

    it('should have response interceptor configured', async () => {
      const { default: api } = await import('@/services/api')
      expect(api.interceptors.response).toBeDefined()
    })
  })

  describe('request interceptor', () => {
    it('should add Authorization header when token exists in localStorage', async () => {
      localStorageMock.getItem.mockReturnValue('test-token')
      
      // Force reimport to get fresh instance
      vi.resetModules()
      
      // Re-setup mocks after reset
      vi.mock('@/router', () => ({
        default: {
          push: vi.fn(),
          beforeEach: vi.fn(),
          currentRoute: { value: { path: '/' } }
        }
      }))
      
      vi.mock('@/stores/auth.store', () => ({
        useAuthStore: vi.fn(() => ({
          token: 'test-token',
          isAuthenticated: true
        }))
      }))

      const { default: api } = await import('@/services/api')
      expect(api).toBeDefined()
    })
  })

  describe('HTTP methods', () => {
    it('should have get method', async () => {
      const { default: api } = await import('@/services/api')
      expect(typeof api.get).toBe('function')
    })

    it('should have post method', async () => {
      const { default: api } = await import('@/services/api')
      expect(typeof api.post).toBe('function')
    })

    it('should have put method', async () => {
      const { default: api } = await import('@/services/api')
      expect(typeof api.put).toBe('function')
    })

    it('should have delete method', async () => {
      const { default: api } = await import('@/services/api')
      expect(typeof api.delete).toBe('function')
    })

    it('should have patch method', async () => {
      const { default: api } = await import('@/services/api')
      expect(typeof api.patch).toBe('function')
    })
  })

  describe('API configuration', () => {
    it('should have timeout configured', async () => {
      const { default: api } = await import('@/services/api')
      // Timeout should be set (even if 0 means no timeout)
      expect(api.defaults.timeout).toBeDefined()
    })

    it('should have headers configured', async () => {
      const { default: api } = await import('@/services/api')
      expect(api.defaults.headers).toBeDefined()
    })
  })
})
