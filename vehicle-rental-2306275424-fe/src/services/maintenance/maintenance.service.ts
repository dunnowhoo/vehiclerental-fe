import api from '../api'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type {
  MaintenanceRecord,
  CreateMaintenanceRecordRequest,
  UpdateMaintenanceRecordRequest,
  UpdateMaintenanceStatusRequest
} from '@/interfaces/maintenance.interface'

export const maintenanceService = {
  async getAllMaintenanceRecords(): Promise<CommonResponseInterface<MaintenanceRecord[]>> {
    const response = await api.get('/maintenance')
    return response.data
  },

  async getMaintenanceRecordById(id: string): Promise<CommonResponseInterface<MaintenanceRecord>> {
    const response = await api.get(`/maintenance/${id}`)
    return response.data
  },

  async createMaintenanceRecord(
    data: CreateMaintenanceRecordRequest
  ): Promise<CommonResponseInterface<MaintenanceRecord>> {
    const response = await api.post('/maintenance/create', data)
    return response.data
  },

  async updateMaintenanceRecord(
    data: UpdateMaintenanceRecordRequest
  ): Promise<CommonResponseInterface<MaintenanceRecord>> {
    const response = await api.put('/maintenance/update', data)
    return response.data
  },

  async updateMaintenanceStatus(
    data: UpdateMaintenanceStatusRequest
  ): Promise<CommonResponseInterface<MaintenanceRecord>> {
    const response = await api.put('/maintenance/update-status', data)
    return response.data
  },

  async deleteMaintenanceRecord(id: string): Promise<CommonResponseInterface<void>> {
    const response = await api.delete(`/maintenance/${id}`)
    return response.data
  }
}
