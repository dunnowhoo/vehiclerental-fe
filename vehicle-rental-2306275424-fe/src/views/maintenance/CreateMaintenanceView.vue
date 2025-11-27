<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { maintenanceService } from '@/services/maintenance/maintenance.service'
import { VehicleService } from '@/services/vehicle/vehicle.service'
import type { Vehicle } from '@/interfaces/vehicle.interface'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const router = useRouter()
const vehicleService = VehicleService.getInstance()

const formData = ref({
  vehicleId: '',
  serviceDate: '',
  description: '',
  cost: 0,
  vendorNote: ''
})

const vehicles = ref<Vehicle[]>([])
const selectedVehicle = ref<Vehicle | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const fetchVehicles = async () => {
  try {
    vehicles.value = await vehicleService.getAllVehicles()
  } catch (err) {
    console.error('Failed to fetch vehicles:', err)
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

  if (!formData.value.serviceDate) {
    error.value = 'Please select a service date'
    return false
  }

  const serviceDate = new Date(formData.value.serviceDate)
  if (serviceDate < new Date()) {
    error.value = 'Service date cannot be in the past'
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
    const response = await maintenanceService.createMaintenanceRecord({
      vehicleId: formData.value.vehicleId,
      serviceDate: new Date(formData.value.serviceDate).toISOString(),
      description: formData.value.description,
      cost: Number(formData.value.cost),
      vendorNote: formData.value.vendorNote || undefined
    })

    if (response.status === 201) {
      alert('Maintenance record created successfully!')
      router.push({ name: 'maintenance' })
    } else {
      error.value = response.message
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to create maintenance record'
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push({ name: 'maintenance' })
}

onMounted(() => {
  fetchVehicles()
  // Set minimum date to tomorrow
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().slice(0, 16)
  const dateInput = document.getElementById('serviceDate') as HTMLInputElement
  if (dateInput) {
    dateInput.min = minDate
  }
})
</script>

<template>
  <div class="create-maintenance-page">
    <VNavbar />
    
    <div class="container">
      <div class="header">
        <h1>Create Maintenance Record</h1>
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
                :disabled="vehicle.status !== 'Available'"
              >
                {{ vehicle.brand }} {{ vehicle.model }} - {{ vehicle.licensePlate }}
                {{ vehicle.status !== 'Available' ? `(${vehicle.status})` : '' }}
              </option>
            </select>
            <small class="form-hint">Only Available vehicles can be scheduled for maintenance</small>
          </div>

          <div v-if="selectedVehicle" class="vehicle-info-card">
            <h3>Selected Vehicle Information</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">Brand:</span>
                <span class="value">{{ selectedVehicle.brand }}</span>
              </div>
              <div class="info-item">
                <span class="label">Model:</span>
                <span class="value">{{ selectedVehicle.model }}</span>
              </div>
              <div class="info-item">
                <span class="label">Type:</span>
                <span class="value">{{ selectedVehicle.type }}</span>
              </div>
              <div class="info-item">
                <span class="label">License Plate:</span>
                <span class="value">{{ selectedVehicle.licensePlate }}</span>
              </div>
              <div class="info-item">
                <span class="label">Location:</span>
                <span class="value">{{ selectedVehicle.location }}</span>
              </div>
              <div class="info-item">
                <span class="label">Status:</span>
                <span class="value status-badge">{{ selectedVehicle.status }}</span>
              </div>
            </div>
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
            <small class="form-hint">Service date must be in the future</small>
          </div>

          <div class="form-group">
            <label for="description" class="required">Description</label>
            <textarea 
              id="description"
              v-model="formData.description" 
              class="form-control"
              rows="4"
              placeholder="Enter maintenance description (e.g., Oil change, tire replacement, brake inspection...)"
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
              placeholder="Enter cost in IDR"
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
              placeholder="Enter any additional notes from the vendor"
            ></textarea>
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
              {{ loading ? 'Creating...' : 'Create Maintenance Record' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <VFooter />
  </div>
</template>

<style scoped>
.create-maintenance-page {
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

.form-control:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

select.form-control {
  cursor: pointer;
}

textarea.form-control {
  resize: vertical;
  font-family: inherit;
}

.form-hint {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: #666;
}

.vehicle-info-card {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 24px;
}

.vehicle-info-card h3 {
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
  justify-content: space-between;
  padding: 8px;
  background: white;
  border-radius: 6px;
}

.info-item .label {
  font-weight: 600;
  color: #666;
}

.info-item .value {
  color: #333;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  background-color: #d1e7dd;
  color: #0f5132;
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
