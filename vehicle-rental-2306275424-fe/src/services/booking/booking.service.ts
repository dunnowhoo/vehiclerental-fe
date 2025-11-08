import axios from 'axios'
import type { RentalBooking } from '@/interfaces/booking.interface'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export class BookingService {
  private static instance: BookingService

  public static getInstance(): BookingService {
    if (!BookingService.instance) {
      BookingService.instance = new BookingService()
    }
    return BookingService.instance
  }

  async getAllBookings(): Promise<RentalBooking[]> {
    const response = await axios.get(`${API_URL}/bookings`)
    return response.data.data
  }

  async getBookingById(id: string): Promise<RentalBooking> {
    const response = await axios.get(`${API_URL}/bookings/${id}`)
    return response.data.data
  }

  async searchAvailableVehicles(searchData: {
    includeDriver: boolean
    pickUpTime: string
    dropOffTime: string
    pickUpLocation: string
    dropOffLocation: string
    capacityNeeded: number
    transmissionNeeded: string
  }): Promise<any[]> {
    const response = await axios.post(`${API_URL}/bookings/search`, searchData)
    return response.data.data
  }

  async createBooking(bookingData: {
    vehicleId: string
    pickUpTime: string
    dropOffTime: string
    pickUpLocation: string
    dropOffLocation: string
    capacityNeeded: number
    transmissionNeeded: string
    includeDriver: boolean
    addOnIds?: string[]
  }): Promise<RentalBooking> {
    const response = await axios.post(`${API_URL}/bookings/create`, bookingData)
    return response.data.data
  }

  async getBookingForUpdateDetails(id: string): Promise<RentalBooking> {
    const response = await axios.get(`${API_URL}/bookings/${id}/update-details`)
    return response.data.data
  }

  async updateBookingDetails(updateData: {
    id: string
    includeDriver: boolean
    pickUpLocation: string
    dropOffLocation: string
    pickUpTime: string
    dropOffTime: string
    capacityNeeded: number
    transmissionNeeded: string
  }): Promise<RentalBooking> {
    const response = await axios.put(`${API_URL}/bookings/update-details`, updateData)
    return response.data.data
  }

  async getBookingStatusInfo(id: string): Promise<any> {
    const response = await axios.get(`${API_URL}/bookings/${id}/update-status`)
    return response.data.data
  }

  async updateBookingStatus(updateData: {
    id: string
    newStatus: string
    actualDropOffTime?: string
  }): Promise<RentalBooking> {
    const response = await axios.put(`${API_URL}/bookings/update-status`, updateData)
    return response.data.data
  }

  async getBookingForUpdateAddOns(id: string): Promise<RentalBooking> {
    const response = await axios.get(`${API_URL}/bookings/${id}/update-addons`)
    return response.data.data
  }

  async updateBookingAddOns(updateData: {
    id: string
    addOnIds: string[]
  }): Promise<RentalBooking> {
    const response = await axios.put(`${API_URL}/bookings/update-addons`, updateData)
    return response.data.data
  }

  async cancelBooking(id: string): Promise<RentalBooking> {
    const response = await axios.delete(`${API_URL}/bookings/${id}/delete`)
    return response.data.data
  }

  async getBookingChartData(period: string, year: number): Promise<import('@/interfaces/booking.interface').BookingChartData> {
    const response = await axios.get(`${API_URL}/bookings/chart`, {
      params: { period, year }
    })
    return response.data.data
  }
}

