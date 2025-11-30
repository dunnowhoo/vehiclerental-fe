import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Coupon, PurchasedCoupon, LoyaltyPoints } from '@/interfaces/loyalty.interface';
import * as loyaltyService from '@/services/loyalty.service';

export const useLoyaltyStore = defineStore('loyalty', () => {
  const coupons = ref<Coupon[]>([]);
  const purchasedCoupons = ref<PurchasedCoupon[]>([]);
  const loyaltyPoints = ref<LoyaltyPoints | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchAllCoupons = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await loyaltyService.getAllCoupons();
      coupons.value = Array.isArray(result) ? result : [];
      console.log('Coupons fetched:', coupons.value.length);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch coupons';
      error.value = errorMsg;
      coupons.value = [];
      console.error('Error fetching coupons:', err);

      // Don't re-throw, let component handle via error state
      if (err.response?.status === 401) {
        error.value = 'Please login to view coupons';
      }
    } finally {
      loading.value = false;
    }
  };

  const fetchPurchasedCoupons = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await loyaltyService.getPurchasedCoupons();
      purchasedCoupons.value = Array.isArray(result) ? result : [];
      console.log('Purchased coupons fetched:', purchasedCoupons.value.length);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch purchased coupons';
      error.value = errorMsg;
      purchasedCoupons.value = [];
      console.error('Error fetching purchased coupons:', err);

      if (err.response?.status === 401) {
        error.value = 'Please login to view your purchased coupons';
      }
    } finally {
      loading.value = false;
    }
  };

  const fetchLoyaltyPoints = async () => {
    loading.value = true;
    error.value = null;
    try {
      const result = await loyaltyService.getCustomerLoyaltyPoints();
      loyaltyPoints.value = result;
      console.log('Loyalty points fetched and set:', loyaltyPoints.value);
      console.log('Points value:', loyaltyPoints.value?.points);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch loyalty points';
      error.value = errorMsg;
      loyaltyPoints.value = null;
      console.error('Error fetching loyalty points:', err);

      if (err.response?.status === 401) {
        error.value = 'Please login to view your loyalty points';
      }
    } finally {
      loading.value = false;
    }
  };

  const createCoupon = async (data: any) => {
    loading.value = true;
    error.value = null;
    try {
      const newCoupon = await loyaltyService.createCoupon(data);
      coupons.value.push(newCoupon);
      return newCoupon;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to create coupon';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateCoupon = async (data: any) => {
    loading.value = true;
    error.value = null;
    try {
      const updatedCoupon = await loyaltyService.updateCoupon(data);
      const index = coupons.value.findIndex(c => c.id === updatedCoupon.id);
      if (index !== -1) {
        coupons.value[index] = updatedCoupon;
      }
      return updatedCoupon;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to update coupon';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const purchaseCoupon = async (couponId: string) => {
    loading.value = true;
    error.value = null;
    try {
      // customerId will be set by backend from JWT
      const purchased = await loyaltyService.purchaseCoupon({ customerId: '', couponId });
      purchasedCoupons.value.push(purchased);
      // Refresh loyalty points after purchase
      await fetchLoyaltyPoints();
      return purchased;
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Failed to purchase coupon';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    coupons,
    purchasedCoupons,
    loyaltyPoints,
    loading,
    error,
    fetchAllCoupons,
    fetchPurchasedCoupons,
    fetchLoyaltyPoints,
    createCoupon,
    updateCoupon,
    purchaseCoupon,
  };
});
