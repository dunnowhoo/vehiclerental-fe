<script setup lang="ts">
/**
 * Maintenance Records View - Role-Based Access Control
 * 
 * CARA KERJA FILTERING BERDASARKAN ROLE:
 * ========================================
 * 
 * Frontend mengirim HTTP request ke backend endpoint: GET /api/maintenance
 * Request ini otomatis menyertakan Bearer Token JWT di Authorization header
 * 
 * Backend akan:
 * 1. Ekstrak JWT token dari Authorization header
 * 2. Decode JWT token untuk mendapatkan userId dan role
 * 3. Melakukan query filtering berdasarkan role:
 * 
 *    A. SUPERADMIN:
 *       - Query: SELECT * FROM maintenance_records (tidak ada filter)
 *       - Hasil: Melihat SEMUA maintenance record dari semua vendor
 * 
 *    B. RENTAL_VENDOR:
 *       - Query: SELECT m.* FROM maintenance_records m
 *                JOIN vehicles v ON m.vehicle_id = v.id
 *                WHERE v.rental_vendor_id = :vendorIdFromJWT
 *       - Hasil: Hanya melihat maintenance record untuk kendaraan miliknya
 *       - Filter dilakukan via relasi: Maintenance → Vehicle → RentalVendor
 * 
 * FITUR:
 * - Sort by: ID, Vehicle ID, Cost (ascending/descending)
 * - Search by: keyword (vehicle, description)
 * - Filter by: Status (Scheduled/In Progress/Completed)
 */
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { maintenanceService } from '@/services/maintenance/maintenance.service'
import type { MaintenanceRecord } from '@/interfaces/maintenance.interface'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const router = useRouter()
const authStore = useAuthStore()

