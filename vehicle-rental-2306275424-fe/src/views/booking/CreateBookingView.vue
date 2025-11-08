<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import { AddOnService } from '@/services/addon/addon.service'
import { LocationService } from '@/services/location/location.service'
import type { RentalAddOn, AvailableVehicle, Location } from '@/interfaces/booking.interface'
import { toast } from 'vue-sonner'

const router = useRouter()
const bookingStore = useBookingStore()
const addOnService = AddOnService.getInstance()
const locationService = LocationService.getInstance()

const currentStep = ref(1)

const formData = ref({
  includeDriver: false,
  pickUpLocation: '',
  dropOffLocation: '',
  pickUpTime: '',
  dropOffTime: '',
  capacityNeeded: 4,
  transmissionNeeded: 'Automatic'
})

// Available data
const locations = ref<Location[]>([])
const availableVehicles = ref<AvailableVehicle[]>([])
const selectedVehicle = ref<AvailableVehicle | null>(null)
const addOns = ref<RentalAddOn[]>([])
const selectedAddOnIds = ref<string[]>([])

// Loading states
const loadingLocations = ref(false)
const loadingSearch = ref(false)
const loadingAddOns = ref(false)
const submitting = ref(false)

const errors = ref<Record<string, string>>({})

const fetchLocations = async () => {
  try {
    loadingLocations.value = true
    const provinces = await locationService.getProvinces()
    
    locations.value = provinces.map((province) => ({
      id: province.id,
      name: province.name
    }))
  } catch (error) {
    console.error('Failed to fetch provinces:', error)
    toast.error('Failed to load locations. Please refresh the page.')
  } finally {
    loadingLocations.value = false
  }
}

const fetchAddOns = async () => {
  loadingAddOns.value = true
  try {
    addOns.value = await addOnService.getAllAddOns()
  } catch (error) {
    console.error('Error fetching add-ons:', error)
    toast.error('Failed to load add-ons')
  } finally {
    loadingAddOns.value = false
  }
}

const calculateDays = computed(() => {
  if (!formData.value.pickUpTime || !formData.value.dropOffTime) return 0
  
  const pickUp = new Date(formData.value.pickUpTime)
  const dropOff = new Date(formData.value.dropOffTime)
  const diffMs = dropOff.getTime() - pickUp.getTime()
  const diffHours = diffMs / (1000 * 60 * 60)
  return Math.ceil(diffHours / 24) 
})

const calculateTotalPrice = (vehiclePrice: number) => {
  const days = calculateDays.value
  let total = days * vehiclePrice
  
  if (formData.value.includeDriver) {
    total += days * 100000 
  }
  
  return total
}

const finalTotal = computed(() => {
  if (!selectedVehicle.value) return 0
  
  let total = selectedVehicle.value.totalPrice
  
  selectedAddOnIds.value.forEach(addOnId => {
    const addOn = addOns.value.find(a => a.id === addOnId)
    if (addOn) {
      total += addOn.price
    }
  })
  
  return total
})

const validateStep1 = (): boolean => {
  errors.value = {}
  
  if (!formData.value.pickUpLocation) {
    errors.value.pickUpLocation = 'Please select pick-up location'
  }
  
  if (!formData.value.dropOffLocation) {
    errors.value.dropOffLocation = 'Please select drop-off location'
  }
  
  if (!formData.value.pickUpTime) {
    errors.value.pickUpTime = 'Please select pick-up time'
  }
  
  if (!formData.value.dropOffTime) {
    errors.value.dropOffTime = 'Please select drop-off time'
  }
  
  if (formData.value.capacityNeeded < 1) {
    errors.value.capacityNeeded = 'Capacity must be at least 1'
  }
  
  if (!formData.value.transmissionNeeded) {
    errors.value.transmissionNeeded = 'Please select transmission type'
  }
  
  if (formData.value.pickUpTime && formData.value.dropOffTime) {
    const pickUp = new Date(formData.value.pickUpTime)
    const dropOff = new Date(formData.value.dropOffTime)
    const now = new Date()
    
    if (pickUp < now) {
      errors.value.pickUpTime = 'Pick-up time must be in the future'
    }
    
    if (dropOff <= pickUp) {
      errors.value.dropOffTime = 'Drop-off time must be after pick-up time'
    }
  }
  
  return Object.keys(errors.value).length === 0
}

