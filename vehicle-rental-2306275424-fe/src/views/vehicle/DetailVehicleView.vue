<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicle/vehicle.store'
import type { Vehicle } from '@/interfaces/vehicle.interface'
import { toast } from 'vue-sonner'

// Vehicle images
import sedanImg from '@/assets/sedan.avif'
import suvImg from '@/assets/suv.avif'
import luxuryImg from '@/assets/luxury.png'
import mpvImg from '@/assets/mpv.png'

const router = useRouter()
const route = useRoute()
const vehicleStore = useVehicleStore()

const vehicle = ref<Vehicle | null>(null)
const loading = ref(false)

const vehicleId = route.params.id as string

const getVehicleImage = (type: string) => {
  const typeMap: Record<string, string> = {
    'Sedan': sedanImg,
    'SUV': suvImg,
    'Luxury': luxuryImg,
    'MPV': mpvImg,
  }
  return typeMap[type] || sedanImg
}

const fetchVehicleDetail = async () => {
  loading.value = true
  try {
    const result = await vehicleStore.getVehicleById(vehicleId)
    if (result) {
      vehicle.value = result
    } else {
      toast.error('Vehicle not found')
      router.push({ name: 'vehicles' })
    }
  } catch (error) {
    toast.error('Failed to load vehicle details')
    router.push({ name: 'vehicles' })
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({ name: 'vehicles' })
}

const goToEdit = () => {
  router.push({ name: 'edit-vehicle', params: { id: vehicleId } })
}

const handleDelete = async () => {
  if (!vehicle.value) return
  
  const confirmDelete = confirm(`Are you sure you want to delete ${vehicle.value.brand} ${vehicle.value.model}?`)
  if (!confirmDelete) return

  await vehicleStore.deleteVehicle(vehicleId)
  router.push({ name: 'vehicles' })
}

onMounted(() => {
  fetchVehicleDetail()
})
</script>

<template>
	<div v-if="loading" :class="$style.loadingContainer">
		<div :class="$style.loadingText">Loading vehicle details...</div>
	</div>

  	<div v-else-if="vehicle" :class="$style.carDetails">
    		<div :class="$style.homeDetailsParent">
      			<div :class="$style.homeDetailsContainer">
        				<span>Home /</span>
        				<span :class="$style.span"> </span>
        				<span :class="$style.details">Details</span>
      			</div>
      			<b :class="$style.carDetailsDetails">Vehicle Details</b>
    		</div>
    		
				<div :class="$style.textImgsParent">
      			<div :class="$style.textImgs">
        				<div :class="$style.textImg">
          					<div :class="$style.headerInfo">
            						<div :class="$style.vehicleHeader">
												<div :class="$style.vehicleIdBadge">{{ vehicle?.id || '-' }}</div>
            							<b :class="$style.bmw">{{ vehicle?.brand || '' }} {{ vehicle?.model || '' }}</b>
												<div :class="$style.vehicleType">{{ vehicle?.type || '-' }}</div>
											</div>
            						<div :class="$style.carDetailsText">
              							<div :class="$style.price">${{ vehicle?.price || 0 }}</div>
              							<div :class="$style.day">/ day</div>
            						</div>
          					</div>
          					<img :src="getVehicleImage(vehicle?.type || '')" :class="$style.imgIcon" :alt="vehicle?.brand || 'Vehicle'" />
        				</div>
      			</div>

      			<div :class="$style.textCardsButton">
							<!-- Action Buttons -->
							<div :class="$style.actionButtons">
								<div :class="$style.button" @click="goToEdit">
									<div :class="$style.buttonText">Update Vehicle Details</div>
								</div>
								<div :class="$style.deleteButton" @click="handleDelete">
									<div :class="$style.buttonText">Delete Vehicle</div>
								</div>
							</div>

        				<div :class="$style.textCards">
          					<div :class="$style.sectionTitle">Vehicle Details</div>
          					<div :class="$style.cards">
            						<!-- ID -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M14 2V8H20" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">ID</div>
                								<div :class="$style.value">{{ vehicle.id }}</div>
              							</div>
            						</div>

											<!-- Vendor -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Vendor</div>
                								<div :class="$style.value">{{ vehicle?.rentalVendorName || '-' }}</div>
              							</div>
            						</div>

											<!-- License Plate -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M3 6C3 5.46957 3.21071 4.96086 3.58579 4.58579C3.96086 4.21071 4.46957 4 5 4H19C19.5304 4 20.0391 4.21071 20.4142 4.58579C20.7893 4.96086 21 5.46957 21 6V18C21 18.5304 20.7893 19.0391 20.4142 19.4142C20.0391 19.7893 19.5304 20 19 20H5C4.46957 20 3.96086 19.7893 3.58579 19.4142C3.21071 19.0391 3 18.5304 3 18V6Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M3 10H21" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">License Plate</div>
                								<div :class="$style.value">{{ vehicle?.licensePlate || '-' }}</div>
              							</div>
            						</div>

            						<!-- Transmission -->
											<div :class="$style.card">
              							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path d="M10 13V21M10 7V9M10 9C10 10.6569 11.3431 12 13 12H14C15.6569 12 17 10.6569 17 9V7C17 5.34315 15.6569 4 14 4H13C11.3431 4 10 5.34315 10 7V9Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Transmission</div>
                								<div :class="$style.value">{{ vehicle?.transmission || '-' }}</div>
              							</div>
            						</div>

											<!-- Fuel Type -->
            						<div :class="$style.card">
              							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path d="M3 22V8H7V22" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
														<path d="M7 8L10 5L13 8" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
														<path d="M14 22V11H18V17" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
														<path d="M18 17H21V22H14" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Fuel Type</div>
                								<div :class="$style.value">{{ vehicle?.fuelType || '-' }}</div>
              							</div>
            						</div>

											<!-- Capacity -->
            						<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Capacity</div>
                								<div :class="$style.value">{{ vehicle?.capacity || 0 }} persons</div>
              							</div>
            						</div>

											<!-- Year -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M16 2V6M8 2V6M3 10H21" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Year</div>
                								<div :class="$style.value">{{ vehicle?.productionYear || '-' }}</div>
              							</div>
            						</div>

											<!-- Location -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Location</div>
                								<div :class="$style.value">{{ vehicle?.location || '-' }}</div>
              							</div>
            						</div>

											<!-- Status -->
											<div :class="$style.card">
												<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
													<path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.7088 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													<path d="M22 4L12 14.01L9 11.01" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
												</svg>
              							<div :class="$style.text2">
                								<div :class="$style.label">Status</div>
                								<div :class="$style.value" :style="{ color: vehicle?.status === 'Available' ? '#22c55e' : '#ef4444' }">{{ vehicle?.status || '-' }}</div>
              							</div>
            						</div>
          					</div>
        				</div>
      			</div>
    		</div>

				<!-- Back Button -->
    		<div :class="$style.backSection">
      			<div :class="$style.backButton" @click="goBack">
        				<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
						</svg>
        				<b :class="$style.backText">Back to Vehicles</b>
      			</div>
    		</div>
  	</div>
</template>

<style module>
.loadingContainer {
	width: 100%;
	min-height: 500px;
	display: flex;
	justify-content: center;
	align-items: center;
}
.loadingText {
	font-size: 20px;
	color: rgba(0, 0, 0, 0.6);
}
.carDetails {
  	position: relative;
  	background-color: #fff;
  	width: 100%;
  	overflow: hidden;
  	display: flex;
  	flex-direction: column;
  	align-items: center;
  	text-align: left;
  	font-size: 20px;
  	color: #000;
  	font-family: 'Work Sans';
		padding: 60px 72px;
		gap: 40px;
}
.homeDetailsParent {
	width: 1296px;
	height: 240px;
	border-radius: 40px;
	overflow: hidden;
	flex-shrink: 0;
	display: none;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 20px;
	text-align: center;
}
.textImgsParent {
	align-self: stretch;
	display: flex;
	align-items: flex-start;
	justify-content: center;
	gap: 60px;
	font-size: 40px;
	max-width: 1296px;
	margin: 0 auto;
}
.textImgs {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	flex: 1;
}
.textImg {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 24px;
	width: 100%;
}
.headerInfo {
	align-self: stretch;
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	gap: 20px;
}
.vehicleHeader {
	display: flex;
	flex-direction: column;
	gap: 8px;
}
.vehicleIdBadge {
	font-size: 16px;
	font-weight: 600;
	color: #1ba0e2;
	background-color: rgba(27, 160, 226, 0.1);
	padding: 6px 12px;
	border-radius: 8px;
	width: fit-content;
}
.vehicleType {
	font-size: 18px;
	color: rgba(0, 0, 0, 0.6);
	font-weight: 500;
}
.brandModel {
	font-size: 36px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.brandBold {
	font-weight: 700;
}
.bmw {
	position: relative;
	text-transform: capitalize;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 36px;
}
.carDetailsText {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: 4px;
	color: #ff9e0c;
}
.price {
	position: relative;
	font-size: 36px;
	text-transform: capitalize;
	font-weight: 700;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.day {
	position: relative;
	font-size: 16px;
	color: rgba(0, 0, 0, 0.6);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.imgIcon {
	width: 100%;
	max-width: 600px;
	height: auto;
	position: relative;
	object-fit: contain;
	border-radius: 20px;
}
.textCardsButton {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 40px;
	flex: 1;
	font-size: 24px;
}
.actionButtons {
	display: flex;
	gap: 16px;
	width: 100%;
}
.button {
	flex: 1;
	height: 50px;
	border-radius: 12px;
	background-color: #1ba0e2;
	overflow: hidden;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 13px 28px;
	box-sizing: border-box;
	font-size: 16px;
	color: #fff;
	font-family: Inter;
	cursor: pointer;
	transition: background-color 0.2s;
}
.button:hover {
	background-color: #0D7FCC;
}
.deleteButton {
	flex: 1;
	height: 50px;
	border-radius: 12px;
	background-color: #ba0009;
	overflow: hidden;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 13px 28px;
	box-sizing: border-box;
	font-size: 16px;
	color: #fff;
	font-family: Inter;
	cursor: pointer;
	transition: background-color 0.2s;
}
.deleteButton:hover {
	background-color: #9a0007;
}
.buttonText {
	position: relative;
	font-weight: 600;
}
.textCards {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 24px;
	width: 100%;
}
.sectionTitle {
	font-size: 28px;
	font-weight: 700;
	color: #000;
}
.cards {
	width: 100%;
	display: flex;
	align-items: flex-start;
	flex-wrap: wrap;
	align-content: flex-start;
	gap: 16px;
	font-size: 16px;
}
.card {
	height: 120px;
	width: calc(50% - 8px);
	border-radius: 12px;
	background-color: #fafafa;
	overflow: hidden;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	justify-content: center;
	padding: 20px;
	box-sizing: border-box;
	gap: 12px;
}
.text2 {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	justify-content: center;
	gap: 6px;
	width: 100%;
}
.label {
	position: relative;
	font-size: 14px;
	font-weight: 500;
	color: rgba(0, 0, 0, 0.6);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.value {
	position: relative;
	font-size: 18px;
	font-weight: 600;
	text-transform: capitalize;
	color: #000;
	overflow-wrap: break-word;
	word-wrap: break-word;
	word-break: break-word;
}
.backSection {
	align-self: stretch;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 40px 0 0;
	max-width: 1296px;
	margin: 0 auto;
	width: 100%;
}
.backButton {
	display: flex;
	align-items: center;
	gap: 12px;
	cursor: pointer;
	padding: 12px 24px;
	border-radius: 12px;
	transition: background-color 0.2s;
}
.backButton:hover {
	background-color: #f5f5f5;
}
.backText {
	font-size: 18px;
	font-weight: 600;
	color: #000;
}

</style>