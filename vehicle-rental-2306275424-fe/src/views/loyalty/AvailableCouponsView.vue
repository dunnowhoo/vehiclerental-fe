<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useLoyaltyStore } from '@/stores/loyalty.store';
import { useAuthStore } from '@/stores/auth.store';

const router = useRouter();
const loyaltyStore = useLoyaltyStore();
const authStore = useAuthStore();

const filterType = ref<'available' | 'purchased'>('available');
const selectedCoupon = ref<any>(null);
const showPurchaseModal = ref(false);
const purchaseLoading = ref(false);
const purchaseError = ref('');

const isSuperadmin = computed(() => {
  try {
    return authStore.isSuperAdmin();
  } catch (e) {
    return false;
  }
});

const purchasedCouponIds = computed(() => loyaltyStore.purchasedCoupons?.map(c => c.couponId) || []);

const availableCouponsList = computed(() => {
  return loyaltyStore.coupons?.filter(c => !purchasedCouponIds.value.includes(c.id)) || [];
});

const purchasedCouponsList = computed(() => {
  return loyaltyStore.purchasedCoupons || [];
});

const hasInsufficientPoints = computed(() => {
  if (!selectedCoupon.value || !loyaltyStore.loyaltyPoints) return false;
  return loyaltyStore.loyaltyPoints.points < selectedCoupon.value.points;
});

