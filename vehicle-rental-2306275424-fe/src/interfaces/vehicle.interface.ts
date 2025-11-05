export interface Vehicle {
  id: string;
  rentalVendorId: number;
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
  rentalVendorId: number;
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
  id: number;
  name: string;
  email: string;
  phone: string;
  listOfLocations: string[];
}
