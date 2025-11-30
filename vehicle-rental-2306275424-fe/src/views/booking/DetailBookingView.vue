<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking/booking.store'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()

const showAddOnsModal = ref(false)
const showCancelModal = ref(false)
const bookingId = route.params.id as string

const booking = computed(() => bookingStore.currentBooking)
const loading = computed(() => bookingStore.loading)

const isUpcoming = computed(() => booking.value?.status === 'Upcoming')
const isOngoing = computed(() => booking.value?.status === 'Ongoing')
const canUpdateDetails = computed(() => isUpcoming.value)
const canUpdateAddOns = computed(() => isUpcoming.value)
const canUpdateStatus = computed(() => isUpcoming.value || isOngoing.value)
const canCancel = computed(() => isUpcoming.value)

const cancelWarningMessage = computed(() => {
  if (!booking.value) return ''
  const now = new Date()
  const pickupTime = new Date(booking.value.pickUpTime)
  const beforePickup = now < pickupTime
  
  if (beforePickup) {
    return 'You are cancelling before the pickup time. Your total price will be refunded to Rp0.'
  } else {
    return 'You are cancelling after the pickup time. Your total price will remain unchanged.'
  }
})

const willBeRefunded = computed(() => {
  if (!booking.value) return false
  const now = new Date()
  const pickupTime = new Date(booking.value.pickUpTime)
  return now < pickupTime
})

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

const goToVehicleDetail = () => {
  if (booking.value?.vehicleId) {
    router.push({ name: 'detail-vehicle', params: { id: booking.value.vehicleId } })
  }
}

const handleUpdateDetails = () => {
  router.push({ name: 'update-booking-details', params: { id: bookingId } })
}

const handleUpdateAddOns = () => {
  router.push({ name: 'update-booking-addons', params: { id: bookingId } })
}

const handleUpdateStatus = () => {
  router.push({ name: 'update-booking-status', params: { id: bookingId } })
}

const handleCancelBooking = () => {
  showCancelModal.value = true
}

const confirmCancel = async () => {
  showCancelModal.value = false
  
  try {
    await bookingStore.cancelBooking(bookingId)
    router.push({ name: 'bookings' })
  } catch (error) {
  }
}

const goBack = () => {
  router.push({ name: 'bookings' })
}

const handleInsurance = () => {
  if (booking.value?.insurancePolicyId) {
    // View existing policy
    window.location.href = `${import.meta.env.VITE_API_POLICY_URL}/policies/${booking.value.insurancePolicyId}`
  } else {
    // Create new policy
    window.location.href = `${import.meta.env.VITE_API_POLICY_URL}/policies/create?bookingId=${bookingId}`
  }
}

onMounted(async () => {
  try {
    await bookingStore.fetchBookingById(bookingId)
  } catch (error) {
    router.push({ name: 'bookings' })
  }
})
</script>

