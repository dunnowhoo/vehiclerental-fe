import type { Vehicle, VehicleRequest, HomeStats, RentalVendor } from '@/interfaces/vehicle.interface';
import api from '../api';

const API_URL = import.meta.env.VITE_API_URL;

/**
 * Service for managing Vehicle-related operations.
 * Handles API calls for retrieving, creating, updating, and deleting vehicles.
 */
export class VehicleService {
  private static instance: VehicleService;

  /**
   * Gets the singleton instance of VehicleService.
   * @returns The singleton instance.
   */
  public static getInstance(): VehicleService {
    if (!VehicleService.instance) {
      VehicleService.instance = new VehicleService();
    }
    return VehicleService.instance;
  }

  /**
   * Retrieves home page statistics.
   * @returns Promise resolving to home stats data.
   */
  async getHomeStats(): Promise<HomeStats> {
    const response = await api.get(`/`);
    return response.data.data;
  }

  /**
   * Retrieves all vehicles.
   * @returns Promise resolving to an array of vehicles.
   */
  async getAllVehicles(): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`);
    return response.data.data;
  }

  /**
   * Retrieves vehicles filtered by type.
   * @param type - The type of vehicle to filter by.
   * @returns Promise resolving to an array of matching vehicles.
   */
  async getVehiclesByType(type: string): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`, {
      params: { type }
    });
    return response.data.data;
  }

  /**
   * Searches for vehicles by keyword.
   * @param keyword - The keyword to search for.
   * @returns Promise resolving to an array of matching vehicles.
   */
  async searchVehicles(keyword: string): Promise<Vehicle[]> {
    const response = await api.get(`/vehicles`, {
      params: { keyword }
    });
    return response.data.data;
  }

  /**
   * Retrieves a vehicle by its ID.
   * @param id - The ID of the vehicle.
   * @returns Promise resolving to the vehicle details.
   */
  async getVehicleById(id: string): Promise<Vehicle> {
    const response = await api.get(`/vehicles/${id}`);
    return response.data.data;
  }

  /**
   * Creates a new vehicle.
   * @param vehicleData - The data for the new vehicle.
   * @returns Promise resolving to the created vehicle.
   */
  async createVehicle(vehicleData: VehicleRequest): Promise<Vehicle> {
    const response = await api.post(`/vehicles/create`, vehicleData);
    return response.data.data;
  }

  /**
   * Updates an existing vehicle.
   * @param vehicleData - The updated data for the vehicle, including ID.
   * @returns Promise resolving to the updated vehicle.
   */
  async updateVehicle(vehicleData: VehicleRequest & { id: string }): Promise<Vehicle> {
    const response = await api.put(`/vehicles/update`, vehicleData);
    return response.data.data;
  }

  /**
   * Deletes a vehicle by its ID.
   * @param id - The ID of the vehicle to delete.
   * @returns Promise resolving when deletion is complete.
   */
  async deleteVehicle(id: string): Promise<void> {
    await api.delete(`/vehicles/${id}/delete`);
  }

  /**
   * Retrieves all rental vendors.
   * @returns Promise resolving to an array of rental vendors.
   */
  async getAllVendors(): Promise<RentalVendor[]> {
    const response = await api.get(`/vendors`);
    return response.data.data;
  }

  /**
   * Retrieves the current user's vendor information.
   * @returns Promise resolving to the vendor information.
   */
  async getMyVendorInfo(): Promise<RentalVendor> {
    const response = await api.get(`/vendors/me`);
    return response.data.data;
  }
}

export const vehicleService = VehicleService.getInstance();
