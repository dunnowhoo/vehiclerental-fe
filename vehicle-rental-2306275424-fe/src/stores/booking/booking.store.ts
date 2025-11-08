import { defineStore } from 'pinia'
import { ref } from 'vue'
import { BookingService } from '@/services/booking/booking.service'
import type { RentalBooking } from '@/interfaces/booking.interface'
import { toast } from 'vue-sonner'

export const useBookingStore = defineStore('booking', () => {
  const bookingService = BookingService.getInstance()
  const bookings = ref<RentalBooking[]>([])
  const currentBooking = ref<RentalBooking | null>(null)
  const loading = ref(false)

  const fetchAllBookings = async () => {
    loading.value = true
    try {
      bookings.value = await bookingService.getAllBookings()
      return bookings.value
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch bookings'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchBookingById = async (id: string) => {
    loading.value = true
    try {
      currentBooking.value = await bookingService.getBookingById(id)
      return currentBooking.value
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch booking details'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const searchAvailableVehicles = async (searchData: {
    includeDriver: boolean
    pickUpTime: string
    dropOffTime: string
    pickUpLocation: string
    dropOffLocation: string
    capacityNeeded: number
    transmissionNeeded: string
  }) => {
    loading.value = true
    try {
      const vehicles = await bookingService.searchAvailableVehicles(searchData)
      return vehicles
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to search vehicles'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const createBooking = async (bookingData: {
    vehicleId: string
    pickUpTime: string
    dropOffTime: string
    pickUpLocation: string
    dropOffLocation: string
    capacityNeeded: number
    transmissionNeeded: string
    includeDriver: boolean
    addOnIds?: string[]
  }) => {
    loading.value = true
    try {
      const newBooking = await bookingService.createBooking(bookingData)
      toast.success('Success', { description: 'Booking created successfully' })
      await fetchAllBookings() 
      return newBooking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to create booking'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateBookingDetails = async (updateData: {
    id: string
    includeDriver: boolean
    pickUpLocation: string
    dropOffLocation: string
    pickUpTime: string
    dropOffTime: string
    capacityNeeded: number
    transmissionNeeded: string
  }) => {
    loading.value = true
    try {
      const updatedBooking = await bookingService.updateBookingDetails(updateData)
      toast.success('Success', { description: 'Booking details updated successfully' })
      await fetchAllBookings() 
      return updatedBooking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update booking details'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateBookingStatus = async (updateData: {
    id: string
    newStatus: string
    actualDropOffTime?: string
  }) => {
    loading.value = true
    try {
      const updatedBooking = await bookingService.updateBookingStatus(updateData)
      toast.success('Success', { description: 'Booking status updated successfully' })
      await fetchAllBookings()
      return updatedBooking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update booking status'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const updateBookingAddOns = async (updateData: {
    id: string
    addOnIds: string[]
  }) => {
    loading.value = true
    try {
      const updatedBooking = await bookingService.updateBookingAddOns(updateData)
      toast.success('Success', { description: 'Booking add-ons updated successfully' })
      await fetchAllBookings() 
      return updatedBooking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to update booking add-ons'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const cancelBooking = async (id: string) => {
    loading.value = true
    try {
      const cancelledBooking = await bookingService.cancelBooking(id)
      toast.success('Success', { description: 'Booking cancelled successfully' })
      await fetchAllBookings()
      return cancelledBooking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to cancel booking'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const getBookingForUpdateDetails = async (id: string) => {
    loading.value = true
    try {
      const booking = await bookingService.getBookingForUpdateDetails(id)
      return booking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch booking for update'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const getBookingStatusInfo = async (id: string) => {
    loading.value = true
    try {
      const statusInfo = await bookingService.getBookingStatusInfo(id)
      return statusInfo
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch booking status info'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  const getBookingForUpdateAddOns = async (id: string) => {
    loading.value = true
    try {
      const booking = await bookingService.getBookingForUpdateAddOns(id)
      return booking
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch booking for add-ons update'
      toast.error('Error', { description: message })
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    bookings,
    currentBooking,
    loading,
    fetchAllBookings,
    fetchBookingById,
    searchAvailableVehicles,
    createBooking,
    updateBookingDetails,
    updateBookingStatus,
    updateBookingAddOns,
    cancelBooking,
    getBookingForUpdateDetails,
    getBookingStatusInfo,
    getBookingForUpdateAddOns
  }
})