const handleSearch = async () => {
  if (!validateStep1()) {
    toast.error('Please fix the errors in the form')
    return
  }
  
  loadingSearch.value = true
  try {
    const searchData = {
      includeDriver: formData.value.includeDriver,
      pickUpTime: formData.value.pickUpTime,
      dropOffTime: formData.value.dropOffTime,
      pickUpLocation: formData.value.pickUpLocation,
      dropOffLocation: formData.value.dropOffLocation,
      capacityNeeded: formData.value.capacityNeeded,
      transmissionNeeded: formData.value.transmissionNeeded
    }
    
    const vehicles = await bookingStore.searchAvailableVehicles(searchData)
    
    availableVehicles.value = vehicles
    
    if (availableVehicles.value.length === 0) {
      toast.info('No vehicles available for the selected criteria')
    } else {
      toast.success(`Found ${availableVehicles.value.length} available vehicle(s)`)
    }
  } catch (error: any) {
    console.error('Error searching vehicles:', error)
    const errorMessage = error.response?.data?.message || error.message || 'Failed to search vehicles'
    toast.error('Search Failed', { description: errorMessage })
    availableVehicles.value = []
  } finally {
    loadingSearch.value = false
  }
}
const selectVehicle = (vehicle: AvailableVehicle) => {
  selectedVehicle.value = vehicle
}

const goToStep2 = () => {
  if (!selectedVehicle.value) {
    toast.error('Please select a vehicle first')
    return
  }
  
  currentStep.value = 2
  fetchAddOns()
}

const goToStep1 = () => {
  currentStep.value = 1
}

const toggleAddOn = (addOnId: string) => {
  const index = selectedAddOnIds.value.indexOf(addOnId)
  if (index > -1) {
    selectedAddOnIds.value.splice(index, 1)
  } else {
    selectedAddOnIds.value.push(addOnId)
  }
}

