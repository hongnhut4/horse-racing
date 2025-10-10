<script setup lang="ts">
import { computed } from "vue";
import type { HorseScore } from "@/types";
import { COLOR_HEX } from "@/constants/color";

interface Props {
  isOpen: boolean;
  horseScores: HorseScore[];
  totalRounds: number;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
}>();

const sortedScores = computed(() => {
  return [...props.horseScores].sort((a, b) => b.totalPoints - a.totalPoints);
});

const winner = computed(() => sortedScores.value[0]);
const podium = computed(() => sortedScores.value.slice(0, 3));

const getPositionEmoji = (position: number) => {
  switch (position) {
    case 1:
      return "🥇";
    case 2:
      return "🥈";
    case 3:
      return "🥉";
    default:
      return "🏅";
  }
};

const getPositionColor = (position: number) => {
  switch (position) {
    case 1:
      return "bg-yellow-500";
    case 2:
      return "bg-gray-400";
    case 3:
      return "bg-orange-500";
    default:
      return "bg-blue-500";
  }
};
</script>

<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
  >
    <div
      class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
    >
      <!-- Header -->
      <div
        class="bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-6 rounded-t-lg"
      >
        <div class="text-center">
          <div class="text-4xl mb-2">🏆</div>
          <h2 class="text-2xl font-bold">CHAMPIONSHIP RESULTS</h2>
          <p class="text-yellow-100 mt-1">{{ totalRounds }} Rounds Completed</p>
        </div>
      </div>

      <!-- Winner Section -->
      <div
        v-if="winner"
        class="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-b"
      >
        <div class="text-center">
          <div class="text-6xl mb-4">👑</div>
          <div class="flex items-center justify-center gap-3 mb-4">
            <span
              class="w-4 h-4 rounded-full"
              :style="{
                backgroundColor: COLOR_HEX[winner.horse.color] || '#6b7280',
              }"
            ></span>
            <h3 class="text-3xl font-bold text-yellow-800">
              {{ winner.horse.name }}
            </h3>
          </div>
          <div class="text-lg text-yellow-600">
            <span class="font-semibold">{{ winner.totalPoints }} points</span> •
            <span class="font-semibold">{{ winner.wins }} wins</span>
          </div>
          <div class="text-sm text-yellow-500 mt-1">
            Average Position: {{ winner.averagePosition.toFixed(1) }}
          </div>
        </div>
      </div>

      <!-- Podium -->
      <div class="p-6">
        <h4 class="text-lg font-semibold text-gray-800 mb-4 text-center">
          🏆 Final Podium
        </h4>
        <div class="space-y-3">
          <div
            v-for="(score, index) in podium"
            :key="score.horse.id"
            class="flex items-center justify-between p-4 rounded-lg border-2"
            :class="
              index === 0
                ? 'border-yellow-300 bg-yellow-50'
                : index === 1
                  ? 'border-gray-300 bg-gray-50'
                  : 'border-orange-300 bg-orange-50'
            "
          >
            <div class="flex items-center gap-4">
              <span class="text-2xl">{{ getPositionEmoji(index + 1) }}</span>
              <div class="flex items-center gap-3">
                <span
                  class="w-3 h-3 rounded-full"
                  :style="{
                    backgroundColor: COLOR_HEX[score.horse.color] || '#6b7280',
                  }"
                ></span>
                <span class="font-semibold text-lg">{{
                  score.horse.name
                }}</span>
              </div>
            </div>
            <div class="text-right">
              <div class="font-bold text-lg">{{ score.totalPoints }} pts</div>
              <div class="text-sm text-gray-600">
                {{ score.wins }}W • Avg: {{ score.averagePosition.toFixed(1) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Complete Leaderboard -->
      <div v-if="sortedScores.length > 3" class="p-6 bg-gray-50 border-t">
        <h4 class="text-lg font-semibold text-gray-800 mb-4">
          📊 Complete Leaderboard
        </h4>
        <div class="space-y-2 max-h-48 overflow-y-auto">
          <div
            v-for="(score, index) in sortedScores.slice(3)"
            :key="score.horse.id"
            class="flex items-center justify-between p-3 bg-white rounded border"
          >
            <div class="flex items-center gap-3">
              <span
                class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                :class="getPositionColor(index + 4)"
              >
                {{ index + 4 }}
              </span>
              <span
                class="w-2 h-2 rounded-full"
                :style="{
                  backgroundColor: COLOR_HEX[score.horse.color] || '#6b7280',
                }"
              ></span>
              <span class="font-medium">{{ score.horse.name }}</span>
            </div>
            <div class="text-sm text-gray-600">
              {{ score.totalPoints }}pts • {{ score.wins }}W
            </div>
          </div>
        </div>
      </div>

      <!-- Close Button -->
      <div class="p-6 border-t">
        <button
          @click="emit('close')"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Close Results
        </button>
      </div>
    </div>
  </div>
</template>
