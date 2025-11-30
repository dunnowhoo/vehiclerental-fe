<script setup lang="ts">
/**
 * Bookings View - Role-Based Access Control
 * 
 * CARA KERJA FILTERING BERDASARKAN ROLE:
 * ========================================
 * 
 * Frontend mengirim HTTP request ke backend endpoint: GET /api/bookings
 * Request ini otomatis menyertakan Bearer Token JWT di Authorization header (lihat api.ts interceptor)
 * 
 * Backend akan:
 * 1. Ekstrak JWT token dari Authorization header
 * 2. Decode JWT token untuk mendapatkan userId dan role
 * 3. Melakukan query filtering berdasarkan role:
 * 
 *    A. SUPERADMIN:
 *       - Query: SELECT * FROM rental_bookings (tidak ada filter)
 *       - Hasil: Melihat SEMUA booking dari semua vendor dan customer
 * 
 *    B. RENTAL_VENDOR:
 *       - Query: SELECT * FROM rental_bookings rb 
 *                JOIN vehicles v ON rb.vehicle_id = v.id 
 *                WHERE v.rental_vendor_id = :vendorIdFromJWT
 *       - Hasil: Hanya melihat booking yang menggunakan kendaraan miliknya
 *       - Filter dilakukan via relasi: Booking → Vehicle → RentalVendor
 * 
 *    C. CUSTOMER:
 *       - Query: SELECT * FROM rental_bookings 
 *                WHERE customer_id = :customerIdFromJWT
 *       - Hasil: Hanya melihat booking yang dia buat sendiri
 * 
 * Frontend TIDAK melakukan filtering manual, semua filtering dilakukan di backend
 * untuk security dan data integrity.
 * 
 * KOLOM YANG DITAMPILKAN:
 * - No (auto-generated)
 * - ID (booking ID)
 * - Vehicle ID
 * - Pick Up Time (formatted)
 * - Drop Off Time (formatted)
 * - Pick Up Location
 * - Status (Upcoming/Ongoing/Done/Cancelled)
 * - Total Price (formatted as Rupiah)
 * - Action (Detail button)
 * 
 * FITUR DATATABLES:
 * - Sorting: Semua kolom dapat di-sort ascending/descending
 * - Search: Search bar untuk filter berdasarkan keyword
 * - Pagination: Default 10 entries per page
 */
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import { useAuthStore } from '@/stores/auth.store'
import DataTable from 'datatables.net-vue3'
import DataTablesCore from 'datatables.net-dt'
import 'datatables.net-dt/css/dataTables.dataTables.min.css'

DataTable.use(DataTablesCore)

const router = useRouter()
const bookingStore = useBookingStore()
const authStore = useAuthStore()

// Role detection
const isSuperadmin = computed(() => authStore.isSuperAdmin())
const isRentalVendor = computed(() => authStore.isRentalVendor())
const isCustomer = computed(() => authStore.isCustomer())
const currentUserId = computed(() => authStore.userInfo?.id || '')

// Role-based bookings filtering via Backend
// Frontend mengirim request dengan Bearer token JWT ke endpoint /bookings
// Backend akan otomatis memfilter data berdasarkan role di JWT:
// 
// 1. SUPERADMIN: Melihat SEMUA booking di sistem (all vehicles, all customers)
// 2. RENTAL_VENDOR: Hanya melihat booking yang menggunakan kendaraan miliknya
//    - Filter: WHERE vehicle.rentalVendorId = vendorIdFromJWT
// 3. CUSTOMER: Hanya melihat booking yang dia buat sendiri
//    - Filter: WHERE booking.customerId = customerIdFromJWT
//
// Frontend tidak perlu melakukan filtering manual karena backend sudah menangani
// berdasarkan JWT token yang dikirim di Authorization header
const bookings = computed(() => bookingStore.bookings)

const loading = computed(() => bookingStore.loading)

// Dynamic page title based on role
const pageTitle = computed(() => {
  if (isSuperadmin.value) return 'All Bookings (All Vendors & Customers)'
  if (isRentalVendor.value) return 'My Bookings (My Vehicles)'
  if (isCustomer.value) return 'My Bookings'
  return 'All Bookings'
})

const pageSubtitle = computed(() => {
  const count = bookings.value.length
  const bookingText = count === 1 ? 'booking' : 'bookings'
  
  if (isSuperadmin.value) {
    return `View and manage all rental bookings in the system (${count} ${bookingText})`
  }
  if (isRentalVendor.value) {
    return `View and manage bookings for your vehicles (${count} ${bookingText})`
  }
  if (isCustomer.value) {
    return `View and manage your rental bookings (${count} ${bookingText})`
  }
  return `View and manage all your rental bookings (${count} ${bookingText})`
})

