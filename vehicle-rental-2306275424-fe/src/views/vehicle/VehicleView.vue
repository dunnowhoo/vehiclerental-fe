<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicle/vehicle.store'
import type { Vehicle } from '@/interfaces/vehicle.interface'

// Icons
import sedanIcon from '@/assets/sedan-icon.svg'
import luxuryIcon from '@/assets/luxury-icon.svg'
import suvIcon from '@/assets/suv-icon.svg'
import mpvIcon from '@/assets/mpv-icon.svg'

// Vehicle images
import sedanImg from '@/assets/sedan.avif'
import suvImg from '@/assets/suv.avif'
import luxuryImg from '@/assets/luxury.png'
import mpvImg from '@/assets/mpv.png'

const router = useRouter()
const vehicleStore = useVehicleStore()

const searchKeyword = ref('')
const selectedType = ref<string | null>(null)
const vehicles = ref<Vehicle[]>([])
const loading = ref(false)

const vehicleTypes = [
  { name: 'All vehicles', value: null, icon: null },
  { name: 'Sedan', value: 'Sedan', icon: sedanIcon },
  { name: 'Luxury', value: 'Luxury', icon: luxuryIcon },
  { name: 'SUV', value: 'SUV', icon: suvIcon },
  { name: 'MPV', value: 'MPV', icon: mpvIcon },
]

const fetchVehicles = async () => {
  loading.value = true
  try {
    const result = await vehicleStore.fetchVehicles(
      selectedType.value || undefined,
      searchKeyword.value || undefined
    )
    // Sort by ID ascending
    vehicles.value = (result || []).sort((a, b) => {
      return a.id.localeCompare(b.id)
    })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchVehicles()
}

const handleTypeFilter = (type: string | null) => {
  selectedType.value = type
  fetchVehicles()
}

const getVehicleImage = (type: string) => {
  const typeMap: Record<string, string> = {
    'Sedan': sedanImg,
    'SUV': suvImg,
    'Luxury': luxuryImg,
    'MPV': mpvImg,
  }
  return typeMap[type] || sedanImg
}

const viewDetails = (vehicleId: string) => {
  router.push({ name: 'detail-vehicle', params: { id: vehicleId } })
}

const goToCreate = () => {
  router.push({ name: 'create-vehicle' })
}

const goToStatistics = () => {
  router.push({ name: 'vehicle-statistics' })
}

onMounted(() => {
  fetchVehicles()
})
</script>

<template>
  	<div :class="$style.vehicles">
    		<div :class="$style.textTabscards">
      			<b :class="$style.selectAVehicle">Select a vehicle group</b>
      			<div :class="$style.buttonGroup">
        				<div :class="$style.button" @click="goToCreate">
          					<div :class="$style.addANew">Add A New Vehicle</div>
        				</div>
        				<div :class="$style.button" @click="goToStatistics">
          					<div :class="$style.addANew">Statistics</div>
        				</div>
      			</div>

					<!-- Search Bar -->
					<div :class="$style.searchContainer">
						<div :class="$style.searchBar">
							<svg :class="$style.searchIcon" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
								<path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
								<path d="M19 19L14.65 14.65" stroke="#9CA3AF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
							<input 
								v-model="searchKeyword"
								@keyup.enter="handleSearch"
								type="text" 
								placeholder="Search by brand, model, or license plate..."
								:class="$style.searchInput"
							/>
						</div>
					</div>

      			<div :class="$style.tabs">
        				<div 
							v-for="type in vehicleTypes" 
							:key="type.value || 'all'"
							:class="[
								selectedType === type.value ? $style.text : $style.iconText
							]"
							@click="handleTypeFilter(type.value)"
						>
							<img v-if="type.icon" :src="type.icon" :class="$style.sedanIcon" alt="" />
          					<div :class="$style.cabriolet">{{ type.name }}</div>
        				</div>
      			</div>

					<!-- Loading State -->
					<div v-if="loading" :class="$style.loadingContainer">
						<div :class="$style.loadingText">Loading vehicles...</div>
					</div>

					<!-- Empty State -->
					<div v-else-if="vehicles.length === 0" :class="$style.emptyContainer">
						<div :class="$style.emptyText">No vehicles found</div>
					</div>

					<!-- Vehicle Cards -->
      			<div v-else :class="$style.cards">
        				<div v-for="(vehicle, index) in vehicles" :key="vehicle.id" :class="$style.card">
          					<div :class="$style.imgTextIcons">
            						<img :src="getVehicleImage(vehicle.type)" :class="$style.imgIcon" :alt="vehicle.brand" />
            						<div :class="$style.textIcons">
              							<div :class="$style.vehiclesText">
                								<div :class="$style.text2">
														<div :class="$style.vehicleNumber">{{ index + 1 }}</div>
                  									<div :class="$style.vehicleId">{{ vehicle.id }}</div>
                  									<div :class="$style.brandModel">
																<span :class="$style.brandBold">{{ vehicle.brand }}</span> {{ vehicle.model }}
															</div>
                  									<div :class="$style.sedan">{{ vehicle.type }}</div>
                								</div>
                								<div :class="$style.text3">
                  									<div :class="$style.priceAmount">${{ vehicle.price }}</div>
                  									<div :class="$style.perDay">per day</div>
                								</div>
              							</div>
              							<div :class="$style.iconsText">
                								<div :class="$style.iconText4">
                  									<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													</svg>
                  									<div :class="$style.automat">{{ vehicle.capacity }} persons</div>
                								</div>
                								<div :class="$style.iconText4">
													<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
														<path d="M12 6V12L16 14" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													</svg>
                  									<div :class="$style.automat">{{ vehicle.status }}</div>
                								</div>
                								<div :class="$style.iconText4">
													<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
														<path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="rgba(0, 0, 0, 0.6)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
													</svg>
                  									<div :class="$style.automat">{{ vehicle.location }}</div>
                								</div>
              							</div>
            						</div>
          					</div>
          					<div :class="$style.button2" @click="viewDetails(vehicle.id)">
            						<div :class="$style.addANew">View Details</div>
          					</div>
        				</div>
      			</div>
    		</div>
    		<div :class="$style.logos">
      			<div :class="$style.vehiclesLogos">
        				<img :class="$style.logoIcon" src="@/assets/toyota.svg" alt="Toyota" />
        				<img :class="$style.vehiclesLogoIcon" src="@/assets/mercy.svg" alt="Mercedes" />
        				<img :class="$style.logoIcon2" src="@/assets/bmw.svg" alt="BMW" />
        				<img :class="$style.logoIcon3" src="@/assets/audi.svg" alt="Audi" />
        				<img :class="$style.logoIcon2" src="@/assets/ford.svg" alt="Ford" />
        				<img :class="$style.logoIcon5" src="@/assets/jeep.svg" alt="Jeep" />
      			</div>
    		</div>
  	</div>
