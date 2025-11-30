<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-card">
        <div class="brand-section">
          <div class="brand-icon">🚗</div>
          <h1 class="brand-title">Vehicle Rental System</h1>
          <p class="brand-subtitle">Create your account</p>
        </div>

        <form @submit.prevent="handleRegister" class="register-form">
          <div class="form-row">
            <div class="form-group">
              <label for="username" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Username
              </label>
              <input
                id="username"
                v-model="formData.username"
                type="text"
                class="form-input"
                placeholder="Enter username"
                required
              />
            </div>

            <div class="form-group">
              <label for="email" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <polyline points="22,6 12,13 2,6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Email
              </label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                class="form-input"
                placeholder="Enter email"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="name" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Full Name
              </label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                class="form-input"
                placeholder="Enter full name"
                required
              />
            </div>

            <div class="form-group">
              <label for="password" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Password
              </label>
              <input
                id="password"
                v-model="formData.password"
                type="password"
                class="form-input"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="gender" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                  <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                Gender
              </label>
              <select
                id="gender"
                v-model="formData.gender"
                class="form-input"
              >
                <option :value="undefined">Prefer not to say</option>
                <option :value="true">Male</option>
                <option :value="false">Female</option>
              </select>
            </div>

            <div class="form-group">
              <label for="role" class="form-label">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Register as
              </label>
              <select
                id="role"
                v-model="formData.role"
                class="form-input"
                required
              >
                <option value="">-- Select Role --</option>
                <option value="CUSTOMER">Customer</option>
                <option value="RENTAL_VENDOR">Rental Vendor</option>
              </select>
            </div>
          </div>

          <!-- Phone field for Customer and Rental Vendor -->
          <div v-if="formData.role === 'CUSTOMER' || formData.role === 'RENTAL_VENDOR'" class="form-group">
            <label for="phone" class="form-label">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Phone Number
            </label>
            <input
              id="phone"
              v-model="formData.phone"
              type="tel"
              class="form-input"
              placeholder="Enter phone number"
            />
          </div>

          <!-- Location Tags for Rental Vendor -->
          <div v-if="formData.role === 'RENTAL_VENDOR'" class="form-group">
            <label class="form-label">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Operating Locations (Minimum 2 required)
            </label>
            
            <div class="location-tags-container">
              <div v-for="location in formData.listOfLocations" :key="location" class="location-tag">
                <span>{{ location }}</span>
                <button type="button" @click="removeLocation(location)" class="remove-tag-btn">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <select
              v-model="selectedLocation"
              @change="addLocation"
              class="form-input"
              :disabled="loadingProvinces"
            >
              <option value="">{{ loadingProvinces ? 'Loading provinces...' : '-- Select Province --' }}</option>
              <option 
                v-for="province in availableProvinces" 
                :key="province.id" 
                :value="province.name"
              >
                {{ province.name }}
              </option>
            </select>
            
            <p v-if="formData.listOfLocations && formData.listOfLocations.length < 2" class="location-hint">
              Please select at least 2 locations
            </p>
          </div>

          <div v-if="errorMessage" class="alert alert-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
              <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            {{ errorMessage }}
          </div>

          <div v-if="successMessage" class="alert alert-success">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ successMessage }}
          </div>

          <button type="submit" class="btn-submit" :disabled="loading || !isFormValid">
            <span v-if="!loading">Create Account</span>
            <span v-else class="loading-spinner">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Registering...
            </span>
          </button>

          <div class="divider">
            <span>or</span>
          </div>

          <div class="login-link">
            <p>Already have an account?</p>
            <RouterLink to="/login" class="link-primary">
              Login here
            </RouterLink>
          </div>
        </form>
      </div>

      <div class="illustration-section">
        <div class="illustration-content">
          <h2>Join Us Today!</h2>
          <p>Create your account and start managing your vehicle rental business or book your next ride with ease.</p>
          <div class="features">
            <div class="feature-item">
              <div class="feature-icon">✓</div>
              <span>Easy vehicle management</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">✓</div>
              <span>Secure booking system</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">✓</div>
              <span>Real-time availability</span>
            </div>
            <div class="feature-item">
              <div class="feature-icon">✓</div>
              <span>24/7 customer support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import type { RegisterRequest } from '@/interfaces/auth.interface';
