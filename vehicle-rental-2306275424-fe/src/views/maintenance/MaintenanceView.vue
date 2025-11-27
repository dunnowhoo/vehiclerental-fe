<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { maintenanceService } from '@/services/maintenance/maintenance.service'
import type { MaintenanceRecord } from '@/interfaces/maintenance.interface'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const router = useRouter()
const maintenanceRecords = ref<MaintenanceRecord[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const fetchMaintenanceRecords = async () => {
  try {
    loading.value = true
    const response = await maintenanceService.getAllMaintenanceRecords()
    console.log('Maintenance records response:', response)
    if (response.status === 200 && response.data) {
      maintenanceRecords.value = response.data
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

onMounted(() => {
  fetchMaintenanceRecords()
})
</script>

<template>
  <div class="maintenance-page">
    <VNavbar />
    
    <div class="container">
      <div class="header">
        <h1>Maintenance Records</h1>
        <button class="btn-primary" @click="goToCreate">
          + Create New Maintenance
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
              <th>ID</th>
              <th>Vehicle</th>
              <th>Service Date</th>
              <th>Description</th>
              <th>Cost</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in maintenanceRecords" :key="record.id">
              <td>{{ record.id }}</td>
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

    <VFooter />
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

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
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
}

.maintenance-table tbody tr:hover {
  background-color: #f8f9fa;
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
