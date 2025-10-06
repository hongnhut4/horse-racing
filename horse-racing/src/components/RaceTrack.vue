<!-- src/components/RaceTrack.vue -->
<script setup lang="ts">
import { ref, watch, nextTick, computed, onUnmounted } from 'vue'
import type { RaceRound } from '@/types'
import { COLOR_HEX } from '@/constants/color'
import { useStore } from 'vuex'
import FinalResultsModal from './FinalResultsModal.vue'
import { RaceService } from '@/services/RaceService'

const store = useStore()

interface Props {
  currentRound: RaceRound | null
  gameStatus: string
  isRacing?: boolean
}
const props = withDefaults(defineProps<Props>(), { isRacing: false })

const colorClass = (c: string) => COLOR_HEX[c] ?? '#6b7280'
const horseProgress = ref<Record<string, number>>({})
const animationId = ref<number | null>(null)
const isPaused = ref(false)
const currentRoundId = ref<string | null>(null)
const isRaceCompleted = ref(false)

const showResultModal = computed(() => store.getters['game/showResultModal'])
const currentResults = computed(() => store.getters['game/currentModalResults'])
const horseScores = computed(() => store.getters['game/horseScores'])
const schedule = computed(() => store.getters['game/schedule'])
const topHorses = computed(() => store.getters['game/topHorses'])

function resetProgress(round: RaceRound) {
  horseProgress.value = {}
  round.horses.forEach(h => (horseProgress.value[h.id] = 0))
  isPaused.value = false
  isRaceCompleted.value = false
  currentRoundId.value = round.id
  store.commit('game/RESET_FINISHED_HORSES')
}

function animateHorses() {
  if (!props.currentRound) return

  const step = () => {
    if (props.gameStatus !== 'racing' || !props.currentRound) {
      if (animationId.value) {
        cancelAnimationFrame(animationId.value)
        animationId.value = null
      }
      return
    }

    props.currentRound.horses.forEach(h => {
      const cur = horseProgress.value[h.id] ?? 0
      const speed = (h.condition / 100) * 0.6
      const newProgress = Math.min(cur + speed, 100)

      horseProgress.value[h.id] = newProgress
    })
    const allFinished = Object.values(horseProgress.value).every(p => p >= 100)
    if (allFinished && !isRaceCompleted.value) {
      isRaceCompleted.value = true
      completeRace()
      return
    }

    if (Object.values(horseProgress.value).some(p => p < 100)) {
      animationId.value = requestAnimationFrame(step)
    }
  }
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
  }

  animationId.value = requestAnimationFrame(step)
}

async function completeRace() {
  if (!props.currentRound) return

  console.log('Race completed, calculating results...')
  console.log('Horse progress:', horseProgress.value)

  try {
    // Truyền horseProgress để RaceService tính toán đúng thứ tự
    const results = await RaceService.runRace(props.currentRound, horseProgress.value)

    console.log('RaceService results:', results)

    // Cập nhật kết quả vào store
    results.forEach((result: any) => {
      store.commit('game/ADD_RACE_RESULT', result)
    })

    store.commit('game/SET_ROUND_RESULTS', {
      roundId: props.currentRound.id,
      results
    })

    store.commit('game/UPDATE_HORSE_SCORES', results)

    const currentIndex = store.getters['game/currentRoundIndex']
    const totalRounds = schedule.value?.rounds?.length || 0

    if (currentIndex === totalRounds - 1) {
      store.commit('game/SET_CURRENT_RESULTS', results)
      store.commit('game/SET_SHOW_RESULT_MODAL', true)
      store.commit('game/SET_GAME_STATUS', 'completed')
    } else {
      await store.dispatch('game/completeRound')

      const newRound = store.getters['game/currentRound']
      if (newRound) {
        resetProgress(newRound)
        setTimeout(() => {
          animateHorses()
        }, 1000)
      }
    }
  } catch (error) {
    console.error('Error completing race:', error)
  }
}

