import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import type { GameState, GameStatus } from '@/types'

export function useGame() {
  const store = useStore()
  const isGenerating = ref(false)
  const isRacing = ref(false)

  // Computed properties - abstract store access
  const gameState = computed(() => store.state.game as GameState)
  const horses = computed(() => store.getters['game/horses'])
  const schedule = computed(() => store.getters['game/schedule'])
  const currentRound = computed(() => store.getters['game/currentRound'])
  const gameStatus = computed(() => store.getters['game/gameStatus'])
  const raceResults = computed(() => store.getters['game/raceResults'])

  // Business logic computed properties
  const canGenerateSchedule = computed(() =>
    horses.value.length >= 10 && gameStatus.value === 'idle'
  )

  const canStartRace = computed(() =>
    schedule.value && gameStatus.value === 'idle'
  )

  const canPauseRace = computed(() =>
    gameStatus.value === 'racing'
  )

  const canResumeRace = computed(() =>
    gameStatus.value === 'paused'
  )

  // Actions - abstract store dispatch
  const generateHorses = async (count: number) => {
    isGenerating.value = true
    try {
      await store.dispatch('game/generateHorses', count)
    } finally {
      isGenerating.value = false
    }
  }

  const generateSchedule = async () => {
    isGenerating.value = true
    try {
      await store.dispatch('game/generateSchedule')
    } finally {
      isGenerating.value = false
    }
  }

  const startRace = async () => {
    isRacing.value = true
    try {
      await store.dispatch('game/startRace')
    } finally {
      isRacing.value = false
    }
  }

  const pauseRace = () => store.dispatch('game/pauseRace')
  const resumeRace = () => store.dispatch('game/resumeRace')
  const resetGame = () => store.dispatch('game/resetGame')

  const generateGame = async (horseCount: number, roundCount: number) => {
    isGenerating.value = true
    try {
      await store.dispatch('game/generateGame', { horseCount, roundCount })
    } finally {
      isGenerating.value = false
    }
  }

  return {
    // State
    horses,
    schedule,
    currentRound,
    gameStatus,
    raceResults,
    isGenerating,
    isRacing,

    // Computed
    canGenerateSchedule,
    canStartRace,
    canPauseRace,
    canResumeRace,

    // Actions
    generateHorses,
    generateSchedule,
    startRace,
    pauseRace,
    resumeRace,
    resetGame,
    generateGame
  }
}
