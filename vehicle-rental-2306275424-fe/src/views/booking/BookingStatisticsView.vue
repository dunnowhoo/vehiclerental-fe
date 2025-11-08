<template>
  <div :class="$style.container">
    <!-- Header -->
    <div :class="$style.header">
      <div>
        <h1 :class="$style.title">Rental Booking Dashboard</h1>
        <p :class="$style.subtitle">Statistics and Analytics</p>
      </div>
      <button @click="goBack" :class="$style.btnBack">
        ← Back to Bookings
      </button>
    </div>

    <!-- Filters -->
    <div :class="$style.filters">
      <div :class="$style.filterGroup">
        <label :class="$style.filterLabel">View By:</label>
        <select v-model="selectedPeriod" @change="fetchChartData" :class="$style.filterSelect">
          <option value="Monthly">Monthly</option>
          <option value="Quarterly">Quarterly</option>
        </select>
      </div>
      <div :class="$style.filterGroup">
        <label :class="$style.filterLabel">Year:</label>
        <select v-model="selectedYear" @change="fetchChartData" :class="$style.filterSelect">
          <option v-for="year in availableYears" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>
    </div>

    <!-- Chart Card -->
    <div :class="$style.chartCard">
      <h2 :class="$style.chartTitle">
        Booking Results ({{ selectedPeriod }}) for {{ selectedYear }}
      </h2>
      
      <!-- Loading State -->
      <div v-if="loading" :class="$style.loading">
        <div :class="$style.spinner"></div>
        <p>Loading chart data...</p>
      </div>

      <!-- Chart -->
      <div v-else :class="$style.chartContainer">
        <canvas ref="chartCanvas"></canvas>
      </div>

      <!-- Data Table -->
      <div v-if="chartData && !loading" :class="$style.tableContainer">
        <table :class="$style.dataTable">
          <thead>
            <tr>
              <th v-for="(label, index) in chartData.labels" :key="index">
                {{ label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td v-for="(value, index) in chartData.data" :key="index">
                {{ value }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Summary Stats -->
      <div v-if="chartData && !loading" :class="$style.summary">
        <div :class="$style.summaryItem">
          <div :class="$style.summaryLabel">Total Bookings</div>
          <div :class="$style.summaryValue">{{ totalBookings }}</div>
        </div>
        <div :class="$style.summaryItem">
          <div :class="$style.summaryLabel">Peak Period</div>
          <div :class="$style.summaryValue">{{ peakPeriod }}</div>
        </div>
        <div :class="$style.summaryItem">
          <div :class="$style.summaryLabel">Average per Period</div>
          <div :class="$style.summaryValue">{{ averageBookings }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Chart, registerables } from 'chart.js'
import type { BookingChartData } from '@/interfaces/booking.interface'
import { BookingService } from '@/services/booking/booking.service'
import { toast } from 'vue-sonner'

Chart.register(...registerables)

const router = useRouter()
const bookingService = new BookingService()
const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const selectedPeriod = ref('Monthly')
const selectedYear = ref(new Date().getFullYear())
const chartData = ref<BookingChartData | null>(null)
const loading = ref(false)

// Generate available years (current year and 5 years back)
const availableYears = computed(() => {
  const currentYear = new Date().getFullYear()
  const years = []
  for (let i = 0; i < 6; i++) {
    years.push(currentYear - i)
  }
  return years
})

const totalBookings = computed(() => {
  if (!chartData.value) return 0
  return chartData.value.data.reduce((sum, val) => sum + val, 0)
})

const peakPeriod = computed(() => {
  if (!chartData.value || chartData.value.data.length === 0) return 'N/A'
  const maxValue = Math.max(...chartData.value.data)
  const maxIndex = chartData.value.data.indexOf(maxValue)
  return `${chartData.value.labels[maxIndex]} (${maxValue})`
})

const averageBookings = computed(() => {
  if (!chartData.value || chartData.value.data.length === 0) return 0
  const total = totalBookings.value
  const periods = chartData.value.data.length
  return (total / periods).toFixed(1)
})

const fetchChartData = async () => {
  loading.value = true
  try {
    const data = await bookingService.getBookingChartData(selectedPeriod.value, selectedYear.value)
    chartData.value = data
  } catch (error: any) {
    toast.error('Error', { 
      description: error.response?.data?.message || 'Failed to load chart data' 
    })
  } finally {
    loading.value = false
    await nextTick()
    renderChart()
  }
}

const renderChart = () => {
  if (!chartCanvas.value || !chartData.value) return

  if (chartInstance) {
    chartInstance.destroy()
  }

  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) return

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartData.value.labels,
      datasets: [{
        label: 'Reservations',
        data: chartData.value.data,
        backgroundColor: 'rgba(27, 160, 226, 0.8)',
        borderColor: 'rgba(13, 127, 204, 1)',
        borderWidth: 2,
        borderRadius: 8,
        barThickness: 60,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 2.5,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            padding: 15,
            font: {
              size: 12,
              family: "'Inter', sans-serif"
            },
            color: '#1ba0e2'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(26, 26, 26, 0.95)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#1ba0e2',
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            title: (context) => {
              return context[0]?.label || ''
            },
            label: (context) => {
              return `Bookings: ${context.parsed.y}`
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            font: {
              size: 11,
              family: "'Inter', sans-serif"
            },
            color: '#666'
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          title: {
            display: true,
            text: 'Number of Bookings',
            font: {
              size: 12,
              weight: 'bold',
              family: "'Inter', sans-serif"
            },
            color: '#1a1a1a'
          }
        },
        x: {
          ticks: {
            font: {
              size: 11,
              family: "'Inter', sans-serif"
            },
            color: '#666'
          },
          grid: {
            display: false
          }
        }
      }
    }
  })
}

