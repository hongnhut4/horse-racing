<script setup lang="ts">
import { computed } from "vue";
import type { RaceResult } from "@/types";
import { COLOR_HEX } from "@/constants/color";

interface Props {
  isOpen: boolean;
  results: RaceResult[];
  roundNumber: number;
  distance: number;
  topHorses?: any[];
}

const props = defineProps<Props>();
const emit = defineEmits<{ (e: "close"): void }>();

const podiumResults = computed(() => {
  return props.results.slice(0, 3);
});

const getPositionColor = (position: number) => {
  switch (position) {
    case 1:
      return "text-yellow-600 bg-yellow-100";
    case 2:
      return "text-gray-600 bg-gray-100";
    case 3:
      return "text-orange-600 bg-orange-100";
    default:
      return "text-gray-500 bg-gray-50";
  }
};

const getPositionIcon = (position: number) => {
  switch (position) {
    case 1:
      return "🥇";
    case 2:
      return "🥈";
    case 3:
      return "🥉";
    default:
      return "🏁";
  }
};
</script>

<template>
  <!-- Modal Overlay -->
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
  >
    <div
      class="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
    >
      <!-- Header -->
      <div
        class="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-t-lg"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Round {{ roundNumber }} Results</h3>
          <button @click="emit('close')" class="text-white/80 hover:text-white">
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>
        <p class="text-sm opacity-90 mt-1">{{ distance }}m • Points System</p>
      </div>

      <!-- Round Results -->
      <div class="p-4">
        <h4 class="text-sm font-semibold text-gray-700 mb-3">
          Round {{ roundNumber }} Podium
        </h4>
        <div class="space-y-2">
          <div
            v-for="result in podiumResults"
            :key="result.horse.id"
            class="flex items-center gap-3 p-3 rounded-lg border"
            :class="getPositionColor(result.position)"
          >
            <div class="text-xl">{{ getPositionIcon(result.position) }}</div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span
                  class="w-3 h-3 rounded-full"
                  :style="{
                    backgroundColor: COLOR_HEX[result.horse.color] || '#6b7280',
                  }"
                ></span>
                <span class="font-semibold">{{ result.horse.name }}</span>
              </div>
              <div class="text-xs opacity-75">
                Position #{{ result.position }} • {{ result.points }} points •
                {{ (result.duration / 1000).toFixed(2) }}s
              </div>
            </div>
          </div>
        </div>

        <!-- Top 3 Strongest Horses -->
        <div
          v-if="topHorses && topHorses.length > 0"
          class="mt-6 pt-4 border-t"
        >
          <h4 class="text-sm font-semibold text-gray-700 mb-3">
            🏆 Strongest Horses (Overall)
          </h4>
          <div class="space-y-2">
            <div
              v-for="(score, index) in topHorses"
              :key="score.horse.id"
              class="flex items-center gap-3 p-2 rounded bg-gray-50"
            >
              <div class="text-lg">
                {{ index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉" }}
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span
                    class="w-3 h-3 rounded-full"
                    :style="{
                      backgroundColor:
                        COLOR_HEX[score.horse.color] || '#6b7280',
                    }"
                  ></span>
                  <span class="font-medium">{{ score.horse.name }}</span>
                </div>
                <div class="text-xs text-gray-600">
                  {{ score.totalPoints }} points • {{ score.wins }} wins • Avg:
                  {{ score.averagePosition.toFixed(1) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
