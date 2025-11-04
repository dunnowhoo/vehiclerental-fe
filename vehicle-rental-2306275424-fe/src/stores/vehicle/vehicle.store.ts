import type { Vehicle, VehicleRequest, HomeStats } from '@/interfaces/vehicle.interface';
import { defineStore } from 'pinia'
import { vehicleService } from '@/services/vehicle/vehicle.service';
import { toast } from 'vue-sonner';

export const useVehicleStore = defineStore('vehicle', {
    state: () => ({
        vehicles: [] as Vehicle[],
        homeStats: null as HomeStats | null,
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchHomeStats() {
            this.loading = true;
            this.error = null;

            try {
                const stats = await vehicleService.getHomeStats();
                this.homeStats = stats;
                return stats;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat statistik: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        async fetchVehicles(type?: string, keyword?: string) {
            this.loading = true;
            this.error = null;

            try {
                let vehicles: Vehicle[];
                
                if (keyword) {
                    vehicles = await vehicleService.searchVehicles(keyword);
                } else if (type) {
                    vehicles = await vehicleService.getVehiclesByType(type);
                } else {
                    vehicles = await vehicleService.getAllVehicles();
                }

                this.vehicles = vehicles;
                
                if (vehicles.length === 0) {
                    toast.warning('Data kendaraan kosong')
                } else {
                    toast.success('Data kendaraan berhasil dimuat')
                }
                return vehicles;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat kendaraan: ${this.error}`);
                return [];
            } finally {
                this.loading = false;
            }
        },

        async getVehicleById(vehicleId: string) {
            this.loading = true;
            this.error = null;
            try {
                const vehicle = await vehicleService.getVehicleById(vehicleId);
                return vehicle;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat kendaraan: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        async createVehicle(vehicleData: VehicleRequest) {
            this.loading = true;
            this.error = null;

            try {
                const vehicle = await vehicleService.createVehicle(vehicleData);
                await this.fetchVehicles();
                toast.success('Kendaraan berhasil dibuat')
                return vehicle;
            } catch (error: any) {
                if (error.response) {
                    const errorMessage = error.response.data?.message || 'Gagal membuat kendaraan';
                    this.error = errorMessage;
                    toast.error(`Error: ${errorMessage}`);
                } else {
                    this.error = error.message || 'Unknown error';
                    toast.error(`Error saat membuat kendaraan: ${this.error}`);
                }
                return null;
            } finally {
                this.loading = false;
            }
        },

        async updateVehicle(vehicleData: VehicleRequest & { id: string }) {
            this.loading = true;
            this.error = null;

            try {
                const vehicle = await vehicleService.updateVehicle(vehicleData);
                await this.fetchVehicles();
                toast.success('Kendaraan berhasil diperbarui')
                return vehicle;
            } catch (error: any) {
                if (error.response) {
                    const errorMessage = error.response.data?.message || 'Gagal memperbarui kendaraan';
                    this.error = errorMessage;
                    toast.error(`Error: ${errorMessage}`);
                } else {
                    this.error = error.message || 'Unknown error';
                    toast.error(`Error saat memperbarui kendaraan: ${this.error}`);
                }
                return null;
            } finally {
                this.loading = false;
            }
        },

        async deleteVehicle(vehicleId: string) {
            this.loading = true;
            this.error = null;
            try {
                await vehicleService.deleteVehicle(vehicleId);
                await this.fetchVehicles();
                toast.success('Kendaraan berhasil dihapus');
            } catch (error: any) {
                if (error.response?.status === 404) {
                    toast.warning('Kendaraan tidak ditemukan');
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error saat menghapus kendaraan: ${this.error}`);
                }
            } finally {
                this.loading = false;
            }
        }
    }
})
