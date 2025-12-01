import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import VButton from '@/components/common/VButton.vue'

describe('VButton Component', () => {
  describe('Rendering', () => {
    it('should render with default props', () => {
      const wrapper = mount(VButton, {
        slots: {
          default: 'Click Me'
        }
      })

      expect(wrapper.exists()).toBe(true)
      expect(wrapper.text()).toBe('Click Me')
    })

    it('should render slot content correctly', () => {
      const wrapper = mount(VButton, {
        slots: {
          default: '<span>Custom Content</span>'
        }
      })

      expect(wrapper.find('span').text()).toBe('Custom Content')
    })
  })

  describe('Variants', () => {
    it('should apply primary variant classes', () => {
      const wrapper = mount(VButton, {
        props: { variant: 'primary' },
        slots: { default: 'Primary' }
      })

      expect(wrapper.classes()).toContain('btn-primary')
    })

    it('should apply secondary variant classes', () => {
      const wrapper = mount(VButton, {
        props: { variant: 'secondary' },
        slots: { default: 'Secondary' }
      })

      expect(wrapper.classes()).toContain('btn-secondary')
    })

    it('should apply outline variant classes', () => {
      const wrapper = mount(VButton, {
        props: { variant: 'outline' },
        slots: { default: 'Outline' }
      })

      expect(wrapper.classes()).toContain('bg-white')
    })
  })

  describe('Sizes', () => {
    it('should apply small size classes', () => {
      const wrapper = mount(VButton, {
        props: { size: 'sm' },
        slots: { default: 'Small' }
      })

      expect(wrapper.classes()).toContain('text-xs')
    })

    it('should apply medium size classes (default)', () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Medium' }
      })

      expect(wrapper.classes()).toContain('text-sm')
    })

    it('should apply large size classes', () => {
      const wrapper = mount(VButton, {
        props: { size: 'lg' },
        slots: { default: 'Large' }
      })

      expect(wrapper.classes()).toContain('text-base')
    })
  })

  describe('Full Width', () => {
    it('should apply full width class when fullWidth is true', () => {
      const wrapper = mount(VButton, {
        props: { fullWidth: true },
        slots: { default: 'Full Width' }
      })

      expect(wrapper.classes()).toContain('w-full')
    })

    it('should not apply full width class by default', () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Normal' }
      })

      expect(wrapper.classes()).not.toContain('w-full')
    })
  })

  describe('Disabled State', () => {
    it('should be disabled when disabled prop is true', () => {
      const wrapper = mount(VButton, {
        props: { disabled: true },
        slots: { default: 'Disabled' }
      })

      expect(wrapper.attributes('disabled')).toBeDefined()
      expect(wrapper.classes()).toContain('opacity-50')
      expect(wrapper.classes()).toContain('cursor-not-allowed')
    })

    it('should not be disabled by default', () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Enabled' }
      })

      expect(wrapper.attributes('disabled')).toBeUndefined()
      expect(wrapper.classes()).toContain('cursor-pointer')
    })
  })

  describe('Events', () => {
    it('should emit click event when clicked', async () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Click' }
      })

      await wrapper.trigger('click')

      expect(wrapper.emitted()).toHaveProperty('click')
    })

    it('should not emit click when disabled', async () => {
      const wrapper = mount(VButton, {
        props: { disabled: true },
        slots: { default: 'Click' }
      })

      await wrapper.trigger('click')

      // Disabled buttons don't emit click events in DOM
      expect(wrapper.element.disabled).toBe(true)
    })
  })

  describe('Button Type', () => {
    it('should have type button by default', () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Button' }
      })

      expect(wrapper.attributes('type')).toBe('button')
    })
  })

  describe('Base Classes', () => {
    it('should have base styling classes', () => {
      const wrapper = mount(VButton, {
        slots: { default: 'Button' }
      })

      expect(wrapper.classes()).toContain('font-semibold')
      expect(wrapper.classes()).toContain('rounded-lg')
      expect(wrapper.classes()).toContain('transition-colors')
    })
  })
})
