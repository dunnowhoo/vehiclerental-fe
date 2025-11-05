import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

// Vehicle Views
import VehicleListView from '../views/vehicle/VehicleView.vue'
import DetailVehicleView from '../views/vehicle/DetailVehicleView.vue'
import CreateVehicleView from '../views/vehicle/CreateVehicleView.vue'
import EditVehicleView from '../views/vehicle/EditVehicleView.vue'

// Booking Views
import BookingsView from '../views/booking/BookingsView.vue'
import DetailBookingView from '../views/booking/DetailBookingView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    
    // Vehicle Routes
    {
      path: '/vehicles',
      name: 'vehicles',
      component: VehicleListView,
    },
    {
      path: '/vehicles/statistics',
      name: 'vehicle-statistics',
      component: () => import('../views/vehicle/VehicleStatisticsView.vue'),
    },
    {
      path: '/vehicles/add',
      name: 'create-vehicle',
      component: CreateVehicleView,
    },
    {
      path: '/vehicles/:id/edit',
      name: 'edit-vehicle',
      component: EditVehicleView,
    },
    {
      path: '/vehicles/:id',
      name: 'detail-vehicle',
      component: DetailVehicleView,
    },

    // Booking Routes
    {
      path: '/bookings',
      name: 'bookings',
      component: BookingsView,
    },
    {
      path: '/bookings/:id',
      name: 'detail-booking',
      component: DetailBookingView,
    },
  ],
})

export default router