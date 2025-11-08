<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import { AddOnService } from '@/services/addon/addon.service'
import type { RentalAddOn } from '@/interfaces/booking.interface'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()
const addOnService = AddOnService.getInstance()

const bookingId = route.params.id as string

// State
const currentBooking = ref<any>(null)
const addOns = ref<RentalAddOn[]>([])
const selectedAddOnIds = ref<string[]>([])
const loadingInitial = ref(true)
const loadingAddOns = ref(false)
const submitting = ref(false)

// Fetch booking data
const fetchBookingData = async () => {
  try {
    const booking = await bookingStore.getBookingForUpdateDetails(bookingId)
    currentBooking.value = booking
    
    // Pre-fill selected add-ons if they exist
    if (booking.listOfAddOns && booking.listOfAddOns.length > 0) {
      selectedAddOnIds.value = booking.listOfAddOns.map((addon: any) => addon.id)
    }
  } catch (error: any) {
    console.error('Error fetching booking:', error)
    if (error.response?.status === 400) {
      toast.error('This booking cannot be updated')
      router.push({ name: 'detail-booking', params: { id: bookingId } })
    }
  }
}

// Fetch available add-ons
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

// Toggle add-on selection
const toggleAddOn = (addOnId: string) => {
  const index = selectedAddOnIds.value.indexOf(addOnId)
  if (index > -1) {
    selectedAddOnIds.value.splice(index, 1)
  } else {
    selectedAddOnIds.value.push(addOnId)
  }
}

// Calculate original total (vehicle + driver)
const vehicleTotal = computed(() => {
  if (!currentBooking.value) return 0
  
  // Get the total price and subtract existing add-ons
  const existingAddOnsCost = currentBooking.value.listOfAddOns?.reduce(
    (sum: number, addon: any) => sum + addon.price, 
    0
  ) || 0
  
  return currentBooking.value.totalPrice - existingAddOnsCost
})

// Calculate new add-ons total
const newAddOnsTotal = computed(() => {
  return selectedAddOnIds.value.reduce((sum, id) => {
    const addOn = addOns.value.find(a => a.id === id)
    return sum + (addOn?.price || 0)
  }, 0)
})

// Calculate final total
const finalTotal = computed(() => {
  return vehicleTotal.value + newAddOnsTotal.value
})

// Submit updated add-ons
const handleSubmit = async () => {
  submitting.value = true
  try {
    await bookingStore.updateBookingAddOns({
      id: bookingId,
      addOnIds: selectedAddOnIds.value
    })
    
    toast.success('Add-ons updated successfully!')
    router.push({ name: 'detail-booking', params: { id: bookingId } })
  } catch (error: any) {
    console.error('Error updating add-ons:', error)
    const message = error.response?.data?.message || 'Failed to update add-ons'
    toast.error(message)
  } finally {
    submitting.value = false
  }
}

// Cancel and go back
const handleCancel = () => {
  router.push({ name: 'detail-booking', params: { id: bookingId } })
}

// Format currency
const formatCurrency = (amount: number) => {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(amount)
}

onMounted(async () => {
  loadingInitial.value = true
  try {
    await Promise.all([fetchBookingData(), fetchAddOns()])
  } finally {
    loadingInitial.value = false
  }
})
</script>

