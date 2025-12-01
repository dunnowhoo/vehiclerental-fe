import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import { LocationService } from '@/services/location/location.service'

// Mock axios
vi.mock('axios')
const mockedAxios = vi.mocked(axios, true)

describe('Location Service', () => {
  let locationService: LocationService

  beforeEach(() => {
    vi.clearAllMocks()
    locationService = LocationService.getInstance()
  })

  describe('getInstance()', () => {
    it('should return singleton instance', () => {
      const instance1 = LocationService.getInstance()
      const instance2 = LocationService.getInstance()
      expect(instance1).toBe(instance2)
    })
  })

  describe('getProvinces()', () => {
    it('should fetch all provinces successfully', async () => {
      const mockProvinces = [
        { id: '11', name: 'Aceh' },
        { id: '12', name: 'Sumatera Utara' },
        { id: '13', name: 'Sumatera Barat' },
        { id: '31', name: 'DKI Jakarta' },
        { id: '32', name: 'Jawa Barat' },
        { id: '33', name: 'Jawa Tengah' },
        { id: '34', name: 'DI Yogyakarta' },
        { id: '35', name: 'Jawa Timur' }
      ]

      mockedAxios.get.mockResolvedValue({ data: mockProvinces })

      const result = await locationService.getProvinces()

      expect(mockedAxios.get).toHaveBeenCalledWith(
        'https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json'
      )
      expect(result).toEqual(mockProvinces)
    })

    it('should return empty array when no provinces', async () => {
      mockedAxios.get.mockResolvedValue({ data: [] })

      const result = await locationService.getProvinces()

      expect(result).toEqual([])
    })

    it('should throw error on network failure', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Network error'))

      await expect(locationService.getProvinces()).rejects.toThrow('Network error')
    })

    it('should throw error on API unavailable', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Service unavailable'))

      await expect(locationService.getProvinces()).rejects.toThrow('Service unavailable')
    })

    it('should handle 34 provinces of Indonesia', async () => {
      const allProvinces = [
        { id: '11', name: 'Aceh' },
        { id: '12', name: 'Sumatera Utara' },
        { id: '13', name: 'Sumatera Barat' },
        { id: '14', name: 'Riau' },
        { id: '15', name: 'Jambi' },
        { id: '16', name: 'Sumatera Selatan' },
        { id: '17', name: 'Bengkulu' },
        { id: '18', name: 'Lampung' },
        { id: '19', name: 'Kepulauan Bangka Belitung' },
        { id: '21', name: 'Kepulauan Riau' },
        { id: '31', name: 'DKI Jakarta' },
        { id: '32', name: 'Jawa Barat' },
        { id: '33', name: 'Jawa Tengah' },
        { id: '34', name: 'DI Yogyakarta' },
        { id: '35', name: 'Jawa Timur' },
        { id: '36', name: 'Banten' },
        { id: '51', name: 'Bali' },
        { id: '52', name: 'Nusa Tenggara Barat' },
        { id: '53', name: 'Nusa Tenggara Timur' },
        { id: '61', name: 'Kalimantan Barat' },
        { id: '62', name: 'Kalimantan Tengah' },
        { id: '63', name: 'Kalimantan Selatan' },
        { id: '64', name: 'Kalimantan Timur' },
        { id: '65', name: 'Kalimantan Utara' },
        { id: '71', name: 'Sulawesi Utara' },
        { id: '72', name: 'Sulawesi Tengah' },
        { id: '73', name: 'Sulawesi Selatan' },
        { id: '74', name: 'Sulawesi Tenggara' },
        { id: '75', name: 'Gorontalo' },
        { id: '76', name: 'Sulawesi Barat' },
        { id: '81', name: 'Maluku' },
        { id: '82', name: 'Maluku Utara' },
        { id: '91', name: 'Papua Barat' },
        { id: '94', name: 'Papua' }
      ]

      mockedAxios.get.mockResolvedValue({ data: allProvinces })

      const result = await locationService.getProvinces()

      expect(result.length).toBe(34)
    })
  })
})
