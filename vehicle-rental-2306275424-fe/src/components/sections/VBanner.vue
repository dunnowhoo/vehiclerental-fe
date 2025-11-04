<template>
  	<div :class="$style.banner">
    		<div :class="$style.banner2">
      			<img :class="$style.groupIcon" alt="" />
      			<img :class="$style.imgIcon" alt="" />
      			<div :class="$style.text">
        				<b :class="$style.factsInNumbers">Facts in numbers</b>
        				<div :class="$style.ametCrasHacOrciLacusFaucWrapper">
          					<div :class="$style.ametCrasHac">Amet cras hac orci lacus. Faucibus ipsum arcu lectus nibh sapien bibendum ullamcorper in. Diam tincidunt tincidunt erat at semper fermentum</div>
        				</div>
      			</div>
      			<div :class="$style.counter">
        				<div :class="$style.iconText">
          					<img :class="$style.iconbg" alt="" />
          					<div :class="$style.bannerText">
            						<b :class="$style.b">540+</b>
            						<div :class="$style.cars">cars</div>
          					</div>
        				</div>
        				<div :class="$style.iconText">
          					<img :class="$style.iconbg" alt="" />
          					<div :class="$style.bannerText">
            						<b :class="$style.b">20k+</b>
            						<div :class="$style.cars">customers</div>
          					</div>
        				</div>
        				<div :class="$style.iconText">
          					<img :class="$style.iconbg" alt="" />
          					<div :class="$style.bannerText">
            						<b :class="$style.b">25+</b>
            						<div :class="$style.cars">Years</div>
          					</div>
        				</div>
        				<div :class="$style.iconText">
          					<img :class="$style.iconbg" alt="" />
          					<div :class="$style.bannerText">
            						<b :class="$style.b">20m+</b>
            						<div :class="$style.cars">Miles</div>
          					</div>
        				</div>
      			</div>
    		</div>
  	</div>
</template>
<style  module>.banner {
  	width: 100%;
  	position: relative;
  	display: flex;
  	flex-direction: column;
  	align-items: center;
  	padding: 60px 72px;
  	box-sizing: border-box;
  	text-align: center;
  	font-size: 50px;
  	color: #fff;
  	font-family: 'Work Sans';
}
  	.banner2 {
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
  	.ametCrasHacOrciLacusFaucWrapper {
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		font-size: 16px;
  	}
  	.ametCrasHac {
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
  	}
  	.bannerText {
    		display: flex;
    		flex-direction: column;
    		align-items: flex-start;
    		gap: 8px;
  	}
  	.b {
    		position: relative;
    		text-transform: capitalize;
  	}
  	.cars {
    		position: relative;
    		font-size: 16px;
    		text-transform: capitalize;
    		font-weight: 600;
    		color: rgba(0, 0, 0, 0.6);
  	}

</style>