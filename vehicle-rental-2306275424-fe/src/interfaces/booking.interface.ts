export interface RentalBooking {
  id: string
  vehicleId: string
  vehicleBrand: string
  vehicleModel: string
  pickUpTime: string
  dropOffTime: string
  pickUpLocation: string
  dropOffLocation: string
  capacityNeeded: number
  transmissionNeeded: string
  totalPrice: number
  includeDriver: boolean
  status: string
  createdAt: string
  updatedAt: string
  listOfAddOns?: RentalAddOn[]
  customerId?: string  // For filtering customer bookings
  rentalVendorId?: string  // For filtering vendor bookings (changed from number to string)
  insurancePolicyId?: string
}

export interface RentalAddOn {
  id: string
  name: string
  price: number
  description?: string
}

export interface BookingRequest {
  vehicleId: string
  pickUpTime: string
  dropOffTime: string
  pickUpLocation: string
  dropOffLocation: string
  capacityNeeded: number
  transmissionNeeded: string
  includeDriver: boolean
  addOnIds?: string[]
}

export interface SearchVehicleRequest {
  includeDriver: boolean
  pickUpTime: string
  dropOffTime: string
  pickUpLocation: string
  dropOffLocation: string
  capacityNeeded: number
  transmissionNeeded: string
}

export interface AvailableVehicle {
  id: string
  type: string
  brand: string
  model: string
  licensePlate: string
  capacity: number
  transmission: string
  fuelType: string
  pricePerDay: number
  rentalVendorId: number
  rentalVendorName: string
  rentalDays: number
  driverCost: number
  totalPrice: number
}

export interface Location {
  id: string
  name: string
}

export interface UpdateBookingDetailsRequest {
  id: string
  vehicleId: string
  includeDriver: boolean
  pickUpLocation: string
  dropOffLocation: string
  pickUpTime: string
  dropOffTime: string
  capacityNeeded: number
  transmissionNeeded: string
}

export interface BookingChartData {
  period: string
  year: number
  labels: string[]
  data: number[]
}