// Watch for game status changes
watch(() => props.gameStatus, (newStatus) => {
  console.log('Game status changed to:', newStatus)

  if (newStatus === 'racing' && props.currentRound) {
    console.log('Starting animation...')
    isPaused.value = false
    animateHorses()
  } else if (newStatus === 'paused') {
    console.log('Pausing animation...')
    isPaused.value = true
    // Pause animation but keep current progress
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
  }
})

watch(() => props.currentRound, async (r) => {
  console.log('Current round changed:', r?.id, 'Previous:', currentRoundId.value)

  if (!r) return

  if (currentRoundId.value !== r.id) {
    console.log('New round detected, resetting progress')
    resetProgress(r)
    await nextTick()
    if (props.gameStatus === 'racing') animateHorses()
  } else {
    console.log('Same round, keeping progress')
  }
}, { immediate: true })

watch(() => props.isRacing, (r) => {
  if (r && props.currentRound && props.gameStatus === 'racing') animateHorses()
})

watch(() => props.currentRound?.results, (results) => {
  if (results && results.length > 0) {
    // Auto close after 3 seconds
    setTimeout(() => {
      store.commit('game/SET_SHOW_RESULT_MODAL', false)
    }, 3000)
  }
}, { deep: true })

const overallProgress = computed(() => {
  if (!props.currentRound) return 0

  const totalProgress = props.currentRound.horses.reduce((sum, horse) => {
    return sum + (horseProgress.value[horse.id] || 0)
  }, 0)

  return totalProgress / props.currentRound.horses.length
})

// Cleanup on unmount
onUnmounted(() => {
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
  }
})

const isHorseFinished = (horseId: string) => {
  // Kiểm tra nếu có kết quả trong currentRound.results (từ RaceService)
  if (props.currentRound?.results) {
    const result = props.currentRound.results.find((r: any) => r.horse.id === horseId)
    return !!result
  }

  // Fallback to animation progress
  return (horseProgress.value[horseId] || 0) >= 100
}

const getHorsePosition = (horseId: string) => {
  if (!props.currentRound?.results) return null

  const result = props.currentRound.results.find((r: any) => r.horse.id === horseId)
  return result ? result.position : null
}

</script>