const goBack = () => {
  router.push({ name: 'bookings' })
}

watch([selectedPeriod, selectedYear], () => {
  fetchChartData()
})

onMounted(async () => {
  await nextTick()
  fetchChartData()
})
</script>

<style module>
.container {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
  background: white;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1ba0e2;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.subtitle {
  font-size: 1rem;
  color: #666;
  margin: 0.5rem 0 0 0;
}

.btnBack {
  padding: 0.75rem 1.5rem;
  background-color: #ff9e0c ;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.btnBack:hover {
  background-color: #5a6268;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.filters {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.filterGroup {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.filterLabel {
  font-weight: 600;
  color: #1a1a1a;
  font-size: 0.875rem;
  white-space: nowrap;
}

.filterSelect {
  padding: 0.625rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.875rem;
  background-color: white;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 150px;
}

.filterSelect:hover {
  border-color: #1ba0e2;
}

.filterSelect:focus {
  outline: none;
  border-color: #1ba0e2;
  box-shadow: 0 0 0 3px rgba(27, 160, 226, 0.1);
}

.chartCard {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.chartTitle {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 2rem 0;
  text-align: center;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1ba0e2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.chartContainer {
  padding: 1rem 0;
  min-height: 400px;
}

.tableContainer {
  margin-top: 2rem;
  overflow-x: auto;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.dataTable {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.dataTable thead {
  background: linear-gradient(135deg, #1ba0e2 0%, #0D7FCC 100%);
}

.dataTable th {
  padding: 1rem;
  text-align: center;
  font-weight: 600;
  color: white;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-right: 1px solid rgba(255, 255, 255, 0.2);
}

.dataTable th:last-child {
  border-right: none;
}

.dataTable td {
  padding: 1rem;
  text-align: center;
  font-size: 1.125rem;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 1px solid #e0e0e0;
  border-right: 1px solid #e0e0e0;
}

.dataTable td:last-child {
  border-right: none;
}

.dataTable tbody tr:hover {
  background-color: #f8f9fa;
}

.summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #e0e0e0;
}

.summaryItem {
  text-align: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s;
}

.summaryItem:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(27, 160, 226, 0.2);
}

.summaryLabel {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summaryValue {
  font-size: 2rem;
  font-weight: 700;
  color: #ff9e0c;
}

@media (max-width: 768px) {
  .container {
    padding: 1rem;
  }

  .title {
    font-size: 1.75rem;
  }

  .filters {
    flex-direction: column;
    gap: 1rem;
  }

  .filterGroup {
    width: 100%;
    justify-content: space-between;
  }

  .filterSelect {
    flex: 1;
    min-width: 0;
  }

  .chartCard {
    padding: 1rem;
  }

  .summary {
    grid-template-columns: 1fr;
  }

  .dataTable th,
  .dataTable td {
    padding: 0.5rem;
    font-size: 0.75rem;
  }
}
</style>
