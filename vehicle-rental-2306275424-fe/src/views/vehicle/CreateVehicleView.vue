<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicle/vehicle.store'
import type { VehicleRequest, RentalVendor } from '@/interfaces/vehicle.interface'
import { toast } from 'vue-sonner'
import axios from 'axios'

const router = useRouter()
const vehicleStore = useVehicleStore()

// Form data
const formData = ref<VehicleRequest>({
  rentalVendorId: 0,
  type: '',
  brand: '',
  model: '',
  productionYear: new Date().getFullYear(),
  location: '',
  licensePlate: '',
  capacity: 4,
  transmission: '',
  fuelType: '',
  price: 0,
})

const vendors = ref<RentalVendor[]>([])
const loading = ref(false)
const errors = ref<Record<string, string>>({})

// Dropdown options
const vehicleTypes = ['Sedan', 'SUV', 'MPV', 'Luxury']
const transmissionTypes = ['Manual', 'Automatic']
const fuelTypes = ['Bensin', 'Diesel', 'Listrik', 'Hybrid']

// Computed: Available locations based on selected vendor
const availableLocations = computed(() => {
  if (!formData.value.rentalVendorId) return []
  const vendor = vendors.value.find(v => v.id === formData.value.rentalVendorId)
  return vendor?.listOfLocations || []
})

// Fetch vendors from backend
const fetchVendors = async () => {
  try {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
    console.log('Fetching vendors from:', `${API_URL}/vendors`)
    const response = await axios.get(`${API_URL}/vendors`)
    console.log('Vendors response:', response.data)
    
    // Handle different response formats
    if (response.data.data) {
      vendors.value = response.data.data
    } else if (Array.isArray(response.data)) {
      vendors.value = response.data
    } else {
      vendors.value = []
    }
    
    console.log('Vendors loaded:', vendors.value)
  } catch (error) {
    console.error('Error fetching vendors:', error)
    toast.error('Failed to load vendors')
  }
}

// Validation
const validateForm = (): boolean => {
  errors.value = {}
  
  if (!formData.value.rentalVendorId) {
    errors.value.rentalVendorId = 'Please select a rental vendor'
  }
  
  if (!formData.value.type) {
    errors.value.type = 'Please select vehicle type'
  }
  
  if (!formData.value.brand.trim()) {
    errors.value.brand = 'Brand is required'
  }
  
  if (!formData.value.model.trim()) {
    errors.value.model = 'Model is required'
  }
  
  const currentYear = new Date().getFullYear()
  if (formData.value.productionYear > currentYear) {
    errors.value.productionYear = `Production year cannot be greater than ${currentYear}`
  }
  
  if (!formData.value.location) {
    errors.value.location = 'Please select a location'
  }
  
  if (!formData.value.licensePlate.trim()) {
    errors.value.licensePlate = 'License plate is required'
  }
  
  if (formData.value.capacity < 1) {
    errors.value.capacity = 'Capacity must be at least 1'
  }
  
  if (!formData.value.transmission) {
    errors.value.transmission = 'Please select transmission type'
  }
  
  if (!formData.value.fuelType) {
    errors.value.fuelType = 'Please select fuel type'
  }
  
  if (formData.value.price <= 0) {
    errors.value.price = 'Price must be greater than 0'
  }
  
  return Object.keys(errors.value).length === 0
}

// Handle vendor change - reset location when vendor changes
const handleVendorChange = () => {
  formData.value.location = ''
}

// Submit form
const handleSubmit = async () => {
  if (!validateForm()) {
    toast.error('Please fix the errors in the form')
    return
  }
  
  loading.value = true
  try {
    await vehicleStore.createVehicle(formData.value)
    toast.success('Vehicle created successfully!')
    router.push({ name: 'vehicles' })
  } catch (error: any) {
    // Error already handled in store with toast
    console.error('Error creating vehicle:', error)
  } finally {
    loading.value = false
  }
}

// Cancel
const handleCancel = () => {
  router.push({ name: 'vehicles' })
}

