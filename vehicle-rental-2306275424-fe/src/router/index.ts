import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import HomeView from '../views/HomeView.vue'

// Auth Views
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'
import DebugAuthView from '../views/auth/DebugAuthView.vue'

// Error Views
import AccessDeniedView from '../views/error/AccessDeniedView.vue'

// Vehicle Views
import VehicleListView from '../views/vehicle/VehicleView.vue'
import DetailVehicleView from '../views/vehicle/DetailVehicleView.vue'
import CreateVehicleView from '../views/vehicle/CreateVehicleView.vue'
import EditVehicleView from '../views/vehicle/EditVehicleView.vue'

// Booking Views
import BookingsView from '../views/booking/BookingsView.vue'
import DetailBookingView from '../views/booking/DetailBookingView.vue'
import CreateBookingView from '../views/booking/CreateBookingView.vue'
import UpdateBookingDetailsView from '../views/booking/UpdateBookingDetailsView.vue'
import UpdateBookingAddOnsView from '../views/booking/UpdateBookingAddOnsView.vue'
import UpdateBookingStatusView from '../views/booking/UpdateBookingStatusView.vue'
import BookingStatisticsView from '../views/booking/BookingStatisticsView.vue'

// Maintenance Views
import MaintenanceView from '../views/maintenance/MaintenanceView.vue'
import CreateMaintenanceView from '../views/maintenance/CreateMaintenanceView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Auth Routes (Public)
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { requiresAuth: false }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { requiresAuth: false }
    },
    {
      path: '/debug-auth',
      name: 'debug-auth',
      component: DebugAuthView,
      meta: { requiresAuth: false }
    },

    // Error Routes
    {
      path: '/access-denied',
      name: 'access-denied',
      component: AccessDeniedView,
      meta: { requiresAuth: false }
    },

    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: false } // Home page public
    },
    
    // Vehicle Routes
    {
      path: '/vehicles',
      name: 'vehicles',
      component: VehicleListView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/vehicles/statistics',
      name: 'vehicle-statistics',
      component: () => import('../views/vehicle/VehicleStatisticsView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/vehicles/add',
      name: 'create-vehicle',
      component: CreateVehicleView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/vehicles/:id/edit',
      name: 'edit-vehicle',
      component: EditVehicleView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/vehicles/:id',
      name: 'detail-vehicle',
      component: DetailVehicleView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },

    // Booking Routes
    {
      path: '/bookings',
      name: 'bookings',
      component: BookingsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/statistics',
      name: 'booking-statistics',
      component: BookingStatisticsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/create',
      name: 'create-booking',
      component: CreateBookingView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'CUSTOMER'] }
    },
    {
      path: '/bookings/:id/update-details',
      name: 'update-booking-details',
      component: UpdateBookingDetailsView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'CUSTOMER'] }
    },
    {
      path: '/bookings/:id/update-addons',
      name: 'update-booking-addons',
      component: UpdateBookingAddOnsView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'CUSTOMER'] }
    },
    {
      path: '/bookings/:id/update-status',
      name: 'update-booking-status',
      component: UpdateBookingStatusView,
      meta: { requiresAuth: true }
    },
    {
      path: '/bookings/:id',
      name: 'detail-booking',
      component: DetailBookingView,
      meta: { requiresAuth: true }
    },

    // Maintenance Routes
    {
      path: '/maintenance',
      name: 'maintenance',
      component: MaintenanceView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/maintenance/create',
      name: 'maintenance-create',
      component: CreateMaintenanceView,
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/maintenance/:id',
      name: 'maintenance-detail',
      component: () => import('../views/maintenance/DetailMaintenanceView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/maintenance/:id/edit',
      name: 'maintenance-edit',
      component: () => import('../views/maintenance/EditMaintenanceView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },
    {
      path: '/maintenance/:id/update-status',
      name: 'maintenance-update-status',
      component: () => import('../views/maintenance/UpdateMaintenanceStatusView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'RENTAL_VENDOR'] }
    },

    // Loyalty Routes
    {
      path: '/loyalty/coupons',
      name: 'loyalty-coupons',
      component: () => import('../views/loyalty/AvailableCouponsView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN', 'CUSTOMER'] }
    },
    {
      path: '/loyalty/purchased',
      name: 'loyalty-purchased',
      component: () => import('../views/loyalty/PurchasedCouponsView.vue'),
      meta: { requiresAuth: true, roles: ['CUSTOMER'] }
    },
    {
      path: '/loyalty/coupons/create',
      name: 'loyalty-create-coupon',
      component: () => import('../views/loyalty/CreateCouponView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN'] }
    },
    {
      path: '/loyalty/coupons/:id/edit',
      name: 'loyalty-edit-coupon',
      component: () => import('../views/loyalty/EditCouponView.vue'),
      meta: { requiresAuth: true, roles: ['SUPERADMIN'] }
    },
  ],
})

// Navigation Guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.meta.requiresAuth !== false; // Default to true
  const roles = to.meta.roles as string[] | undefined;

  // Debug logging
  console.log('Navigation Guard:', {
    to: to.name,
    requiresAuth,
    isAuthenticated: authStore.isAuthenticated,
    userRoles: authStore.userInfo?.roles,
    requiredRoles: roles
  });

  if (requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login if not authenticated
    console.log('Redirecting to login - not authenticated');
    next({ name: 'login', query: { redirect: to.fullPath } });
  } else if ((to.name === 'login' || to.name === 'register') && authStore.isAuthenticated) {
    // Redirect to home if already logged in and trying to access login/register
    console.log('Redirecting to home - already logged in');
    next({ name: 'home' });
  } else if (roles && roles.length > 0) {
    // Check if user has required role
    const hasRole = roles.some(role => authStore.hasRole(role));
    if (!hasRole) {
      // Unauthorized - redirect to access denied page
      console.log('Access denied - insufficient role');
      alert('You do not have permission to access this page');
      next({ name: 'home' });
    } else {
      console.log('Access granted');
      next();
    }
  } else {
    console.log('No auth check needed');
    next();
  }
});

export default router