const columns = [
  { 
    data: null, 
    title: 'No',
    render: (data: any, type: any, row: any, meta: any) => {
      return meta.row + 1
    },
    width: '50px'
  },
  { data: 'id', title: 'ID' },
  { data: 'vehicleId', title: 'Vehicle ID' },
  { 
    data: 'pickUpTime', 
    title: 'Pick Up Time',
    render: (data: string) => {
      return new Date(data).toLocaleString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  },
  { 
    data: 'dropOffTime', 
    title: 'Drop Off Time',
    render: (data: string) => {
      return new Date(data).toLocaleString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  },
  { data: 'pickUpLocation', title: 'Pick Up Location' },
  { 
    data: 'status', 
    title: 'Status',
    render: (data: string) => {
      const statusClass = 
        data === 'Upcoming' ? 'status-upcoming' :
        data === 'Ongoing' ? 'status-ongoing' :
        data === 'Done' ? 'status-done' : 'status-cancelled'
      return `<span class="${statusClass}">${data}</span>`
    }
  },
  { 
    data: 'totalPrice', 
    title: 'Total Price',
    render: (data: number) => {
      return 'Rp' + new Intl.NumberFormat('id-ID').format(data)
    }
  },
  {
    data: null,
    title: 'Action',
    orderable: false,
    render: (data: any, type: any, row: any) => {
      return `<button class="btn-detail" data-id="${row.id}">Detail</button>`
    },
    width: '100px'
  }
]

const viewDetails = (bookingId: string) => {
  router.push({ name: 'detail-booking', params: { id: bookingId } })
}

const goToCreateBooking = () => {
  router.push({ name: 'create-booking' })
}

const goToStatistics = () => {
  router.push({ name: 'booking-statistics' })
}

onMounted(async () => {
  console.log('BookingsView mounted - User Info:', {
    role: authStore.userInfo?.role,
    roles: authStore.userInfo?.roles,
    userId: currentUserId.value,
    isSuperadmin: isSuperadmin.value,
    isRentalVendor: isRentalVendor.value,
    isCustomer: isCustomer.value
  })
  
  await bookingStore.fetchAllBookings()
  
  console.log('Bookings fetched:', {
    count: bookings.value.length,
    bookings: bookings.value
  })
  
  nextTick(() => {
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('btn-detail')) {
        const id = target.getAttribute('data-id')
        if (id) viewDetails(id)
      }
    })
  })
})
</script>

<template>
  <div :class="$style.bookingsContainer">
    <!-- Hero Section -->
    <div :class="$style.hero">
      <div :class="$style.heroContent">
        <h1 :class="$style.heroTitle">Rental Bookings</h1>
        <p :class="$style.heroSubtitle">{{ pageSubtitle }}</p>
      </div>
    </div>

    <!-- Main Content -->
    <div :class="$style.mainContent">
      <div :class="$style.header">
        <h2 :class="$style.pageTitle">{{ pageTitle }}</h2>
        <div :class="$style.buttonGroup">
          <button :class="$style.btnSecondary" @click="goToStatistics">
            📊 Statistics
          </button>
          <button :class="$style.btnPrimary" @click="goToCreateBooking">
            + Create New Booking
          </button>
        </div>
      </div>


      <!-- Loading State -->
      <div v-if="loading" :class="$style.loading">
        <div :class="$style.spinner"></div>
        <p>Loading bookings...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="bookings.length === 0" :class="$style.emptyState">
        <div :class="$style.emptyIcon">📋</div>
        <h3 :class="$style.emptyTitle">No Bookings Found</h3>
        <p :class="$style.emptyText" v-if="isSuperadmin">
          There are no rental bookings in the system yet.
        </p>
        <p :class="$style.emptyText" v-else-if="isRentalVendor">
          No one has booked your vehicles yet. Make sure your vehicles are listed and available.
        </p>
        <p :class="$style.emptyText" v-else-if="isCustomer">
          You haven't made any bookings yet. Start by creating your first rental booking!
        </p>
        <button v-if="isCustomer" :class="$style.btnPrimary" @click="goToCreateBooking">
          + Create Your First Booking
        </button>
      </div>

      <!-- DataTable -->
      <div v-else :class="$style.tableContainer">
        <DataTable 
          :data="bookings" 
          :columns="columns"
          :options="{
            order: [[0, 'desc']],
            pageLength: 10,
            language: {
              search: 'Search:',
              lengthMenu: 'Show _MENU_ entries',
              info: 'Showing _START_ to _END_ of _TOTAL_ bookings',
              paginate: {
                first: 'First',
                last: 'Last',
                next: 'Next',
                previous: 'Previous'
              }
            }
          }"
          class="display"
          width="100%"
        />
      </div>
    </div>
  </div>
