import type { Vehicle, VehicleRequest, HomeStats, RentalVendor } from '@/interfaces/vehicle.interface';
import api from '../api';

const API_URL = import.meta.env.VITE_API_URL;

export class VehicleService {
  private static instance: VehicleService;

  public static getInstance(): VehicleService {
    if (!VehicleService.instance) {
      VehicleService.instance = new VehicleService();
    }
    return VehicleService.instance;
  }

  async getHomeStats(): Promise<HomeStats> {
    const response = await api.get(`/`);
    return response.data.data;
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`);
    return response.data.data;
  }

  async getVehiclesByType(type: string): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`, {
      params: { type }
    });
    return response.data.data;
  }

  async searchVehicles(keyword: string): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`, {
      params: { keyword }
    });
    return response.data.data;
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    const response = await api.get(`/vehicles/${id}`);
    return response.data.data;
  }

  async createVehicle(vehicleData: VehicleRequest): Promise<Vehicle> {
    const response = await api.post(`/vehicles/create`, vehicleData);
    return response.data.data;
  }

  async updateVehicle(vehicleData: VehicleRequest & { id: string }): Promise<Vehicle> {
    const response = await api.put(`/vehicles/update`, vehicleData);
    return response.data.data;
  }

  async deleteVehicle(id: string): Promise<void> {
    await api.delete(`/vehicles/${id}/delete`);
  }

  async getAllVendors(): Promise<RentalVendor[]> {
    const response = await api.get(`/vendors`);
    return response.data.data;
  }

  async getMyVendorInfo(): Promise<RentalVendor> {
    const response = await api.get(`/vendors/me`);
    return response.data.data;
  }
}

export const vehicleService = VehicleService.getInstance();