const handleSubmit = async () => {
  if (!selectedVehicle.value) {
    toast.error('No vehicle selected')
    return
  }
  
  submitting.value = true
  try {
    const bookingData = {
      vehicleId: selectedVehicle.value.id,
      pickUpTime: formData.value.pickUpTime,
      dropOffTime: formData.value.dropOffTime,
      pickUpLocation: formData.value.pickUpLocation,
      dropOffLocation: formData.value.dropOffLocation,
      capacityNeeded: formData.value.capacityNeeded,
      transmissionNeeded: formData.value.transmissionNeeded,
      includeDriver: formData.value.includeDriver,
      addOnIds: selectedAddOnIds.value
    }
    
    await bookingStore.createBooking(bookingData)
    
    toast.success('Booking created successfully!')
    router.push({ name: 'bookings' })
  } catch (error: any) {
    console.error('Error creating booking:', error)
    const message = error.response?.data?.message || 'Failed to create booking'
    toast.error(message)
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  router.push({ name: 'bookings' })
}

const formatCurrency = (amount: number) => {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(amount)
}

const getMinDateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

onMounted(() => {
  fetchLocations()
})
</script>

<template>
  <div :class="$style.container">
    <!-- Hero Section -->
    <div :class="$style.hero">
      <div :class="$style.heroContent">
        <h1 :class="$style.heroTitle">Create New Booking</h1>
        <p :class="$style.heroSubtitle">
          {{ currentStep === 1 ? 'Step 1: Search Available Vehicles' : 'Step 2: Select Add-Ons' }}
        </p>
      </div>
    </div>

    <!-- Progress Indicator -->
    <div :class="$style.progressBar">
      <div :class="$style.progressStep">
        <div :class="[$style.stepCircle, currentStep >= 1 ? $style.active : '']">1</div>
        <span :class="$style.stepLabel">Search & Select</span>
      </div>
      <div :class="[$style.progressLine, currentStep >= 2 ? $style.active : '']"></div>
      <div :class="$style.progressStep">
        <div :class="[$style.stepCircle, currentStep >= 2 ? $style.active : '']">2</div>
        <span :class="$style.stepLabel">Add-Ons</span>
      </div>
    </div>

    <!-- Main Content -->
    <div :class="$style.mainContent">
      <!-- Step 1: Search Form -->
      <div v-if="currentStep === 1" :class="$style.step1">
        <div :class="$style.formCard">
          <h2 :class="$style.cardTitle">Booking Details</h2>
          
          <div :class="$style.formGrid">
            <!-- Include Driver Toggle -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Include Driver</label>
              <div :class="$style.toggleContainer">
                <label :class="$style.toggleSwitch">
                  <input 
                    type="checkbox" 
                    v-model="formData.includeDriver"
                    :class="$style.toggleInput"
                  />
                  <span :class="$style.toggleSlider"></span>
                </label>
                <span :class="$style.toggleLabel">
                  {{ formData.includeDriver ? 'Yes (+Rp100,000/day)' : 'No' }}
                </span>
              </div>
            </div>

            <!-- Pick-up Location -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Pick-up Location *</label>
              <select 
                v-model="formData.pickUpLocation"
                :class="[$style.select, errors.pickUpLocation ? $style.error : '']"
                :disabled="loadingLocations"
              >
                <option value="">Select location</option>
                <option 
                  v-for="location in locations" 
                  :key="location.id" 
                  :value="location.name"
                >
                  {{ location.name }}
                </option>
              </select>
              <span v-if="errors.pickUpLocation" :class="$style.errorText">
                {{ errors.pickUpLocation }}
              </span>
            </div>

            <!-- Drop-off Location -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Drop-off Location *</label>
              <select 
                v-model="formData.dropOffLocation"
                :class="[$style.select, errors.dropOffLocation ? $style.error : '']"
                :disabled="loadingLocations"
              >
                <option value="">Select location</option>
                <option 
                  v-for="location in locations" 
                  :key="location.id" 
                  :value="location.name"
                >
                  {{ location.name }}
                </option>
              </select>
              <span v-if="errors.dropOffLocation" :class="$style.errorText">
                {{ errors.dropOffLocation }}
              </span>
            </div>

            <!-- Pick-up Time -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Pick-up Time *</label>
              <input 
                type="datetime-local" 
                v-model="formData.pickUpTime"
                :min="getMinDateTime()"
                :class="[$style.input, errors.pickUpTime ? $style.error : '']"
              />
              <span v-if="errors.pickUpTime" :class="$style.errorText">
                {{ errors.pickUpTime }}
              </span>
            </div>

            <!-- Drop-off Time -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Drop-off Time *</label>
              <input 
                type="datetime-local" 
                v-model="formData.dropOffTime"
                :min="formData.pickUpTime || getMinDateTime()"
                :class="[$style.input, errors.dropOffTime ? $style.error : '']"
              />
              <span v-if="errors.dropOffTime" :class="$style.errorText">
                {{ errors.dropOffTime }}
              </span>
            </div>

            <!-- Capacity Needed -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Capacity Needed *</label>
              <input 
                type="number" 
                v-model.number="formData.capacityNeeded"
                min="1"
                :class="[$style.input, errors.capacityNeeded ? $style.error : '']"
              />
              <span v-if="errors.capacityNeeded" :class="$style.errorText">
                {{ errors.capacityNeeded }}
              </span>
            </div>

            <!-- Transmission Type -->
            <div :class="$style.formGroup">
              <label :class="$style.label">Transmission Type *</label>
              <div :class="$style.radioGroup">
                <label :class="$style.radioLabel">
                  <input 
                    type="radio" 
                    v-model="formData.transmissionNeeded"
                    value="Manual"
                    :class="$style.radioInput"
                  />
                  <span>Manual</span>
                </label>
                <label :class="$style.radioLabel">
                  <input 
                    type="radio" 
                    v-model="formData.transmissionNeeded"
                    value="Automatic"
                    :class="$style.radioInput"
                  />
                  <span>Automatic</span>
                </label>
              </div>
              <span v-if="errors.transmissionNeeded" :class="$style.errorText">
                {{ errors.transmissionNeeded }}
              </span>
            </div>
          </div>

          <!-- Search Button -->
          <div :class="$style.searchButtonContainer">
            <button 
              @click="handleSearch"
              :disabled="loadingSearch"
              :class="$style.searchButton"
            >
              {{ loadingSearch ? 'Searching...' : 'Search Available Vehicles' }}
            </button>
          </div>

          <!-- Rental Duration Info -->
          <div v-if="calculateDays > 0" :class="$style.infoBox">
            <p><strong>Rental Duration:</strong> {{ calculateDays }} day(s)</p>
            <p v-if="formData.includeDriver">
              <strong>Driver Cost:</strong> {{ formatCurrency(calculateDays * 100000) }}
            </p>
          </div>
        </div>

        <!-- Available Vehicles List -->
        <div v-if="availableVehicles.length > 0" :class="$style.vehiclesSection">
          <h2 :class="$style.sectionTitle">Available Vehicles ({{ availableVehicles.length }})</h2>
          <p :class="$style.sectionSubtitle">Sorted by total price (lowest to highest)</p>
          
          <div :class="$style.vehiclesList">
            <div 
              v-for="vehicle in availableVehicles" 
              :key="vehicle.id"
              :class="[$style.vehicleCard, selectedVehicle?.id === vehicle.id ? $style.selected : '']"
              @click="selectVehicle(vehicle)"
            >
              <div :class="$style.vehicleInfo">
                <div :class="$style.vehicleType">{{ vehicle.type }}</div>
                <h3 :class="$style.vehicleName">{{ vehicle.brand }} {{ vehicle.model }}</h3>
                <div :class="$style.vehicleDetails">
                  <span>ID: {{ vehicle.id }}</span>
                </div>
              </div>
              <div :class="$style.vehiclePricing">
                <div :class="$style.priceBreakdown">
                  <div :class="$style.priceRow">
                    <span>Base Price:</span>
                    <span>{{ formatCurrency(vehicle.pricePerDay) }}/day</span>
                  </div>
                  <div :class="$style.priceRow">
                    <span>Duration:</span>
                    <span>{{ vehicle.rentalDays }} day(s)</span>
                  </div>
                  <div v-if="vehicle.driverCost > 0" :class="$style.priceRow">
                    <span>Driver:</span>
                    <span>{{ formatCurrency(vehicle.driverCost) }}</span>
                  </div>
                </div>
                <div :class="$style.totalPrice">
                  <span>Total:</span>
                  <span :class="$style.priceAmount">{{ formatCurrency(vehicle.totalPrice) }}</span>
                </div>
              </div>
              <div v-if="selectedVehicle?.id === vehicle.id" :class="$style.selectedBadge">
                ✓ Selected
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div :class="$style.actionButtons">
          <button @click="handleCancel" :class="$style.btnCancel">
            Cancel
          </button>
          <button 
            @click="goToStep2"
            :disabled="!selectedVehicle"
            :class="$style.btnNext"
          >
            Proceed to Add-Ons →
          </button>
        </div>
      </div>

      <!-- Step 2: Add-Ons Selection -->
      <div v-if="currentStep === 2" :class="$style.step2">
        <div :class="$style.summaryCard">
          <h2 :class="$style.cardTitle">Selected Vehicle</h2>
          <div v-if="selectedVehicle" :class="$style.vehicleSummary">
            <div :class="$style.summaryRow">
              <span :class="$style.summaryLabel">Vehicle:</span>
              <span :class="$style.summaryValue">
                {{ selectedVehicle.brand }} {{ selectedVehicle.model }} ({{ selectedVehicle.type }})
              </span>
            </div>
            <div :class="$style.summaryRow">
              <span :class="$style.summaryLabel">Base Cost:</span>
              <span :class="$style.summaryValue">{{ formatCurrency(selectedVehicle.totalPrice) }}</span>
            </div>
            <div :class="$style.summaryRow">
              <span :class="$style.summaryLabel">Duration:</span>
              <span :class="$style.summaryValue">{{ selectedVehicle.rentalDays }} day(s)</span>
            </div>
          </div>
        </div>

        <div :class="$style.addOnsCard">
          <h2 :class="$style.cardTitle">Available Add-Ons</h2>
          <p :class="$style.cardSubtitle">Select optional add-ons to enhance your rental experience</p>

          <div v-if="loadingAddOns" :class="$style.loading">
            <div :class="$style.spinner"></div>
            <p>Loading add-ons...</p>
          </div>

          <div v-else-if="addOns.length === 0" :class="$style.emptyState">
            <p>No add-ons available</p>
          </div>

          <div v-else :class="$style.addOnsList">
            <label 
              v-for="addOn in addOns" 
              :key="addOn.id"
              :class="[$style.addOnItem, selectedAddOnIds.includes(addOn.id) ? $style.selected : '']"
            >
              <input 
                type="checkbox"
                :value="addOn.id"
                :checked="selectedAddOnIds.includes(addOn.id)"
                @change="toggleAddOn(addOn.id)"
                :class="$style.checkbox"
              />
              <div :class="$style.addOnInfo">
                <h3 :class="$style.addOnName">{{ addOn.name }}</h3>
                <p v-if="addOn.description" :class="$style.addOnDescription">
                  {{ addOn.description }}
                </p>
              </div>
              <div :class="$style.addOnPrice">
                {{ formatCurrency(addOn.price) }}
              </div>
            </label>
          </div>
        </div>

        <!-- Final Total -->
        <div :class="$style.finalTotalCard">
          <h2 :class="$style.cardTitle">Booking Summary</h2>
          <div :class="$style.totalBreakdown">
            <div :class="$style.totalRow">
              <span>Vehicle & Duration:</span>
              <span>{{ formatCurrency(selectedVehicle?.totalPrice || 0) }}</span>
            </div>
            <div v-if="selectedAddOnIds.length > 0" :class="$style.totalRow">
              <span>Add-Ons ({{ selectedAddOnIds.length }}):</span>
              <span>
                {{ formatCurrency(selectedAddOnIds.reduce((sum, id) => {
                  const addon = addOns.find(a => a.id === id)
                  return sum + (addon?.price || 0)
                }, 0)) }}
              </span>
            </div>
            <div :class="$style.totalRow + ' ' + $style.finalRow">
              <span :class="$style.finalLabel">Final Total:</span>
              <span :class="$style.finalAmount">{{ formatCurrency(finalTotal) }}</span>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div :class="$style.actionButtons">
          <button @click="goToStep1" :class="$style.btnBack">
            ← Previous
          </button>
          <button 
            @click="handleSubmit"
            :disabled="submitting"
            :class="$style.btnSubmit"
          >
            {{ submitting ? 'Creating Booking...' : 'Create Booking' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style module>
.container {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding-bottom: 3rem;
}

.hero {
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%);
  color: white;
  padding: 3rem 2rem;
  text-align: center;
}

.heroContent {
  max-width: 1200px;
  margin: 0 auto;
}

.heroTitle {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.heroSubtitle {
  font-size: 1.125rem;
  opacity: 0.95;
  margin: 0;
}

/* Progress Bar */
.progressBar {
  max-width: 600px;
  margin: 2rem auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 2rem;
}

.progressStep {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.stepCircle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #e5e7eb;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.25rem;
  transition: all 0.3s ease;
}

.stepCircle.active {
  background-color: #FF6B35;
  color: white;
}

.stepLabel {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
}

.progressLine {
  width: 100px;
  height: 4px;
  background-color: #e5e7eb;
  margin: 0 1rem;
  transition: all 0.3s ease;
}

.progressLine.active {
  background-color: #FF6B35;
}

/* Main Content */
.mainContent {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Form Card */
.formCard,
.summaryCard,
.addOnsCard,
.finalTotalCard {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.cardTitle {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 1.5rem 0;
  padding-bottom: 1rem;
  border-bottom: 2px solid #FF6B35;
}

.cardSubtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin: -1rem 0 1.5rem 0;
}

.formGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.formGroup {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.label {
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.input,
.select {
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.input:focus,
.select:focus {
  outline: none;
  border-color: #FF6B35;
}

.input.error,
.select.error {
  border-color: #ef4444;
}

.errorText {
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 0.25rem;
}

/* Toggle Switch */
.toggleContainer {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.toggleSwitch {
  position: relative;
  display: inline-block;
  width: 56px;
  height: 28px;
}

.toggleInput {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggleSlider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #cbd5e0;
  transition: 0.4s;
  border-radius: 28px;
}

.toggleSlider:before {
  position: absolute;
  content: "";
  height: 20px;
  width: 20px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

.toggleInput:checked + .toggleSlider {
  background-color: #FF6B35;
}

.toggleInput:checked + .toggleSlider:before {
  transform: translateX(28px);
}

.toggleLabel {
  font-weight: 600;
  color: #374151;
}

/* Radio Group */
.radioGroup {
  display: flex;
  gap: 1.5rem;
}

.radioLabel {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
}

.radioInput {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

/* Search Button */
.searchButtonContainer {
  margin-top: 2rem;
  display: flex;
  justify-content: center;
}

.searchButton {
  padding: 1rem 3rem;
  background-color: #3B82F6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.searchButton:hover:not(:disabled) {
  background-color: #2563EB;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.searchButton:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

/* Info Box */
.infoBox {
  margin-top: 1.5rem;
  padding: 1rem;
  background-color: #EFF6FF;
  border-left: 4px solid #3B82F6;
  border-radius: 8px;
}

.infoBox p {
  margin: 0.5rem 0;
  color: #1e40af;
}

/* Vehicles Section */
.vehiclesSection {
  margin-top: 2rem;
}

.sectionTitle {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 0.5rem 0;
}

.sectionSubtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 1.5rem 0;
}

.vehiclesList {
  display: grid;
  gap: 1rem;
}

.vehicleCard {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 2rem;
  align-items: center;
  position: relative;
}

.vehicleCard:hover {
  border-color: #FF6B35;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.2);
}

.vehicleCard.selected {
  border-color: #FF6B35;
  background-color: #FFF5F0;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.2);
}

.vehicleInfo {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.vehicleType {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background-color: #E0F2FE;
  color: #0369A1;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  width: fit-content;
}

.vehicleName {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.vehicleDetails {
  font-size: 0.875rem;
  color: #6b7280;
}

.vehiclePricing {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 200px;
}

.priceBreakdown {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.priceRow {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.totalPrice {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.75rem;
  border-top: 2px solid #e5e7eb;
  font-weight: 700;
}

.priceAmount {
  font-size: 1.25rem;
  color: #FF6B35;
}

.selectedBadge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.5rem 1rem;
  background-color: #FF6B35;
  color: white;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.875rem;
}

/* Add-Ons List */
.addOnsList {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.addOnItem {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.addOnItem:hover {
  border-color: #FF6B35;
  background-color: #FFF5F0;
}

.addOnItem.selected {
  border-color: #FF6B35;
  background-color: #FFF5F0;
}

.checkbox {
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex-shrink: 0;
}

.addOnInfo {
  flex: 1;
}

.addOnName {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 0.25rem 0;
}

.addOnDescription {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.addOnPrice {
  font-size: 1.125rem;
  font-weight: 700;
  color: #FF6B35;
  white-space: nowrap;
}

/* Summary */
.vehicleSummary {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.summaryRow {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.summaryRow:last-child {
  border-bottom: none;
}

.summaryLabel {
  font-weight: 500;
  color: #6b7280;
}

.summaryValue {
  font-weight: 600;
  color: #1a1a1a;
}

/* Final Total */
.totalBreakdown {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.totalRow {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  font-size: 1rem;
}

.totalRow.finalRow {
  border-bottom: none;
  border-top: 2px solid #FF6B35;
  margin-top: 0.5rem;
  padding-top: 1rem;
}

.finalLabel {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.finalAmount {
  font-size: 1.5rem;
  font-weight: 700;
  color: #FF6B35;
}

/* Action Buttons */
.actionButtons {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.btnCancel,
.btnBack,
.btnNext,
.btnSubmit {
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btnCancel,
.btnBack {
  background-color: #6b7280;
  color: white;
}

.btnCancel:hover,
.btnBack:hover {
  background-color: #4b5563;
  transform: translateY(-2px);
}

.btnNext,
.btnSubmit {
  background-color: #FF6B35;
  color: white;
}

.btnNext:hover:not(:disabled),
.btnSubmit:hover:not(:disabled) {
  background-color: #FF8C42;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.btnNext:disabled,
.btnSubmit:disabled {
  background-color: #9ca3af;
  cursor: not-allowed;
  transform: none;
}

/* Loading & Empty States */
.loading,
.emptyState {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #FF6B35;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.emptyState p {
  color: #6b7280;
  font-size: 1rem;
}

/* Responsive */
@media (max-width: 768px) {
  .heroTitle {
    font-size: 2rem;
  }

  .formGrid {
    grid-template-columns: 1fr;
  }

  .vehicleCard {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .vehiclePricing {
    min-width: auto;
  }

  .actionButtons {
    flex-direction: column;
  }

  .btnCancel,
  .btnBack,
  .btnNext,
  .btnSubmit {
    width: 100%;
  }

  .progressBar {
    padding: 0 1rem;
  }

  .progressLine {
    width: 60px;
  }
}
</style>
