import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLoyaltyStore } from '@/stores/loyalty.store'
import * as loyaltyService from '@/services/loyalty.service'

// Mock loyalty service
vi.mock('@/services/loyalty.service', () => ({
  getAllCoupons: vi.fn(),
  getCouponById: vi.fn(),
  createCoupon: vi.fn(),
  updateCoupon: vi.fn(),
  getPurchasedCoupons: vi.fn(),
  getCustomerLoyaltyPoints: vi.fn(),
  purchaseCoupon: vi.fn(),
}))

describe('Loyalty Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with empty arrays and null values', () => {
      const store = useLoyaltyStore()
      
      expect(store.coupons).toEqual([])
      expect(store.purchasedCoupons).toEqual([])
      expect(store.loyaltyPoints).toBeNull()
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('fetchAllCoupons()', () => {
    it('should fetch and store coupons successfully', async () => {
      const mockCoupons = [
        { id: '1', name: 'Coupon 1', description: 'Desc 1', points: 100, percentOff: 10 },
        { id: '2', name: 'Coupon 2', description: 'Desc 2', points: 200, percentOff: 20 },
      ]

      vi.mocked(loyaltyService.getAllCoupons).mockResolvedValue(mockCoupons)

      const store = useLoyaltyStore()
      await store.fetchAllCoupons()

      expect(loyaltyService.getAllCoupons).toHaveBeenCalled()
      expect(store.coupons).toEqual(mockCoupons)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })

    it('should handle fetch error', async () => {
      const mockError = {
        response: {
          data: { message: 'Failed to fetch coupons' }
        }
      }

      vi.mocked(loyaltyService.getAllCoupons).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      await store.fetchAllCoupons()

      expect(store.coupons).toEqual([])
      expect(store.error).toBe('Failed to fetch coupons')
      expect(store.loading).toBe(false)
    })

    it('should set error message for 401 unauthorized', async () => {
      const mockError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      }

      vi.mocked(loyaltyService.getAllCoupons).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      await store.fetchAllCoupons()

      expect(store.error).toBe('Please login to view coupons')
    })
  })

  describe('fetchPurchasedCoupons()', () => {
    it('should fetch purchased coupons successfully', async () => {
      const mockPurchasedCoupons = [
        { id: '1', code: 'CODE1', customerId: 'cust1', couponId: 'coup1', isUsed: false },
        { id: '2', code: 'CODE2', customerId: 'cust1', couponId: 'coup2', isUsed: true },
      ]

      vi.mocked(loyaltyService.getPurchasedCoupons).mockResolvedValue(mockPurchasedCoupons)

      const store = useLoyaltyStore()
      await store.fetchPurchasedCoupons()

      expect(store.purchasedCoupons).toEqual(mockPurchasedCoupons)
      expect(store.loading).toBe(false)
    })

    it('should handle 401 error for purchased coupons', async () => {
      const mockError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      }

      vi.mocked(loyaltyService.getPurchasedCoupons).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      await store.fetchPurchasedCoupons()

      expect(store.error).toBe('Please login to view your purchased coupons')
    })
  })

  describe('fetchLoyaltyPoints()', () => {
    it('should fetch loyalty points successfully', async () => {
      const mockPoints = { customerId: 'cust1', points: 500 }

      vi.mocked(loyaltyService.getCustomerLoyaltyPoints).mockResolvedValue(mockPoints)

      const store = useLoyaltyStore()
      await store.fetchLoyaltyPoints()

      expect(store.loyaltyPoints).toEqual(mockPoints)
      expect(store.loading).toBe(false)
    })

    it('should handle error when fetching loyalty points', async () => {
      const mockError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      }

      vi.mocked(loyaltyService.getCustomerLoyaltyPoints).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      await store.fetchLoyaltyPoints()

      expect(store.loyaltyPoints).toBeNull()
      expect(store.error).toBe('Please login to view your loyalty points')
    })
  })

  describe('createCoupon()', () => {
    it('should create coupon successfully', async () => {
      const newCoupon = { 
        id: '3', 
        name: 'New Coupon', 
        description: 'New Description', 
        points: 150, 
        percentOff: 15 
      }

      vi.mocked(loyaltyService.createCoupon).mockResolvedValue(newCoupon)

      const store = useLoyaltyStore()
      const result = await store.createCoupon({ 
        name: 'New Coupon', 
        description: 'New Description', 
        points: 150, 
        percentOff: 15 
      })

      expect(result).toEqual(newCoupon)
      expect(store.coupons).toContainEqual(newCoupon)
    })

    it('should handle create coupon error', async () => {
      const mockError = {
        response: {
          data: { message: 'Failed to create coupon' }
        }
      }

      vi.mocked(loyaltyService.createCoupon).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      
      await expect(store.createCoupon({ 
        name: 'Test', 
        description: 'Test', 
        points: 100, 
        percentOff: 10 
      })).rejects.toThrow()
      
      expect(store.error).toBe('Failed to create coupon')
    })
  })

  describe('updateCoupon()', () => {
    it('should update coupon successfully', async () => {
      const existingCoupon = { 
        id: '1', 
        name: 'Old Name', 
        description: 'Old Desc', 
        points: 100, 
        percentOff: 10 
      }
      const updatedCoupon = { 
        id: '1', 
        name: 'Updated Name', 
        description: 'Updated Desc', 
        points: 150, 
        percentOff: 15 
      }

      vi.mocked(loyaltyService.updateCoupon).mockResolvedValue(updatedCoupon)

      const store = useLoyaltyStore()
      store.coupons = [existingCoupon]

      const result = await store.updateCoupon(updatedCoupon)

      expect(result).toEqual(updatedCoupon)
      expect(store.coupons[0]).toEqual(updatedCoupon)
    })

    it('should handle update coupon error', async () => {
      const mockError = {
        response: {
          data: { message: 'Failed to update coupon' }
        }
      }

      vi.mocked(loyaltyService.updateCoupon).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      
      await expect(store.updateCoupon({ id: '1' } as any)).rejects.toThrow()
      expect(store.error).toBe('Failed to update coupon')
    })
  })

  describe('purchaseCoupon()', () => {
    it('should purchase coupon successfully', async () => {
      const mockPurchased = { 
        id: 'purch1', 
        code: 'NEWCODE', 
        customerId: 'cust1', 
        couponId: 'coup1', 
        isUsed: false 
      }
      const mockPoints = { customerId: 'cust1', points: 400 }

      vi.mocked(loyaltyService.purchaseCoupon).mockResolvedValue(mockPurchased)
      vi.mocked(loyaltyService.getCustomerLoyaltyPoints).mockResolvedValue(mockPoints)

      const store = useLoyaltyStore()
      const result = await store.purchaseCoupon('coup1')

      expect(result).toEqual(mockPurchased)
      expect(store.purchasedCoupons).toContainEqual(mockPurchased)
      expect(store.loyaltyPoints).toEqual(mockPoints)
    })

    it('should handle purchase error', async () => {
      const mockError = {
        response: {
          data: { message: 'Insufficient points' }
        }
      }

      vi.mocked(loyaltyService.purchaseCoupon).mockRejectedValue(mockError)

      const store = useLoyaltyStore()
      
      await expect(store.purchaseCoupon('coup1')).rejects.toThrow()
      expect(store.error).toBe('Insufficient points')
    })
  })
})
