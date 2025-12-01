import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useVehicleStore } from '@/stores/vehicle/vehicle.store'
import { vehicleService } from '@/services/vehicle/vehicle.service'

// Mock vehicle service
vi.mock('@/services/vehicle/vehicle.service', () => ({
  vehicleService: {
    getHomeStats: vi.fn(),
    getAllVehicles: vi.fn(),
    getVehiclesByType: vi.fn(),
    searchVehicles: vi.fn(),
    getVehicleById: vi.fn(),
    createVehicle: vi.fn(),
    updateVehicle: vi.fn(),
    deleteVehicle: vi.fn(),
  }
}))

describe('Vehicle Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should initialize with empty vehicles and loading false', () => {
      const store = useVehicleStore()
      
      expect(store.vehicles).toEqual([])
      expect(store.homeStats).toBeNull()
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('fetchHomeStats()', () => {
    it('should fetch home stats successfully', async () => {
      const mockStats = {
        totalVehicles: 50,
        availableVehicles: 30,
        inMaintenanceVehicles: 5,
        rentedVehicles: 15
      }

      vi.mocked(vehicleService.getHomeStats).mockResolvedValue(mockStats)

      const store = useVehicleStore()
      await store.fetchHomeStats()

      expect(vehicleService.getHomeStats).toHaveBeenCalled()
      expect(store.homeStats).toEqual(mockStats)
      expect(store.loading).toBe(false)
    })

    it('should handle fetch stats error', async () => {
      vi.mocked(vehicleService.getHomeStats).mockRejectedValue(new Error('Network error'))

      const store = useVehicleStore()
      const result = await store.fetchHomeStats()

      expect(result).toBeNull()
      expect(store.error).toBe('Network error')
    })
  })

  describe('fetchVehicles()', () => {
    it('should fetch all vehicles and sort by ID', async () => {
      const mockVehicles = [
        { id: 'V002', brand: 'Honda', model: 'Jazz' },
        { id: 'V001', brand: 'Toyota', model: 'Avanza' },
        { id: 'V003', brand: 'Suzuki', model: 'Ertiga' },
      ]

      vi.mocked(vehicleService.getAllVehicles).mockResolvedValue(mockVehicles)

      const store = useVehicleStore()
      await store.fetchVehicles()

      expect(vehicleService.getAllVehicles).toHaveBeenCalled()
      expect(store.vehicles[0].id).toBe('V001')
      expect(store.vehicles[1].id).toBe('V002')
      expect(store.vehicles[2].id).toBe('V003')
    })

    it('should fetch vehicles by type', async () => {
      const mockVehicles = [
        { id: 'V001', brand: 'Toyota', model: 'Avanza', type: 'Car' },
      ]

      vi.mocked(vehicleService.getVehiclesByType).mockResolvedValue(mockVehicles)

      const store = useVehicleStore()
      await store.fetchVehicles('Car')

      expect(vehicleService.getVehiclesByType).toHaveBeenCalledWith('Car')
      expect(store.vehicles).toEqual(mockVehicles)
    })

    it('should search vehicles by keyword', async () => {
      const mockVehicles = [
        { id: 'V001', brand: 'Toyota', model: 'Avanza' },
      ]

      vi.mocked(vehicleService.searchVehicles).mockResolvedValue(mockVehicles)

      const store = useVehicleStore()
      await store.fetchVehicles(undefined, 'Toyota')

      expect(vehicleService.searchVehicles).toHaveBeenCalledWith('Toyota')
    })

    it('should handle fetch vehicles error', async () => {
      vi.mocked(vehicleService.getAllVehicles).mockRejectedValue(new Error('Failed to fetch'))

      const store = useVehicleStore()
      const result = await store.fetchVehicles()

      expect(result).toEqual([])
      expect(store.error).toBe('Failed to fetch')
    })
  })

  describe('getVehicleById()', () => {
    it('should get vehicle by id successfully', async () => {
      const mockVehicle = { id: 'V001', brand: 'Toyota', model: 'Avanza' }

      vi.mocked(vehicleService.getVehicleById).mockResolvedValue(mockVehicle)

      const store = useVehicleStore()
      const result = await store.getVehicleById('V001')

      expect(vehicleService.getVehicleById).toHaveBeenCalledWith('V001')
      expect(result).toEqual(mockVehicle)
    })

    it('should return null on error', async () => {
      vi.mocked(vehicleService.getVehicleById).mockRejectedValue(new Error('Not found'))

      const store = useVehicleStore()
      const result = await store.getVehicleById('invalid')

      expect(result).toBeNull()
      expect(store.error).toBe('Not found')
    })
  })

  describe('createVehicle()', () => {
    it('should create vehicle successfully', async () => {
      const newVehicle = { 
        id: 'V004', 
        brand: 'Mitsubishi', 
        model: 'Xpander',
        type: 'Car',
        capacity: 7,
        transmission: 'Automatic',
        licensePlate: 'B 1234 XYZ',
        location: 'Jakarta',
        pricePerDay: 500000,
        status: 'Available'
      }

      const vehicleData = {
        brand: 'Mitsubishi',
        model: 'Xpander',
        type: 'Car',
        capacity: 7,
        transmission: 'Automatic',
        licensePlate: 'B 1234 XYZ',
        location: 'Jakarta',
        pricePerDay: 500000
      }

      vi.mocked(vehicleService.createVehicle).mockResolvedValue(newVehicle)
      vi.mocked(vehicleService.getAllVehicles).mockResolvedValue([newVehicle])

      const store = useVehicleStore()
      const result = await store.createVehicle(vehicleData)

      expect(vehicleService.createVehicle).toHaveBeenCalledWith(vehicleData)
      expect(result).toEqual(newVehicle)
    })

    it('should handle create error with response', async () => {
      const mockError = {
        response: {
          data: { message: 'License plate already exists' }
        }
      }

      vi.mocked(vehicleService.createVehicle).mockRejectedValue(mockError)

      const store = useVehicleStore()
      const result = await store.createVehicle({} as any)

      expect(result).toBeNull()
      expect(store.error).toBe('License plate already exists')
    })
  })

  describe('updateVehicle()', () => {
    it('should update vehicle successfully', async () => {
      const updatedVehicle = { 
        id: 'V001', 
        brand: 'Toyota', 
        model: 'Avanza Updated' 
      }

      vi.mocked(vehicleService.updateVehicle).mockResolvedValue(updatedVehicle)
      vi.mocked(vehicleService.getAllVehicles).mockResolvedValue([updatedVehicle])

      const store = useVehicleStore()
      const result = await store.updateVehicle({ id: 'V001', model: 'Avanza Updated' } as any)

      expect(vehicleService.updateVehicle).toHaveBeenCalled()
      expect(result).toEqual(updatedVehicle)
    })

    it('should handle update error', async () => {
      const mockError = {
        response: {
          data: { message: 'Vehicle not found' }
        }
      }

      vi.mocked(vehicleService.updateVehicle).mockRejectedValue(mockError)

      const store = useVehicleStore()
      const result = await store.updateVehicle({ id: 'invalid' } as any)

      expect(result).toBeNull()
      expect(store.error).toBe('Vehicle not found')
    })
  })

  describe('deleteVehicle()', () => {
    it('should delete vehicle successfully', async () => {
      vi.mocked(vehicleService.deleteVehicle).mockResolvedValue(undefined)
      vi.mocked(vehicleService.getAllVehicles).mockResolvedValue([])

      const store = useVehicleStore()
      await store.deleteVehicle('V001')

      expect(vehicleService.deleteVehicle).toHaveBeenCalledWith('V001')
    })

    it('should handle 404 error gracefully', async () => {
      const mockError = {
        response: { status: 404 }
      }

      vi.mocked(vehicleService.deleteVehicle).mockRejectedValue(mockError)

      const store = useVehicleStore()
      await store.deleteVehicle('invalid')

      // Should not set error for 404 (shows warning instead)
      expect(store.error).toBeNull()
    })

    it('should handle other delete errors', async () => {
      vi.mocked(vehicleService.deleteVehicle).mockRejectedValue(new Error('Server error'))

      const store = useVehicleStore()
      await store.deleteVehicle('V001')

      expect(store.error).toBe('Server error')
    })
  })
})