onMounted(async () => {
  try {
    await loyaltyStore.fetchAllCoupons();
    await loyaltyStore.fetchPurchasedCoupons();
    if (!isSuperadmin.value) {
      await loyaltyStore.fetchLoyaltyPoints();
    }
  } catch (error: any) {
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
  
  // Check insufficient points
  if (hasInsufficientPoints.value) {
    purchaseError.value = `Insufficient loyalty points! You need ${selectedCoupon.value.points} points but only have ${loyaltyStore.loyaltyPoints?.points || 0} points.`;
    return;
  }
  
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

const copyCode = (code: string) => {
  navigator.clipboard.writeText(code);
  alert('Coupon code copied to clipboard!');
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};
</script>

<template>
  <div class="container mx-auto px-6 py-8">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
        Loyalty Coupons
      </h1>
      <div class="flex gap-4 items-center">
        <button
          v-if="isSuperadmin"
          @click="goToCreateCoupon"
          class="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          <span class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            Create Coupon
          </span>
        </button>
        <div v-if="!isSuperadmin && loyaltyStore.loyaltyPoints" class="bg-gradient-to-r from-orange-400 to-orange-500 px-6 py-3 rounded-lg shadow-lg">
          <span class="font-semibold text-white">Your Points: </span>
          <span class="text-2xl font-bold text-white">{{ loyaltyStore.loyaltyPoints?.points || 0 }}</span>
        </div>
      </div>
    </div>

    <div v-if="loyaltyStore.loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="text-gray-600 mt-4">Loading coupons...</p>
    </div>

    <div v-else-if="loyaltyStore.error" class="bg-red-100 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-lg shadow-md">
      <p class="font-semibold mb-2">{{ loyaltyStore.error }}</p>
      <button
        v-if="loyaltyStore.error.includes('login')"
        @click="$router.push('/login')"
        class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm mt-2"
      >
        Go to Login
      </button>
    </div>

    <div v-else-if="loyaltyStore.coupons && loyaltyStore.coupons.length === 0" class="text-center py-16 bg-gray-50 rounded-xl">
      <svg class="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
      </svg>
      <p class="text-gray-600 text-xl mb-4">No coupons available yet.</p>
      <button
        v-if="isSuperadmin"
        @click="goToCreateCoupon"
        class="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold"
      >
        Create First Coupon
      </button>
    </div>

    <div v-else>
      <!-- Filter Chips -->
      <div class="flex gap-3 mb-8">
        <button
          :class="[
            'px-6 py-3 rounded-full font-semibold transition-all transform',
            filterType === 'available'
              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg scale-105'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          ]"
          @click="filterType = 'available'"
        >
          <span class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
            </svg>
            Available Coupons
            <span class="bg-white bg-opacity-30 px-2 py-0.5 rounded-full text-sm">
              {{ loyaltyStore.coupons?.filter(c => !purchasedCouponIds.includes(c.id)).length || 0 }}
            </span>
          </span>
        </button>
        <button
          :class="[
            'px-6 py-3 rounded-full font-semibold transition-all transform',
            filterType === 'purchased'
              ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-105'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          ]"
          @click="filterType = 'purchased'"
        >
          <span class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
            My Purchased
            <span class="bg-white bg-opacity-30 px-2 py-0.5 rounded-full text-sm">
              {{ loyaltyStore.purchasedCoupons?.length || 0 }}
            </span>
          </span>
        </button>
      </div>

      <!-- Available Coupons -->
      <div v-if="filterType === 'available'">
        <div v-if="availableCouponsList.length === 0" class="text-center py-12 bg-gray-50 rounded-xl">
          <p class="text-gray-600 text-lg">All coupons have been purchased!</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="coupon in availableCouponsList"
            :key="coupon.id"
            class="coupon-ticket group"
          >
            <!-- Ticket Header -->
            <div class="ticket-header">
              <div class="flex items-center justify-between">
                <h3 class="text-2xl font-bold text-white">{{ coupon.name }}</h3>
                <div class="discount-badge">
                  {{ coupon.percentOff }}%
                  <span class="text-xs block">OFF</span>
                </div>
              </div>
            </div>

            <!-- Perforated Line -->
            <div class="perforation"></div>

            <!-- Ticket Body -->
            <div class="ticket-body">
              <p class="text-gray-600 mb-4 min-h-[60px]">{{ coupon.description }}</p>
              
              <div class="flex items-center justify-between mb-4 pb-4 border-b-2 border-dashed border-gray-200">
                <div class="flex items-center gap-2">
                  <svg class="w-6 h-6 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                  <span class="text-2xl font-bold text-gray-800">{{ coupon.points }}</span>
                  <span class="text-sm text-gray-500">Points</span>
                </div>
              </div>

              <button
                v-if="isSuperadmin"
                @click="goToEditCoupon(coupon.id)"
                class="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-md"
              >
                Edit Coupon
              </button>
              <button
                v-else
                @click="openPurchaseModal(coupon)"
                class="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-md"
              >
                Purchase Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Purchased Coupons -->
      <div v-else>
        <div v-if="purchasedCouponsList.length === 0" class="text-center py-16 bg-gray-50 rounded-xl">
          <svg class="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
          <p class="text-gray-600 text-xl mb-4">You haven't purchased any coupons yet.</p>
          <button
            @click="filterType = 'available'"
            class="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold"
          >
            Browse Available Coupons
          </button>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="coupon in purchasedCouponsList"
            :key="coupon.id"
            class="coupon-ticket-purchased"
            :class="{ 'opacity-60': coupon.isUsed }"
          >
            <!-- Ticket Header -->
            <div class="ticket-header-purchased">
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-2xl font-bold text-white">{{ coupon.couponName }}</h3>
                <div class="discount-badge">
                  {{ coupon.percentOff }}%
                  <span class="text-xs block">OFF</span>
                </div>
              </div>
              <div class="flex gap-2">
                <span
                  class="px-3 py-1 rounded-full text-xs font-semibold"
                  :class="coupon.isUsed ? 'bg-gray-500 text-white' : 'bg-green-400 text-green-900'"
                >
                  {{ coupon.isUsed ? '✓ Used' : '● Available' }}
                </span>
              </div>
            </div>

            <!-- Perforated Line -->
            <div class="perforation"></div>

            <!-- Ticket Body -->
            <div class="ticket-body">
              <p class="text-gray-600 mb-4">{{ coupon.couponDescription }}</p>
              
              <!-- Coupon Code Section -->
              <div class="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg mb-4 border-2 border-dashed border-gray-300">
                <p class="text-xs text-gray-500 mb-1 uppercase tracking-wide">Coupon Code</p>
                <div class="flex items-center justify-between">
                  <p class="font-mono font-bold text-xl text-gray-800">{{ coupon.code }}</p>
                  <button
                    @click="copyCode(coupon.code)"
                    class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-semibold transition-all transform hover:scale-105"
                  >
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                    </svg>
                    Copy
                  </button>
                </div>
              </div>

              <div class="text-xs text-gray-500 space-y-1">
                <p class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>
                  </svg>
                  Purchased: {{ formatDate(coupon.purchasedDate) }}
                </p>
                <p v-if="coupon.usedDate" class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                  </svg>
                  Used: {{ formatDate(coupon.usedDate) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Purchase Modal -->
    <div
      v-if="showPurchaseModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm"
      @click.self="closePurchaseModal"
    >
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all">
        <h2 class="text-3xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
          Purchase Coupon
        </h2>
        
        <div v-if="selectedCoupon" class="mb-6">
          <div class="bg-gradient-to-r from-blue-50 to-orange-50 p-5 rounded-xl mb-4 border border-blue-200">
            <h3 class="font-bold text-xl mb-2 text-gray-800">{{ selectedCoupon.name }}</h3>
            <p class="text-gray-600 mb-3">{{ selectedCoupon.description }}</p>
            <div class="flex justify-between items-center">
              <span class="text-green-600 font-bold text-lg">{{ selectedCoupon.percentOff }}% OFF</span>
              <span class="text-orange-600 font-bold text-lg flex items-center gap-1">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
                {{ selectedCoupon.points }} Points
              </span>
            </div>
          </div>

          <div class="bg-blue-50 p-5 rounded-xl mb-4 border border-blue-200">
            <div class="flex justify-between mb-3">
              <span class="text-gray-700 font-medium">Current Points:</span>
              <span class="font-bold text-lg">{{ loyaltyStore.loyaltyPoints?.points || 0 }}</span>
            </div>
            <div class="flex justify-between mb-3">
              <span class="text-gray-700 font-medium">Cost:</span>
              <span class="font-bold text-red-600 text-lg">-{{ selectedCoupon?.points || 0 }}</span>
            </div>
            <div class="border-t-2 border-blue-200 pt-3 mt-3 flex justify-between">
              <span class="text-gray-700 font-semibold">After Purchase:</span>
              <span class="font-bold text-lg" :class="hasInsufficientPoints ? 'text-red-600' : 'text-green-600'">
                {{ (loyaltyStore.loyaltyPoints?.points || 0) - (selectedCoupon?.points || 0) }}
              </span>
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="purchaseError" class="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded mb-4">
            <div class="flex items-start">
              <svg class="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
              </svg>
              <span class="font-semibold">{{ purchaseError }}</span>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <button
            @click="closePurchaseModal"
            class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-all"
            :disabled="purchaseLoading"
          >
            Cancel
          </button>
          <button
            @click="handlePurchase"
            class="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            :disabled="purchaseLoading || hasInsufficientPoints"
          >
            {{ purchaseLoading ? 'Processing...' : hasInsufficientPoints ? 'Insufficient Points' : 'Confirm Purchase' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Coupon Ticket Design - Available */
.coupon-ticket {
  position: relative;
  background:  #3b82f6;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.coupon-ticket:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.ticket-header {
  padding: 24px;
  background: #3b82f6;
}

.discount-badge {
  background: rgba(255, 255, 255, 0.95);
  color: #3b82f6;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 24px;
  font-weight: 800;
  text-align: center;
  line-height: 1.2;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.perforation {
  position: relative;
  height: 20px;
  background: white;
}

.perforation::before {
  content: '';
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  height: 20px;
  background: radial-gradient(circle at 10px 10px, transparent 8px, white 8px);
  background-size: 20px 20px;
  background-position: 0 0;
}

.ticket-body {
  background: white;
  padding: 24px;
}

/* Coupon Ticket Design - Purchased */
.coupon-ticket-purchased {
  position: relative;
  background: linear-gradient(135deg, #f97316 0%, #fb923c 100%);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.coupon-ticket-purchased:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.ticket-header-purchased {
  padding: 24px;
  background: linear-gradient(135deg, #f97316 0%, #fb923c 100%);
}

/* Animation */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.coupon-ticket,
.coupon-ticket-purchased {
  animation: fadeIn 0.5s ease-out;
}
</style>
