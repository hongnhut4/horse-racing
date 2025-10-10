<script setup lang="ts">
import { computed } from "vue";
import { useStore } from "vuex";

const store = useStore();
const schedule = computed(() => store.getters["game/schedule"]);
const currentIdx = computed(() => store.getters["game/currentRoundIndex"]);

// Track which rounds are expanded on mobile
const expandedRounds = new Set<string>();
const isExpanded = (roundId: string) => expandedRounds.has(roundId);
const toggleExpand = (roundId: string) => {
  if (expandedRounds.has(roundId)) expandedRounds.delete(roundId);
  else expandedRounds.add(roundId);
};
</script>

<template>
  <div class="bg-white rounded border shadow-sm overflow-hidden">
    <div
      class="bg-blue-600 text-white px-3 sm:px-4 py-2 font-semibold text-xs sm:text-sm"
    >
      Program
    </div>

    <div class="max-h-48 sm:max-h-72 overflow-y-auto">
      <div
        v-for="r in schedule?.rounds || []"
        :key="r.id"
        class="border-b last:border-0"
      >
        <div
          class="flex items-center justify-between px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm"
          :class="currentIdx === r.roundNumber - 1 ? 'bg-blue-50' : ''"
        >
          <div class="font-semibold">
            {{ r.roundNumber }}ST Lap - {{ r.distance }}m
          </div>
          <div class="text-gray-500 hidden sm:block">
            Horses: {{ r.horses.length }}
          </div>
        </div>

        <!-- Mobile: Compact list with expand -->
        <div class="block sm:hidden px-2 py-1">
          <div class="flex flex-wrap gap-1">
            <span
              v-for="h in isExpanded(r.id) ? r.horses : r.horses.slice(0, 5)"
              :key="h.id"
              class="text-[10px] bg-gray-100 px-1 py-0.5 rounded"
            >
              {{ h.name }}
            </span>
            <button
              v-if="r.horses.length > 5"
              type="button"
              class="text-[10px] text-blue-600 hover:text-blue-800 underline"
              @click="toggleExpand(r.id)"
            >
              <span v-if="!isExpanded(r.id)"
                >+{{ r.horses.length - 5 }} more</span
              >
              <span v-else>Show less</span>
            </button>
          </div>
        </div>

        <!-- Desktop: Table -->
        <table class="hidden sm:table w-full text-xs">
          <thead class="bg-gray-100 text-gray-600">
            <tr class="[&>th]:px-3 [&>th]:py-1 [&>th]:text-left">
              <th>#</th>
              <th>Name</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(h, i) in r.horses"
              :key="h.id"
              class="odd:bg-white even:bg-gray-50"
            >
              <td class="px-3 py-1 w-8">{{ i + 1 }}</td>
              <td class="px-3 py-1">{{ h.name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