</template>

<style module>
.bookingsContainer {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.hero {
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%);
  color: white;
  padding: 4rem 2rem;
  text-align: center;
}

.heroContent {
  max-width: 1200px;
  margin: 0 auto;
}

.roleBadgeContainer {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}

.roleBadgeSuperadmin,
.roleBadgeVendor,
.roleBadgeCustomer {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.5px;
}

.roleBadgeSuperadmin {
  background-color: rgba(147, 51, 234, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.roleBadgeVendor {
  background-color: rgba(59, 130, 246, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.roleBadgeCustomer {
  background-color: rgba(34, 197, 94, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.heroTitle {
  font-size: 3rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
}

.heroSubtitle {
  font-size: 1.25rem;
  opacity: 0.95;
  margin: 0;
}

.mainContent {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.pageTitle {
  font-size: 2rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.buttonGroup {
  display: flex;
  gap: 1rem;
}

.infoBanner {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background-color: #EFF6FF;
  border-left: 4px solid #3B82F6;
  border-radius: 8px;
  margin-bottom: 2rem;
  align-items: flex-start;
}

.infoIcon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.infoContent {
  flex: 1;
}

.infoContent p {
  margin: 0;
  color: #1E40AF;
  line-height: 1.6;
}

.infoContent strong {
  color: #1E3A8A;
}

.btnPrimary,
.btnSecondary {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  font-size: 1rem;
}

.btnPrimary {
  background-color: #3B82F6;
  color: white;
}

.btnPrimary:hover {
  background-color: #2563EB;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.btnSecondary {
  background-color: white;
  color: #3B82F6;
  border: 2px solid #3B82F6;
}

.btnSecondary:hover {
  background-color: #EFF6FF;
  transform: translateY(-2px);
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  gap: 1rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #FF6B35;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.emptyState {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.emptyIcon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.emptyTitle {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 0.5rem 0;
}

.emptyText {
  color: #666;
  margin: 0 0 1.5rem 0;
  max-width: 500px;
}

.tableContainer {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

/* DataTables custom styling */
:global(.dataTables_wrapper) {
  font-family: inherit;
}

:global(.dataTables_wrapper .dataTables_length),
:global(.dataTables_wrapper .dataTables_filter) {
  margin-bottom: 1rem;
}

:global(.dataTables_wrapper .dataTables_filter input) {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-left: 0.5rem;
}

:global(table.dataTable) {
  width: 100% !important;
  border-collapse: collapse;
}

:global(table.dataTable thead th) {
  background-color: #f8f9fa;
  padding: 1rem;
  font-weight: 600;
  color: #333;
  border-bottom: 2px solid #dee2e6;
  text-align: left;
}

:global(table.dataTable tbody td) {
  padding: 1rem;
  border-bottom: 1px solid #dee2e6;
  vertical-align: middle;
}

:global(table.dataTable tbody tr:hover) {
  background-color: #f8f9fa;
}

:global(.status-upcoming) {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  background-color: #DBEAFE;
  color: #1E40AF;
  font-weight: 600;
  font-size: 0.875rem;
}

:global(.status-ongoing) {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  background-color: #FEF3C7;
  color: #92400E;
  font-weight: 600;
  font-size: 0.875rem;
}

:global(.status-done) {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  background-color: #D1FAE5;
  color: #065F46;
  font-weight: 600;
  font-size: 0.875rem;
}

:global(.status-cancelled) {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  background-color: #FEE2E2;
  color: #991B1B;
  font-weight: 600;
  font-size: 0.875rem;
}

:global(.btn-detail) {
  padding: 0.5rem 1rem;
  background-color: #3B82F6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

:global(.btn-detail:hover) {
  background-color: #2563EB;
  transform: translateY(-1px);
}

:global(.dataTables_wrapper .dataTables_paginate .paginate_button) {
  padding: 0.5rem 0.75rem;
  margin: 0 0.25rem;
  border-radius: 6px;
  cursor: pointer;
}

:global(.dataTables_wrapper .dataTables_paginate .paginate_button.current) {
  background-color: #3B82F6;
  color: white !important;
  border: none;
}

:global(.dataTables_wrapper .dataTables_paginate .paginate_button:hover) {
  background-color: #EFF6FF;
  color: #3B82F6 !important;
  border: none;
}

@media (max-width: 768px) {
  .heroTitle {
    font-size: 2rem;
  }

  .heroSubtitle {
    font-size: 1rem;
  }

  .header {
    flex-direction: column;
    align-items: flex-start;
  }

  .buttonGroup {
    width: 100%;
    flex-direction: column;
  }

  .btnPrimary,
  .btnSecondary {
    width: 100%;
  }

  .tableContainer {
    padding: 1rem;
  }
}
</style>
