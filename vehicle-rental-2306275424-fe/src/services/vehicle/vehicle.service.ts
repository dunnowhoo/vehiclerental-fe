import type { Vehicle, VehicleRequest, HomeStats, RentalVendor } from '@/interfaces/vehicle.interface';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export class VehicleService {
  private static instance: VehicleService;

  public static getInstance(): VehicleService {
    if (!VehicleService.instance) {
      VehicleService.instance = new VehicleService();
    }
    return VehicleService.instance;
  }

  async getHomeStats(): Promise<HomeStats> {
    const response = await axios.get(`${API_URL}/`);
    return response.data.data;
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    const response = await axios.get(`${API_URL}/vehicles`);
    return response.data.data;
  }

  async getVehiclesByType(type: string): Promise<Vehicle[]> {
    const response = await axios.get(`${API_URL}/vehicles`, {
      params: { type }
    });
    return response.data.data;
  }

  async searchVehicles(keyword: string): Promise<Vehicle[]> {
    const response = await axios.get(`${API_URL}/vehicles`, {
      params: { keyword }
    });
    return response.data.data;
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    const response = await axios.get(`${API_URL}/vehicles/${id}`);
    return response.data.data;
  }

  async createVehicle(vehicleData: VehicleRequest): Promise<Vehicle> {
    const response = await axios.post(`${API_URL}/vehicles/create`, vehicleData);
    return response.data.data;
  }

  async updateVehicle(vehicleData: VehicleRequest & { id: string }): Promise<Vehicle> {
    const response = await axios.put(`${API_URL}/vehicles/update`, vehicleData);
    return response.data.data;
  }

  async deleteVehicle(id: string): Promise<void> {
    await axios.delete(`${API_URL}/vehicles/${id}/delete`);
  }

  async getAllVendors(): Promise<RentalVendor[]> {
    const response = await axios.get(`${API_URL}/vendors`);
    return response.data.data;
  }
}

export const vehicleService = VehicleService.getInstance();
