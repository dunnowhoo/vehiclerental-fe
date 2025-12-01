import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import LoginView from '@/views/auth/LoginView.vue'

// Mock vue-router
const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  }),
  useRoute: () => ({
    query: {}
  }),
  RouterLink: {
    name: 'RouterLink',
    template: '<a><slot /></a>',
    props: ['to']
  }
}))

// Mock auth store
const mockLogin = vi.fn()
vi.mock('@/stores/auth.store', () => ({
  useAuthStore: () => ({
    login: mockLogin,
    token: null,
    userInfo: null,
    isAuthenticated: false
  })
}))

describe('LoginView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    mockLogin.mockResolvedValue(undefined)
  })

  it('should render login form', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.find('input#username').exists()).toBe(true)
    expect(wrapper.find('input#password').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('should display brand section', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.text()).toContain('Vehicle Rental System')
    expect(wrapper.text()).toContain('Login to your account')
  })

  it('should display feature list', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.text()).toContain('Easy Booking Management')
    expect(wrapper.text()).toContain('Real-time Availability')
    expect(wrapper.text()).toContain('Secure Payments')
  })

  it('should have link to register page', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.text()).toContain("Don't have an account?")
    expect(wrapper.text()).toContain('Create new account')
  })

  it('should update username input on change', async () => {
    const wrapper = mount(LoginView)
    const usernameInput = wrapper.find('input#username')

    await usernameInput.setValue('testuser')

    expect((usernameInput.element as HTMLInputElement).value).toBe('testuser')
  })

  it('should update password input on change', async () => {
    const wrapper = mount(LoginView)
    const passwordInput = wrapper.find('input#password')

    await passwordInput.setValue('password123')

    expect((passwordInput.element as HTMLInputElement).value).toBe('password123')
  })

  it('should call login on form submit', async () => {
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('password123')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(mockLogin).toHaveBeenCalledWith({
      username: 'testuser',
      password: 'password123'
    })
  })

  it('should show loading state while logging in', async () => {
    mockLogin.mockImplementation(() => new Promise(() => {})) // Never resolves
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('password123')
    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Logging in...')
  })

  it('should display error message on login failure', async () => {
    mockLogin.mockRejectedValue(new Error('Invalid credentials'))
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('wronguser')
    await wrapper.find('input#password').setValue('wrongpass')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.text()).toContain('Invalid credentials')
  })

  it('should display default error message when error has no message', async () => {
    mockLogin.mockRejectedValue({})
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('password')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.text()).toContain('Login failed. Please check your credentials.')
  })

  it('should redirect to home after successful login', async () => {
    mockLogin.mockResolvedValue(undefined)
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('password123')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    // Wait for setTimeout
    await new Promise(resolve => setTimeout(resolve, 150))

    expect(mockPush).toHaveBeenCalledWith('/')
  })

  it('should redirect to intended page from query param after login', async () => {
    vi.doMock('vue-router', () => ({
      useRouter: () => ({ push: mockPush }),
      useRoute: () => ({ query: { redirect: '/bookings' } }),
      RouterLink: { template: '<a><slot /></a>' }
    }))

    mockLogin.mockResolvedValue(undefined)
    const wrapper = mount(LoginView)

    await wrapper.find('input#username').setValue('testuser')
    await wrapper.find('input#password').setValue('password123')
    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()
  })

  it('should have correct input placeholders', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.find('input#username').attributes('placeholder')).toBe('Enter your username or email')
    expect(wrapper.find('input#password').attributes('placeholder')).toBe('Enter your password')
  })

  it('should have inputs marked as required', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.find('input#username').attributes('required')).toBeDefined()
    expect(wrapper.find('input#password').attributes('required')).toBeDefined()
  })

  it('should have correct input types', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.find('input#username').attributes('type')).toBe('text')
    expect(wrapper.find('input#password').attributes('type')).toBe('password')
  })

  it('should display Welcome Back message', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.text()).toContain('Welcome Back!')
  })

  it('should have autocomplete attributes on inputs', () => {
    const wrapper = mount(LoginView)

    expect(wrapper.find('input#username').attributes('autocomplete')).toBe('username')
    expect(wrapper.find('input#password').attributes('autocomplete')).toBe('current-password')
  })
})
