<template>
  	<div :class="$style.hero">
    		<div :class="$style.hero2">
      			<div :class="$style.imgs">
        				<img :class="$style.imgIcon" alt="" />
        				<img :class="$style.heroImgIcon" alt="" />
      			</div>
      			<div :class="$style.textButtonform">
        				<div :class="$style.textButton">
          					<div :class="$style.text">
            						<img :class="$style.groupIcon" alt="" />
            						<b :class="$style.manageVehicleDetails">Manage Vehicle Details</b>
            						<div :class="$style.keepYourListings">Keep your listings accurate. Update vehicle information, manage availability, or adjust pricing to ensure everything is up-to-date.</div>
          					</div>
          					<div :class="$style.button">
            						<div :class="$style.viewAllCars">View all cars</div>
          					</div>
        				</div>
        				<div :class="$style.form">
          					<div :class="$style.updateVehicle">Update Vehicle</div>
          					<div :class="$style.inputs">
            						<div :class="$style.input">
              							<div :class="$style.content">
                								<div :class="$style.placeholder">Status</div>
                								<img :class="$style.selectarrowIcon" alt="" />
              							</div>
            						</div>
            						<div :class="$style.input">
              							<div :class="$style.content">
                								<div :class="$style.placeholder">Rental Vendor</div>
                								<img :class="$style.selectarrowIcon" alt="" />
              							</div>
            						</div>
            						<div :class="$style.input">
              							<div :class="$style.content">
                								<div :class="$style.placeholder">Vehicle Type</div>
                								<img :class="$style.selectarrowIcon" alt="" />
              							</div>
            						</div>
            						<div :class="$style.input3">
              							<div :class="$style.content">
                								<div :class="$style.placeholder">Vehicle Brand</div>
                								<div :class="$style.selectarrow" />
              							</div>
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Vehicle Model</div>
              							<div :class="$style.endAdornment" />
              							<div :class="$style.selectarrow" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Production Year</div>
              							<div :class="$style.endAdornment" />
              							<div :class="$style.selectarrow" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Location</div>
              							<div :class="$style.endAdornment" />
              							<img :class="$style.selectarrowIcon" alt="" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">License Plate</div>
              							<div :class="$style.endAdornment" />
              							<div :class="$style.selectarrow" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Capacity</div>
              							<div :class="$style.endAdornment" />
              							<div :class="$style.selectarrow" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Transmission</div>
              							<div :class="$style.endAdornment" />
              							<img :class="$style.selectarrowIcon" alt="" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Fuel Type</div>
              							<div :class="$style.endAdornment" />
              							<img :class="$style.selectarrowIcon" alt="" />
            						</div>
            						<div :class="$style.content">
              							<div :class="$style.startAdornment" />
              							<div :class="$style.placeholder">Price a Day</div>
              							<div :class="$style.endAdornment" />
              							<div :class="$style.selectarrow" />
            						</div>
          					</div>
          					<div :class="$style.heroButton">
            						<div :class="$style.viewAllCars">Save</div>
          					</div>
          					<div :class="$style.heroButton">
            						<div :class="$style.viewAllCars">Cancel</div>
          					</div>
        				</div>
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
    		background-color: #ff9e0c;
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
    		width: 698px;
    		height: 418px;
    		position: absolute;
    		margin: 0 !important;
    		top: 472px;
    		left: 333px;
    		z-index: 0;
  	}
  	.imgIcon {
    		position: absolute;
    		top: 0px;
    		left: 0px;
    		width: 698px;
    		height: 418px;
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
    		align-items: center;
    		gap: 44px;
    		z-index: 1;
  	}
  	.textButton {
    		height: 700px;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		padding: 90px 0px 0px;
    		box-sizing: border-box;
    		gap: 33px;
  	}
  	.text {
    		width: 686px;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		position: relative;
    		gap: 27px;
  	}
  	.groupIcon {
    		width: 243.38%;
    		height: 707.21%;
    		position: absolute;
    		margin: 0 !important;
    		top: -226.79%;
    		right: -113.5%;
    		bottom: -380.43%;
    		left: -29.88%;
    		max-width: 100%;
    		overflow: hidden;
    		max-height: 100%;
    		object-fit: contain;
    		z-index: 0;
  	}
  	.manageVehicleDetails {
    		width: 686px;
    		height: 56px;
    		position: relative;
    		display: inline-block;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		flex-shrink: 0;
    		z-index: 1;
  	}
  	.keepYourListings {
    		width: 464px;
    		position: relative;
    		font-size: 16px;
    		display: -webkit-inline-box;
    		overflow: hidden;
    		text-overflow: ellipsis;
    		-webkit-line-clamp: 3;
    		-webkit-box-orient: vertical;
    		z-index: 2;
  	}
  	.button {
    		height: 40px;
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
    		font-family: Inter;
  	}
  	.viewAllCars {
    		position: relative;
    		font-weight: 600;
  	}
  	.form {
    		width: 416px;
    		border-radius: 20px;
    		background-color: #fff;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		padding: 40px;
    		box-sizing: border-box;
    		gap: 40px;
    		font-size: 16px;
    		color: #000;
  	}
  	.updateVehicle {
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
    		display: flex;
    		flex-direction: column;
    		align-items: center;
    		gap: 20px;
  	}
  	.input {
    		align-self: stretch;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
  	}
  	.content {
    		align-self: stretch;
    		border-radius: 12px;
    		background-color: #fafafa;
    		display: flex;
    		align-items: center;
    		padding: 9px 16px;
    		gap: 8px;
  	}
  	.placeholder {
    		flex: 1;
    		position: relative;
    		line-height: 20px;
  	}
  	.selectarrowIcon {
    		height: 16px;
    		width: 16px;
    		position: relative;
  	}
  	.input3 {
    		align-self: stretch;
    		border-radius: 12px;
    		background-color: #5937e0;
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
  	}
  	.selectarrow {
    		height: 16px;
    		width: 16px;
    		position: relative;
    		overflow: hidden;
    		flex-shrink: 0;
  	}
  	.startAdornment {
    		height: 16px;
    		width: 16px;
    		position: relative;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: none;
  	}
  	.endAdornment {
    		height: 16px;
    		width: 16px;
    		position: relative;
    		display: none;
  	}
  	.heroButton {
    		align-self: stretch;
    		height: 40px;
    		border-radius: 12px;
    		background-color: #1ba0e2;
    		overflow: hidden;
    		flex-shrink: 0;
    		display: flex;
    		align-items: center;
    		justify-content: center;
    		padding: 13px 28px;
    		box-sizing: border-box;
    		color: #fff;
    		font-family: Inter;
  	}

</style>