<template>
  <div class="login-container">
    <div class="login-box register-box">
      <h1>Vehicle Rental System</h1>
      <h2>Register</h2>
      
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="formData.username"
            type="text"
            class="form-control"
            placeholder="Enter username"
            required
          />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="formData.email"
            type="email"
            class="form-control"
            placeholder="Enter email"
            required
          />
        </div>

        <div class="form-group">
          <label for="name">Full Name</label>
          <input
            id="name"
            v-model="formData.name"
            type="text"
            class="form-control"
            placeholder="Enter full name"
            required
          />
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="formData.password"
            type="password"
            class="form-control"
            placeholder="Enter password"
            required
          />
        </div>

        <div class="form-group">
          <label for="gender">Gender</label>
          <select
            id="gender"
            v-model="formData.gender"
            class="form-control"
          >
            <option :value="undefined">Prefer not to say</option>
            <option :value="true">Male</option>
            <option :value="false">Female</option>
          </select>
        </div>

        <div class="form-group">
          <label for="role">Register as</label>
          <select
            id="role"
            v-model="formData.role"
            class="form-control"
            required
          >
            <option value="">-- Select Role --</option>
            <option value="CUSTOMER">Customer</option>
            <option value="RENTAL_VENDOR">Rental Vendor</option>
          </select>
        </div>

        <div v-if="errorMessage" class="alert alert-danger">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="alert alert-success">
          {{ successMessage }}
        </div>

        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Registering...' : 'Register' }}
        </button>

        <div class="text-center mt-4">
          <span class="text-gray-600">Already have an account? </span>
          <RouterLink to="/login" class="text-primary font-semibold hover:underline">
            Login here
          </RouterLink>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import type { RegisterRequest } from '@/interfaces/auth.interface';
import { register as registerApi } from '@/services/auth.service';

const router = useRouter();
const authStore = useAuthStore();

const formData = ref<RegisterRequest>({
  username: '',
  email: '',
  name: '',
  password: '',
  gender: undefined,
  role: ''
});

const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const handleRegister = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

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
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-box {
  background: white;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
}

.register-box {
  max-width: 500px;
}

.login-box h1 {
  text-align: center;
  color: #333;
  margin-bottom: 10px;
  font-size: 24px;
}

.login-box h2 {
  text-align: center;
  color: #666;
  margin-bottom: 30px;
  font-size: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: #333;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5568d3;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-block {
  width: 100%;
}

.alert {
  padding: 10px;
  margin-bottom: 20px;
  border-radius: 5px;
}

.alert-danger {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.alert-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.text-center {
  text-align: center;
}

.mt-4 {
  margin-top: 1rem;
}

.text-gray-600 {
  color: #666;
}

.text-primary {
  color: #667eea;
}

.font-semibold {
  font-weight: 600;
}

.hover\:underline:hover {
  text-decoration: underline;
}
</style>