const baseMaintenanceRecords = ref<MaintenanceRecord[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Filters and sorting
const searchKeyword = ref('')
const selectedStatus = ref<string | null>(null)
const sortField = ref<'id' | 'vehicleId' | 'cost' | null>(null)
const sortDirection = ref<'asc' | 'desc'>('asc')

// Role detection
const isSuperadmin = computed(() => authStore.isSuperAdmin())
const isRentalVendor = computed(() => authStore.isRentalVendor())
const currentUserId = computed(() => authStore.userInfo?.id || '')

// Dynamic page title
const pageTitle = computed(() => {
  if (isSuperadmin.value) return 'All Maintenance Records (All Vendors)'
  if (isRentalVendor.value) return 'My Maintenance Records (My Vehicles)'
  return 'Maintenance Records'
})

// Available status filters
const statusOptions = [
  { label: 'All Status', value: null },
  { label: 'Scheduled', value: 'Scheduled' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Completed', value: 'Completed' }
]

// Computed filtered and sorted records
const maintenanceRecords = computed(() => {
  let result = [...baseMaintenanceRecords.value]
  
  // Apply search filter
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(record => 
      record.vehicleBrand?.toLowerCase().includes(keyword) ||
      record.vehicleModel?.toLowerCase().includes(keyword) ||
      record.vehicleLicensePlate?.toLowerCase().includes(keyword) ||
      record.description?.toLowerCase().includes(keyword) ||
      record.id?.toLowerCase().includes(keyword)
    )
  }
  
  // Apply status filter
  if (selectedStatus.value) {
    result = result.filter(record => record.status === selectedStatus.value)
  }
  
  // Apply sorting
  if (sortField.value) {
    result.sort((a, b) => {
      let compareValue = 0
      
      if (sortField.value === 'id') {
        compareValue = a.id.localeCompare(b.id)
      } else if (sortField.value === 'vehicleId') {
        compareValue = a.vehicleId.localeCompare(b.vehicleId)
      } else if (sortField.value === 'cost') {
        compareValue = a.cost - b.cost
      }
      
      return sortDirection.value === 'asc' ? compareValue : -compareValue
    })
  }
  
  return result
})

const recordCount = computed(() => maintenanceRecords.value.length)
const totalCount = computed(() => baseMaintenanceRecords.value.length)

const fetchMaintenanceRecords = async () => {
  try {
    loading.value = true
    error.value = null
    
    console.log('Fetching maintenance records - User Info:', {
      role: authStore.userInfo?.role,
      userId: currentUserId.value,
      isSuperadmin: isSuperadmin.value,
      isRentalVendor: isRentalVendor.value
    })
    
    const response = await maintenanceService.getAllMaintenanceRecords()
    console.log('Maintenance records response:', response)
    
    if (response.status === 200 && response.data) {
      baseMaintenanceRecords.value = response.data
      console.log('Maintenance records loaded:', {
        count: baseMaintenanceRecords.value.length,
        records: baseMaintenanceRecords.value
      })
    } else {
      error.value = response.message || 'Failed to fetch maintenance records'
    }
  } catch (err) {
    error.value = 'Failed to fetch maintenance records'
    console.error('Error fetching maintenance records:', err)
  } finally {
    loading.value = false
  }
}

const handleSort = (field: 'id' | 'vehicleId' | 'cost') => {
  if (sortField.value === field) {
    // Toggle direction if same field
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    // New field, default to ascending
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

const getSortIcon = (field: 'id' | 'vehicleId' | 'cost') => {
  if (sortField.value !== field) return '⇅'
  return sortDirection.value === 'asc' ? '↑' : '↓'
}

const clearFilters = () => {
  searchKeyword.value = ''
  selectedStatus.value = null
  sortField.value = null
  sortDirection.value = 'asc'
}

const goToDetail = (id: string) => {
  if (!id) {
    console.error('Invalid ID for detail view')
    return
  }
  router.push({ name: 'maintenance-detail', params: { id } })
}

const goToCreate = () => {
  router.push({ name: 'maintenance-create' })
}

const goToEdit = (id: string) => {
  if (!id) {
    console.error('Invalid ID for edit view')
    return
  }
  router.push({ name: 'maintenance-edit', params: { id } })
}

const goToUpdateStatus = (id: string) => {
  if (!id) {
    console.error('Invalid ID for update status view')
    return
  }
  router.push({ name: 'maintenance-update-status', params: { id } })
}

const handleDelete = async (id: string) => {
  if (!confirm('Are you sure you want to delete this maintenance record?')) {
    return
  }

  try {
    const response = await maintenanceService.deleteMaintenanceRecord(id)
    if (response.status === 200) {
      alert('Maintenance record deleted successfully')
      fetchMaintenanceRecords()
    } else {
      alert(`Error: ${response.message}`)
    }
  } catch (err) {
    alert('Failed to delete maintenance record')
    console.error(err)
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  switch (status) {
    case 'Scheduled':
      return 'status-scheduled'
    case 'In Progress':
      return 'status-progress'
    case 'Completed':
      return 'status-completed'
    default:
      return ''
  }
}

onMounted(async () => {
  await fetchMaintenanceRecords()
})
</script>

<template>
  <div class="maintenance-page">
    <VNavbar />
    
    <div class="container">

      <div class="header">
        <div>
          <h1>{{ pageTitle }}</h1>
          <p class="subtitle">
            Showing {{ recordCount }} of {{ totalCount }} records
            <span v-if="searchKeyword || selectedStatus"> (filtered)</span>
          </p>
        </div>
        <button class="btn-primary" @click="goToCreate">
          + Create New Maintenance
        </button>
      </div>

      <!-- Search and Filters -->
      <div class="filters-section">
        <div class="search-container">
          <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M19 19L14.65 14.65" stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input 
            v-model="searchKeyword"
            type="text" 
            placeholder="Search by vehicle, description, or ID..."
            class="search-input"
          />
          <button v-if="searchKeyword" @click="searchKeyword = ''" class="clear-button">✕</button>
        </div>

        <div class="status-filter">
          <label>Status:</label>
          <select v-model="selectedStatus" class="filter-select">
            <option v-for="status in statusOptions" :key="status.value || 'all'" :value="status.value">
              {{ status.label }}
            </option>
          </select>
        </div>

        <button v-if="searchKeyword || selectedStatus || sortField" @click="clearFilters" class="btn-clear-filters">
          Clear All Filters
        </button>
      </div>

      <!-- Sorting Controls -->
      <div class="sorting-container">
        <div class="sort-label">Sort by:</div>
        <button 
          @click="handleSort('id')"
          :class="['sort-button', sortField === 'id' ? 'sort-button-active' : '']"
        >
          ID {{ getSortIcon('id') }}
        </button>
        <button 
          @click="handleSort('vehicleId')"
          :class="['sort-button', sortField === 'vehicleId' ? 'sort-button-active' : '']"
        >
          Vehicle ID {{ getSortIcon('vehicleId') }}
        </button>
        <button 
          @click="handleSort('cost')"
          :class="['sort-button', sortField === 'cost' ? 'sort-button-active' : '']"
        >
          Cost {{ getSortIcon('cost') }}
        </button>
      </div>

      <div v-if="loading" class="loading">
        <p>Loading maintenance records...</p>
      </div>

      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
      </div>

      <div v-else-if="maintenanceRecords.length === 0" class="empty">
        <p>No maintenance records found</p>
      </div>

      <div v-else class="table-container">
        <table class="maintenance-table">
          <thead>
            <tr>
              <th>#</th>
              <th>ID</th>
              <th>Vehicle ID</th>
              <th>Vehicle</th>
              <th>Service Date</th>
              <th>Description</th>
              <th>Cost</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(record, index) in maintenanceRecords" :key="record.id">
              <td class="row-number">{{ index + 1 }}</td>
              <td class="id-cell">{{ record.id }}</td>
              <td class="vehicle-id-cell">{{ record.vehicleId }}</td>
              <td>
                <div class="vehicle-info">
                  <div class="vehicle-name">{{ record.vehicleBrand }} {{ record.vehicleModel }}</div>
                  <div class="vehicle-plate">{{ record.vehicleLicensePlate }}</div>
                </div>
              </td>
              <td>{{ formatDate(record.serviceDate) }}</td>
              <td class="description">{{ record.description }}</td>
              <td class="cost">{{ formatCurrency(record.cost) }}</td>
              <td>
                <span :class="['status-badge', getStatusClass(record.status)]">
                  {{ record.status }}
                </span>
              </td>
              <td>
                <div class="actions">
                  <button class="btn-action btn-view" @click="goToDetail(record.id)">
                    View
                  </button>
                  <button 
                    class="btn-action btn-edit" 
                    @click="goToEdit(record.id)"
                    :disabled="record.status === 'Completed'"
                  >
                    Edit
                  </button>
                  <button 
                    class="btn-action btn-status" 
                    @click="goToUpdateStatus(record.id)"
                    :disabled="record.status === 'Completed'"
                  >
                    Update Status
                  </button>
                  <button 
                    class="btn-action btn-delete" 
                    @click="handleDelete(record.id)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<style scoped>
.maintenance-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
}

.role-badge-container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.role-badge {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: 0.5px;
}

.role-badge-superadmin {
  background: linear-gradient(135deg, #9333EA 0%, #A855F7 100%);
  color: white;
  border: 2px solid #7C3AED;
}

.role-badge-vendor {
  background: linear-gradient(135deg, #1ba0e2 0%, #3b9fd8 100%);
  color: white;
  border: 2px solid #0D7FCC;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 20px;
}

.header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin: 8px 0 0 0;
}

.info-banner {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background-color: #EFF6FF;
  border-left: 4px solid #1ba0e2;
  border-radius: 8px;
  margin-bottom: 24px;
  align-items: flex-start;
}

.info-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.info-content {
  flex: 1;
}

.info-content p {
  margin: 0;
  color: #1E40AF;
  line-height: 1.6;
}

.info-content strong {
  color: #1E3A8A;
}

.filters-section {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.search-container {
  flex: 1;
  min-width: 300px;
  max-width: 500px;
  height: 45px;
  border-radius: 8px;
  background-color: white;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 12px;
  border: 2px solid #e0e0e0;
  transition: border-color 0.2s;
}

.search-container:focus-within {
  border-color: #1ba0e2;
}

.search-icon {
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  outline: none;
  color: #000;
}

.search-input::placeholder {
  color: #9CA3AF;
}

.clear-button {
  padding: 0.25rem 0.5rem;
  background-color: rgba(0, 0, 0, 0.1);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.6);
  transition: all 0.2s;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-button:hover {
  background-color: rgba(0, 0, 0, 0.2);
  color: #000;
}

.status-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-filter label {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.filter-select {
  padding: 10px 16px;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
  background-color: white;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s;
  min-width: 150px;
}

.filter-select:focus {
  outline: none;
  border-color: #1ba0e2;
}

.btn-clear-filters {
  padding: 10px 20px;
  border-radius: 8px;
  background-color: #FEE2E2;
  border: 2px solid #EF4444;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.2s;
  color: #991B1B;
}

.btn-clear-filters:hover {
  background-color: #FECACA;
}

.sorting-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.sort-label {
  font-weight: 600;
  color: rgba(0, 0, 0, 0.7);
  font-size: 14px;
}

.sort-button {
  padding: 8px 16px;
  border-radius: 8px;
  background-color: #f9f9f9;
  border: 2px solid transparent;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.2s;
  color: rgba(0, 0, 0, 0.7);
}

.sort-button:hover {
  background-color: #ececec;
  border-color: #1ba0e2;
}

.sort-button-active {
  background-color: #1ba0e2;
  color: white;
  border-color: #0D7FCC;
}

.sort-button-active:hover {
  background-color: #0D7FCC;
}

.btn-primary {
  background-color: #1ba0e2;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-primary:hover {
  background-color: #1589c9;
}

.loading,
.error,
.empty {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.error {
  color: #dc3545;
}

.table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.maintenance-table {
  width: 100%;
  border-collapse: collapse;
}

.maintenance-table thead {
  background-color: #1ba0e2;
  color: white;
}

.maintenance-table th {
  padding: 16px;
  text-align: left;
  font-weight: 600;
  font-size: 14px;
  text-transform: uppercase;
}

.maintenance-table td {
  padding: 16px;
  border-bottom: 1px solid #eee;
  vertical-align: middle;
}

.maintenance-table tbody tr:hover {
  background-color: #f8f9fa;
}

.row-number {
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.id-cell {
  font-size: 12px;
  color: #666;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-id-cell {
  font-size: 12px;
  color: #1ba0e2;
  font-weight: 500;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vehicle-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.vehicle-name {
  font-weight: 600;
  color: #333;
}

.vehicle-plate {
  font-size: 12px;
  color: #666;
}

.description {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cost {
  font-weight: 600;
  color: #ff9e0c;
}

.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-scheduled {
  background-color: #fff3cd;
  color: #856404;
}

.status-progress {
  background-color: #cfe2ff;
  color: #084298;
}

.status-completed {
  background-color: #d1e7dd;
  color: #0f5132;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-action {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-view {
  background-color: #6c757d;
  color: white;
}

.btn-view:hover {
  background-color: #5a6268;
}

.btn-edit {
  background-color: #0dcaf0;
  color: white;
}

.btn-edit:hover:not(:disabled) {
  background-color: #0bb5d7;
}

.btn-status {
  background-color: #ffc107;
  color: #333;
}

.btn-status:hover:not(:disabled) {
  background-color: #e0a800;
}

.btn-delete {
  background-color: #dc3545;
  color: white;
}

.btn-delete:hover {
  background-color: #bb2d3b;
}

.btn-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
