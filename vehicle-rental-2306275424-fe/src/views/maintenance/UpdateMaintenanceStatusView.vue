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
const loading = ref(false)
const error = ref<string | null>(null)

const fetchMaintenanceRecord = async () => {
  try {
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
  }
}

const getNextStatus = (currentStatus: string): string | null => {
  switch (currentStatus) {
    case 'Scheduled':
      return 'In Progress'
    case 'In Progress':
      return 'Completed'
    default:
      return null
  }
}

const handleUpdateStatus = async () => {
  if (!maintenanceRecord.value) return

  const nextStatus = getNextStatus(maintenanceRecord.value.status)
  if (!nextStatus) {
    alert('No status update available for completed maintenance')
    return
  }

  if (!confirm(`Are you sure you want to change status from "${maintenanceRecord.value.status}" to "${nextStatus}"?`)) {
    return
  }

  try {
    loading.value = true
    error.value = null

    const response = await maintenanceService.updateMaintenanceStatus({
      id: maintenanceRecord.value.id,
      newStatus: nextStatus
    })

    if (response.status === 200) {
      alert('Status updated successfully!')
      router.push({ name: 'maintenance-detail', params: { id: maintenanceRecord.value.id } })
    } else {
      error.value = response.message
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to update status'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push({ name: 'maintenance-detail', params: { id: route.params.id } })
}

onMounted(() => {
  fetchMaintenanceRecord()
})
</script>

<template>
  <div class="update-status-page">
    <VNavbar />
    
    <div class="container">
      <div class="header">
        <h1>Update Maintenance Status</h1>
      </div>

      <div v-if="!maintenanceRecord" class="loading">
        <p>Loading...</p>
      </div>

      <div v-else class="form-card">
        <div v-if="error" class="alert alert-error">
          {{ error }}
        </div>

        <div class="status-info">
          <div class="info-section">
            <h3>Maintenance Record Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">ID:</span>
                <span class="value">{{ maintenanceRecord.id }}</span>
              </div>
              <div class="info-item">
                <span class="label">Vehicle:</span>
                <span class="value">{{ maintenanceRecord.vehicleBrand }} {{ maintenanceRecord.vehicleModel }}</span>
              </div>
              <div class="info-item">
                <span class="label">Description:</span>
                <span class="value">{{ maintenanceRecord.description }}</span>
              </div>
            </div>
          </div>

          <div class="status-transition">
            <h3>Status Transition</h3>
            <div class="transition-display">
              <div class="status-box current">
                <span class="label">Current Status</span>
                <span :class="['status-badge', `status-${maintenanceRecord.status.toLowerCase().replace(' ', '-')}`]">
                  {{ maintenanceRecord.status }}
                </span>
              </div>
              
              <div class="arrow">→</div>
              
              <div class="status-box next">
                <span class="label">Next Status</span>
                <span :class="['status-badge', `status-${getNextStatus(maintenanceRecord.status)?.toLowerCase().replace(' ', '-')}`]">
                  {{ getNextStatus(maintenanceRecord.status) || 'No more transitions' }}
                </span>
              </div>
            </div>

            <div v-if="getNextStatus(maintenanceRecord.status)" class="status-description">
              <p><strong>What happens when you update:</strong></p>
              <ul>
                <li v-if="getNextStatus(maintenanceRecord.status) === 'In Progress'">
                  The maintenance work will be marked as in progress
                </li>
                <li v-if="getNextStatus(maintenanceRecord.status) === 'Completed'">
                  The maintenance will be marked as completed
                </li>
                <li v-if="getNextStatus(maintenanceRecord.status) === 'Completed'">
                  The vehicle status will automatically change back to "Available"
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button 
            type="button" 
            class="btn btn-secondary" 
            @click="handleCancel"
            :disabled="loading"
          >
            Cancel
          </button>
          <button 
            type="button" 
            class="btn btn-primary" 
            @click="handleUpdateStatus"
            :disabled="loading || !getNextStatus(maintenanceRecord.status)"
          >
            {{ loading ? 'Updating...' : 'Update Status' }}
          </button>
        </div>
      </div>
    </div>

    <VFooter />
  </div>
</template>

<style scoped>
.update-status-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 20px;
}

.header {
  margin-bottom: 30px;
}

.header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
}

.loading {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
}

.form-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
}

.alert {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.alert-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-info {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.info-section h3,
.status-transition h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.info-item .label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
}

.info-item .value {
  font-size: 15px;
  color: #333;
}

.transition-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 32px;
  background-color: #f8f9fa;
  border-radius: 12px;
}

.status-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  min-width: 200px;
}

.status-box .label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
}

.status-badge {
  display: inline-block;
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-scheduled {
  background-color: #fff3cd;
  color: #856404;
}

.status-in-progress {
  background-color: #cfe2ff;
  color: #084298;
}

.status-completed {
  background-color: #d1e7dd;
  color: #0f5132;
}

.arrow {
  font-size: 32px;
  font-weight: bold;
  color: #1ba0e2;
}

.status-description {
  margin-top: 16px;
  padding: 16px;
  background-color: #e7f3ff;
  border-left: 4px solid #1ba0e2;
  border-radius: 8px;
}

.status-description p {
  margin-bottom: 12px;
  font-weight: 600;
  color: #333;
}

.status-description ul {
  margin-left: 20px;
  color: #666;
}

.status-description li {
  margin-bottom: 8px;
}

.form-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 12px 32px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #1ba0e2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #1589c9;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #5a6268;
}
</style>