import type { Province } from '@/interfaces/location.interface';
import { register as registerApi } from '@/services/auth.service';
import { LocationService } from '@/services/location/location.service';

const router = useRouter();
const authStore = useAuthStore();
const locationService = LocationService.getInstance();

const formData = ref<RegisterRequest>({
  username: '',
  email: '',
  name: '',
  password: '',
  gender: undefined,
  role: '',
  phone: '',
  listOfLocations: []
});

const loading = ref(false);
const loadingProvinces = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const provinces = ref<Province[]>([]);
const selectedLocation = ref('');

// Computed: provinces that haven't been selected yet
const availableProvinces = computed(() => {
  return provinces.value.filter(
    province => !formData.value.listOfLocations?.includes(province.name)
  );
});

// Computed: check if form is valid
const isFormValid = computed(() => {
  const baseValid = formData.value.username && 
                    formData.value.email && 
                    formData.value.name && 
                    formData.value.password && 
                    formData.value.role;
  
  // If Rental Vendor, must have at least 2 locations
  if (formData.value.role === 'RENTAL_VENDOR') {
    return baseValid && 
           formData.value.listOfLocations && 
           formData.value.listOfLocations.length >= 2;
  }
  
  return baseValid;
});

// Load provinces on mount
onMounted(async () => {
  loadingProvinces.value = true;
  try {
    provinces.value = await locationService.getProvinces();
  } catch (error) {
    console.error('Failed to load provinces:', error);
    errorMessage.value = 'Failed to load province data';
  } finally {
    loadingProvinces.value = false;
  }
});

// Add location to the list
const addLocation = () => {
  if (selectedLocation.value && !formData.value.listOfLocations?.includes(selectedLocation.value)) {
    if (!formData.value.listOfLocations) {
      formData.value.listOfLocations = [];
    }
    formData.value.listOfLocations.push(selectedLocation.value);
    selectedLocation.value = ''; // Reset selection
  }
};

// Remove location from the list
const removeLocation = (location: string) => {
  if (formData.value.listOfLocations) {
    formData.value.listOfLocations = formData.value.listOfLocations.filter(loc => loc !== location);
  }
};

