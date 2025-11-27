<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useLoyaltyStore } from '@/stores/loyalty.store';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const loyaltyStore = useLoyaltyStore();
const authStore = useAuthStore();

const selectedCoupon = ref<any>(null);
const showPurchaseModal = ref(false);
const purchaseLoading = ref(false);
const purchaseError = ref('');

const isSuperadmin = computed(() => {
  try {
    return authStore.isSuperadmin ? authStore.isSuperadmin() : false;
  } catch (e) {
    console.error('Error checking superadmin:', e);
    return false;
  }
});

onMounted(async () => {
  try {
    console.log('AvailableCouponsView mounted, fetching coupons...');
    console.log('Auth state:', {
      isAuthenticated: authStore.isAuthenticated,
      hasToken: !!authStore.token,
      hasUserInfo: !!authStore.userInfo,
      roles: authStore.userInfo?.roles
    });
    
    await loyaltyStore.fetchAllCoupons();
    
    if (!isSuperadmin.value) {
      console.log('Fetching loyalty points for customer...');
      await loyaltyStore.fetchLoyaltyPoints();
    }
  } catch (error: any) {
    console.error('Error in onMounted:', error);
    // If authentication error, show helpful message
    if (error.response?.status === 401) {
      loyaltyStore.error = 'Please login again to access loyalty features';
    }
  }
});

const openPurchaseModal = (coupon: any) => {
  selectedCoupon.value = coupon;
  showPurchaseModal.value = true;
  purchaseError.value = '';
};

const closePurchaseModal = () => {
  showPurchaseModal.value = false;
  selectedCoupon.value = null;
  purchaseError.value = '';
};

const handlePurchase = async () => {
  if (!selectedCoupon.value) return;
  
  purchaseLoading.value = true;
  purchaseError.value = '';
  
  try {
    await loyaltyStore.purchaseCoupon(selectedCoupon.value.id);
    alert('Coupon purchased successfully!');
    closePurchaseModal();
  } catch (error: any) {
    purchaseError.value = error.response?.data?.message || 'Failed to purchase coupon';
  } finally {
    purchaseLoading.value = false;
  }
};

const goToCreateCoupon = () => {
  router.push('/loyalty/coupons/create');
};

const goToEditCoupon = (id: string) => {
  router.push(`/loyalty/coupons/${id}/edit`);
};
</script>

<template>
  <div class="container mx-auto px-6 py-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold">Available Coupons</h1>
      <div class="flex gap-4">
        <button
          v-if="isSuperadmin"
          @click="goToCreateCoupon"
          class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md font-semibold"
        >
          Create Coupon
        </button>
        <div v-if="!isSuperadmin && loyaltyStore.loyaltyPoints" class="bg-yellow-100 px-6 py-2 rounded-md border border-yellow-400">
          <span class="font-semibold">Your Points: </span>
          <span class="text-xl font-bold text-yellow-600">{{ loyaltyStore.loyaltyPoints?.points || 0 }}</span>
        </div>
      </div>
    </div>

    <div v-if="loyaltyStore.loading" class="text-center py-8">
      <p class="text-gray-600">Loading coupons...</p>
    </div>

    <div v-else-if="loyaltyStore.error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      <p class="font-semibold mb-2">{{ loyaltyStore.error }}</p>
      <button
        v-if="loyaltyStore.error.includes('login')"
        @click="$router.push('/login')"
        class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm"
      >
        Go to Login
      </button>
    </div>

    <div v-else-if="loyaltyStore.coupons && loyaltyStore.coupons.length === 0" class="text-center py-12">
      <p class="text-gray-600 text-lg">No coupons available yet.</p>
      <button
        v-if="isSuperadmin"
        @click="goToCreateCoupon"
        class="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md"
      >
        Create First Coupon
      </button>
    </div>

    <div v-else-if="loyaltyStore.coupons && loyaltyStore.coupons.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="coupon in loyaltyStore.coupons"
        :key="coupon.id"
        class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200"
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-xl font-bold text-gray-800">{{ coupon.name }}</h3>
          <span class="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {{ coupon.percentOff }}% OFF
          </span>
        </div>
        
        <p class="text-gray-600 mb-4 min-h-[60px]">{{ coupon.description }}</p>
        
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
            <span class="text-lg font-semibold text-gray-700">{{ coupon.points }} Points</span>
          </div>
        </div>

        <button
          v-if="isSuperadmin"
          @click="goToEditCoupon(coupon.id)"
          class="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md font-semibold transition-colors"
        >
          Edit Coupon
        </button>
        
        <button
          v-else
          @click="openPurchaseModal(coupon)"
          class="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-md font-semibold transition-colors"
        >
          Purchase Coupon
        </button>
      </div>
    </div>

    <!-- Purchase Modal -->
    <div
      v-if="showPurchaseModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="closePurchaseModal"
    >
      <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <h2 class="text-2xl font-bold mb-4">Purchase Coupon</h2>
        
        <div v-if="selectedCoupon" class="mb-6">
          <div class="bg-gray-50 p-4 rounded-md mb-4">
            <h3 class="font-bold text-lg mb-2">{{ selectedCoupon.name }}</h3>
            <p class="text-gray-600 mb-2">{{ selectedCoupon.description }}</p>
            <div class="flex justify-between items-center">
              <span class="text-green-600 font-bold">{{ selectedCoupon.percentOff }}% OFF</span>
              <span class="text-yellow-600 font-bold">{{ selectedCoupon.points }} Points</span>
            </div>
          </div>

          <div class="bg-blue-50 p-4 rounded-md mb-4">
            <div class="flex justify-between mb-2">
              <span class="text-gray-700">Current Points:</span>
              <span class="font-bold">{{ loyaltyStore.loyaltyPoints?.points || 0 }}</span>
            </div>
            <div class="flex justify-between mb-2">
              <span class="text-gray-700">Cost:</span>
              <span class="font-bold text-red-600">-{{ selectedCoupon?.points || 0 }}</span>
            </div>
            <div class="border-t border-gray-300 pt-2 mt-2 flex justify-between">
              <span class="text-gray-700 font-semibold">After Purchase:</span>
              <span class="font-bold text-green-600">
                {{ (loyaltyStore.loyaltyPoints?.points || 0) - (selectedCoupon?.points || 0) }}
              </span>
            </div>
          </div>

          <div v-if="purchaseError" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {{ purchaseError }}
          </div>
        </div>

        <div class="flex gap-3">
          <button
            @click="closePurchaseModal"
            class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-md font-semibold"
            :disabled="purchaseLoading"
          >
            Cancel
          </button>
          <button
            @click="handlePurchase"
            class="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-md font-semibold"
            :disabled="purchaseLoading || (loyaltyStore.loyaltyPoints?.points || 0) < (selectedCoupon?.points || 0)"
          >
            {{ purchaseLoading ? 'Processing...' : 'Confirm Purchase' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
