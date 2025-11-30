export interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  name: string;
  email: string;
  gender?: boolean;
  role: string;
  phone?: string; // For Customer and RentalVendor
  listOfLocations?: string[]; // For RentalVendor only
}

export interface UserInfo {
  id: string;
  userId: string; // Alias for id
  username: string;
  name: string;
  email: string;
  role: string;
  roles: string[]; // Array format for compatibility
}

export interface LoginResponseData {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  roles?: string[];
  token: string;
}

export interface RegisterResponseData {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  roles?: string[];
  token: string;
}

// Auth service wraps response in BaseResponseDTO
export interface BaseResponse<T> {
  status: number;
  message: string;
  timestamp: string;
  data: T;
}

export interface LoginResponse extends BaseResponse<LoginResponseData> { }
export interface RegisterResponse extends BaseResponse<RegisterResponseData> { }

export interface LogoutResponse {
  message: string;
}
