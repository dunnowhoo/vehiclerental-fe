<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  fullWidth: false,
  disabled: false,
})

const getButtonClasses = () => {
  const baseClasses = 'font-semibold rounded-lg transition-colors focus:ring-4'
  
  const variantClasses = {
    primary: 'btn-primary focus:ring-blue-300',
    secondary: 'btn-secondary focus:ring-orange-300',
    outline: 'text-black bg-white hover:bg-gray-100 border border-gray-300 focus:ring-gray-200',
  }
  
  const sizeClasses = {
    sm: 'text-xs px-3 py-2',
    md: 'text-sm px-5 py-2.5',
    lg: 'text-base px-6 py-3',
  }
  
  const widthClass = props.fullWidth ? 'w-full' : ''
  const disabledClass = props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
  
  return `${baseClasses} ${variantClasses[props.variant]} ${sizeClasses[props.size]} ${widthClass} ${disabledClass}`
}
</script>

<template>
  <button 
    :class="getButtonClasses()" 
    :disabled="disabled"
    type="button"
  >
    <slot />
  </button>
</template>
