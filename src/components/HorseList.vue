<script setup lang="ts">
import type { Horse } from "@/types";
import { computed } from "vue";

interface Props {
  horses: Horse[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

// Utility function for color classes
const getColorClass = (color: string): string => `bg-horse-${color}-500`;

// Computed for better performance
const sortedHorses = computed(() =>
  [...props.horses].sort((a, b) => a.name.localeCompare(b.name)),
);
</script>

<template>
  <div class="bg-white rounded border shadow-sm overflow-hidden">
    <div class="bg-yellow-300 px-3 sm:px-4 py-2 border-b border-gray-300">
      <h2 class="text-xs sm:text-sm font-semibold text-gray-800">
        Horse List ({{ horses.length }}/20)
      </h2>
    </div>

    <div class="p-0">
      <div v-if="loading" class="text-center py-4 sm:py-6" aria-busy="true">
        <p class="loading text-gray-600 text-xs sm:text-sm">Loading...</p>
      </div>
      <div v-else-if="horses.length === 0" class="text-center py-4 sm:py-6">
        <p class="text-gray-600 text-xs sm:text-sm">No horses generated yet</p>
      </div>

      <div v-else class="overflow-auto">
        <!-- Mobile: Card layout -->
        <div class="block sm:hidden p-2 space-y-2">
          <div
            v-for="horse in sortedHorses"
            :key="horse.id"
            class="bg-gray-50 rounded p-2 border horse-item"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="w-3 h-3 rounded-full border"
                  :style="{ backgroundColor: getColorClass(horse.color) }"
                ></span>
                <span class="font-medium text-sm">{{ horse.name }}</span>
              </div>
              <div class="text-xs text-gray-600">{{ horse.condition }}</div>
            </div>
          </div>
        </div>

        <!-- Desktop: Table layout -->
        <table class="hidden sm:table min-w-full text-xs sm:text-sm">
          <thead class="bg-gray-100 text-gray-600">
            <tr
              class="[&>th]:px-3 [&>th]:py-2 [&>th]:text-left [&>th]:font-medium"
            >
              <th>Name</th>
              <th>Condition</th>
              <th>Color</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr
              v-for="horse in sortedHorses"
              :key="horse.id"
              class="hover:bg-gray-50"
            >
              <td class="px-3 py-2 font-medium text-gray-800">
                {{ horse.name }}
              </td>
              <td class="px-3 py-2 text-gray-700">
                <div class="flex items-center gap-2">
                  <span>{{ horse.condition }}</span>
                  <div class="w-16 bg-gray-200 rounded h-1.5">
                    <div
                      class="bg-blue-600 h-1.5 rounded"
                      :style="{ width: `${horse.condition}%` }"
                    ></div>
                  </div>
                </div>
              </td>
              <td class="px-3 py-2">
                <div class="flex items-center">
                  <div
                    :class="`w-3.5 h-3.5 rounded-full ${getColorClass(horse.color)} mr-2 border border-gray-300`"
                  ></div>
                  <span class="text-gray-600 capitalize">{{
                    horse.color
                  }}</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
