<!-- src/components/ResultsPanel.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { useStore } from "vuex";
import { COLOR_HEX } from "@/constants/color";

const store = useStore();
const schedule = computed(() => store.getters["game/schedule"]);
const horseScores = computed(() => store.getters["game/horseScores"]);

const getRoundStatus = (round: any) => {
  if (!round.results || round.results.length === 0) return "pending";
  return "completed";
};

const getWinner = (round: any) => {
  return round.results?.find((r: any) => r.position === 1);
};

const getRoundResults = (round: any) => {
  if (!round.results || round.results.length === 0) return [];

  return round.results
    .map((result: any) => ({
      horse: {
        id: result.horse.id,
        name: result.horse.name,
        color: result.horse.color,
      },
      position: result.position,
      duration: result.duration,
    }))
    .sort((a: any, b: any) => a.position - b.position);
};
</script>

<template>
  <div class="bg-white rounded border shadow-sm overflow-hidden">
    <div
      class="bg-green-600 text-white px-3 sm:px-4 py-2 font-semibold text-xs sm:text-sm"
    >
      Results
    </div>

    <div class="max-h-48 sm:max-h-72 overflow-y-auto">
      <div
        v-if="!schedule?.rounds?.length"
        class="p-4 text-center text-gray-500 text-sm"
      >
        No races completed yet
      </div>

      <div v-else>
        <!-- Overall Leaderboard -->
        <div v-if="horseScores.length > 0" class="p-3 bg-blue-50 border-b">
          <h4 class="text-xs font-semibold text-blue-800 mb-2">
            🏆 Overall Leaderboard
          </h4>
          <div class="space-y-1">
            <div
              v-for="(score, index) in horseScores.slice(0, 3)"
              :key="score.horse.id"
              class="flex items-center justify-between text-xs"
            >
              <div class="flex items-center gap-2">
                <span
                  class="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                  :class="
                    index === 0
                      ? 'bg-yellow-500 text-white'
                      : index === 1
                        ? 'bg-gray-400 text-white'
                        : 'bg-orange-500 text-white'
                  "
                >
                  {{ index + 1 }}
                </span>
                <span
                  class="w-2 h-2 rounded-full"
                  :style="{
                    backgroundColor: COLOR_HEX[score.horse.color] || '#6b7280',
                  }"
                ></span>
                <span class="font-medium">{{ score.horse.name }}</span>
              </div>
              <div class="text-gray-600">
                {{ score.totalPoints }}pts • {{ score.wins }}W
              </div>
            </div>
          </div>
        </div>

        <!-- Round Results -->
        <div
          v-for="r in schedule?.rounds || []"
          :key="r.id"
          class="border-b last:border-0"
        >
          <!-- Round Header -->
          <div
            class="px-3 py-2 text-xs sm:text-sm font-semibold text-gray-800 bg-gray-50"
          >
            <div class="flex items-center justify-between">
              <span>{{ r.roundNumber }}ST Lap - {{ r.distance }}m</span>
              <div class="flex items-center gap-2">
                <span
                  v-if="getRoundStatus(r) === 'completed'"
                  class="text-green-600"
                  >✓</span
                >
                <span v-else class="text-gray-400">⏳</span>
              </div>
            </div>
          </div>

          <!-- Results Content -->
          <div v-if="getRoundStatus(r) === 'completed'" class="p-3">
            <!-- Winner Highlight -->
            <div
              v-if="getWinner(r)"
              class="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded"
            >
              <div class="flex items-center gap-2">
                <span class="text-lg">🏆</span>
                <div class="flex items-center gap-2">
                  <span
                    class="w-3 h-3 rounded-full"
                    :style="{
                      backgroundColor:
                        COLOR_HEX[getWinner(r).horse.color] || '#6b7280',
                    }"
                  ></span>
                  <span class="font-semibold text-yellow-800">{{
                    getWinner(r).horse.name
                  }}</span>
                </div>
                <span class="text-sm text-yellow-600 ml-auto">Winner</span>
              </div>
            </div>

            <div class="space-y-1">
              <div
                v-for="result in getRoundResults(r).slice(0, 3)"
                :key="result.horse.id"
                class="flex items-center justify-between text-xs"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                    :class="
                      result.position === 1
                        ? 'bg-yellow-500 text-white'
                        : result.position === 2
                          ? 'bg-gray-400 text-white'
                          : 'bg-orange-500 text-white'
                    "
                  >
                    {{ result.position }}
                  </span>
                  <span
                    class="w-2 h-2 rounded-full"
                    :style="{
                      backgroundColor:
                        COLOR_HEX[result.horse.color] || '#6b7280',
                    }"
                  ></span>
                  <span class="font-medium">{{ result.horse.name }}</span>
                </div>
                <div class="text-gray-600">
                  {{ (result.duration / 1000).toFixed(2) }}s
                </div>
              </div>
            </div>

            <!-- Show More Button -->
            <div v-if="getRoundResults(r).length > 3" class="mt-2">
              <button class="text-xs text-blue-600 hover:text-blue-800">
                +{{ getRoundResults(r).length - 3 }} more results
              </button>
            </div>
          </div>

          <!-- Pending State -->
          <div v-else class="p-3 text-center text-gray-500 text-xs">
            <div class="flex items-center justify-center gap-2">
              <div
                class="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"
              ></div>
              <span>Race in progress...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
