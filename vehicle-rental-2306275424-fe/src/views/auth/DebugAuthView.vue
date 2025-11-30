<template>
  <div class="container mx-auto px-6 py-8 mt-20">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold mb-6">Auth Debug Panel</h1>
      
      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <h2 class="text-xl font-bold mb-4">Authentication State</h2>
        <div class="space-y-2">
          <div><strong>Is Authenticated:</strong> {{ authStore.isAuthenticated }}</div>
          <div><strong>Has Token:</strong> {{ !!authStore.token }}</div>
          <div v-if="authStore.token" class="font-mono text-xs break-all">
            <strong>Token (first 50 chars):</strong><br>
            {{ authStore.token.substring(0, 50) }}...
          </div>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <h2 class="text-xl font-bold mb-4">User Info</h2>
        <div v-if="authStore.userInfo">
          <div class="space-y-2">
            <div><strong>User ID:</strong> {{ authStore.userInfo.userId }}</div>
            <div><strong>Username:</strong> {{ authStore.userInfo.username }}</div>
            <div><strong>Name:</strong> {{ authStore.userInfo.name }}</div>
            <div><strong>Email:</strong> {{ authStore.userInfo.email }}</div>
            <div><strong>Roles:</strong> {{ authStore.userInfo.roles?.join(', ') }}</div>
          </div>
        </div>
        <div v-else class="text-gray-500">
          No user info available
        </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <h2 class="text-xl font-bold mb-4">LocalStorage</h2>
        <div class="space-y-2 font-mono text-xs">
          <div><strong>token:</strong> {{ getLocalStorageItem('token') ? 'Present' : 'Not found' }}</div>
          <div><strong>userInfo:</strong> {{ getLocalStorageItem('userInfo') || 'Not found' }}</div>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6 mb-6">
        <h2 class="text-xl font-bold mb-4">Role Checks</h2>
        <div class="space-y-2">
          <div><strong>Is Superadmin:</strong> {{ authStore.isSuperAdmin() }}</div>
          <div><strong>Is Rental Vendor:</strong> {{ authStore.isRentalVendor() }}</div>
          <div><strong>Is Customer:</strong> {{ authStore.isCustomer() }}</div>
          <div><strong>Has SUPERADMIN role:</strong> {{ authStore.hasRole('SUPERADMIN') }}</div>
          <div><strong>Has RENTAL_VENDOR role:</strong> {{ authStore.hasRole('RENTAL_VENDOR') }}</div>
          <div><strong>Has CUSTOMER role:</strong> {{ authStore.hasRole('CUSTOMER') }}</div>
        </div>
      </div>

      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-xl font-bold mb-4">Actions</h2>
        <div class="space-x-4">
          <button 
            @click="clearStorage"
            class="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Clear LocalStorage
          </button>
          <button 
            @click="testApiCall"
            class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Test API Call (Bookings)
          </button>
          <button 
            @click="router.push('/login')"
            class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Go to Login
          </button>
        </div>
      </div>

      <div v-if="testResult" class="bg-white shadow rounded-lg p-6 mt-6">
        <h2 class="text-xl font-bold mb-4">Test Result</h2>
        <pre class="bg-gray-100 p-4 rounded overflow-auto">{{ testResult }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const router = useRouter();
const authStore = useAuthStore();
const testResult = ref<string>('');

const clearStorage = () => {
  localStorage.clear();
  testResult.value = 'LocalStorage cleared. Refresh page to see effect.';
  setTimeout(() => {
    location.reload();
  }, 1000);
};

const testApiCall = async () => {
  try {
    testResult.value = 'Making API call to /bookings...';
    const response = await api.get('/bookings');
    testResult.value = JSON.stringify(response.data, null, 2);
  } catch (error: any) {
    testResult.value = `Error: ${error.message}\n\nResponse: ${JSON.stringify(error.response?.data, null, 2)}`;
  }
};

const getLocalStorageItem = (key: string) => {
  return localStorage.getItem(key);
};
</script>