</template>
<style  module>.vehicles {
  	position: relative;
  	background-color: #fff;
  	width: 100%;
  	overflow: hidden;
  	display: flex;
  	flex-direction: column;
  	align-items: center;
  	text-align: left;
  	font-size: 16px;
  	color: #000;
  	font-family: 'Work Sans';
}
  	.textTabscards {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		padding: 60px 72px;
    		gap: 40px;
  	}
  	.selectAVehicle {
    		position: relative;
    		font-size: 50px;
    		display: -webkit-inline-box;
    		text-align: center;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		-webkit-line-clamp: 2;
			line-clamp: 2;
    		-webkit-box-orient: vertical;
  	}
  	.buttonGroup {
    		display: flex;
    		align-items: center;
    		gap: 24px;
  	}
  	.button {
    		width: 290px;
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
			cursor: pointer;
			transition: background-color 0.2s;
  	}
	.button:hover {
		background-color: #D88201;
	}
  	.addANew {
    		position: relative;
    		font-weight: 600;
  	}
	.searchContainer {
		width: 100%;
		max-width: 1296px;
		display: flex;
		justify-content: center;
	}
	.searchBar {
		width: 100%;
		max-width: 600px;
		height: 50px;
		border-radius: 12px;
		background-color: #f9f9f9;
		display: flex;
		align-items: center;
		padding: 0 20px;
		gap: 12px;
		border: 2px solid transparent;
		transition: border-color 0.2s;
	}
	.searchBar:focus-within {
		border-color: #1ba0e2;
	}
	.searchIcon {
		flex-shrink: 0;
	}
	.searchInput {
		flex: 1;
		border: none;
		background: transparent;
		font-size: 16px;
		outline: none;
		color: #000;
	}
	.searchInput::placeholder {
		color: #9CA3AF;
	}
  	.tabs {
    		display: flex;
    		align-items: flex-start;
    		gap: 24px;
  	}
  	.text {
    		height: 50px;
    		min-width: 148px;
    		border-radius: 50px;
    		background-color: #1ba0e2;
    		display: flex;
    		align-items: center;
    		justify-content: center;
    		padding: 4px 16px;
    		box-sizing: border-box;
    		color: #fff;
			cursor: pointer;
			transition: background-color 0.2s;
  	}
	.text:hover {
		background-color: #0D7FCC;
	}
  	.cabriolet {
    		position: relative;
    		font-weight: 500;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.iconText {
    		height: 50px;
    		min-width: 148px;
    		border-radius: 50px;
    		background-color: #f9f9f9;
    		display: flex;
    		align-items: center;
    		justify-content: center;
    		padding: 4px 16px;
    		box-sizing: border-box;
    		gap: 8px;
			cursor: pointer;
			transition: all 0.2s;
  	}
	.iconText:hover {
		background-color: #ececec;
	}
  	.sedanIcon {
    		height: 28px;
    		width: 28px;
    		position: relative;
  	}
	.loadingContainer {
		width: 100%;
		padding: 60px 0;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.loadingText {
		font-size: 20px;
		color: rgba(0, 0, 0, 0.6);
	}
	.emptyContainer {
		width: 100%;
		padding: 60px 0;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.emptyText {
		font-size: 20px;
		color: rgba(0, 0, 0, 0.6);
	}
  	.cards {
    		width: 1296px;
    		display: flex;
    		align-items: flex-start;
    		flex-wrap: wrap;
    		align-content: flex-start;
    		gap: 24px;
    		font-size: 24px;
  	}
  	.card {
    		width: 416px;
    		border-radius: 20px;
    		background-color: #fafafa;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		padding: 24px;
    		box-sizing: border-box;
    		gap: 40px;
  	}
  	.imgTextIcons {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		gap: 20px;
  	}
  	.imgIcon {
    		align-self: stretch;
    		height: 240px;
    		position: relative;
    		max-width: 100%;
    		overflow: hidden;
    		flex-shrink: 0;
    		object-fit: cover;
  	}
  	.textIcons {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		gap: 40px;
  	}
  	.vehiclesText {
    		align-self: stretch;
    		display: flex;
    		align-items: flex-start;
    		justify-content: space-between;
    		gap: 20px;
  	}
  	.text2 {
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		gap: 4px;
  	}
	.vehicleNumber {
		position: relative;
		font-size: 18px;
		font-weight: 700;
		color: #000;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.vehicleId {
		position: relative;
		font-size: 14px;
		font-weight: 500;
		color: #1ba0e2;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.brandModel {
		position: relative;
		font-size: 24px;
		text-transform: capitalize;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.brandBold {
		font-weight: 600;
	}
  	.toyotaCorolla {
    		position: relative;
    		text-transform: capitalize;
    		font-weight: 600;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.sedan {
    		position: relative;
    		font-size: 16px;
    		text-transform: capitalize;
    		color: rgba(0, 0, 0, 0.6);
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.text3 {
    		display: flex;
    		flex-direction: column;
    		align-items: flex-end;
    		gap: 4px;
    		color: #ff9e0c;
  	}
	.priceAmount {
		position: relative;
		font-size: 24px;
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
  	.perDay {
    		position: relative;
    		font-size: 14px;
    		color: rgba(0, 0, 0, 0.6);
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.iconsText {
    		align-self: stretch;
    		display: flex;
    		align-items: flex-start;
    		justify-content: space-between;
    		gap: 20px;
    		font-size: 16px;
    		color: rgba(0, 0, 0, 0.6);
  	}
  	.iconText4 {
    		display: flex;
    		align-items: center;
    		gap: 8px;
  	}
  	.gearShift11Icon {
    		height: 24px;
    		width: 24px;
    		position: relative;
  	}
  	.automat {
    		position: relative;
    		text-transform: capitalize;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		white-space: nowrap;
  	}
  	.g17Icon {
    		height: 24px;
    		width: 24px;
    		position: relative;
    		object-fit: cover;
  	}
  	.button2 {
    		align-self: stretch;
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
	.button2:hover {
		background-color: #0D7FCC;
	}
  	.imgIcon2 {
    		align-self: stretch;
    		height: 240px;
    		position: relative;
    		max-width: 100%;
    		overflow: hidden;
    		flex-shrink: 0;
    		object-fit: cover;
    		mix-blend-mode: normal;
  	}
  	.logos {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		padding: 60px 72px;
  	}
  	.vehiclesLogos {
    		width: 1296px;
    		border-radius: 40px;
    		background-color: #fafafa;
    		display: flex;
    		align-items: center;
    		justify-content: space-between;
    		padding: 60px 40px;
    		box-sizing: border-box;
    		gap: 20px;
  	}
  	.logoIcon {
    		height: 54px;
    		width: 82px;
    		position: relative;
  	}
  	.vehiclesLogoIcon {
    		height: 44px;
    		width: 115px;
    		position: relative;
  	}
  	.logoIcon2 {
    		height: 54px;
    		width: 55px;
    		position: relative;
  	}
  	.logoIcon3 {
    		height: 44px;
    		width: 109px;
    		position: relative;
  	}
  	.logoIcon5 {
    		height: 42px;
    		width: 124px;
    		position: relative;
  	}

</style>
