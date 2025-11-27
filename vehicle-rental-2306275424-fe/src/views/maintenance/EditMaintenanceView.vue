<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { maintenanceService } from '@/services/maintenance/maintenance.service'
import { VehicleService } from '@/services/vehicle/vehicle.service'
import type { MaintenanceRecord } from '@/interfaces/maintenance.interface'
import type { Vehicle } from '@/interfaces/vehicle.interface'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const router = useRouter()
const route = useRoute()
const vehicleService = VehicleService.getInstance()

const formData = ref({
  id: '',
  vehicleId: '',
  serviceDate: '',
  description: '',
  cost: 0,
  vendorNote: '',
  status: ''
})

const vehicles = ref<Vehicle[]>([])
const selectedVehicle = ref<Vehicle | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const fetchData = async () => {
  try {
    const id = route.params.id as string
    
    // Fetch maintenance record
    const response = await maintenanceService.getMaintenanceRecordById(id)
    if (response.status === 200) {
      const record = response.data
      formData.value = {
        id: record.id,
        vehicleId: record.vehicleId,
        serviceDate: new Date(record.serviceDate).toISOString().slice(0, 16),
        description: record.description,
        cost: record.cost,
        vendorNote: record.vendorNote || '',
        status: record.status
      }
    }
    
    // Fetch vehicles
    vehicles.value = await vehicleService.getAllVehicles()
    onVehicleSelect()
  } catch (err) {
    console.error('Failed to fetch data:', err)
    error.value = 'Failed to load maintenance record'
  }
}

const onVehicleSelect = () => {
  selectedVehicle.value = vehicles.value.find(v => v.id === formData.value.vehicleId) || null
}

const validateForm = () => {
  if (!formData.value.vehicleId) {
    error.value = 'Please select a vehicle'
    return false
  }

  if (!formData.value.description || formData.value.description.trim() === '') {
    error.value = 'Please enter a description'
    return false
  }

  if (formData.value.cost <= 0) {
    error.value = 'Cost must be greater than 0'
    return false
  }

  return true
}

const handleSubmit = async () => {
  error.value = null

  if (!validateForm()) {
    return
  }

  try {
    loading.value = true
    const response = await maintenanceService.updateMaintenanceRecord({
      id: formData.value.id,
      vehicleId: formData.value.vehicleId,
      serviceDate: new Date(formData.value.serviceDate).toISOString(),
      description: formData.value.description,
      cost: Number(formData.value.cost),
      vendorNote: formData.value.vendorNote || undefined,
      status: formData.value.status
    })

    if (response.status === 200) {
      alert('Maintenance record updated successfully!')
      router.push({ name: 'maintenance-detail', params: { id: formData.value.id } })
    } else {
      error.value = response.message
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to update maintenance record'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push({ name: 'maintenance-detail', params: { id: route.params.id } })
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="edit-maintenance-page">
    <VNavbar />
    
    <div class="container">
      <div class="header">
        <h1>Edit Maintenance Record</h1>
      </div>

      <div class="form-card">
        <form @submit.prevent="handleSubmit">
          <div v-if="error" class="alert alert-error">
            {{ error }}
          </div>

          <div class="form-group">
            <label for="vehicleId" class="required">Vehicle</label>
            <select 
              id="vehicleId" 
              v-model="formData.vehicleId" 
              @change="onVehicleSelect"
              class="form-control"
              required
            >
              <option value="">Select a vehicle</option>
              <option 
                v-for="vehicle in vehicles" 
                :key="vehicle.id" 
                :value="vehicle.id"
              >
                {{ vehicle.brand }} {{ vehicle.model }} - {{ vehicle.licensePlate }}
              </option>
            </select>
          </div>

          <div v-if="selectedVehicle" class="vehicle-info-card">
            <h3>Selected Vehicle</h3>
            <p>{{ selectedVehicle.brand }} {{ selectedVehicle.model }} ({{ selectedVehicle.licensePlate }})</p>
          </div>

          <div class="form-group">
            <label for="serviceDate" class="required">Service Date</label>
            <input 
              id="serviceDate"
              type="datetime-local" 
              v-model="formData.serviceDate" 
              class="form-control"
              required
            />
          </div>

          <div class="form-group">
            <label for="description" class="required">Description</label>
            <textarea 
              id="description"
              v-model="formData.description" 
              class="form-control"
              rows="4"
              placeholder="Enter maintenance description"
              required
            ></textarea>
          </div>

          <div class="form-group">
            <label for="cost" class="required">Cost (IDR)</label>
            <input 
              id="cost"
              type="number"
              v-model="formData.cost"
              class="form-control"
              min="1"
              step="any"
              required
            />
          </div>

          <div class="form-group">
            <label for="vendorNote">Vendor Note (Optional)</label>
            <textarea 
              id="vendorNote"
              v-model="formData.vendorNote" 
              class="form-control"
              rows="3"
              placeholder="Enter vendor notes"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="status" class="required">Status</label>
            <select 
              id="status" 
              v-model="formData.status" 
              class="form-control"
              required
            >
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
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
              type="submit" 
              class="btn btn-primary" 
              :disabled="loading"
            >
              {{ loading ? 'Updating...' : 'Update Maintenance Record' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <VFooter />
  </div>
</template>

<style scoped>
.edit-maintenance-page {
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

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
}

.form-group label.required::after {
  content: ' *';
  color: #dc3545;
}

.form-control {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #1ba0e2;
}

select.form-control {
  cursor: pointer;
}

textarea.form-control {
  resize: vertical;
  font-family: inherit;
}

.vehicle-info-card {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.vehicle-info-card h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.vehicle-info-card p {
  color: #666;
  margin: 0;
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
