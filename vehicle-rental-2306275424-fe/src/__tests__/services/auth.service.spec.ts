import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import { login, register, logout, validateToken } from '@/services/auth.service'

// Mock axios
vi.mock('axios')
const mockedAxios = vi.mocked(axios, true)

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null)
  })

  describe('login()', () => {
    it('should call login API with credentials and return data', async () => {
      const mockLoginResponse = {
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

      mockedAxios.post.mockResolvedValue({ data: mockLoginResponse })

      const result = await login({ username: 'testuser', password: 'password123' })

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/login'),
        { username: 'testuser', password: 'password123' }
      )
      expect(result).toEqual(mockLoginResponse)
    })

    it('should handle login with email', async () => {
      const mockLoginResponse = {
        status: 200,
        message: 'Login successful',
        data: {
          id: '123',
          username: 'testuser',
          email: 'test@example.com',
          role: 'CUSTOMER',
          token: 'jwt-token'
        }
      }

      mockedAxios.post.mockResolvedValue({ data: mockLoginResponse })

      await login({ email: 'test@example.com', password: 'password123' })

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/login'),
        { email: 'test@example.com', password: 'password123' }
      )
    })

    it('should throw error on login failure', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Invalid credentials'))

      await expect(login({ username: 'wrong', password: 'wrong' }))
        .rejects.toThrow('Invalid credentials')
    })
  })

  describe('register()', () => {
    it('should call register API with user data', async () => {
      const mockRegisterResponse = {
        status: 201,
        message: 'Registration successful',
        data: {
          id: '456',
          username: 'newuser',
          name: 'New User',
          email: 'new@example.com',
          role: 'CUSTOMER',
          token: 'jwt-token-new'
        }
      }

      const registerData = {
        username: 'newuser',
        password: 'password123',
        name: 'New User',
        email: 'new@example.com',
        role: 'CUSTOMER'
      }

      mockedAxios.post.mockResolvedValue({ data: mockRegisterResponse })

      const result = await register(registerData)

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/register'),
        registerData
      )
      expect(result).toEqual(mockRegisterResponse)
    })

    it('should throw error on registration failure', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Username already exists'))

      await expect(register({
        username: 'existinguser',
        password: 'password123',
        name: 'Existing User',
        email: 'existing@example.com',
        role: 'CUSTOMER'
      })).rejects.toThrow('Username already exists')
    })
  })

  describe('logout()', () => {
    it('should call logout API with token in header', async () => {
      const mockToken = 'existing-token'
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(mockToken)

      const mockLogoutResponse = { status: 200, message: 'Logged out successfully' }
      mockedAxios.post.mockResolvedValue({ data: mockLogoutResponse })

      const result = await logout()

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/logout'),
        {},
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockToken}`
          })
        })
      )
      expect(result).toEqual(mockLogoutResponse)
    })

    it('should call logout with empty headers if no token', async () => {
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null)

      mockedAxios.post.mockResolvedValue({ data: { message: 'Logged out' } })

      await logout()

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/logout'),
        {},
        expect.objectContaining({
          headers: {}
        })
      )
    })
  })

  describe('validateToken()', () => {
    it('should return true for valid token', async () => {
      mockedAxios.get.mockResolvedValue({ status: 200 })

      const result = await validateToken('valid-token')

      expect(result).toBe(true)
      expect(mockedAxios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/auth/validate'),
        expect.objectContaining({
          headers: { Authorization: 'Bearer valid-token' }
        })
      )
    })

    it('should return false for invalid token', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Unauthorized'))

      const result = await validateToken('invalid-token')

      expect(result).toBe(false)
    })

    it('should return false on network error', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Network Error'))

      const result = await validateToken('some-token')

      expect(result).toBe(false)
    })
  })
})