// Go to vehicle list
const goToVehicleList = () => {
  router.push({ name: 'vehicles' })
}

onMounted(() => {
  fetchVendors()
})
</script>

<template>
  	<div :class="$style.hero">
    		<div :class="$style.hero2">
      			<div :class="$style.imgs">
        				<img :class="$style.imgIcon" src="@/assets/Img.png" alt="Vehicle illustration" />
      			</div>
      			<div :class="$style.textButtonform">
        				<div :class="$style.textButton">
          					<div :class="$style.text">
            						<b :class="$style.expandYourFleet">Expand Your Fleet</b>
            						<div :class="$style.addANew">Add a new vehicle to your inventory. Fill in the details on the right to make it available for rent and reach more customers today.</div>
          					</div>
          					<div :class="$style.button" @click="goToVehicleList">
            						<div :class="$style.viewAllCars">View all cars</div>
          					</div>
        				</div>
        				
						<form @submit.prevent="handleSubmit" :class="$style.form">
          					<div :class="$style.createYourVehicle">Create your Vehicle</div>
          					
							<div :class="$style.inputs">
								<!-- Column 1 -->
								<div :class="$style.column">
									<!-- Rental Vendor -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Rental Vendor *</label>
										<div :class="$style.input">
											<select 
												v-model.number="formData.rentalVendorId"
												@change="handleVendorChange"
												:class="$style.select"
											>
												<option value="0" disabled>Select a vendor</option>
												<option v-for="vendor in vendors" :key="vendor.id" :value="vendor.id">
													{{ vendor.name }}
												</option>
											</select>
										</div>
										<span v-if="errors.rentalVendorId" :class="$style.error">{{ errors.rentalVendorId }}</span>
									</div>

									<!-- Vehicle Type -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Vehicle Type *</label>
										<div :class="$style.input">
											<select v-model="formData.type" :class="$style.select">
												<option value="" disabled>Select vehicle type</option>
												<option v-for="type in vehicleTypes" :key="type" :value="type">
													{{ type }}
												</option>
											</select>
										</div>
										<span v-if="errors.type" :class="$style.error">{{ errors.type }}</span>
									</div>

									<!-- Vehicle Brand -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Vehicle Brand *</label>
										<div :class="$style.input2">
											<input 
												v-model="formData.brand"
												type="text"
												placeholder="e.g., Toyota, Honda"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.brand" :class="$style.error">{{ errors.brand }}</span>
									</div>

									<!-- Vehicle Model -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Vehicle Model *</label>
										<div :class="$style.input2">
											<input 
												v-model="formData.model"
												type="text"
												placeholder="e.g., Camry, Civic"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.model" :class="$style.error">{{ errors.model }}</span>
									</div>

									<!-- Production Year -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Production Year *</label>
										<div :class="$style.input2">
											<input 
												v-model.number="formData.productionYear"
												type="number"
												:max="new Date().getFullYear()"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.productionYear" :class="$style.error">{{ errors.productionYear }}</span>
									</div>

									<!-- Location -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Location *</label>
										<div :class="$style.input">
											<select 
												v-model="formData.location" 
												:class="$style.select"
												:disabled="!formData.rentalVendorId"
											>
												<option value="" disabled>
													{{ formData.rentalVendorId ? 'Select location' : 'Select vendor first' }}
												</option>
												<option v-for="location in availableLocations" :key="location" :value="location">
													{{ location }}
												</option>
											</select>
										</div>
										<span v-if="errors.location" :class="$style.error">{{ errors.location }}</span>
									</div>
								</div>

								<!-- Column 2 -->
								<div :class="$style.column">
									<!-- License Plate -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">License Plate *</label>
										<div :class="$style.input2">
											<input 
												v-model="formData.licensePlate"
												type="text"
												placeholder="e.g., B 1234 XYZ"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.licensePlate" :class="$style.error">{{ errors.licensePlate }}</span>
									</div>

									<!-- Capacity -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Capacity (persons) *</label>
										<div :class="$style.input2">
											<input 
												v-model.number="formData.capacity"
												type="number"
												min="1"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.capacity" :class="$style.error">{{ errors.capacity }}</span>
									</div>

									<!-- Transmission -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Transmission *</label>
										<div :class="$style.input">
											<select v-model="formData.transmission" :class="$style.select">
												<option value="" disabled>Select transmission</option>
												<option v-for="trans in transmissionTypes" :key="trans" :value="trans">
													{{ trans }}
												</option>
											</select>
										</div>
										<span v-if="errors.transmission" :class="$style.error">{{ errors.transmission }}</span>
									</div>

									<!-- Fuel Type -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Fuel Type *</label>
										<div :class="$style.input">
											<select v-model="formData.fuelType" :class="$style.select">
												<option value="" disabled>Select fuel type</option>
												<option v-for="fuel in fuelTypes" :key="fuel" :value="fuel">
													{{ fuel }}
												</option>
											</select>
										</div>
										<span v-if="errors.fuelType" :class="$style.error">{{ errors.fuelType }}</span>
									</div>

									<!-- Price per Day -->
									<div :class="$style.inputWrapper">
										<label :class="$style.label">Price per Day ($) *</label>
										<div :class="$style.input2">
											<input 
												v-model.number="formData.price"
												type="number"
												min="0"
												step="0.01"
												placeholder="e.g., 50.00"
												:class="$style.textInput"
											/>
										</div>
										<span v-if="errors.price" :class="$style.error">{{ errors.price }}</span>
									</div>
								</div>
          					</div>
          					
							<!-- Buttons -->
							<div :class="$style.buttonGroup">
								<button type="button" :class="$style.cancelButton" @click="handleCancel" :disabled="loading">
									<div :class="$style.viewAllCars">Cancel</div>
								</button>
								<button type="submit" :class="$style.heroButton" :disabled="loading">
									<div :class="$style.viewAllCars">{{ loading ? 'Saving...' : 'Save' }}</div>
								</button>
							</div>
        				</form>
      			</div>
    		</div>
  	</div>
