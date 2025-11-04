<script setup lang="ts">
import { ref, onMounted } from 'vue'
import VHero from '@/components/sections/VHero.vue'
import VBanner from '@/components/sections/VBanner.vue'
import VFooter from '@/components/layout/VFooter.vue'
import siluetIcon from '@/assets/siluet.svg'
import carImage from '@/assets/images/car.png'
import groupIcon from '@/assets/ban.svg'

// Icons for counter cards
import carIcon from '@/assets/curry.png'
import vendorIcon from '@/assets/love.svg'
import bookingIcon from '@/assets/calendar.svg'
import locationIcon from '@/assets/location.svg'
import caroIcon from '@/assets/car.svg'
import walletIcon from '@/assets/wallet.svg'
import ImgIcon from '@/assets/Img.png'
import Jeep from '@/assets/Jeep.svg'
import Mercy from '@/assets/Mercy.svg'
import Bmw from '@/assets/Bmw.svg'
import Audi from '@/assets/Audi.svg'
import Toyota from '@/assets/Toyota.svg'
import Ford from '@/assets/Ford.svg'
import Quote from '@/assets/Quote.svg'

// Footer icons
import phoneIcon from '@/assets/phone.svg'
import mailIcon from '@/assets/mail.svg'
import mapPinIcon from '@/assets/map-pin.svg'

const CharlesLeclerc: string = 'https://akm-img-a-in.tosshub.com/indiatoday/images/story/202401/charles-leclerc-253434178-1x1.jpg?VersionId=oksyyEpou33P22y9Gmax4RFPp9fe1oV';
const LewisHamilton: string = 'https://img2.51gt3.com/rac/racer/202503/0ff8ae7649b447bd8e023f4e31dc4042.png?x-oss-process=style/_nowm';
const SatoshiNakamoto: string = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Satoshi_Nakamoto.jpg/250px-Satoshi_Nakamoto.jpg';
import AppStoreIcon from '@/assets/appstore.png'
import GooglePlayIcon from '@/assets/gplay.png'
import Logo from '@/assets/logo.svg'

// Stats data
const registeredVehicles = ref<number>(0)
const registeredVendors = ref<number>(0)
const bookingsMade = ref<number>(0)

