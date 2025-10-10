<script setup lang="ts">
import { useGame } from "@/composables/useGame";
import GameControls from "@/components/GameControls.vue";
import HorseList from "@/components/HorseList.vue";
import RaceTrack from "@/components/RaceTrack.vue";
import ProgramPanel from "@/components/ProgramPanel.vue";
import ResultsPanel from "@/components/ResultsPanel.vue";

// Use custom composable to abstract store logic
const {
  horses,
  currentRound,
  gameStatus,
  isGenerating,
  isRacing,
  generateGame,
  startRace,
  pauseRace,
  resumeRace,
  resetGame,
} = useGame();

// Business logic in container
const handleGenerateGame = async () => {
  await generateGame(20, 6);
};
</script>

<template>
  <div class="min-h-screen bg-gray-200">
    <!-- Header -->
    <header class="bg-rose-200 border-b border-rose-300">
      <div class="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-3">
        <GameControls
          :game-status="gameStatus"
          :is-generating="isGenerating"
          :is-racing="isRacing"
          @generate-game="handleGenerateGame"
          @start-race="startRace"
          @pause-race="pauseRace"
          @resume-race="resumeRace"
          @reset-game="resetGame"
        />
      </div>
    </header>

    <!-- Main -->
    <div class="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-2 sm:py-4">
      <!-- Mobile: Stack vertically -->
      <div class="flex flex-col lg:grid lg:grid-cols-3 gap-2 sm:gap-4">
        <!-- Left: Horse list -->
        <div class="lg:col-span-1 order-1 lg:order-1">
          <HorseList :horses="horses" :loading="isGenerating" />
        </div>

        <!-- Middle: Track -->
        <div class="lg:col-span-1 order-2 lg:order-2">
          <RaceTrack
            :current-round="currentRound"
            :game-status="gameStatus"
            :is-racing="isRacing"
          />
        </div>

        <!-- Right: Program & Results -->
        <div class="lg:col-span-1 order-3 lg:order-3 space-y-2 sm:space-y-4">
          <ProgramPanel />
          <ResultsPanel />
        </div>
      </div>
    </div>
  </div>
</template>
