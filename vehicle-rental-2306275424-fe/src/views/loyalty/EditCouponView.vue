<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useLoyaltyStore } from '@/stores/loyalty.store';
import { getCouponById } from '@/services/loyalty.service';

const router = useRouter();
const route = useRoute();
const loyaltyStore = useLoyaltyStore();

const form = ref({
  id: '',
  name: '',
  description: '',
  points: 0,
  percentOff: 0
});

const loading = ref(false);
const error = ref('');
const fetchLoading = ref(true);

onMounted(async () => {
  const couponId = route.params.id as string;
  try {
    console.log('EditCouponView mounted, loading coupon:', couponId);
    const coupon = await getCouponById(couponId);
    form.value = {
      id: coupon.id,
      name: coupon.name,
      description: coupon.description,
      points: coupon.points,
      percentOff: coupon.percentOff
    };
  } catch (err) {
    console.error('Error loading coupon:', err);
    error.value = 'Failed to load coupon';
  } finally {
    fetchLoading.value = false;
  }
});

const handleSubmit = async () => {
  if (!form.value.name || !form.value.description || form.value.points <= 0 || form.value.percentOff <= 0) {
    error.value = 'All fields are required and must be positive numbers';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    await loyaltyStore.updateCoupon(form.value);
    alert('Coupon updated successfully!');
    router.push('/loyalty/coupons');
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Failed to update coupon';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="container mx-auto px-6 py-8 max-w-2xl">
    <h1 class="text-3xl font-bold mb-6">Edit Coupon</h1>

    <div v-if="fetchLoading" class="text-center py-8">
      <p class="text-gray-600">Loading coupon...</p>
    </div>

    <div v-else class="bg-white rounded-lg shadow-md p-6">
      <form @submit.prevent="handleSubmit">
        <div class="mb-4">
          <label class="block text-gray-700 font-semibold mb-2">Coupon Name</label>
          <input
            v-model="form.name"
            type="text"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 font-semibold mb-2">Description</label>
          <textarea
            v-model="form.description"
            rows="4"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-gray-700 font-semibold mb-2">Points Required</label>
            <input
              v-model.number="form.points"
              type="number"
              min="1"
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label class="block text-gray-700 font-semibold mb-2">Percent Off (%)</label>
            <input
              v-model.number="form.percentOff"
              type="number"
              min="1"
              max="100"
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ error }}
        </div>

        <div class="flex gap-4">
          <button
            type="button"
            @click="router.back()"
            class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-md font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md font-semibold"
            :disabled="loading"
          >
            {{ loading ? 'Updating...' : 'Update Coupon' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
