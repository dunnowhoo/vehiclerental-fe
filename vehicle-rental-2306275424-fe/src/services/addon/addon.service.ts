import axios from 'axios'
import type { RentalAddOn } from '@/interfaces/booking.interface'

const API_URL = import.meta.env.VITE_API_URL;

export class AddOnService {
  private static instance: AddOnService

  public static getInstance(): AddOnService {
    if (!AddOnService.instance) {
      AddOnService.instance = new AddOnService()
    }
    return AddOnService.instance
  }

  async getAllAddOns(): Promise<RentalAddOn[]> {
    const response = await axios.get(`${API_URL}/addons`)
    return response.data.data
  }
}
