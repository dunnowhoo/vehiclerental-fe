import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import VSelect from '@/components/common/VSelect.vue'

describe('VSelect Component', () => {
  const defaultOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' }
  ]

  describe('Rendering', () => {
    it('should render with default props', () => {
      const wrapper = mount(VSelect)
      
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('select').exists()).toBe(true)
    })

    it('should render placeholder option', () => {
      const wrapper = mount(VSelect, {
        props: { placeholder: 'Select an option' }
      })

      const options = wrapper.findAll('option')
      expect(options[0].text()).toBe('Select an option')
      expect(options[0].attributes('disabled')).toBeDefined()
    })

    it('should render all options', () => {
      const wrapper = mount(VSelect, {
        props: { options: defaultOptions }
      })

      const options = wrapper.findAll('option')
      // +1 for placeholder option
      expect(options.length).toBe(defaultOptions.length + 1)
    })

    it('should render options with correct values and labels', () => {
      const wrapper = mount(VSelect, {
        props: { options: defaultOptions }
      })

      const options = wrapper.findAll('option')
      expect(options[1].attributes('value')).toBe('option1')
      expect(options[1].text()).toBe('Option 1')
      expect(options[2].attributes('value')).toBe('option2')
      expect(options[2].text()).toBe('Option 2')
    })
  })

  describe('v-model', () => {
    it('should display selected model value', () => {
      const wrapper = mount(VSelect, {
        props: {
          modelValue: 'option2',
          options: defaultOptions
        }
      })

      expect((wrapper.find('select').element as HTMLSelectElement).value).toBe('option2')
    })

    it('should emit update:modelValue on change', async () => {
      const wrapper = mount(VSelect, {
        props: {
          modelValue: '',
          options: defaultOptions
        }
      })

      await wrapper.find('select').setValue('option1')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')![0]).toEqual(['option1'])
    })

    it('should update when different option selected', async () => {
      const wrapper = mount(VSelect, {
        props: {
          modelValue: 'option1',
          options: defaultOptions
        }
      })

      await wrapper.find('select').setValue('option3')

      expect(wrapper.emitted('update:modelValue')![0]).toEqual(['option3'])
    })
  })

  describe('Disabled State', () => {
    it('should be enabled by default', () => {
      const wrapper = mount(VSelect, {
        props: { options: defaultOptions }
      })

      expect((wrapper.find('select').element as HTMLSelectElement).disabled).toBe(false)
    })

    it('should be disabled when disabled prop is true', () => {
      const wrapper = mount(VSelect, {
        props: {
          disabled: true,
          options: defaultOptions
        }
      })

      expect((wrapper.find('select').element as HTMLSelectElement).disabled).toBe(true)
    })
  })

  describe('Empty Options', () => {
    it('should render only placeholder when no options provided', () => {
      const wrapper = mount(VSelect, {
        props: { placeholder: 'No options' }
      })

      const options = wrapper.findAll('option')
      expect(options.length).toBe(1)
      expect(options[0].text()).toBe('No options')
    })
  })

  describe('Styling', () => {
    it('should have wrapper with full width', () => {
      const wrapper = mount(VSelect)
      expect(wrapper.classes()).toContain('w-full')
    })

    it('should have dropdown icon', () => {
      const wrapper = mount(VSelect)
      expect(wrapper.find('svg').exists()).toBe(true)
    })

    it('should have transparent background on select', () => {
      const wrapper = mount(VSelect)
      expect(wrapper.find('select').classes()).toContain('bg-transparent')
    })

    it('should have gray text when no value selected', () => {
      const wrapper = mount(VSelect, {
        props: {
          modelValue: '',
          options: defaultOptions
        }
      })

      expect(wrapper.find('select').classes()).toContain('text-gray-500')
    })

    it('should have black text when value is selected', () => {
      const wrapper = mount(VSelect, {
        props: {
          modelValue: 'option1',
          options: defaultOptions
        }
      })

      expect(wrapper.find('select').classes()).not.toContain('text-gray-500')
    })
  })

  describe('Placeholder Option', () => {
    it('should have placeholder option disabled', () => {
      const wrapper = mount(VSelect, {
        props: { placeholder: 'Choose...' }
      })

      const placeholderOption = wrapper.findAll('option')[0]
      expect(placeholderOption.attributes('disabled')).toBeDefined()
    })

    it('should have placeholder option with empty value', () => {
      const wrapper = mount(VSelect, {
        props: { placeholder: 'Choose...' }
      })

      const placeholderOption = wrapper.findAll('option')[0]
      expect(placeholderOption.attributes('value')).toBe('')
    })
  })
})
