<script setup lang="ts">
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import logoSvg from '@/assets/logo.svg'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path === path || route.path.startsWith(path + '/')
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

// Check if user can see menu item based on role
const canSeeMenuItem = (roles?: string[]) => {
  if (!roles || roles.length === 0) return true
  const result = roles.some(role => authStore.hasRole(role))
  console.log('🔍 VNavbar canSeeMenuItem:', {
    requiredRoles: roles,
    userRoles: authStore.userInfo?.roles,
    actualRole: authStore.userInfo?.role,
    result,
    fullUserInfo: authStore.userInfo
  })
  return result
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
        <nav v-if="authStore.isAuthenticated" class="flex items-center gap-8">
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
            v-if="canSeeMenuItem(['SUPERADMIN', 'RENTAL_VENDOR'])"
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
          <RouterLink 
            v-if="canSeeMenuItem(['SUPERADMIN', 'RENTAL_VENDOR'])"
            to="/maintenance" 
            :class="[
              'font-semibold transition-colors pb-1',
              isActive('/maintenance') 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-black hover:text-primary'
            ]"
          >
            Maintenance
          </RouterLink>
          <RouterLink 
            v-if="canSeeMenuItem(['SUPERADMIN', 'CUSTOMER'])"
            to="/loyalty/coupons" 
            :class="[
              'font-semibold transition-colors pb-1',
              isActive('/loyalty') 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-black hover:text-primary'
            ]"
          >
            Loyalty
          </RouterLink>
        </nav>

        <!-- User Info and Logout -->
        <div v-if="authStore.isAuthenticated" class="flex items-center gap-4">
          <div class="text-right">
            <div class="text-sm font-semibold text-black">{{ authStore.userInfo?.name }}</div>
            <div class="text-xs text-gray-600">{{ authStore.userInfo?.roles?.join(', ') }}</div>
          </div>
          <button
            @click="handleLogout"
            class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md font-semibold transition-colors"
          >
            Logout
          </button>
        </div>

        <!-- Login Button (when not authenticated) -->
        <div v-else class="flex items-center gap-3">
          <RouterLink 
            to="/login"
            class="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-md font-semibold transition-colors"
          >
            Login
          </RouterLink>
        </div>
      </div>
    </div>
  </header>

  <!-- Spacer to prevent content from going under fixed navbar -->
  <div class="h-20"></div>
</template>
