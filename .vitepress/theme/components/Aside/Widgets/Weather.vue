<!-- 侧边栏 - 天气数据 -->
<template>
  <div v-if="weatherData" class="weather-data s-card">
    <div class="title">
      <i class="iconfont icon-chart"></i>
      <span class="title-name">天气数据</span>
    </div>

    <div class="all-data">
      <!-- 城市 -->
      <div class="data-item">
        <span class="name"><i class="iconfont icon-home"></i> 城市</span>
        <span class="num">{{ weatherData?.city || '--' }}</span>
      </div>
      <!-- 温度 -->
      <div class="data-item">
        <span class="name"><i class="iconfont icon-fire"></i> 温度</span>
        <span class="num">
          {{ weatherData?.temperature != null ? weatherData.temperature + '℃' : '--' }}
        </span>
      </div>
      <!-- 湿度 -->
      <div class="data-item">
        <span class="name"><i class="iconfont icon-visibility"></i> 湿度</span>
        <span class="num">
          {{ weatherData?.humidity != null ? weatherData.humidity + '%' : '--' }}
        </span>
      </div>
      <!-- 风向 -->
      <div class="data-item">
        <span class="name"><i class="iconfont icon-arrow-right"></i> 风向</span>
        <span class="num">{{ weatherData?.winddirection || '--' }}</span>
      </div>
      <!-- 风力 -->
      <div class="data-item">
        <span class="name"><i class="iconfont icon-refresh"></i> 风力</span>
        <span class="num">{{ weatherData?.windpower || '--' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getAdcode, getWeather } from '@/api'

const emit = defineEmits(['fetch-error'])

const weatherData = ref(null)

const isMobileClient = () => {
  if (typeof navigator === 'undefined') return false
  return /Mobi|Android|iPhone|iPad|Pad|iPod/i.test(navigator.userAgent)
}

onMounted(async () => {
  let timeoutId
  const controller = new AbortController()
  try {
    // Bound the optional fetch so a stalled weather API cannot interfere with page transitions.
    timeoutId = window.setTimeout(() => controller.abort(), 10_000)

    // On mobile this widget is intentionally omitted; don't show a loader or placeholders.
    if (isMobileClient()) return

    const apiKey = import.meta.env.VITE_WEATHER_KEY
    if (!apiKey) throw new Error('VITE_WEATHER_KEY is not configured')

    const location = await getAdcode(apiKey, controller.signal)
    const adcode = String(location?.adcode ?? '').trim()
    if (
      !adcode ||
      (location?.status != null && String(location.status) !== '1')
    ) {
      throw new Error('Weather location response is invalid')
    }

    const response = await getWeather(apiKey, adcode, controller.signal)
    const current = Array.isArray(response?.lives) ? response.lives[0] : null
    if (
      !current ||
      typeof current !== 'object' ||
      !current.city ||
      (response?.status != null && String(response.status) !== '1')
    ) {
      throw new Error('Weather response is invalid')
    }

    weatherData.value = current
  } catch (error) {
    weatherData.value = null
    emit('fetch-error', error)
  } finally {
    window.clearTimeout(timeoutId)
  }
})
</script>


<style lang="scss" scoped>
.weather-data {
  .all-data {
    display: flex;
    flex-direction: column;
    margin-top: 12px;

    .data-item {
      width: 100%;
      padding: 8px 0;
      display: flex;
      justify-content: space-between;

      .name {
        font-weight: 500;
        display: flex;
        align-items: center;
        i {
          margin-right: 4px;
        }
      }

      .num {
        font-size: 1.1em;
      }
    }
  }
}
</style>



