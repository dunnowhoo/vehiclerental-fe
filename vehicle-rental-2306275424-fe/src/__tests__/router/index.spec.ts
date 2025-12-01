import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// Mock auth store BEFORE importing router
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: vi.fn(() => ({
    token: null,
    isAuthenticated: false,
    userInfo: null,
    hasRole: vi.fn((role: string) => false),
    restoreFromLocalStorage: vi.fn()
  }))
}))

// Mock all view components
vi.mock('../views/HomeView.vue', () => ({ default: { name: 'HomeView', template: '<div>Home</div>' } }))
vi.mock('../views/auth/LoginView.vue', () => ({ default: { name: 'LoginView', template: '<div>Login</div>' } }))
vi.mock('../views/auth/RegisterView.vue', () => ({ default: { name: 'RegisterView', template: '<div>Register</div>' } }))
vi.mock('../views/auth/DebugAuthView.vue', () => ({ default: { name: 'DebugAuthView', template: '<div>Debug</div>' } }))
vi.mock('../views/error/AccessDeniedView.vue', () => ({ default: { name: 'AccessDeniedView', template: '<div>Access Denied</div>' } }))
vi.mock('../views/vehicle/VehicleView.vue', () => ({ default: { name: 'VehicleView', template: '<div>Vehicles</div>' } }))
vi.mock('../views/vehicle/DetailVehicleView.vue', () => ({ default: { name: 'DetailVehicleView', template: '<div>Detail Vehicle</div>' } }))
vi.mock('../views/vehicle/CreateVehicleView.vue', () => ({ default: { name: 'CreateVehicleView', template: '<div>Create Vehicle</div>' } }))
vi.mock('../views/vehicle/EditVehicleView.vue', () => ({ default: { name: 'EditVehicleView', template: '<div>Edit Vehicle</div>' } }))
vi.mock('../views/vehicle/VehicleStatisticsView.vue', () => ({ default: { name: 'VehicleStatisticsView', template: '<div>Vehicle Stats</div>' } }))
vi.mock('../views/booking/BookingsView.vue', () => ({ default: { name: 'BookingsView', template: '<div>Bookings</div>' } }))
vi.mock('../views/booking/DetailBookingView.vue', () => ({ default: { name: 'DetailBookingView', template: '<div>Detail Booking</div>' } }))
vi.mock('../views/booking/CreateBookingView.vue', () => ({ default: { name: 'CreateBookingView', template: '<div>Create Booking</div>' } }))
vi.mock('../views/booking/UpdateBookingDetailsView.vue', () => ({ default: { name: 'UpdateBookingDetailsView', template: '<div>Update Booking Details</div>' } }))
vi.mock('../views/booking/UpdateBookingAddOnsView.vue', () => ({ default: { name: 'UpdateBookingAddOnsView', template: '<div>Update Booking AddOns</div>' } }))
vi.mock('../views/booking/UpdateBookingStatusView.vue', () => ({ default: { name: 'UpdateBookingStatusView', template: '<div>Update Booking Status</div>' } }))
vi.mock('../views/booking/BookingStatisticsView.vue', () => ({ default: { name: 'BookingStatisticsView', template: '<div>Booking Statistics</div>' } }))
vi.mock('../views/maintenance/MaintenanceView.vue', () => ({ default: { name: 'MaintenanceView', template: '<div>Maintenance</div>' } }))
vi.mock('../views/maintenance/CreateMaintenanceView.vue', () => ({ default: { name: 'CreateMaintenanceView', template: '<div>Create Maintenance</div>' } }))
vi.mock('../views/maintenance/DetailMaintenanceView.vue', () => ({ default: { name: 'DetailMaintenanceView', template: '<div>Detail Maintenance</div>' } }))
vi.mock('../views/maintenance/EditMaintenanceView.vue', () => ({ default: { name: 'EditMaintenanceView', template: '<div>Edit Maintenance</div>' } }))
vi.mock('../views/maintenance/UpdateMaintenanceStatusView.vue', () => ({ default: { name: 'UpdateMaintenanceStatusView', template: '<div>Update Maintenance Status</div>' } }))
vi.mock('../views/loyalty/AvailableCouponsView.vue', () => ({ default: { name: 'AvailableCouponsView', template: '<div>Available Coupons</div>' } }))
vi.mock('../views/loyalty/PurchasedCouponsView.vue', () => ({ default: { name: 'PurchasedCouponsView', template: '<div>Purchased Coupons</div>' } }))
vi.mock('../views/loyalty/CreateCouponView.vue', () => ({ default: { name: 'CreateCouponView', template: '<div>Create Coupon</div>' } }))
vi.mock('../views/loyalty/EditCouponView.vue', () => ({ default: { name: 'EditCouponView', template: '<div>Edit Coupon</div>' } }))

