<script setup lang="ts">
import { computed, ref } from "vue";
import type { GameStatus } from "@/types";

interface Props {
  gameStatus: GameStatus;
  isGenerating: boolean;
  isRacing: boolean;
}
interface Emits {
  (
    e: "generate-game",
    payload: { horseCount: number; roundCount: number },
  ): void;
  (e: "start-race"): void;
  (e: "pause-race"): void;
  (e: "resume-race"): void;
  (e: "reset-game"): void;
}
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const horseCount = ref(20);
const roundCount = ref(6);

const canGenerate = computed(
  () => props.gameStatus === "idle" && !props.isGenerating,
);
const canStart = computed(() => props.gameStatus === "idle");
const canPause = computed(() => props.gameStatus === "racing");
const canResume = computed(() => props.gameStatus === "paused");

const onGenerate = () =>
  emit("generate-game", {
    horseCount: Math.max(1, Math.min(horseCount.value, 20)),
    roundCount: Math.max(1, roundCount.value),
  });
</script>

<template>
  <div
    class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
  >
    <h1 class="text-base sm:text-lg font-semibold text-gray-800">
      Horse Racing
    </h1>

    <div
      class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3"
    >
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1">
          <label for="horse-count" class="text-xs sm:text-sm text-gray-700"
            >Horses</label
          >
          <input
            disabled
            id="horse-count"
            v-model.number="horseCount"
            type="number"
            min="1"
            max="20"
            class="w-12 sm:w-16 border rounded px-1 sm:px-2 py-1 text-xs sm:text-sm"
          />
        </div>
        <div class="flex items-center gap-1">
          <label for="round-count" class="text-xs sm:text-sm text-gray-700"
            >Rounds</label
          >
          <input
            disabled
            id="round-count"
            v-model.number="roundCount"
            type="number"
            min="1"
            class="w-12 sm:w-16 border rounded px-1 sm:px-2 py-1 text-xs sm:text-sm"
          />
        </div>
      </div>

      <!-- Buttons: responsive -->
      <div class="flex flex-wrap gap-2">
        <button
          @click="onGenerate"
          :disabled="!canGenerate"
          class="flex-1 sm:flex-none bg-white/70 hover:bg-white text-gray-900 border border-gray-300 px-3 sm:px-4 py-1.5 sm:py-2 rounded shadow-sm disabled:opacity-60 text-xs sm:text-sm"
        >
          <span v-if="isGenerating">Generating...</span>
          <span v-else>GENERATE PROGRAM</span>
        </button>

        <!-- Start Button -->
        <button
          v-if="canStart"
          @click="$emit('start-race')"
          class="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded shadow-sm text-xs sm:text-sm"
        >
          START RACE
        </button>

        <!-- Pause Button -->
        <button
          v-if="canPause"
          @click="$emit('pause-race')"
          class="flex-1 sm:flex-none bg-yellow-600 hover:bg-yellow-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded shadow-sm text-xs sm:text-sm"
        >
          PAUSE
        </button>

        <!-- Resume Button -->
        <button
          v-if="canResume"
          @click="$emit('resume-race')"
          class="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded shadow-sm text-xs sm:text-sm"
        >
          RESUME
        </button>

        <button
          @click="$emit('reset-game')"
          class="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded shadow-sm text-xs sm:text-sm"
        >
          RESET
        </button>
      </div>
    </div>
  </div>
</template>
