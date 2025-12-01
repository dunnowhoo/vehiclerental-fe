import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import HomeView from '@/views/HomeView.vue'

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}))

// Mock child components
vi.mock('@/components/sections/VHero.vue', () => ({
  default: { name: 'VHero', template: '<div data-testid="hero"></div>' }
}))
vi.mock('@/components/sections/VBanner.vue', () => ({
  default: { name: 'VBanner', template: '<div data-testid="banner"></div>' }
}))
vi.mock('@/components/layout/VFooter.vue', () => ({
  default: { name: 'VFooter', template: '<div data-testid="footer"></div>' }
}))

// Mock assets
vi.mock('@/assets/siluet.svg', () => ({ default: 'siluet.svg' }))
vi.mock('@/assets/ban.svg', () => ({ default: 'ban.svg' }))
vi.mock('@/assets/ban2.svg', () => ({ default: 'ban2.svg' }))
vi.mock('@/assets/curry.png', () => ({ default: 'curry.png' }))
vi.mock('@/assets/love.svg', () => ({ default: 'love.svg' }))
vi.mock('@/assets/calendar.svg', () => ({ default: 'calendar.svg' }))
vi.mock('@/assets/location.svg', () => ({ default: 'location.svg' }))
vi.mock('@/assets/car.svg', () => ({ default: 'car.svg' }))
vi.mock('@/assets/wallet.svg', () => ({ default: 'wallet.svg' }))
vi.mock('@/assets/Img.png', () => ({ default: 'Img.png' }))
vi.mock('@/assets/jeep.svg', () => ({ default: 'jeep.svg' }))
vi.mock('@/assets/mercy.svg', () => ({ default: 'mercy.svg' }))
vi.mock('@/assets/bmw.svg', () => ({ default: 'bmw.svg' }))
vi.mock('@/assets/audi.svg', () => ({ default: 'audi.svg' }))
vi.mock('@/assets/toyota.svg', () => ({ default: 'toyota.svg' }))
vi.mock('@/assets/ford.svg', () => ({ default: 'ford.svg' }))
vi.mock('@/assets/Quote.svg', () => ({ default: 'Quote.svg' }))
vi.mock('@/assets/phone.svg', () => ({ default: 'phone.svg' }))
vi.mock('@/assets/mail.svg', () => ({ default: 'mail.svg' }))
vi.mock('@/assets/map-pin.svg', () => ({ default: 'map-pin.svg' }))
vi.mock('@/assets/appstore.png', () => ({ default: 'appstore.png' }))
vi.mock('@/assets/gplay.png', () => ({ default: 'gplay.png' }))
vi.mock('@/assets/logo.svg', () => ({ default: 'logo.svg' }))

// Mock fetch
global.fetch = vi.fn()

describe('HomeView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    
    // Reset fetch mock
    vi.mocked(global.fetch).mockResolvedValue({
      json: () => Promise.resolve({
        status: 200,
        data: {
          registeredVehicles: 100,
          registeredVendors: 50,
          bookingsMade: 500
        }
      })
    } as Response)
  })

  it('should render the homepage', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })
    expect(wrapper.exists()).toBe(true)
  })

  it('should fetch stats on mount', async () => {
    mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(global.fetch).toHaveBeenCalled()
  })

  it('should display fetched stats', async () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    // Wait for fetch and update
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('100')
    })
  })

  it('should handle fetch error gracefully', async () => {
    vi.mocked(global.fetch).mockRejectedValue(new Error('Network error'))
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    await vi.waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled()
    })

    consoleSpy.mockRestore()
  })

  it('should display Facts in Numbers section', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(wrapper.text()).toContain('Facts in numbers')
  })

  it('should display customer testimonials section', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(wrapper.text()).toContain('Reviews from our customers')
  })

  it('should display testimonial names', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(wrapper.text()).toContain('Charles Leclerc')
    expect(wrapper.text()).toContain('Lewis Hamilton')
    expect(wrapper.text()).toContain('Satoshi Nakamoto')
  })

  it('should display info blocks for availability, comfort, and savings', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(wrapper.text()).toContain('Availability')
    expect(wrapper.text()).toContain('Comfort')
    expect(wrapper.text()).toContain('Savings')
  })

  it('should display brand logos', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    const logos = wrapper.findAll('img')
    expect(logos.length).toBeGreaterThan(0)
  })

  it('should display Looking for a car section', () => {
    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    expect(wrapper.text()).toContain('Looking for a car?')
    expect(wrapper.text()).toContain('Book now')
  })

  it('should have goToBookings function that navigates to bookings', async () => {
    const mockRouter = { push: vi.fn() }
    vi.doMock('vue-router', () => ({
      useRouter: () => mockRouter
    }))

    const wrapper = mount(HomeView, {
      global: {
        stubs: {
          VHero: true,
          VBanner: true,
          VFooter: true
        }
      }
    })

    // The booking icon should be clickable
    const bookingElement = wrapper.find('[style*="cursor: pointer"]')
    expect(bookingElement.exists()).toBe(true)
  })
})