describe('Router', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetModules()
  })

  describe('Route Definitions', () => {
    it('should have all public routes defined', async () => {
      const { default: router } = await import('@/router/index')
      
      const publicRouteNames = ['login', 'register', 'debug-auth', 'access-denied', 'home']
      
      publicRouteNames.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route, `Route ${name} should be defined`).toBeDefined()
      })
    })

    it('should have all vehicle routes defined', async () => {
      const { default: router } = await import('@/router/index')

      const vehicleRouteNames = ['vehicles', 'create-vehicle', 'edit-vehicle', 'detail-vehicle']
      
      vehicleRouteNames.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route, `Route ${name} should be defined`).toBeDefined()
      })
    })

    it('should have all booking routes defined', async () => {
      const { default: router } = await import('@/router/index')

      const bookingRouteNames = [
        'bookings',
        'create-booking',
        'detail-booking',
        'update-booking-details',
        'update-booking-addons',
        'update-booking-status',
        'booking-statistics'
      ]
      
      bookingRouteNames.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route, `Route ${name} should be defined`).toBeDefined()
      })
    })

    it('should have all maintenance routes defined', async () => {
      const { default: router } = await import('@/router/index')

      const maintenanceRouteNames = ['maintenance', 'maintenance-create']
      
      maintenanceRouteNames.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route, `Route ${name} should be defined`).toBeDefined()
      })
    })

    it('should have all loyalty routes defined', async () => {
      const { default: router } = await import('@/router/index')

      const loyaltyRouteNames = ['loyalty-coupons', 'loyalty-purchased', 'loyalty-create-coupon', 'loyalty-edit-coupon']
      
      loyaltyRouteNames.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route, `Route ${name} should be defined`).toBeDefined()
      })
    })
  })

  describe('Route Meta', () => {
    it('should mark public routes as not requiring auth', async () => {
      const { default: router } = await import('@/router/index')

      const publicRoutes = ['login', 'register', 'access-denied', 'home']
      
      publicRoutes.forEach(name => {
        const route = router.getRoutes().find(r => r.name === name)
        expect(route?.meta.requiresAuth).toBe(false)
      })
    })

    it('should mark vehicle routes as requiring auth and specific roles', async () => {
      const { default: router } = await import('@/router/index')

      const vehicleRoute = router.getRoutes().find(r => r.name === 'vehicles')
      expect(vehicleRoute?.meta.requiresAuth).toBe(true)
      expect(vehicleRoute?.meta.roles).toContain('SUPERADMIN')
      expect(vehicleRoute?.meta.roles).toContain('RENTAL_VENDOR')
    })

    it('should mark booking routes as requiring auth', async () => {
      const { default: router } = await import('@/router/index')

      const bookingsRoute = router.getRoutes().find(r => r.name === 'bookings')
      expect(bookingsRoute?.meta.requiresAuth).toBe(true)
    })

    it('should mark create-booking for SUPERADMIN and CUSTOMER only', async () => {
      const { default: router } = await import('@/router/index')

      const createBookingRoute = router.getRoutes().find(r => r.name === 'create-booking')
      expect(createBookingRoute?.meta.roles).toContain('SUPERADMIN')
      expect(createBookingRoute?.meta.roles).toContain('CUSTOMER')
      expect(createBookingRoute?.meta.roles).not.toContain('RENTAL_VENDOR')
    })

    it('should mark loyalty-create-coupon for SUPERADMIN only', async () => {
      const { default: router } = await import('@/router/index')

      const createCouponRoute = router.getRoutes().find(r => r.name === 'loyalty-create-coupon')
      expect(createCouponRoute?.meta.roles).toEqual(['SUPERADMIN'])
    })
  })

  describe('Route Paths', () => {
    it('should have correct paths for vehicle routes', async () => {
      const { default: router } = await import('@/router/index')

      expect(router.getRoutes().find(r => r.name === 'vehicles')?.path).toBe('/vehicles')
      expect(router.getRoutes().find(r => r.name === 'create-vehicle')?.path).toBe('/vehicles/add')
      expect(router.getRoutes().find(r => r.name === 'edit-vehicle')?.path).toBe('/vehicles/:id/edit')
      expect(router.getRoutes().find(r => r.name === 'detail-vehicle')?.path).toBe('/vehicles/:id')
    })

    it('should have correct paths for booking routes', async () => {
      const { default: router } = await import('@/router/index')

      expect(router.getRoutes().find(r => r.name === 'bookings')?.path).toBe('/bookings')
      expect(router.getRoutes().find(r => r.name === 'create-booking')?.path).toBe('/bookings/create')
      expect(router.getRoutes().find(r => r.name === 'booking-statistics')?.path).toBe('/bookings/statistics')
    })

    it('should have correct paths for maintenance routes', async () => {
      const { default: router } = await import('@/router/index')

      expect(router.getRoutes().find(r => r.name === 'maintenance')?.path).toBe('/maintenance')
      expect(router.getRoutes().find(r => r.name === 'maintenance-create')?.path).toBe('/maintenance/create')
    })

    it('should have correct paths for loyalty routes', async () => {
      const { default: router } = await import('@/router/index')

      expect(router.getRoutes().find(r => r.name === 'loyalty-coupons')?.path).toBe('/loyalty/coupons')
      expect(router.getRoutes().find(r => r.name === 'loyalty-purchased')?.path).toBe('/loyalty/purchased')
      expect(router.getRoutes().find(r => r.name === 'loyalty-create-coupon')?.path).toBe('/loyalty/coupons/create')
    })
  })
})
