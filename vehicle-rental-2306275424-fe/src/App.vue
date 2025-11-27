<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'

const route = useRoute()
const showLayout = computed(() => route.name !== 'login')
</script>

<template>
  <div class="min-h-screen bg-white">
    <VNavbar v-if="showLayout" />
    <RouterView />
    <VFooter v-if="showLayout" />
  </div>
</template>