<template>
  <div :class="$style.container">
    <!-- Hero Section -->
    <div :class="$style.hero">
      <div :class="$style.heroContent">
        <h1 :class="$style.heroTitle">Update Booking Add-Ons</h1>
        <p :class="$style.heroSubtitle">
          Modify the add-ons for your booking
        </p>
      </div>
    </div>

    <!-- Loading Initial Data -->
    <div v-if="loadingInitial" :class="$style.loadingContainer">
      <div :class="$style.spinner"></div>
      <p>Loading booking data...</p>
    </div>

    <!-- Main Content -->
    <div v-else :class="$style.mainContent">
      <!-- Booking Info Card -->
      <div v-if="currentBooking" :class="$style.infoCard">
        <h2 :class="$style.cardTitle">Booking Information</h2>
        <div :class="$style.infoGrid">
          <div :class="$style.infoItem">
            <span :class="$style.infoLabel">Booking ID:</span>
            <span :class="$style.infoValue">{{ currentBooking.id }}</span>
          </div>
          <div :class="$style.infoItem">
            <span :class="$style.infoLabel">Vehicle:</span>
            <span :class="$style.infoValue">
              {{ currentBooking.vehicleBrand }} {{ currentBooking.vehicleModel }}
            </span>
          </div>
          <div :class="$style.infoItem">
            <span :class="$style.infoLabel">Status:</span>
            <span :class="[$style.infoValue, $style.statusBadge]">
              {{ currentBooking.status }}
            </span>
          </div>
        </div>
      </div>

      <!-- Add-Ons Selection Card -->
      <div :class="$style.addOnsCard">
        <h2 :class="$style.cardTitle">Available Add-Ons</h2>
        <p :class="$style.cardSubtitle">
          Select the add-ons you want to include in your booking
        </p>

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
            :class="[
              $style.addOnItem, 
              selectedAddOnIds.includes(addOn.id) ? $style.selected : ''
            ]"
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

      <!-- Price Summary Card -->
      <div :class="$style.summaryCard">
        <h2 :class="$style.cardTitle">Price Summary</h2>
        <div :class="$style.priceBreakdown">
          <div :class="$style.priceRow">
            <span>Vehicle & Duration:</span>
            <span>{{ formatCurrency(vehicleTotal) }}</span>
          </div>
          <div v-if="selectedAddOnIds.length > 0" :class="$style.priceRow">
            <span>Add-Ons ({{ selectedAddOnIds.length }}):</span>
            <span>{{ formatCurrency(newAddOnsTotal) }}</span>
          </div>
          <div :class="[$style.priceRow, $style.totalRow]">
            <span :class="$style.totalLabel">Final Total:</span>
            <span :class="$style.totalAmount">{{ formatCurrency(finalTotal) }}</span>
          </div>
        </div>

        <!-- Price Change Info -->
        <div v-if="currentBooking" :class="$style.priceChangeInfo">
          <p :class="$style.priceChangeLabel">Previous Total:</p>
          <p :class="$style.priceChangeOld">
            {{ formatCurrency(currentBooking.totalPrice) }}
          </p>
          <p 
            v-if="finalTotal !== currentBooking.totalPrice"
            :class="$style.priceChangeDiff"
          >
            {{ finalTotal > currentBooking.totalPrice ? '+' : '' }}
            {{ formatCurrency(finalTotal - currentBooking.totalPrice) }}
          </p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div :class="$style.actionButtons">
        <button @click="handleCancel" :class="$style.btnCancel">
          Cancel
        </button>
        <button 
          @click="handleSubmit"
          :disabled="submitting"
          :class="$style.btnSubmit"
        >
          {{ submitting ? 'Saving...' : 'Save Changes' }}
        </button>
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

/* Loading Container */
.loadingContainer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

/* Main Content */
.mainContent {
  max-width: 900px;
  margin: 2rem auto;
  padding: 0 2rem;
}

/* Cards */
.infoCard,
.addOnsCard,
.summaryCard {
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

/* Booking Info */
.infoGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.infoItem {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.infoLabel {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.infoValue {
  font-size: 1rem;
  color: #1a1a1a;
  font-weight: 600;
}

.statusBadge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background-color: #DBEAFE;
  color: #1E40AF;
  border-radius: 6px;
  font-size: 0.875rem;
  width: fit-content;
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

/* Price Summary */
.priceBreakdown {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.priceRow {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  font-size: 1rem;
}

.priceRow.totalRow {
  border-bottom: none;
  border-top: 2px solid #FF6B35;
  margin-top: 0.5rem;
  padding-top: 1rem;
}

.totalLabel {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.totalAmount {
  font-size: 1.5rem;
  font-weight: 700;
  color: #FF6B35;
}

/* Price Change Info */
.priceChangeInfo {
  padding: 1rem;
  background-color: #F3F4F6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.priceChangeLabel {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.priceChangeOld {
  font-size: 0.875rem;
  color: #6b7280;
  text-decoration: line-through;
  margin: 0;
}

.priceChangeDiff {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  background-color: #DBEAFE;
  color: #1E40AF;
}

/* Action Buttons */
.actionButtons {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.btnCancel,
.btnSubmit {
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btnCancel {
  background-color: #6b7280;
  color: white;
}

.btnCancel:hover {
  background-color: #4b5563;
  transform: translateY(-2px);
}

.btnSubmit {
  background-color: #FF6B35;
  color: white;
}

.btnSubmit:hover:not(:disabled) {
  background-color: #FF8C42;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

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

  .infoGrid {
    grid-template-columns: 1fr;
  }

  .actionButtons {
    flex-direction: column;
  }

  .btnCancel,
  .btnSubmit {
    width: 100%;
  }

  .priceChangeInfo {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
