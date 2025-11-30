<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-card">
        <div class="brand-section">
          <div class="brand-icon">🚗</div>
          <h1 class="brand-title">Vehicle Rental System</h1>
          <p class="brand-subtitle">Login to your account</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="username" class="form-label">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Username or Email
            </label>
            <input
              id="username"
              v-model="credentials.username"
              type="text"
              class="form-input"
              placeholder="Enter your username or email"
              required
              autocomplete="username"
            />
          </div>

          <div class="form-group">
            <label for="password" class="form-label">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Password
            </label>
            <input
              id="password"
              v-model="credentials.password"
              type="password"
              class="form-input"
              placeholder="Enter your password"
              required
              autocomplete="current-password"
            />
          </div>

          <div v-if="errorMessage" class="alert alert-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
              <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            {{ errorMessage }}
          </div>

          <button type="submit" class="btn-submit" :disabled="loading">
            <span v-if="!loading">Login</span>
            <span v-else class="loading-spinner">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2V6M12 18V22M6 12H2M22 12H18M19.07 19.07L16.24 16.24M19.07 4.93L16.24 7.76M4.93 19.07L7.76 16.24M4.93 4.93L7.76 7.76" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Logging in...
            </span>
          </button>

          <div class="divider">
            <span>or</span>
          </div>

          <div class="register-link">
            <p>Don't have an account?</p>
            <RouterLink to="/register" class="link-primary">
              Create new account →
            </RouterLink>
          </div>
        </form>
      </div>

      <div class="illustration-section">
        <div class="illustration-content">
          <h2>Welcome Back!</h2>
          <p>Access your vehicle rental dashboard and manage your bookings with ease.</p>
          <div class="features">
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Easy Booking Management</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Real-time Availability</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✓</span>
              <span>Secure Payments</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import type { LoginRequest } from '@/interfaces/auth.interface';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const credentials = ref<LoginRequest>({
  username: '',
  password: ''
});

const loading = ref(false);
const errorMessage = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login(credentials.value);
    
    // Debug: Log auth state after login
    console.log('=== Login Successful ===');
    console.log('Token:', authStore.token?.substring(0, 20) + '...');
    console.log('UserInfo:', authStore.userInfo);
    console.log('Roles:', authStore.userInfo?.roles);
    console.log('Is Authenticated:', authStore.isAuthenticated);
    console.log('localStorage token:', localStorage.getItem('token')?.substring(0, 20) + '...');
    console.log('localStorage userInfo:', localStorage.getItem('userInfo'));
    
    // Small delay to ensure state is fully propagated
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Redirect to intended page or home
    const redirect = route.query.redirect as string || '/';
    console.log('Redirecting to:', redirect);
    router.push(redirect);
  } catch (error: any) {
    errorMessage.value = error.message || 'Login failed. Please check your credentials.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1ba0e2 0%, #0d7fcc 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  display: flex;
  max-width: 1200px;
  width: 100%;
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-card {
  flex: 1;
  padding: 60px 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand-section {
  text-align: center;
  margin-bottom: 40px;
}

.brand-icon {
  font-size: 60px;
  margin-bottom: 20px;
}

.brand-title {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 10px 0;
}

.brand-subtitle {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.login-form {
  width: 100%;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: #333;
  font-weight: 600;
  font-size: 14px;
}

.form-label svg {
  color: #1ba0e2;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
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

.alert-error svg {
  flex-shrink: 0;
}

.btn-submit {
  width: 100%;
  padding: 16px;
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
  margin: 30px 0;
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

.register-link {
  text-align: center;
}

.register-link p {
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
  padding: 60px 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.illustration-content {
  max-width: 400px;
}

.illustration-content h2 {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 20px 0;
}

.illustration-content p {
  font-size: 16px;
  line-height: 1.6;
  margin: 0 0 40px 0;
  opacity: 0.95;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
}

.feature-icon {
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}

@media (max-width: 968px) {
  .login-container {
    flex-direction: column;
  }

  .illustration-section {
    order: -1;
    padding: 40px 30px;
  }

  .illustration-content h2 {
    font-size: 28px;
  }

  .login-card {
    padding: 40px 30px;
  }
}

@media (max-width: 640px) {
  .login-page {
    padding: 0;
  }

  .login-container {
    border-radius: 0;
  }

  .login-card {
    padding: 30px 20px;
  }

  .illustration-section {
    padding: 30px 20px;
  }

  .brand-icon {
    font-size: 48px;
  }

  .brand-title {
    font-size: 24px;
  }
}
</style>
