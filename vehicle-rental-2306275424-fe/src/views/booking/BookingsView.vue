<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import DataTable from 'datatables.net-vue3'
import DataTablesCore from 'datatables.net-dt'
import 'datatables.net-dt/css/dataTables.dataTables.min.css'

DataTable.use(DataTablesCore)

const router = useRouter()
const bookingStore = useBookingStore()
const bookings = computed(() => bookingStore.bookings)
const loading = computed(() => bookingStore.loading)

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
  await bookingStore.fetchAllBookings()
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
        <p :class="$style.heroSubtitle">View and manage all your rental bookings</p>
      </div>
    </div>

    <!-- Main Content -->
    <div :class="$style.mainContent">
      <div :class="$style.header">
        <h2 :class="$style.pageTitle">All Bookings</h2>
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
