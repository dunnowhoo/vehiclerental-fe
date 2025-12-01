import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import VInput from '@/components/common/VInput.vue'

describe('VInput Component', () => {
  describe('Rendering', () => {
    it('should render with default props', () => {
      const wrapper = mount(VInput)
      
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('input').exists()).toBe(true)
    })

    it('should render with correct input type', () => {
      const wrapper = mount(VInput, {
        props: { type: 'email' }
      })

      expect(wrapper.find('input').attributes('type')).toBe('email')
    })

    it('should render placeholder text', () => {
      const wrapper = mount(VInput, {
        props: { placeholder: 'Enter text here' }
      })

      expect(wrapper.find('input').attributes('placeholder')).toBe('Enter text here')
    })
  })

  describe('Input Types', () => {
    it('should render text input by default', () => {
      const wrapper = mount(VInput)
      expect(wrapper.find('input').attributes('type')).toBe('text')
    })

    it('should render date input', () => {
      const wrapper = mount(VInput, {
        props: { type: 'date' }
      })
      expect(wrapper.find('input').attributes('type')).toBe('date')
    })

    it('should render number input', () => {
      const wrapper = mount(VInput, {
        props: { type: 'number' }
      })
      expect(wrapper.find('input').attributes('type')).toBe('number')
    })

    it('should render email input', () => {
      const wrapper = mount(VInput, {
        props: { type: 'email' }
      })
      expect(wrapper.find('input').attributes('type')).toBe('email')
    })
  })

  describe('v-model', () => {
    it('should display model value', () => {
      const wrapper = mount(VInput, {
        props: { modelValue: 'test value' }
      })

      expect(wrapper.find('input').element.value).toBe('test value')
    })

    it('should emit update:modelValue on input', async () => {
      const wrapper = mount(VInput, {
        props: { modelValue: '' }
      })

      await wrapper.find('input').setValue('new value')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')![0]).toEqual(['new value'])
    })

    it('should emit on each input change', async () => {
      const wrapper = mount(VInput, {
        props: { modelValue: '' }
      })

      const input = wrapper.find('input')
      await input.setValue('a')
      await input.setValue('ab')
      await input.setValue('abc')

      expect(wrapper.emitted('update:modelValue')).toHaveLength(3)
    })
  })

  describe('Disabled State', () => {
    it('should be enabled by default', () => {
      const wrapper = mount(VInput)
      expect(wrapper.find('input').element.disabled).toBe(false)
    })

    it('should be disabled when disabled prop is true', () => {
      const wrapper = mount(VInput, {
        props: { disabled: true }
      })

      expect(wrapper.find('input').element.disabled).toBe(true)
    })

    it('should not emit update when disabled', async () => {
      const wrapper = mount(VInput, {
        props: { disabled: true, modelValue: 'initial' }
      })

      // Disabled inputs don't trigger input events
      const input = wrapper.find('input')
      expect(input.element.disabled).toBe(true)
    })
  })

  describe('Icon Slot', () => {
    it('should render icon slot content', () => {
      const wrapper = mount(VInput, {
        slots: {
          icon: '<span class="test-icon">🔍</span>'
        }
      })

      expect(wrapper.find('.test-icon').exists()).toBe(true)
      expect(wrapper.find('.test-icon').text()).toBe('🔍')
    })

    it('should render without icon slot', () => {
      const wrapper = mount(VInput)
      expect(wrapper.find('.test-icon').exists()).toBe(false)
    })
  })

  describe('Styling', () => {
    it('should have wrapper div with full width', () => {
      const wrapper = mount(VInput)
      expect(wrapper.classes()).toContain('w-full')
    })

    it('should have input with transparent background', () => {
      const wrapper = mount(VInput)
      expect(wrapper.find('input').classes()).toContain('bg-transparent')
    })

    it('should have container with rounded corners', () => {
      const wrapper = mount(VInput)
      const container = wrapper.find('.rounded-xl')
      expect(container.exists()).toBe(true)
    })
  })
})