<template>
  <div :class="$style.container">
    <!-- Loading State -->
    <div v-if="loading" :class="$style.loading">
      <div :class="$style.spinner"></div>
      <p>Loading booking details...</p>
    </div>

    <!-- Booking Details -->
    <div v-else-if="booking" :class="$style.content">
      <!-- Header with Actions -->
      <div :class="$style.header">
        <div>
          <h1 :class="$style.title">Booking Details</h1>
          <p :class="$style.bookingId">ID: {{ booking.id }}</p>
        </div>
        
        <div :class="$style.actions">
          <button 
            v-if="canUpdateDetails" 
            @click="handleUpdateDetails"
            :class="$style.btnPrimary"
          >
            Update Booking Details
          </button>
          <button 
            v-if="canUpdateAddOns" 
            @click="handleUpdateAddOns"
            :class="$style.btnPrimary"
          >
            Update Add-Ons
          </button>
          <button 
            v-if="canUpdateStatus" 
            @click="handleUpdateStatus"
            :class="$style.btnSecondary"
          >
            Update Status
          </button>
          <button 
            v-if="canCancel" 
            @click="handleCancelBooking"
            :class="$style.btnDanger"
          >
            Cancel Booking
          </button>
          
          <button 
            @click="handleInsurance"
            :disabled="!isUpcoming"
            :class="[
              $style.btnPrimary, 
              !isUpcoming && $style.btnDisabled
            ]"
          >
            {{ booking?.insurancePolicyId ? 'View Insurance Policy' : 'Add Insurance Policy' }}
          </button>
        </div>
      </div>

      <!-- Main Content Grid -->
      <div :class="$style.grid">
        <!-- Vehicle Information Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Vehicle Information</h2>
          <div :class="$style.infoRow">
            <span :class="$style.label">Vehicle ID:</span>
            <a 
              @click="goToVehicleDetail" 
              :class="$style.link"
            >
              {{ booking.vehicleId }}
            </a>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Brand:</span>
            <span :class="$style.value">{{ booking.vehicleBrand || '-' }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Model:</span>
            <span :class="$style.value">{{ booking.vehicleModel || '-' }}</span>
          </div>
        </div>

        <!-- Rental Period Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Rental Period</h2>
          <div :class="$style.infoRow">
            <span :class="$style.label">Pick-up Time:</span>
            <span :class="$style.value">{{ formatDateTime(booking.pickUpTime) }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Drop-off Time:</span>
            <span :class="$style.value">{{ formatDateTime(booking.dropOffTime) }}</span>
          </div>
        </div>

        <!-- Location Information Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Location Information</h2>
          <div :class="$style.infoRow">
            <span :class="$style.label">Pick-up Location:</span>
            <span :class="$style.value">{{ booking.pickUpLocation || '-' }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Drop-off Location:</span>
            <span :class="$style.value">{{ booking.dropOffLocation || '-' }}</span>
          </div>
        </div>

        <!-- Booking Details Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Booking Details</h2>
          <div :class="$style.infoRow">
            <span :class="$style.label">Booking ID:</span>
            <span :class="$style.value">{{ booking.id }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Capacity Needed:</span>
            <span :class="$style.value">{{ booking.capacityNeeded || '-' }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Transmission:</span>
            <span :class="$style.value">{{ booking.transmissionNeeded || '-' }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Include Driver:</span>
            <span :class="$style.value">{{ booking.includeDriver ? 'Yes' : 'No' }}</span>
          </div>
        </div>

        <!-- Payment & Status Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Payment & Status</h2>
          <div :class="$style.infoRow">
            <span :class="$style.label">Total Price:</span>
            <span :class="[$style.value, $style.price]">{{ formatCurrency(booking.totalPrice) }}</span>
          </div>
          <div :class="$style.infoRow">
            <span :class="$style.label">Status:</span>
            <span :class="[$style.badge, $style[`status${booking.status}`]]">
              {{ booking.status }}
            </span>
          </div>
        </div>

        <!-- Add-Ons Card -->
        <div :class="$style.card">
          <h2 :class="$style.cardTitle">Add-Ons</h2>
          <button 
            @click="showAddOnsModal = true"
            :class="$style.btnViewAddOns"
          >
            View Add-Ons
          </button>
        </div>
      </div>

      <!-- Back Button -->
      <div :class="$style.footer">
        <button @click="goBack" :class="$style.btnBack">
          ← Back to Bookings
        </button>
      </div>
    </div>

    <!-- Add-Ons Modal -->
    <div v-if="showAddOnsModal" :class="$style.modal" @click="showAddOnsModal = false">
      <div :class="$style.modalContent" @click.stop>
        <div :class="$style.modalHeader">
          <h2>Selected Add-Ons</h2>
          <button @click="showAddOnsModal = false" :class="$style.modalClose">×</button>
        </div>
        <div :class="$style.modalBody">
          <div v-if="booking?.listOfAddOns && booking.listOfAddOns.length > 0">
            <div 
              v-for="addon in booking.listOfAddOns" 
              :key="addon.id"
              :class="$style.addonItem"
            >
              <div :class="$style.addonInfo">
                <h3>{{ addon.name }}</h3>
                <p v-if="addon.description">{{ addon.description }}</p>
              </div>
              <div :class="$style.addonPrice">{{ formatCurrency(addon.price) }}</div>
            </div>
          </div>
          <div v-else :class="$style.emptyState">
            <p>No add-ons selected for this booking</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Cancel Confirmation Modal -->
    <div v-if="showCancelModal" :class="$style.modal" @click="showCancelModal = false">
      <div :class="$style.modalContent" @click.stop>
        <div :class="$style.modalHeader">
          <h2>Cancel Booking Confirmation</h2>
          <button @click="showCancelModal = false" :class="$style.modalClose">×</button>
        </div>
        <div :class="$style.modalBody">
          <div :class="$style.cancelWarning">
            <div :class="$style.warningIcon">⚠️</div>
            <h3>Are you sure you want to cancel this booking?</h3>
          </div>

          <div :class="$style.cancelDetails">
            <div :class="$style.detailRow">
              <span :class="$style.detailLabel">Booking ID:</span>
              <span :class="$style.detailValue">{{ booking?.id }}</span>
            </div>
            <div :class="$style.detailRow">
              <span :class="$style.detailLabel">Vehicle:</span>
              <span :class="$style.detailValue">{{ booking?.vehicleBrand }} {{ booking?.vehicleModel }}</span>
            </div>
            <div :class="$style.detailRow">
              <span :class="$style.detailLabel">Pickup Time:</span>
              <span :class="$style.detailValue">{{ formatDateTime(booking?.pickUpTime || '') }}</span>
            </div>
            <div :class="$style.detailRow">
              <span :class="$style.detailLabel">Current Total:</span>
              <span :class="$style.detailValue">{{ formatCurrency(booking?.totalPrice || 0) }}</span>
            </div>
          </div>

          <div :class="willBeRefunded ? $style.refundNotice : $style.noRefundNotice">
            <div :class="$style.noticeIcon">{{ willBeRefunded ? '✓' : 'ℹ️' }}</div>
            <div :class="$style.noticeText">
              <strong>{{ willBeRefunded ? 'Full Refund' : 'No Refund' }}</strong>
              <p>{{ cancelWarningMessage }}</p>
            </div>
          </div>

          <div :class="$style.modalActions">
            <button @click="showCancelModal = false" :class="$style.btnCancelAction">
              Keep Booking
            </button>
            <button @click="confirmCancel" :class="$style.btnConfirmCancel">
              Yes, Cancel Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style module>
.container {
  padding: 2rem;
  max-width: 1400px;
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
  gap: 2rem;
  flex-wrap: wrap;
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

.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btnPrimary,
.btnSecondary,
.btnDanger,
.btnViewAddOns,
.btnBack {
  padding: 0.625rem 1.25rem;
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

.btnPrimary:hover {
  background-color: #1589c7;
  transform: translateY(-1px);
}

.btnSecondary {
  background-color: #ff9e0c;
  color: white;
}

.btnSecondary:hover {
  background-color: #e68d0a;
  transform: translateY(-1px);
}

.btnDanger {
  background-color: #ba0009;
  color: white;
}

.btnDanger:hover {
  background-color: #a00008;
  transform: translateY(-1px);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e5e5;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cardTitle {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 0.5rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #1ba0e2;
}

.infoRow {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.infoRow:last-child {
  border-bottom: none;
}

.label {
  font-weight: 500;
  color: #666;
  font-size: 0.875rem;
}

.value {
  font-weight: 500;
  color: #1a1a1a;
  text-align: right;
  overflow-wrap: break-word;
  word-wrap: break-word;
  word-break: break-word;
}

.price {
  font-size: 1.125rem;
  color: #1ba0e2;
  font-weight: 700;
}

.link {
  color: #1ba0e2;
  text-decoration: underline;
  cursor: pointer;
  font-weight: 500;
}

.link:hover {
  color: #1589c7;
}

.badge {
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.statusUpcoming {
  background-color: #fff3cd;
  color: #856404;
}

.statusOngoing {
  background-color: #d1ecf1;
  color: #0c5460;
}

.statusCompleted {
  background-color: #d4edda;
  color: #155724;
}

.statusCancelled {
  background-color: #f8d7da;
  color: #721c24;
}

.btnViewAddOns {
  background-color: #1ba0e2;
  color: white;
  width: 100%;
}

.btnViewAddOns:hover {
  background-color: #1589c7;
  transform: translateY(-1px);
}

.footer {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e5e5;
}

.btnBack {
  background-color: #6c757d;
  color: white;
}

.btnBack:hover {
  background-color: #5a6268;
  transform: translateY(-1px);
}

.btnDisabled {
  background-color: #ccc !important;
  cursor: not-allowed;
  opacity: 0.7;
}

.btnDisabled:hover {
  background-color: #ccc !important;
  transform: none;
}

/* Modal Styles */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modalContent {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modalHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e5e5;
}

.modalHeader h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.modalClose {
  background: none;
  border: none;
  font-size: 2rem;
  color: #666;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.modalClose:hover {
  background-color: #f0f0f0;
}

.modalBody {
  padding: 1.5rem;
  overflow-y: auto;
}

.addonItem {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  margin-bottom: 0.75rem;
  gap: 1rem;
}

.addonItem:last-child {
  margin-bottom: 0;
}

.addonInfo h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 0.25rem 0;
}

.addonInfo p {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

.addonPrice {
  font-size: 1rem;
  font-weight: 600;
  color: #1ba0e2;
  white-space: nowrap;
}

.emptyState {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.emptyState p {
  margin: 0;
}

/* Cancel Modal Styles */
.cancelWarning {
  text-align: center;
  padding: 1.5rem;
  background-color: #fff3cd;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.warningIcon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.cancelWarning h3 {
  color: #856404;
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.cancelDetails {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.detailRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e5e5;
}

.detailRow:last-child {
  border-bottom: none;
}

.detailLabel {
  font-weight: 600;
  color: #666;
  font-size: 0.875rem;
}

.detailValue {
  color: #1a1a1a;
  font-size: 0.875rem;
  text-align: right;
}

.refundNotice {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.noRefundNotice {
  background-color: #d1ecf1;
  border: 1px solid #bee5eb;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.noticeIcon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.noticeText {
  flex: 1;
}

.noticeText strong {
  display: block;
  margin-bottom: 0.25rem;
  color: #155724;
  font-size: 0.875rem;
}

.noRefundNotice .noticeText strong {
  color: #0c5460;
}

.noticeText p {
  margin: 0;
  color: #155724;
  font-size: 0.875rem;
  line-height: 1.5;
}

.noRefundNotice .noticeText p {
  color: #0c5460;
}

.modalActions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btnCancelAction {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #dee2e6;
  background-color: white;
  color: #495057;
  font-size: 0.875rem;
}

.btnCancelAction:hover {
  background-color: #f8f9fa;
  border-color: #adb5bd;
}

.btnConfirmCancel {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  background-color: #dc3545;
  color: white;
  font-size: 0.875rem;
}

.btnConfirmCancel:hover {
  background-color: #c82333;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }

  .header {
    flex-direction: column;
    align-items: stretch;
  }

  .actions {
    flex-direction: column;
  }

  .btnPrimary,
  .btnSecondary,
  .btnDanger {
    width: 100%;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .modalActions {
    flex-direction: column-reverse;
  }

  .btnCancelAction,
  .btnConfirmCancel {
    width: 100%;
  }
}
</style>

