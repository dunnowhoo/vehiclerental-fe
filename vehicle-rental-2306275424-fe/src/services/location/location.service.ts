import axios from 'axios'
import type { Province } from '@/interfaces/location.interface'

const WILAYAH_API_URL = 'https://www.emsifa.com/api-wilayah-indonesia/api'

export class LocationService {
  private static instance: LocationService

  public static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService()
    }
    return LocationService.instance
  }

  async getProvinces(): Promise<Province[]> {
    const response = await axios.get(`${WILAYAH_API_URL}/provinces.json`)
    return response.data
  }
}
