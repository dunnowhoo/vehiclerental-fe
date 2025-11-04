<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import VButton from '@/components/common/VButton.vue'
import VSelect from '@/components/common/VSelect.vue'
import VDatePicker from '@/components/common/VDatePicker.vue'

const router = useRouter()

// Form data
const carType = ref('')
const rentalPlace = ref('')
const returnPlace = ref('')
const rentalDate = ref('')
const returnDate = ref('')

// Options for selects
const carTypes = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'mpv', label: 'MPV' },
  { value: 'luxury', label: 'Luxury' },
]

const locations = [
  { value: 'jakarta', label: 'Jakarta' },
  { value: 'bandung', label: 'Bandung' },
  { value: 'surabaya', label: 'Surabaya' },
  { value: 'yogyakarta', label: 'Yogyakarta' },
  { value: 'bali', label: 'Bali' },
]

const handleViewAllCars = () => {
  router.push('/vehicles')
}

const handleBookNow = () => {
  // Validate form
  if (!carType.value || !rentalPlace.value || !returnPlace.value || !rentalDate.value || !returnDate.value) {
    alert('Please fill all fields')
    return
  }
  
  // Navigate to booking page with query params
  router.push({
    path: '/bookings/create',
    query: {
      carType: carType.value,
      rentalPlace: rentalPlace.value,
      returnPlace: returnPlace.value,
      rentalDate: rentalDate.value,
      returnDate: returnDate.value,
    }
  })
}
</script>

<template>
  <div class="w-full px-6 lg:px-18">
    <div class="relative h-[660px] rounded-[40px] bg-primary overflow-hidden flex items-center px-6 lg:px-18">
      <!-- Background Pattern -->
      <div class="absolute top-0 left-0 w-full h-full opacity-10">
        <svg class="w-full h-full" viewBox="0 0 1440 660" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="200" cy="100" r="150" fill="white" opacity="0.1"/>
          <circle cx="400" cy="300" r="200" fill="white" opacity="0.1"/>
          <circle cx="800" cy="150" r="100" fill="white" opacity="0.15"/>
          <circle cx="1200" cy="400" r="180" fill="white" opacity="0.1"/>
        </svg>
      </div>

      <!-- Car Image -->
      <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 lg:translate-x-0 lg:left-[344px] w-[698px] h-[418px] pointer-events-none z-10">
        <img 
          src="https://images.unsplash.com/photo-1617654112368-307921291f42?w=800&auto=format&fit=crop"
          alt="Blue BMW Car" 
          class="w-full h-full object-contain"
        />
      </div>

      <!-- Content Container -->
      <div class="relative z-20 w-full flex flex-col lg:flex-row items-start lg:items-center gap-11">
        <!-- Left Section: Text and Button -->
        <div class="flex-1 flex flex-direction-column pt-[90px] gap-8">
          <!-- Text Content -->
          <div class="max-w-[686px] flex flex-col gap-7">
            <!-- Background circles pattern -->
            <div class="absolute -top-20 -right-20 opacity-5 pointer-events-none">
              <svg width="800" height="500" viewBox="0 0 800 500" fill="none">
                <circle cx="400" cy="250" r="200" stroke="white" stroke-width="40"/>
                <circle cx="400" cy="250" r="150" stroke="white" stroke-width="40"/>
                <circle cx="400" cy="250" r="100" stroke="white" stroke-width="40"/>
              </svg>
            </div>

            <h1 class="text-5xl lg:text-[60px] font-bold text-white leading-tight">
              Experience the road like never before
            </h1>
            <p class="text-white text-base max-w-[464px] leading-relaxed">
              Rent premium cars with ease, security, and affordability. Find the perfect vehicle for your vacation, business trip, or daily needs.
            </p>
          </div>

          <!-- View All Cars Button -->
          <div>
            <VButton 
              variant="secondary" 
              size="md"
              @click="handleViewAllCars"
            >
              View all cars
            </VButton>
          </div>
        </div>

        <!-- Right Section: Booking Form -->
        <div class="w-full lg:w-[416px] bg-white rounded-[20px] p-10 flex flex-col gap-10">
          <!-- Form Title -->
          <h2 class="text-[28px] font-semibold text-black text-center">
            Book your car
          </h2>

          <!-- Form Inputs -->
          <div class="flex flex-col gap-5">
            <VSelect
              v-model="carType"
              placeholder="Car type"
              :options="carTypes"
            />

            <VSelect
              v-model="rentalPlace"
              placeholder="Place of rental"
              :options="locations"
            />

            <VSelect
              v-model="returnPlace"
              placeholder="Place of return"
              :options="locations"
            />

            <VDatePicker
              v-model="rentalDate"
              placeholder="Rental date"
            />

            <VDatePicker
              v-model="returnDate"
              placeholder="Return date"
            />
          </div>

          <!-- Book Now Button -->
          <VButton 
            variant="secondary" 
            size="md"
            full-width
            @click="handleBookNow"
          >
            Book now
          </VButton>
        </div>
      </div>
    </div>
  </div>
</template>