<template>
  <div class="bg-gray-300 rounded border shadow-sm overflow-hidden">
    <div class="px-4 py-2 border-b bg-gray-200">
      <h2 class="text-sm font-semibold text-gray-800">Race Track</h2>
    </div>

    <div class="relative p-2 sm:p-3 h-[400px] sm:h-[640px] bg-gray-300">
      <div class="absolute top-2 bottom-[5rem] right-5 sm:right-2 w-1 bg-red-600 z-10"></div>

      <div class="space-y-2 sm:space-y-3 pr-6 sm:pr-10">
        <div v-for="i in 10" :key="i" class="flex gap-1 sm:gap-2">
          <div class="w-6 h-6 sm:w-8 sm:h-8 bg-green-700 text-white rounded flex items-center justify-center text-xs sm:text-sm font-bold">
            {{ i }}
          </div>

          <div class="relative flex-1">
            <div class="absolute inset-0 race-lane-bg rounded h-full"
                 :class="{ 'racing': isRacing && currentRound?.horses[i-1] && !isPaused }">
              <div class="absolute inset-x-0 top-[35%] -translate-y-1/2 border-t-2 border-dashed border-gray-500"></div>
              <div class="absolute inset-x-0 top-[65%] -translate-y-1/2 border-t-2 border-dashed border-gray-500"></div>

              <div v-if="isRacing && currentRound?.horses[i-1] && !isPaused" class="speed-lines">
                <div v-for="j in 3" :key="j"
                     class="speed-line"
                     :style="{
                       top: `${30 + j * 20}%`,
                       animationDelay: `${j * 0.15}s`,
                       animationDuration: `${0.6 + Math.random() * 0.4}s`
                     }"></div>
              </div>

              <div v-if="isRacing && currentRound?.horses[i-1] && !isPaused" class="dust-trail">
                <div v-for="j in 4" :key="j"
                     class="dust-particle"
                     :style="{
                       left: `${Math.min(horseProgress[currentRound.horses[i-1].id] || 0, 90) - 5}%`,
                       top: `${45 + (j - 2) * 8}%`,
                       animationDelay: `${j * 0.1}s`
                     }"></div>
              </div>
            </div>

            <div
              v-if="currentRound?.horses[i-1]"
              class="absolute top-0 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none"
              :style="{
                left: `${Math.min(horseProgress[currentRound.horses[i-1].id] || 0, 90)}%`
              }"
            >
              <!-- tag: responsive -->
              <div class="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 mb-1 text-[8px] sm:text-[10px] leading-none rounded bg-white/90 text-gray-800 border border-gray-300 shadow">
                <span
                  class="inline-block w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border border-gray-300"
                  :style="{ backgroundColor: COLOR_HEX[currentRound.horses[i-1].color] || '#6b7280' }"
                />
                <span class="font-medium">{{ currentRound.horses[i-1].name }}</span>
                <!-- số mét: ẩn trên mobile -->
                <span class="hidden sm:inline text-[9px] text-gray-600 ml-1">
                  {{ Math.round((horseProgress[currentRound.horses[i-1].id] || 0) / 100 * currentRound.distance) }}m
                </span>
              </div>

              <div v-if="!isHorseFinished(currentRound.horses[i-1].id)" class="relative">
                <img
                  src="/assets/horse.gif"
                  alt="horse"
                  loading="eager"
                  fetchpriority="high"
                  class="select-none pointer-events-none object-contain object-center
                         w-[48px] h-[32px] sm:w-[96px] sm:h-[64px] max-w-none
                         force-animation horse-gif"
                  :class="{ 'paused': isPaused }"
                  draggable="false"
                />
              </div>

              <img class="w-[48px] h-[32px] relative" v-else src="/assets/horse_stop.png" alt="horse-stop">

            </div>
          </div>
        </div>
      </div>

      <!-- bottom info: responsive -->
      <div class="absolute bottom-2 left-1/2 -translate-x-1/2 text-red-700 font-semibold text-xs sm:text-sm">
        <span v-if="currentRound">{{ currentRound.roundNumber }}.st Lap {{ currentRound.distance }}m</span>
        <span v-else>Waiting…</span>
        <span v-if="isPaused" class="ml-2 text-yellow-600 pause-indicator">⏸️ PAUSED</span>
      </div>
      <div class="absolute bottom-2 right-3 sm:right-5 text-red-700 font-extrabold text-xs sm:text-sm">FINISH</div>
    </div>
  </div>

  <!-- Distance Progress: responsive -->
  <div class="mt-2 sm:mt-4 bg-white rounded border p-2 sm:p-3">
    <h4 class="text-xs sm:text-sm font-semibold mb-1 sm:mb-2">Distance Progress</h4>
    <div class="space-y-1">
      <div v-for="horse in currentRound?.horses || []" :key="horse.id"
           class="flex items-center justify-between text-[10px] sm:text-xs">
        <div class="flex items-center gap-1 sm:gap-2">
          <span class="w-2 h-2 sm:w-3 sm:h-3 rounded-full border"
                :style="{ backgroundColor: COLOR_HEX[horse.color] || '#6b7280' }"></span>
          <span class="font-medium">{{ horse.name }}</span>
        </div>
        <div class="text-gray-600">
          {{ Math.round((horseProgress[horse.id] || 0) / 100 * (currentRound?.distance ?? 0)) }}m / {{ currentRound?.distance ?? 0 }}m
        </div>
      </div>
    </div>
  </div>

  <FinalResultsModal
    :is-open="showResultModal"
    :horse-scores="horseScores"
    :total-rounds="schedule?.rounds?.length || 0"
    @close="() => store.commit('game/SET_SHOW_RESULT_MODAL', false)"
  />
</template>
