<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { maintenanceService } from '@/services/maintenance/maintenance.service'
import type { MaintenanceRecord } from '@/interfaces/maintenance.interface'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const router = useRouter()
const route = useRoute()

const maintenanceRecord = ref<MaintenanceRecord | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const fetchMaintenanceRecord = async () => {
  try {
    loading.value = true
    const id = route.params.id as string
    const response = await maintenanceService.getMaintenanceRecordById(id)
    
    if (response.status === 200) {
      maintenanceRecord.value = response.data
    } else {
      error.value = response.message
    }
  } catch (err) {
    error.value = 'Failed to fetch maintenance record'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({ name: 'maintenance' })
}

const goToEdit = () => {
  router.push({ name: 'maintenance-edit', params: { id: maintenanceRecord.value?.id } })
}

const goToUpdateStatus = () => {
  router.push({ name: 'maintenance-update-status', params: { id: maintenanceRecord.value?.id } })
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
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
  fetchMaintenanceRecord()
})
</script>

<template>
  <div class="detail-maintenance-page">
    <VNavbar />
    
    <div class="container">
      <div class="header">
        <button class="btn-back" @click="goBack">
          ← Back to Maintenance List
        </button>
        <h1>Maintenance Record Details</h1>
      </div>

      <div v-if="loading" class="loading">
        <p>Loading maintenance record...</p>
      </div>

      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
      </div>

      <div v-else-if="maintenanceRecord" class="detail-card">
        <div class="card-header">
          <div>
            <h2>{{ maintenanceRecord.id }}</h2>
            <span :class="['status-badge', getStatusClass(maintenanceRecord.status)]">
              {{ maintenanceRecord.status }}
            </span>
          </div>
          <div class="actions">
            <button 
              class="btn btn-edit" 
              @click="goToEdit"
              :disabled="maintenanceRecord.status === 'Completed'"
            >
              Edit
            </button>
            <button 
              class="btn btn-status" 
              @click="goToUpdateStatus"
              :disabled="maintenanceRecord.status === 'Completed'"
            >
              Update Status
            </button>
          </div>
        </div>

        <div class="card-body">
          <div class="section">
            <h3>Vehicle Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Vehicle ID:</span>
                <span class="value">{{ maintenanceRecord.vehicleId }}</span>
              </div>
              <div class="info-item">
                <span class="label">Brand & Model:</span>
                <span class="value">{{ maintenanceRecord.vehicleBrand }} {{ maintenanceRecord.vehicleModel }}</span>
              </div>
              <div class="info-item">
                <span class="label">License Plate:</span>
                <span class="value">{{ maintenanceRecord.vehicleLicensePlate }}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <h3>Maintenance Details</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Service Date:</span>
                <span class="value">{{ formatDate(maintenanceRecord.serviceDate) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Cost:</span>
                <span class="value cost">{{ formatCurrency(maintenanceRecord.cost) }}</span>
              </div>
              <div class="info-item full-width">
                <span class="label">Description:</span>
                <span class="value">{{ maintenanceRecord.description }}</span>
              </div>
              <div v-if="maintenanceRecord.vendorNote" class="info-item full-width">
                <span class="label">Vendor Note:</span>
                <span class="value">{{ maintenanceRecord.vendorNote }}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <h3>Record Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Created At:</span>
                <span class="value">{{ maintenanceRecord.createdAt ? formatDate(maintenanceRecord.createdAt) : '-' }}</span>
              </div>
              <div class="info-item">
                <span class="label">Last Updated:</span>
                <span class="value">{{ maintenanceRecord.updatedAt ? formatDate(maintenanceRecord.updatedAt) : '-' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <VFooter />
  </div>
</template>

<style scoped>
.detail-maintenance-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px;
}

.header {
  margin-bottom: 30px;
}

.btn-back {
  background: none;
  border: none;
  color: #1ba0e2;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 16px;
  padding: 8px 0;
  transition: color 0.3s;
}

.btn-back:hover {
  color: #1589c9;
}

.header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
}

.loading,
.error {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.error {
  color: #dc3545;
}

.detail-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  border-bottom: 2px solid #f0f0f0;
  background-color: #fafafa;
}

.card-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}

.status-badge {
  display: inline-block;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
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
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

.card-body {
  padding: 32px;
}

.section {
  margin-bottom: 32px;
}

.section:last-child {
  margin-bottom: 0;
}

.section h3 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1ba0e2;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-item .label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
}

.info-item .value {
  font-size: 16px;
  color: #333;
}

.info-item .value.cost {
  font-weight: 700;
  color: #ff9e0c;
  font-size: 18px;
}
</style>
