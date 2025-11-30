export interface Vehicle {
  id: string;
  rentalVendorId: string;
  rentalVendorName: string;
  licensePlate: string;
  brand: string;
  model: string;
  type: string;
  productionYear: number;  
  capacity: number;
  transmission: string;
  fuelType: string;
  price: number;  
  location: string;
  status: string;
  rentalVendor: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface VehicleRequest {
  rentalVendorId?: string;  // UUID - only sent by Superadmin, auto-filled by backend for Rental Vendor
  type: string;              
  brand: string;
  model: string;
  productionYear: number;
  location: string;
  licensePlate: string;
  capacity: number;
  transmission: string;      
  fuelType: string;          
  price: number;
  status?: string;           
}

export interface HomeStats {
  registeredVehicles: number;
  registeredVendors: number;
  bookingsMade: number;
}

export interface RentalVendor {
  id: string;  // UUID from backend
  name: string;
  email: string;
  phone: string;
  listOfLocations: string[];
}