const handleRegister = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  // Validate Rental Vendor has at least 2 locations
  if (formData.value.role === 'RENTAL_VENDOR') {
    if (!formData.value.listOfLocations || formData.value.listOfLocations.length < 2) {
      errorMessage.value = 'Rental Vendor must select at least 2 operating locations';
      loading.value = false;
      return;
    }
  }

  // Log the data being sent
  console.log('[RegisterView] Sending registration data:', {
    username: formData.value.username,
    email: formData.value.email,
    role: formData.value.role,
    phone: formData.value.phone,
    listOfLocations: formData.value.listOfLocations,
    locationCount: formData.value.listOfLocations?.length
  });

  try {
    const response = await registerApi(formData.value);
    
    // Extract data from BaseResponse wrapper
    const registerData = response.data;
    
    // Ensure id is a string (handle if it comes as UUID object)
    const idStr = typeof registerData.id === 'string' ? registerData.id : String(registerData.id);
    
    // Normalize role to uppercase to match backend expectations
    // Handle both role (string) and roles (array) formats with fallback
    let normalizedRole = 'CUSTOMER'; // default role
    if (registerData.role) {
      normalizedRole = String(registerData.role).toUpperCase();
      console.log('[RegisterView] Using role field:', normalizedRole);
    } else if (registerData.roles && Array.isArray(registerData.roles) && registerData.roles.length > 0) {
      normalizedRole = String(registerData.roles[0]).toUpperCase();
      console.log('[RegisterView] Using first role from roles array:', normalizedRole);
    } else {
      console.log('[RegisterView] No role found, using default:', normalizedRole);
    }
    
    // Auto login after successful registration
    const convertedUserInfo = {
      id: idStr,
      userId: idStr,
      username: registerData.username,
      name: registerData.name,
      email: registerData.email,
      role: normalizedRole,
      roles: [normalizedRole]
    };
    
    authStore.token = registerData.token;
    authStore.userInfo = convertedUserInfo;
    
    localStorage.setItem('token', registerData.token);
    localStorage.setItem('userInfo', JSON.stringify(convertedUserInfo));
    
    successMessage.value = 'Registration successful! Redirecting...';
    
    setTimeout(() => {
      router.push('/');
    }, 1500);
  } catch (error: any) {
    const errMsg = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
    errorMessage.value = errMsg;
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1ba0e2 0%, #0d7fcc 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-container {
  display: flex;
  max-width: 1400px;
  width: 100%;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.register-card {
  flex: 1.2;
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow-y: auto;
  max-height: 95vh;
}

.brand-section {
  text-align: center;
  margin-bottom: 30px;
}

.brand-icon {
  font-size: 50px;
  margin-bottom: 15px;
}

.brand-title {
  font-size: 26px;
  font-weight: 700;
  color: #333;
  margin: 0 0 8px 0;
}

.brand-subtitle {
  font-size: 15px;
  color: #666;
  margin: 0;
}

.register-form {
  width: 100%;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: #333;
  font-weight: 600;
  font-size: 13px;
}

.form-label svg {
  color: #1ba0e2;
  flex-shrink: 0;
}

.form-input {
  width: 100%;
  padding: 12px 14px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background-color: #f9f9f9;
}

.form-input:focus {
  outline: none;
  border-color: #1ba0e2;
  background-color: white;
  box-shadow: 0 0 0 4px rgba(27, 160, 226, 0.1);
}

.form-input::placeholder {
  color: #999;
}

select.form-input {
  cursor: pointer;
}

.location-tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  min-height: 36px;
  padding: 8px;
  background: #f9f9f9;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.location-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.remove-tag-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  color: white;
  transition: opacity 0.2s;
}

.remove-tag-btn:hover {
  opacity: 0.7;
}

.remove-tag-btn svg {
  width: 14px;
  height: 14px;
}

.location-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #ff6b35;
  font-weight: 500;
}

.alert {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.alert-error {
  background-color: #FEE2E2;
  color: #991B1B;
  border: 1px solid #FCA5A5;
}

.alert-success {
  background-color: #D1FAE5;
  color: #065F46;
  border: 1px solid #6EE7B7;
}

.alert svg {
  flex-shrink: 0;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #1ba0e2 0%, #0d7fcc 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(27, 160, 226, 0.4);
}

.btn-submit:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  display: flex;
  align-items: center;
  gap: 8px;
}

.loading-spinner svg {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 25px 0;
  color: #999;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e0e0e0;
}

.divider span {
  padding: 0 15px;
}

.login-link {
  text-align: center;
}

.login-link p {
  color: #666;
  margin: 0 0 8px 0;
  font-size: 14px;
}

.link-primary {
  color: #1ba0e2;
  font-weight: 600;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.3s ease;
}

.link-primary:hover {
  color: #0d7fcc;
  text-decoration: underline;
}

.illustration-section {
  flex: 1;
  background: linear-gradient(135deg, #FF6B35 0%, #FF8C42 100%);
  padding: 50px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.illustration-content {
  max-width: 400px;
}

.illustration-content h2 {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 20px 0;
}

.illustration-content p {
  font-size: 15px;
  line-height: 1.6;
  margin: 0 0 35px 0;
  opacity: 0.95;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.feature-icon {
  width: 26px;
  height: 26px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}

@media (max-width: 1024px) {
  .register-container {
    flex-direction: column;
  }

  .illustration-section {
    order: -1;
    padding: 40px 30px;
  }

  .illustration-content h2 {
    font-size: 28px;
  }

  .register-card {
    padding: 40px 30px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

@media (max-width: 640px) {
  .register-page {
    padding: 0;
  }

  .register-container {
    border-radius: 0;
  }

  .register-card {
    padding: 30px 20px;
  }

  .illustration-section {
    padding: 30px 20px;
  }

  .brand-icon {
    font-size: 42px;
  }

  .brand-title {
    font-size: 22px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
