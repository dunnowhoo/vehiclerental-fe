<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useLoyaltyStore } from '@/stores/loyalty.store';

const loyaltyStore = useLoyaltyStore();

const copyCode = (code: string) => {
  navigator.clipboard.writeText(code);
  alert('Coupon code copied to clipboard!');
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(async () => {
  try {
    console.log('PurchasedCouponsView mounted, fetching data...');
    await loyaltyStore.fetchPurchasedCoupons();
    await loyaltyStore.fetchLoyaltyPoints();
  } catch (error) {
    console.error('Error in onMounted:', error);
  }
});
</script>

<template>
  <div class="container mx-auto px-6 py-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">My Purchased Coupons</h1>
      <div class="bg-yellow-100 px-6 py-2 rounded-md border border-yellow-400">
        <span class="font-semibold">Current Points: </span>
        <span class="text-xl font-bold text-yellow-600">{{ loyaltyStore.loyaltyPoints?.points || 0 }}</span>
      </div>
    </div>

    <div v-if="loyaltyStore.loading" class="text-center py-8">
      <p class="text-gray-600">Loading your coupons...</p>
    </div>

    <div v-else-if="loyaltyStore.error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      {{ loyaltyStore.error }}
    </div>

    <div v-else-if="loyaltyStore.purchasedCoupons && loyaltyStore.purchasedCoupons.length === 0" class="text-center py-12 bg-gray-50 rounded-lg">
      <p class="text-gray-600 text-lg mb-4">You haven't purchased any coupons yet.</p>
      <router-link
        to="/loyalty/coupons"
        class="inline-block bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-md font-semibold"
      >
        Browse Available Coupons
      </router-link>
    </div>

    <div v-else-if="loyaltyStore.purchasedCoupons && loyaltyStore.purchasedCoupons.length > 0" class="space-y-4">
      <div
        v-for="coupon in loyaltyStore.purchasedCoupons"
        :key="coupon.id"
        class="bg-white rounded-lg shadow-md p-6 border border-gray-200"
        :class="{ 'opacity-60': coupon.isUsed }"
      >
        <div class="flex justify-between items-start mb-4">
          <div class="flex-1">
            <h3 class="text-xl font-bold text-gray-800 mb-2">{{ coupon.couponName }}</h3>
            <p class="text-gray-600 mb-3">{{ coupon.couponDescription }}</p>
            
            <div class="flex items-center gap-4 mb-3">
              <span class="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {{ coupon.percentOff }}% OFF
              </span>
              <span
                class="px-3 py-1 rounded-full text-sm font-semibold"
                :class="coupon.isUsed ? 'bg-gray-300 text-gray-700' : 'bg-blue-500 text-white'"
              >
                {{ coupon.isUsed ? 'Used' : 'Available' }}
              </span>
            </div>

            <div class="bg-gray-50 p-3 rounded-md mb-2">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-xs text-gray-500 mb-1">Coupon Code:</p>
                  <p class="font-mono font-bold text-lg">{{ coupon.code }}</p>
                </div>
                <button
                  @click="copyCode(coupon.code)"
                  class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-semibold"
                >
                  Copy Code
                </button>
              </div>
            </div>

            <div class="text-sm text-gray-500">
              <p>Purchased: {{ formatDate(coupon.purchasedDate) }}</p>
              <p v-if="coupon.usedDate">Used: {{ formatDate(coupon.usedDate) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
