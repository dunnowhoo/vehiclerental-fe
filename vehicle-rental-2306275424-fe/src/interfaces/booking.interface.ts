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
