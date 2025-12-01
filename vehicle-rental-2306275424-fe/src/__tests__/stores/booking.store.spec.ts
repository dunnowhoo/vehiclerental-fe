import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// Create a stable mock that persists
const mockBookingService = {
  getAllBookings: vi.fn(),
  getBookingById: vi.fn(),
  searchAvailableVehicles: vi.fn(),
  createBooking: vi.fn(),
  updateBookingDetails: vi.fn(),
  updateBookingStatus: vi.fn(),
  updateBookingAddOns: vi.fn(),
  cancelBooking: vi.fn(),
  getBookingForUpdateDetails: vi.fn(),
  getBookingStatusInfo: vi.fn(),
  getBookingForUpdateAddOns: vi.fn(),
  getBookingChartData: vi.fn()
}

// Mock BookingService before importing store
vi.mock('@/services/booking/booking.service', () => ({
  BookingService: {
    getInstance: () => mockBookingService
  }
}))

// Mock api/router
vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

vi.mock('@/router', () => ({
  default: {
    push: vi.fn(),
    beforeEach: vi.fn(),
    currentRoute: { value: { path: '/' } }
  }
}))

import { useBookingStore } from '@/stores/booking/booking.store'

describe('Booking Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with empty bookings and loading false', () => {
      const store = useBookingStore()
      
      expect(store.bookings).toEqual([])
      expect(store.currentBooking).toBeNull()
      expect(store.loading).toBe(false)
    })
  })

  describe('fetchAllBookings()', () => {
    it('should fetch and store bookings successfully', async () => {
      const mockBookings = [
        { id: 'BK001', vehicleId: 'V001', status: 'Upcoming', totalPrice: 500000 },
        { id: 'BK002', vehicleId: 'V002', status: 'Ongoing', totalPrice: 750000 }
      ]

      mockBookingService.getAllBookings.mockResolvedValue(mockBookings)

      const store = useBookingStore()
      await store.fetchAllBookings()

      expect(mockBookingService.getAllBookings).toHaveBeenCalled()
      expect(store.bookings).toEqual(mockBookings)
      expect(store.loading).toBe(false)
    })

    it('should handle fetch error', async () => {
      const mockError = new Error('Failed to fetch bookings')
      mockBookingService.getAllBookings.mockRejectedValue(mockError)

      const store = useBookingStore()
      
      await expect(store.fetchAllBookings()).rejects.toThrow()
      expect(store.loading).toBe(false)
    })
  })

  describe('fetchBookingById()', () => {
    it('should fetch single booking successfully', async () => {
      const mockBooking = { 
        id: 'BK001', 
        vehicleId: 'V001', 
        status: 'Upcoming', 
        totalPrice: 500000 
      }

      mockBookingService.getBookingById.mockResolvedValue(mockBooking)

      const store = useBookingStore()
      await store.fetchBookingById('BK001')

      expect(mockBookingService.getBookingById).toHaveBeenCalledWith('BK001')
      expect(store.currentBooking).toEqual(mockBooking)
    })

    it('should handle fetch by id error', async () => {
      mockBookingService.getBookingById.mockRejectedValue(new Error('Not found'))

      const store = useBookingStore()
      
      await expect(store.fetchBookingById('invalid')).rejects.toThrow()
    })
  })

  describe('searchAvailableVehicles()', () => {
    it('should search vehicles successfully', async () => {
      const mockVehicles = [
        { id: 'V001', brand: 'Toyota', model: 'Avanza' },
        { id: 'V002', brand: 'Honda', model: 'Jazz' }
      ]

      const searchData = {
        includeDriver: false,
        pickUpTime: '2025-12-01T10:00',
        dropOffTime: '2025-12-02T10:00',
        pickUpLocation: 'Jakarta',
        dropOffLocation: 'Jakarta',
        capacityNeeded: 4,
        transmissionNeeded: 'Automatic'
      }

      mockBookingService.searchAvailableVehicles.mockResolvedValue(mockVehicles)

      const store = useBookingStore()
      const result = await store.searchAvailableVehicles(searchData)

      expect(mockBookingService.searchAvailableVehicles).toHaveBeenCalledWith(searchData)
      expect(result).toEqual(mockVehicles)
    })
  })

  describe('createBooking()', () => {
    it('should create booking successfully', async () => {
      const newBooking = { 
        id: 'BK003', 
        vehicleId: 'V001', 
        status: 'Upcoming', 
        totalPrice: 600000 
      }

      const bookingData = {
        vehicleId: 'V001',
        pickUpTime: '2025-12-01T10:00',
        dropOffTime: '2025-12-02T10:00',
        pickUpLocation: 'Jakarta',
        dropOffLocation: 'Jakarta',
        capacityNeeded: 4,
        transmissionNeeded: 'Automatic',
        includeDriver: false
      }

      mockBookingService.createBooking.mockResolvedValue(newBooking)
      mockBookingService.getAllBookings.mockResolvedValue([newBooking])

      const store = useBookingStore()
      const result = await store.createBooking(bookingData)

      expect(mockBookingService.createBooking).toHaveBeenCalledWith(bookingData)
      expect(result).toEqual(newBooking)
    })

    it('should handle create error', async () => {
      const mockError = new Error('Vehicle not available')
      mockBookingService.createBooking.mockRejectedValue(mockError)

      const store = useBookingStore()
      
      await expect(store.createBooking({} as any)).rejects.toThrow()
    })
  })

  describe('updateBookingDetails()', () => {
    it('should update booking details successfully', async () => {
      const updatedBooking = { 
        id: 'BK001', 
        vehicleId: 'V001', 
        pickUpLocation: 'Bandung' 
      }

      const updateData = {
        id: 'BK001',
        includeDriver: true,
        pickUpLocation: 'Bandung',
        dropOffLocation: 'Jakarta',
        pickUpTime: '2025-12-01T10:00',
        dropOffTime: '2025-12-02T10:00',
        capacityNeeded: 4,
        transmissionNeeded: 'Automatic'
      }

      mockBookingService.updateBookingDetails.mockResolvedValue(updatedBooking)
      mockBookingService.getAllBookings.mockResolvedValue([updatedBooking])

      const store = useBookingStore()
      const result = await store.updateBookingDetails(updateData)

      expect(mockBookingService.updateBookingDetails).toHaveBeenCalledWith(updateData)
      expect(result).toEqual(updatedBooking)
    })
  })

  describe('updateBookingStatus()', () => {
    it('should update booking status successfully', async () => {
      const updatedBooking = { id: 'BK001', status: 'Ongoing' }

      mockBookingService.updateBookingStatus.mockResolvedValue(updatedBooking)
      mockBookingService.getAllBookings.mockResolvedValue([updatedBooking])

      const store = useBookingStore()
      const result = await store.updateBookingStatus({ 
        id: 'BK001', 
        newStatus: 'Ongoing' 
      })

      expect(result).toEqual(updatedBooking)
    })
  })

  describe('updateBookingAddOns()', () => {
    it('should update add-ons successfully', async () => {
      const updatedBooking = { id: 'BK001', addOns: ['addon1', 'addon2'] }

      mockBookingService.updateBookingAddOns.mockResolvedValue(updatedBooking)
      mockBookingService.getAllBookings.mockResolvedValue([updatedBooking])

      const store = useBookingStore()
      const result = await store.updateBookingAddOns({ 
        id: 'BK001', 
        addOnIds: ['addon1', 'addon2'] 
      })

      expect(result).toEqual(updatedBooking)
    })
  })

  describe('cancelBooking()', () => {
    it('should cancel booking successfully', async () => {
      const cancelledBooking = { id: 'BK001', status: 'Cancelled' }

      mockBookingService.cancelBooking.mockResolvedValue(cancelledBooking)
      mockBookingService.getAllBookings.mockResolvedValue([])

      const store = useBookingStore()
      const result = await store.cancelBooking('BK001')

      expect(mockBookingService.cancelBooking).toHaveBeenCalledWith('BK001')
      expect(result).toEqual(cancelledBooking)
    })
  })

  describe('getBookingForUpdateDetails()', () => {
    it('should get booking for update successfully', async () => {
      const mockBooking = { id: 'BK001', vehicleId: 'V001' }

      mockBookingService.getBookingForUpdateDetails.mockResolvedValue(mockBooking)

      const store = useBookingStore()
      const result = await store.getBookingForUpdateDetails('BK001')

      expect(result).toEqual(mockBooking)
    })
  })

  describe('getBookingStatusInfo()', () => {
    it('should get booking status info successfully', async () => {
      const mockStatusInfo = { id: 'BK001', status: 'Upcoming', canCancel: true }

      mockBookingService.getBookingStatusInfo.mockResolvedValue(mockStatusInfo)

      const store = useBookingStore()
      const result = await store.getBookingStatusInfo('BK001')

      expect(result).toEqual(mockStatusInfo)
    })
  })

  describe('getBookingForUpdateAddOns()', () => {
    it('should get booking for add-ons update successfully', async () => {
      const mockBooking = { id: 'BK001', addOns: [] }

      mockBookingService.getBookingForUpdateAddOns.mockResolvedValue(mockBooking)

      const store = useBookingStore()
      const result = await store.getBookingForUpdateAddOns('BK001')

      expect(result).toEqual(mockBooking)
    })
  })

  describe('getBookingChartData()', () => {
    it('should get chart data successfully', async () => {
      const mockChartData = {
        labels: ['Jan', 'Feb', 'Mar'],
        data: [10, 15, 20]
      }

      mockBookingService.getBookingChartData.mockResolvedValue(mockChartData)

      const store = useBookingStore()
      const result = await store.getBookingChartData('monthly', 2024)

      expect(mockBookingService.getBookingChartData).toHaveBeenCalledWith('monthly', 2024)
      expect(result).toEqual(mockChartData)
    })
  })
})
