<template>
  <div :class="$style.container">
    <!-- Loading State -->
    <div v-if="loading" :class="$style.loading">
      <div :class="$style.spinner"></div>
      <p>Loading booking details...</p>
    </div>

    <!-- Main Content -->
    <div v-else-if="booking" :class="$style.content">
      <!-- Header -->
      <div :class="$style.header">
        <div>
          <h1 :class="$style.title">Update Booking Status</h1>
          <p :class="$style.bookingId">Booking ID: {{ booking.id }}</p>
        </div>
      </div>

      <!-- Booking Information Card -->
      <div :class="$style.card">
        <h2 :class="$style.cardTitle">Booking Information</h2>
        <div :class="$style.infoGrid">
          <div :class="$style.infoRow">
            <span :class="$style.label">Vehicle:</span>
            <span :class="$style.value">{{ booking.vehicleBrand }} {{ booking.vehicleModel }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Current Status:</span>
            <span :class="[$style.badge, $style[`status${booking.status}`]]">
              {{ booking.status }}
            </span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Pick-up Location:</span>
            <span :class="$style.value">{{ booking.pickUpLocation }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Drop-off Location:</span>
            <span :class="$style.value">{{ booking.dropOffLocation }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Pick-up Time:</span>
            <span :class="$style.value">{{ formatDateTime(booking.pickUpTime) }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Drop-off Time:</span>
            <span :class="$style.value">{{ formatDateTime(booking.dropOffTime) }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Current Total Price:</span>
            <span :class="[$style.value, $style.price]">{{ formatCurrency(booking.totalPrice) }}</span>
          </div>
        </div>
      </div>

      <!-- Status Update Form -->
      <div :class="$style.card">
        <h2 :class="$style.cardTitle">Update Status</h2>
        
        <!-- Status Information -->
        <div v-if="statusMessage" :class="[$style.infoBox, statusMessage.type === 'error' ? $style.errorBox : statusMessage.type === 'warning' ? $style.warningBox : $style.infoBox]">
          <p>{{ statusMessage.message }}</p>
        </div>

        <!-- Status Selection -->
        <div v-if="availableStatuses.length > 0" :class="$style.formGroup">
          <label :class="$style.formLabel">New Status</label>
          <select v-model="selectedStatus" :class="$style.formSelect">
            <option value="">Select new status</option>
            <option v-for="status in availableStatuses" :key="status" :value="status">
              {{ status }}
            </option>
          </select>
        </div>

        <!-- Penalty Warning (for late return) -->
        <div v-if="showPenaltyWarning" :class="$style.warningBox">
          <div :class="$style.warningIcon">⚠️</div>
          <div :class="$style.warningContent">
            <strong>Late Return Penalty</strong>
            <p>You are completing this rental after the scheduled drop-off time.</p>
            <p><strong>Late by:</strong> {{ lateHours }} hour(s)</p>
            <p><strong>Penalty:</strong> {{ formatCurrency(penaltyAmount) }}</p>
            <p><strong>New Total Price:</strong> {{ formatCurrency(booking.totalPrice + penaltyAmount) }}</p>
          </div>
        </div>

        <!-- Validation Messages -->
        <div v-if="validationMessages.length > 0" :class="$style.validationMessages">
          <div v-for="(msg, index) in validationMessages" :key="index" :class="$style.validationItem">
            {{ msg }}
          </div>
        </div>

        <!-- Action Buttons -->
        <div :class="$style.actions">
          <button @click="handleCancel" :class="$style.btnSecondary">
            Cancel
          </button>
          <button 
            @click="handleSubmit" 
            :class="$style.btnPrimary"
            :disabled="!selectedStatus || validationMessages.length > 0"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else :class="$style.error">
      <p>Booking not found or could not be loaded.</p>
      <button @click="goBack" :class="$style.btnSecondary">Go Back</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()

const bookingId = route.params.id as string
const selectedStatus = ref('')

const booking = computed(() => bookingStore.currentBooking)
const loading = computed(() => bookingStore.loading)

interface StatusMessage {
  type: 'info' | 'warning' | 'error'
  message: string
}

const statusMessage = ref<StatusMessage | null>(null)
const validationMessages = ref<string[]>([])

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  const date = new Date(dateTime)
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatCurrency = (amount: number) => {
  return 'Rp' + new Intl.NumberFormat('id-ID').format(amount)
}

// Calculate available status transitions
const availableStatuses = computed(() => {
  if (!booking.value) return []
  
  const currentStatus = booking.value.status
  const now = new Date()
  const pickUpTime = new Date(booking.value.pickUpTime)
  const dropOffTime = new Date(booking.value.dropOffTime)
  
  if (currentStatus === 'Upcoming') {
    // Can only change to Ongoing if within rental period
    if (now >= pickUpTime && now <= dropOffTime) {
      return ['Ongoing']
    }
    return []
  } else if (currentStatus === 'Ongoing') {
    // Can always change to Done
    return ['Done']
  }
  
  return []
})

// Calculate penalty for late return
const lateHours = computed(() => {
  if (!booking.value || booking.value.status !== 'Ongoing' || selectedStatus.value !== 'Done') {
    return 0
  }
  
  const now = new Date()
  const dropOffTime = new Date(booking.value.dropOffTime)
  
  if (now > dropOffTime) {
    const minutesLate = Math.floor((now.getTime() - dropOffTime.getTime()) / (1000 * 60))
    return Math.ceil(minutesLate / 60)
  }
  
  return 0
})

const penaltyAmount = computed(() => lateHours.value * 20000)

const showPenaltyWarning = computed(() => {
  return booking.value?.status === 'Ongoing' && 
         selectedStatus.value === 'Done' && 
         lateHours.value > 0
})

// Validate status transition
const validateStatusTransition = () => {
  validationMessages.value = []
  statusMessage.value = null
  
  if (!booking.value || !selectedStatus.value) return
  
  const currentStatus = booking.value.status
  const newStatus = selectedStatus.value
  const now = new Date()
  const pickUpTime = new Date(booking.value.pickUpTime)
  const dropOffTime = new Date(booking.value.dropOffTime)
  
  if (currentStatus === 'Done' || currentStatus === 'Cancelled') {
    statusMessage.value = {
      type: 'error',
      message: `Cannot update status from ${currentStatus}`
    }
    return
  }
  
  if (currentStatus === 'Upcoming' && newStatus === 'Ongoing') {
    if (now < pickUpTime) {
      validationMessages.value.push(`Cannot start rental before pick-up time (${formatDateTime(booking.value.pickUpTime)})`)
    }
    
    if (now > dropOffTime) {
      validationMessages.value.push('Cannot start rental after drop-off time. Rental period has expired. Please cancel the booking.')
    }
    
    // Note: Vehicle status and location will be validated by backend
    statusMessage.value = {
      type: 'info',
      message: 'Starting this rental will mark the vehicle as "In Use". The vehicle must be Available and at the pick-up location.'
    }
  } else if (currentStatus === 'Ongoing' && newStatus === 'Done') {
    if (lateHours.value > 0) {
      statusMessage.value = {
        type: 'warning',
        message: `This rental is being returned ${lateHours.value} hour(s) late. A penalty of ${formatCurrency(penaltyAmount.value)} will be applied.`
      }
    } else {
      statusMessage.value = {
        type: 'info',
        message: 'Completing this rental will mark the vehicle as Available and update its location to the drop-off location.'
      }
    }
  }
}

const handleCancel = () => {
  router.push({ name: 'detail-booking', params: { id: bookingId } })
}

const handleSubmit = async () => {
  if (!selectedStatus.value || validationMessages.value.length > 0) {
    return
  }
  
  try {
    await bookingStore.updateBookingStatus({
      id: bookingId,
      newStatus: selectedStatus.value
    })
    
    router.push({ name: 'detail-booking', params: { id: bookingId } })
  } catch (error: any) {
    // Error is handled by the store
    console.error('Error updating status:', error)
  }
}

const goBack = () => {
  router.push({ name: 'bookings' })
}

// Watch for status selection changes
import { watch } from 'vue'

watch(selectedStatus, () => {
  validateStatusTransition()
})

onMounted(async () => {
  await bookingStore.fetchBookingById(bookingId)
  validateStatusTransition()
})
</script>

<style module>
.container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1ba0e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.title {
  font-size: 2rem;
  font-weight: bold;
  color: #1a1a1a;
  margin: 0;
}

.bookingId {
  font-size: 0.875rem;
  color: #666;
  margin: 0.25rem 0 0 0;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.cardTitle {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  color: #1a1a1a;
}

.infoGrid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.infoRow {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.value {
  font-size: 1rem;
  color: #1a1a1a;
}

.price {
  font-weight: 600;
  color: #1ba0e2;
}

.badge {
  display: inline-block;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: fit-content;
}

.statusUpcoming {
  background-color: #fff3cd;
  color: #856404;
}

.statusOngoing {
  background-color: #d1ecf1;
  color: #0c5460;
}

.statusCompleted,
.statusDone {
  background-color: #d4edda;
  color: #155724;
}

.statusCancelled {
  background-color: #f8d7da;
  color: #721c24;
}

.formGroup {
  margin-bottom: 1.5rem;
}

.formLabel {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #1a1a1a;
  font-size: 0.875rem;
}

.formSelect {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.formSelect:focus {
  outline: none;
  border-color: #1ba0e2;
  box-shadow: 0 0 0 3px rgba(27, 160, 226, 0.1);
}

.infoBox {
  background-color: #d1ecf1;
  border: 1px solid #bee5eb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.infoBox p {
  margin: 0;
  color: #0c5460;
  font-size: 0.875rem;
  line-height: 1.5;
}

.warningBox {
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  display: flex;
  gap: 1rem;
}

.warningIcon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.warningContent {
  flex: 1;
}

.warningContent strong {
  display: block;
  margin-bottom: 0.5rem;
  color: #856404;
  font-size: 0.875rem;
}

.warningContent p {
  margin: 0.25rem 0;
  color: #856404;
  font-size: 0.875rem;
  line-height: 1.5;
}

.errorBox {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
}

.errorBox p {
  color: #721c24;
}

.validationMessages {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.validationItem {
  color: #721c24;
  font-size: 0.875rem;
  margin: 0.25rem 0;
  padding-left: 1.5rem;
  position: relative;
}

.validationItem::before {
  content: '•';
  position: absolute;
  left: 0.5rem;
}

.actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.btnPrimary,
.btnSecondary {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.875rem;
}

.btnPrimary {
  background-color: #1ba0e2;
  color: white;
}

.btnPrimary:hover:not(:disabled) {
  background-color: #1589c7;
  transform: translateY(-1px);
}

.btnPrimary:disabled {
  background-color: #dee2e6;
  color: #6c757d;
  cursor: not-allowed;
  transform: none;
}

.btnSecondary {
  background-color: #6c757d;
  color: white;
}

.btnSecondary:hover {
  background-color: #5a6268;
  transform: translateY(-1px);
}

.error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

.error p {
  color: #721c24;
  font-size: 1rem;
}

@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }

  .infoGrid {
    grid-template-columns: 1fr;
  }

  .actions {
    flex-direction: column-reverse;
  }

  .btnPrimary,
  .btnSecondary {
    width: 100%;
  }
}
</style>
