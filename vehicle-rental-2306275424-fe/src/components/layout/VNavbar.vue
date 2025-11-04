<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import logoSvg from '@/assets/logo.svg'

const route = useRoute()

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<template>
  <header class="fixed top-0 left-0 z-50 w-full bg-white shadow-sm">
    <div class="container mx-auto px-6 py-4">
      <div class="flex items-center justify-between">
        <!-- Logo and Brand -->
        <RouterLink to="/" class="flex items-center gap-3">
          <img :src="logoSvg" alt="Vehicle Rental Logo" class="w-10 h-10" />
          <span class="text-xl font-bold text-black">Vehicle Rental App</span>
        </RouterLink>

        <!-- Navigation Menu -->
        <nav class="flex items-center gap-8">
          <RouterLink 
            to="/" 
            :class="[
              'font-semibold transition-colors pb-1',
              isActive('/') 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-black hover:text-primary'
            ]"
          >
            Home
          </RouterLink>
          <RouterLink 
            to="/vehicles" 
            :class="[
              'font-semibold transition-colors pb-1',
              isActive('/vehicles') 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-black hover:text-primary'
            ]"
          >
            Vehicles
          </RouterLink>
          <RouterLink 
            to="/bookings" 
            :class="[
              'font-semibold transition-colors pb-1',
              isActive('/bookings') 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-black hover:text-primary'
            ]"
          >
            Bookings
          </RouterLink>
        </nav>

        <!-- Help Section -->
        <div class="flex items-center gap-3">
          <div class="bg-secondary rounded-full p-2.5">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <div class="text-left">
            <div class="text-xs text-gray-600 font-normal">Need help?</div>
            <div class="text-base font-bold text-black">911</div>
          </div>
        </div>
      </div>
    </div>
  </header>

  <!-- Spacer to prevent content from going under fixed navbar -->
  <div class="h-20"></div>
</template>
