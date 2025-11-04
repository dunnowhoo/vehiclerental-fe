<script setup lang="ts">
interface Props {
  modelValue?: string
  placeholder?: string
  options?: Array<{ value: string; label: string }>
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const handleChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="w-full">
    <div class="rounded-xl bg-gray-50 flex items-center px-4 py-2.5 gap-2 relative">
      <select
        :value="modelValue"
        :disabled="disabled"
        @change="handleChange"
        class="flex-1 bg-transparent outline-none text-black appearance-none cursor-pointer"
        :class="!modelValue ? 'text-gray-500' : ''"
      >
        <option value="" disabled selected>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <svg class="w-4 h-4 text-gray-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
</template>