</template>
<style  module>.hero {
  	width: 100%;
  	height: 1064px;
  	position: relative;
  	background-color: #fff;
  	display: flex;
  	flex-direction: column;
  	align-items: center;
  	padding: 0px 72px;
  	box-sizing: border-box;
  	text-align: left;
  	font-size: 60px;
  	color: #fff;
  	font-family: 'Work Sans';
}
  	.hero2 {
    		align-self: stretch;
    		height: 1064px;
    		border-radius: 40px;
    		background-color: #1ba0e2;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		justify-content: center;
    		padding: 0px 72px;
    		box-sizing: border-box;
    		position: relative;
  	}
  	.imgs {
    		width: 600px;
    		height: 360px;
    		position: absolute;
    		margin: 0 !important;
    		top: 520px;
    		left: 250px;
    		z-index: 0;
  	}
  	.imgIcon {
    		position: absolute;
    		top: 0px;
    		left: 0px;
    		width: 600px;
    		height: 360px;
    		object-fit: cover;
  	}
  	.heroImgIcon {
    		position: absolute;
    		top: 95px;
    		left: 49px;
    		width: 758px;
    		height: 361px;
    		object-fit: cover;
    		display: none;
  	}
  	.textButtonform {
    		display: flex;
    		align-items: flex-start;
    		gap: 40px;
    		z-index: 1;
			width: 100%;
  	}
  	.textButton {
    		height: 700px;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		padding: 90px 0px 0px;
    		box-sizing: border-box;
    		gap: 33px;
			flex-shrink: 0;
  	}
  	.text {
    		width: 580px;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		position: relative;
    		gap: 27px;
  	}
  	.groupIcon {
    		width: 243.38%;
    		height: 651.38%;
    		position: absolute;
    		margin: 0 !important;
    		top: -208.88%;
    		right: -113.5%;
    		bottom: -342.5%;
    		left: -29.88%;
    		max-width: 100%;
    		overflow: hidden;
    		max-height: 100%;
    		object-fit: contain;
    		z-index: 0;
  	}
  	.expandYourFleet {
    		width: 580px;
    		height: 68px;
    		position: relative;
    		display: inline-block;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		flex-shrink: 0;
    		z-index: 1;
  	}
  	.addANew {
    		width: 450px;
    		position: relative;
    		font-size: 16px;
    		display: -webkit-inline-box;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		-webkit-line-clamp: 3;
			line-clamp: 3;
    		-webkit-box-orient: vertical;
    		z-index: 2;
  	}
  	.button {
    		height: 40px;
    		border-radius: 12px;
    		background-color: #ff9e0c;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		align-items: center;
    		justify-content: center;
    		padding: 13px 28px;
    		box-sizing: border-box;
    		font-size: 16px;
    		font-family: Inter;
			cursor: pointer;
			transition: background-color 0.2s;
  	}
	.button:hover {
		background-color: #D88201;
	}
  	.viewAllCars {
    		position: relative;
    		font-weight: 600;
  	}
  	.form {
    		width: 850px;
			max-height: 800px;
			overflow-y: auto;
    		border-radius: 20px;
    		background-color: #fff;
    		flex-shrink: 0;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		padding: 40px;
    		box-sizing: border-box;
    		gap: 24px;
    		font-size: 16px;
    		color: #000;
			margin-left: -20px;
  	}
  	.createYourVehicle {
    		position: relative;
    		font-size: 28px;
    		font-weight: 600;
    		text-align: center;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.inputs {
    		align-self: stretch;
    		display: grid;
			grid-template-columns: 1fr 1fr;
    		gap: 32px;
  	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.inputWrapper {
		align-self: stretch;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.label {
		font-size: 14px;
		font-weight: 600;
		color: #000;
	}
  	.input {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
  	}
	.select {
		width: 100%;
		border-radius: 12px;
		background-color: #fafafa;
		border: 2px solid transparent;
		padding: 12px 16px;
		font-size: 16px;
		color: #000;
		cursor: pointer;
		transition: border-color 0.2s;
	}
	.select:focus {
		outline: none;
		border-color: #1ba0e2;
		background-color: #fff;
	}
	.select:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
  	.input2 {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
  	}
	.textInput {
		width: 100%;
		border-radius: 12px;
		background-color: #fafafa;
		border: 2px solid transparent;
		padding: 12px 16px;
		font-size: 16px;
		color: #000;
		transition: border-color 0.2s;
	}
	.textInput:focus {
		outline: none;
		border-color: #1ba0e2;
		background-color: #fff;
	}
	.textInput::placeholder {
		color: #9CA3AF;
	}
	.error {
		font-size: 12px;
		color: #ef4444;
		margin-top: 4px;
	}
	.buttonGroup {
		align-self: stretch;
		display: flex;
		gap: 16px;
		justify-content: flex-end;
	}
  	.heroButton {
    		flex: 1;
			max-width: 200px;
    		height: 50px;
    		border-radius: 12px;
    		background-color: #ff9e0c;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		align-items: center;
    		justify-content: center;
    		padding: 13px 28px;
    		box-sizing: border-box;
    		color: #fff;
    		font-family: Inter;
			font-size: 16px;
			font-weight: 600;
			border: none;
			cursor: pointer;
			transition: background-color 0.2s;
  	}
	.heroButton:hover:not(:disabled) {
		background-color: #D88201;
	}
	.heroButton:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.cancelButton {
		flex: 1;
		max-width: 200px;
		height: 50px;
		border-radius: 12px;
		background-color: #e5e7eb;
		overflow: hidden;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 13px 28px;
		box-sizing: border-box;
		color: #000;
		font-family: Inter;
		font-size: 16px;
		font-weight: 600;
		border: none;
		cursor: pointer;
		transition: background-color 0.2s;
	}
	.cancelButton:hover:not(:disabled) {
		background-color: #d1d5db;
	}
	.cancelButton:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

</style>