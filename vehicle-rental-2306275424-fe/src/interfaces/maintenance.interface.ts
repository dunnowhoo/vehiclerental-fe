export interface MaintenanceRecord {
  id: string
  vehicleId: string
  vehicleBrand?: string
  vehicleModel?: string
  vehicleLicensePlate?: string
  serviceDate: string
  description: string
  cost: number
  vendorNote?: string
  status: 'Scheduled' | 'In Progress' | 'Completed'
  createdAt?: string
  updatedAt?: string
}

export interface CreateMaintenanceRecordRequest {
  vehicleId: string
  serviceDate: string
  description: string
  cost: number
  vendorNote?: string
}

export interface UpdateMaintenanceRecordRequest {
  id: string
  vehicleId: string
  serviceDate: string
  description: string
  cost: number
  vendorNote?: string
  status: string
}

export interface UpdateMaintenanceStatusRequest {
  id: string
  newStatus: string
}
