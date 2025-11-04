export interface Vehicle {
  id: string;
  licensePlate: string;
  brand: string;
  model: string;
  type: string;
  year: number;
  capacity: number;
  transmission: string;
  fuelType: string;
  price: number;  // Backend uses 'price' not 'rentPerDay'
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
  type: string;              // Sedan, SUV, MPV, Luxury
  brand: string;
  model: string;
  productionYear: number;
  location: string;
  licensePlate: string;
  capacity: number;
  transmission: string;      // Manual, Automatic
  fuelType: string;          // Bensin, Diesel, Listrik, Hybrid
  price: number;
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
