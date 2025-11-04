<script setup lang="ts">
import { RouterView } from 'vue-router'
import VNavbar from '@/components/layout/VNavbar.vue'
import VFooter from '@/components/layout/VFooter.vue'
</script>

<template>
  <div class="min-h-screen bg-white">
    <VNavbar />
    <RouterView />
    <VFooter />
  </div>
</template>