// Fetch stats from backend
const fetchStats = async () => {
  try {
    const response = await fetch('http://localhost:8080/')
    const data = await response.json()
    
    if (data.status === 200 && data.data) {
      registeredVehicles.value = data.data.registeredVehicles
      registeredVendors.value = data.data.registeredVendors
      bookingsMade.value = data.data.bookingsMade
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    // Keep default values on error
  }
}

onMounted(() => {
  fetchStats()
})
</script>
<template>
  	<div :class="$style.homepage">
    		<div :class="$style.banner">
      			<div :class="$style.homepageBanner">
        				<img :src="groupIcon" :class="$style.groupIcon" alt="Background Pattern" />
        				<div :class="$style.text">
          					<b :class="$style.factsInNumbers">Facts in numbers</b>
          					<div :class="$style.ourGrowthAndCustomerTrustWrapper">
            						<div :class="$style.ourGrowthAnd">Our growth and customer trust are reflected in our achievements. Here's a look at our journey so far in serving you.</div>
            						</div>
          					</div>
          					<div :class="$style.counter">
            						<div :class="$style.iconText">
              							<div :class="$style.iconbg">
                								<img :src="carIcon" alt="Car Icon" style="width: 32px; height: 32px; filter: brightness(0) invert(1);" />
              							</div>
              							<div :class="$style.homepageText">
                								<b :class="$style.b">{{ registeredVehicles }}+</b>
                								<div :class="$style.registeredVehicles">Registered Vehicles</div>
              							</div>
            						</div>
            						<div :class="$style.iconText">
              							<div :class="$style.iconbg">
                								<img :src="vendorIcon" alt="Vendor Icon" style="width: 32px; height: 32px; filter: brightness(0) invert(1);" />
              							</div>
              							<div :class="$style.homepageText">
                								<b :class="$style.b">{{ registeredVendors }}+</b>
                								<div :class="$style.registeredVendors">Registered Vendors</div>
              							</div>
            						</div>
            						<div :class="$style.iconText">
              							<div :class="$style.iconbg">
                								<img :src="bookingIcon" alt="Booking Icon" style="width: 32px; height: 32px; filter: brightness(0) invert(1);" />
              							</div>
              							<div :class="$style.text3">
                								<b :class="$style.b">{{ bookingsMade }}+</b>
                								<div :class="$style.bookingMade">Booking Made</div>
              							</div>
            						</div>
          					</div>
        				</div>
      			</div>
      			<div :class="$style.infoBlock">
        				<div :class="$style.iconText3">
          					<div :class="$style.iconText4">
            						<img :src="locationIcon" :class="$style.location1Icon" alt="" />
            						<div :class="$style.availability">Availability</div>
          					</div>
          					<div :class="$style.pickUpAnd">Pick up and return your car at various strategic locations throughout the city. Full flexibility for your journey.</div>
        				</div>
        				<div :class="$style.iconText3">
          					<div :class="$style.iconText4">
            						<img :src="caroIcon" :class="$style.location1Icon" alt="" />
            						<div :class="$style.availability">Comfort</div>
          					</div>
          					<div :class="$style.pickUpAnd">All our vehicles are well-maintained, clean, and equipped with modern features to ensure your maximum comfort.</div>
        				</div>
        				<div :class="$style.iconText3">
          					<div :class="$style.iconText4">
            						<img :src="walletIcon" :class="$style.location1Icon" alt="" />
            						<div :class="$style.availability">Savings</div>
          					</div>
          					<div :class="$style.pickUpAnd">Get the best price quote with no hidden fees. Premium quality service at an efficient cost.</div>
        				</div>
      			</div>
      			<div :class="$style.banner2">
        				<div :class="$style.frameParent">
          					<div :class="$style.frameGroup">
            						<div :class="$style.groupParent">
              							<img :class="$style.homepageGroupIcon" alt="" />
              							<b :class="$style.lookingForA">Looking for a car?</b>
                								<div :class="$style.div">+62 812 345 678</div>
                								<div :class="$style.dontHesitateTo">Don't hesitate to call us or book directly to get the best offer today.</div>
                								</div>
                								<div :class="$style.button">
                  									<div :class="$style.bookNow">Book now</div>
                								</div>
                								</div>
                								<img :src="ImgIcon" :class="$style.frameChild" alt="" />
                								</div>
                								<div :class="$style.logos">
                  									<div :class="$style.homepageLogos">
                    										<img :src="Jeep" :class="$style.logoIcon" alt="" />
                    										<img :src="Audi" :class="$style.homepageLogoIcon" alt="" />
                    										<img :src="Bmw" :class="$style.logoIcon2" alt="" />
                    										<img :src="Mercy" :class="$style.logoIcon3" alt="" />
                    										<img :src="Ford" :class="$style.logoIcon2" alt="" />
                    										<img :src="Toyota" :class="$style.logoIcon5" alt="" />
                  									</div>
                								</div>
                								<div :class="$style.testimonials">
                  									<b :class="$style.reviewsFromOur">Reviews from our customers</b>
                  									<div :class="$style.cards">
                    										<div :class="$style.card">
                      											<div :class="$style.textbg">
                        												<div :class="$style.theProcessWas">The process was incredibly fast and easy. The car was clean and the service was friendly. Highly recommended for a family vacation!</div>
                      											</div>
                      											<div :class="$style.textBg">
                        												<div :class="$style.formula1Driver">Formula 1 Driver</div>
                        												<div :class="$style.charlesLeclerc">Charles Leclerc</div>
                      											</div>
                      											<img :src="CharlesLeclerc" :class="$style.homepageImgIcon" alt="" />
                      											<img :src="Quote" :class="$style.icon" alt="" />
                    										</div>
                    										<div :class="$style.card">
                      											<div :class="$style.textbg">
                        												<div :class="$style.theProcessWas">Great selection of cars and transparent pricing. No hidden fees. I will definitely rent from here again.</div>
                      											</div>
                      											<div :class="$style.textBg">
                        												<div :class="$style.formula1Driver">F1 World Champion</div>
                        												<div :class="$style.charlesLeclerc">Lewis Hamilton</div>
                      											</div>
                      											<img :src="LewisHamilton" :class="$style.homepageImgIcon" alt="" />
                      											<img :src="Quote" :class="$style.icon" alt="" />
                    										</div>
                    										<div :class="$style.card">
                      											<div :class="$style.textbg">
                        												<div :class="$style.theProcessWas">Customer service was extremely helpful when I had an issue on the road. Quick and effective response. A fantastic experience!</div>
                      											</div>
                      											<div :class="$style.textBg">
                        												<div :class="$style.formula1Driver">Bitcoin Holder</div>
                        												<div :class="$style.charlesLeclerc">Satoshi Nakamoto</div>
                      											</div>
                      											<img :src="SatoshiNakamoto" :class="$style.homepageImgIcon" alt="" />
                      											<img :src="Quote" :class="$style.icon" alt="" />
                    										</div>
                  									</div>
                								</div>
                								</div>
                								</div>
                								</template>
                								<style  module>.homepage {
                  									position: relative;
                  									background-color: #fff;
                  									width: 100%;
                  									overflow: hidden;
                  									display: flex;
                  									flex-direction: column;
                  									align-items: center;
                  									text-align: center;
                  									font-size: 50px;
                  									color: #fff;
                  									font-family: 'Work Sans';
                								}
                  									.banner {
                    										width: 1440px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px;
                    										box-sizing: border-box;
                  									}
                  									.homepageBanner {
                    										align-self: stretch;
                    										height: 486px;
                    										border-radius: 20px;
                    										background-color: #1ba0e2;
                    										overflow: hidden;
                    										flex-shrink: 0;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px;
                    										box-sizing: border-box;
                    										position: relative;
                    										gap: 80px;
                  									}
                  									.groupIcon {
                    										width: 100.59%;
                    										height: 119.49%;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: -8.51%;
                    										right: 42.37%;
                    										bottom: -10.98%;
                    										left: -42.97%;
                    										max-width: 100%;
                    										overflow: hidden;
                    										max-height: 100%;
                    										object-fit: contain;
                    										z-index: 0;
                  									}
                  									.imgIcon {
                    										width: 799px;
                    										height: 483px;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: 97px;
                    										left: 243px;
                    										object-fit: cover;
                    										z-index: 1;
                  									}
                  									.text {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										gap: 20px;
                    										z-index: 2;
                  									}
                  									.factsInNumbers {
                    										width: 756px;
                    										position: relative;
                    										text-transform: capitalize;
                    										display: inline-block;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										white-space: nowrap;
                  									}
                  									.ourGrowthAndCustomerTrustWrapper {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										font-size: 16px;
                  									}
                  									.ourGrowthAnd {
                    										width: 712px;
                    										position: relative;
                    										display: -webkit-inline-box;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										-webkit-line-clamp: 2;
                    										-webkit-box-orient: vertical;
                  									}
                  									.counter {
                    										width: 1296px;
                    										display: flex;
                    										align-items: flex-start;
                    										justify-content: center;
                    										gap: 64px;
                    										z-index: 3;
                    										font-size: 24px;
                    										color: #000;
                  									}
                  									.iconText {
                    										width: 240px;
                    										border-radius: 20px;
                    										background-color: #fff;
                    										overflow: hidden;
                    										flex-shrink: 0;
                    										display: flex;
                    										align-items: center;
                    										padding: 16px;
                    										box-sizing: border-box;
                    										gap: 16px;
                  									}
                  									.iconbg {
                    										height: 68px;
                    										width: 72px;
                    										position: relative;
                    										border-radius: 12px;
                    										background-color: #FF9E0C;
                    										display: flex;
                    										align-items: center;
                    										justify-content: center;
                  									}
                  									.homepageText {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										gap: 8px;
                  									}
                  									.b {
                    										position: relative;
                    										text-transform: capitalize;
                  									}
                  									.registeredVehicles {
                    										width: 124px;
                    										position: relative;
                    										font-size: 16px;
                    										text-transform: capitalize;
                    										font-weight: 600;
                    										color: rgba(0, 0, 0, 0.6);
                    										text-align: left;
                    										display: inline-block;
                  									}
                  									.registeredVendors {
                    										width: 122px;
                    										position: relative;
                    										font-size: 16px;
                    										text-transform: capitalize;
                    										font-weight: 600;
                    										color: rgba(0, 0, 0, 0.6);
                    										text-align: left;
                    										display: inline-block;
                  									}
                  									.text3 {
                    										width: 120px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										gap: 8px;
                  									}
                  									.bookingMade {
                    										width: 99px;
                    										position: relative;
                    										font-size: 16px;
                    										text-transform: capitalize;
                    										font-weight: 600;
                    										color: rgba(0, 0, 0, 0.6);
                    										text-align: left;
                    										display: inline-block;
                  									}
                  									.infoBlock {
                    										align-self: stretch;
                    										display: flex;
                    										align-items: flex-start;
                    										justify-content: space-between;
                    										padding: 60px 72px;
                    										gap: 20px;
                    										font-size: 24px;
                    										color: #000;
                  									}
                  									.iconText3 {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										gap: 29px;
                  									}
                  									.iconText4 {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										gap: 20px;
                  									}
                  									.location1Icon {
                    										width: 64px;
                    										height: 64px;
                    										position: relative;
                    										object-fit: cover;
                  									}
                  									.availability {
                    										width: 336px;
                    										height: 24px;
                    										position: relative;
                    										font-weight: 600;
                    										display: inline-block;
                    										flex-shrink: 0;
                  									}
                  									.pickUpAnd {
                    										width: 357px;
                    										position: relative;
                    										font-size: 16px;
                    										line-height: 24px;
                  									}
                  									.banner2 {
                    										width: 1440px;
                    										border-radius: 20px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px;
                    										box-sizing: border-box;
                    										gap: 10px;
                    										text-align: left;
                  									}
                  									.frameParent {
                    										align-self: stretch;
                    										height: 427px;
                    										border-radius: 20px;
                    										background-color: #1ba0e2;
                    										overflow: hidden;
                    										flex-shrink: 0;
                    										display: flex;
                    										align-items: center;
                    										padding: 58px 86px;
                    										box-sizing: border-box;
                    										position: relative;
                    										gap: 102px;
                  									}
                  									.frameGroup {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										gap: 40px;
                    										z-index: 0;
                  									}
                  									.groupParent {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										position: relative;
                    										gap: 24px;
                  									}
                  									.homepageGroupIcon {
                    										width: 295.87%;
                    										height: 90.05%;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: -30.91%;
                    										right: -36.46%;
                    										bottom: 40.86%;
                    										left: -159.42%;
                    										max-width: 100%;
                    										overflow: hidden;
                    										max-height: 100%;
                    										z-index: 0;
                  									}
                  									.lookingForA {
                    										position: relative;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										white-space: nowrap;
                    										z-index: 1;
                  									}
                  									.div {
                    										position: relative;
                    										font-size: 40px;
                    										line-height: 26px;
                    										font-weight: 600;
                    										z-index: 2;
                  									}
                  									.dontHesitateTo {
                    										width: 386px;
                    										position: relative;
                    										font-size: 16px;
                    										line-height: 24px;
                    										display: -webkit-inline-box;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										-webkit-line-clamp: 2;
                    										-webkit-box-orient: vertical;
                    										z-index: 3;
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
                  									}
                  									.bookNow {
                    										position: relative;
                    										font-weight: 600;
                  									}
                  									.frameChild {
                    										height: 389px;
                    										width: 671px;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: 45px;
                    										left: 609px;
                    										object-fit: cover;
                    										z-index: 1;
                  									}
                  									.logos {
                    										align-self: stretch;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px;
                  									}
                  									.homepageLogos {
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
                  									.homepageLogoIcon {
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
                  									.testimonials {
                    										width: 1440px;
                    										height: 699px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px;
                    										box-sizing: border-box;
                    										gap: 40px;
                    										text-align: center;
                    										color: #000;
                  									}
                  									.reviewsFromOur {
                    										width: 773px;
                    										position: relative;
                    										display: -webkit-inline-box;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										-webkit-line-clamp: 2;
                    										-webkit-box-orient: vertical;
                  									}
                  									.cards {
                    										align-self: stretch;
                    										display: flex;
                    										align-items: flex-start;
                    										gap: 24px;
                    										font-size: 20px;
                  									}
                  									.card {
                    										height: 480px;
                    										width: 416px;
                    										border-radius: 20px;
                    										background-color: #f9f9f9;
                    										overflow: hidden;
                    										flex-shrink: 0;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										justify-content: flex-end;
                    										position: relative;
                  									}
                  									.textbg {
                    										align-self: stretch;
                    										flex: 1;
                    										position: relative;
                    										overflow: hidden;
                    										z-index: 0;
                  									}
                  									.theProcessWas {
                    										position: absolute;
                    										top: 128px;
                    										left: 36px;
                    										font-weight: 500;
                    										width: 344px;
                  									}
                  									.textBg {
                    										align-self: stretch;
                    										height: 124px;
                    										background-color: #1ba0e2;
                    										overflow: hidden;
                    										flex-shrink: 0;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										justify-content: flex-end;
                    										padding: 24px 40px;
                    										box-sizing: border-box;
                    										gap: 4px;
                    										z-index: 1;
                    										text-align: center;
                    										font-size: 16px;
                    										color: rgba(255, 255, 255, 0.6);
                  									}
                  									.formula1Driver {
                    										position: relative;
                  									}
                  									.charlesLeclerc {
                    										position: relative;
                    										font-size: 20px;
                    										font-weight: 600;
                    										color: #fff;
                  									}
                  									.homepageImgIcon {
                    										width: 84px;
                    										height: 84px;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: 290px;
                    										left: 166px;
                    										border-radius: 50px;
                    										object-fit: cover;
                    										z-index: 2;
                  									}
                  									.icon {
                    										width: 39px;
                    										height: 32px;
                    										position: absolute;
                    										margin: 0 !important;
                    										top: 52px;
                    										left: 55px;
                    										z-index: 3;
                  									}
                  									.footer {
                    										background-color: #fff;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										padding: 60px 72px 40px;
                    										gap: 80px;
                    										text-align: left;
                    										font-size: 16px;
                    										color: #000;
                  									}
                  									.iconsTextButtons {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: center;
                    										gap: 60px;
                  									}
                  									.iconsText {
                    										width: 1296px;
                    										display: flex;
                    										align-items: center;
                    										justify-content: space-between;
                    										gap: 20px;
                  									}
                  									.logo {
                    										width: 180px;
                    										display: flex;
                    										align-items: center;
                    										gap: 12px;
                    										font-family: Inter;
                  									}
                  									.car31Icon {
                    										height: 48px;
                    										width: 48px;
                    										position: relative;
                    										flex-shrink: 0;
                  									}
                  									.text4 {
                    										display: flex;
                    										align-items: flex-start;
                    										flex-shrink: 0;
                  									}
                  									.homepageIconsText {
                    										width: 180px;
                    										display: flex;
                    										align-items: center;
                    										gap: 12px;
                  									}
                  									.iconbg3 {
                    										height: 40px;
                    										width: 40px;
                    										position: relative;
                    										border-radius: 50px;
                    										background-color: #FF9E0C;
                    										flex-shrink: 0;
                    										display: flex;
                    										align-items: center;
                    										justify-content: center;
                  									}
                  									.text5 {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										justify-content: center;
                    										gap: 12px;
                    										flex-shrink: 0;
                  									}
                  									.nama {
                    										position: relative;
                    										line-height: 26px;
                  									}
                  									.fauzanPutraSanjaya {
                    										position: relative;
                    										line-height: 26px;
                    										font-weight: 600;
                  									}
                  									.iconbg4 {
                    										height: 40px;
                    										width: 40px;
                    										position: relative;
                    										border-radius: 50px;
                    										background-color: #FF9E0C;
                    										display: flex;
                    										align-items: center;
                    										justify-content: center;
                  									}
                  									.text6 {
                    										align-self: stretch;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										justify-content: center;
                    										gap: 12px;
                  									}
                  									.text7 {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										justify-content: center;
                    										gap: 12px;
                  									}
                  									.textIcons {
                    										width: 1296px;
                    										display: flex;
                    										align-items: flex-start;
                    										justify-content: space-between;
                    										gap: 20px;
                    										font-size: 20px;
                  									}
                  									.homepageTextIcons {
                    										width: 280px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                  									}
                  									.yourTrustedCar {
                    										width: 336px;
                    										position: relative;
                    										line-height: 28px;
                    										font-weight: 600;
                    										display: -webkit-inline-box;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										-webkit-line-clamp: 4;
                    										-webkit-box-orient: vertical;
                  									}
                  									.socialIcons {
                    										display: flex;
                    										align-items: center;
                    										gap: 20px;
                  									}
                  									.groupIcon2 {
                    										height: 24px;
                    										width: 24px;
                    										position: relative;
                  									}
                  									.textButtons {
                    										width: 180px;
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										gap: 24px;
                  									}
                  									.downloadApp {
                    										position: relative;
                    										font-weight: 600;
                    										overflow: hidden;
                    										text-overflow: ellipsis;
                    										white-space: nowrap;
                  									}
                  									.buttons {
                    										display: flex;
                    										flex-direction: column;
                    										align-items: flex-start;
                    										gap: 24px;
                  									}
                  									.appStore {
                    										width: 171.4px;
                    										height: 50px;
                    										position: relative;
                  									}
                  									.groupIcon6 {
                    										position: absolute;
                    										height: 100%;
                    										width: 100%;
                    										top: 0%;
                    										right: 0%;
                    										bottom: 0%;
                    										left: 0%;
                    										max-width: 100%;
                    										overflow: hidden;
                    										max-height: 100%;
                  									}
                  									.googlePlay {
                    										width: 137.1px;
                    										height: 40px;
                    										position: relative;
                  									}
                  									.homepageVehicleRentalApp {
                    										width: 356px;
                    										position: relative;
                    										font-size: 14px;
                    										line-height: 26px;
                    										color: rgba(0, 0, 0, 0.5);
                    										white-space: pre-wrap;
                    										display: inline-block;
                  									}
                								
                								</style>