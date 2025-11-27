import api from './api';
import type { Coupon, PurchasedCoupon, LoyaltyPoints, CreateCouponRequest, UpdateCouponRequest, PurchaseCouponRequest } from '@/interfaces/loyalty.interface';

// Get all available coupons
export const getAllCoupons = async (): Promise<Coupon[]> => {
  const response = await api.get('/loyalty/coupons');
  console.log('getAllCoupons response:', response.data);
  return response.data.data || [];
};

// Get coupon by ID
export const getCouponById = async (id: string): Promise<Coupon> => {
  const response = await api.get(`/loyalty/coupons/${id}`);
  console.log('getCouponById response:', response.data);
  return response.data.data;
};

// Create new coupon (Superadmin only)
export const createCoupon = async (data: CreateCouponRequest): Promise<Coupon> => {
  const response = await api.post('/loyalty/coupons/create', data);
  console.log('createCoupon response:', response.data);
  return response.data.data;
};

// Update coupon (Superadmin only)
export const updateCoupon = async (data: UpdateCouponRequest): Promise<Coupon> => {
  const response = await api.put('/loyalty/coupons/update', data);
  console.log('updateCoupon response:', response.data);
  return response.data.data;
};

// Get purchased coupons for customer
export const getPurchasedCoupons = async (): Promise<PurchasedCoupon[]> => {
  const response = await api.get('/loyalty/purchased-coupons');
  console.log('getPurchasedCoupons response:', response.data);
  return response.data.data || [];
};

// Get customer loyalty points
export const getCustomerLoyaltyPoints = async (): Promise<LoyaltyPoints> => {
  const response = await api.get('/loyalty/points');
  console.log('getCustomerLoyaltyPoints response:', response.data);
  return response.data.data;
};

// Purchase coupon
export const purchaseCoupon = async (data: PurchaseCouponRequest): Promise<PurchasedCoupon> => {
  const response = await api.post('/loyalty/purchase', data);
  console.log('purchaseCoupon response:', response.data);
  return response.data.data;
};
