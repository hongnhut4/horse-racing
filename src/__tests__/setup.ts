// src/__tests__/setup.ts
import { config } from "@vue/test-utils";
import { createStore } from "vuex";
import type { GameState } from "@/types";
import { vi } from "vitest";

// Mock store
const mockStore = createStore({
  modules: {
    game: {
      namespaced: true,
      state: {
        horses: [],
        schedule: null,
        currentRound: null,
        gameStatus: "idle",
        raceResults: [],
        currentRoundIndex: -1,
        programHorses: [],
        horseScores: [],
        showResultModal: false,
        currentModalResults: [],
        raceInterval: null,
      } as GameState,
      getters: {
        horses: () => [],
        schedule: () => null,
        currentRound: () => null,
        gameStatus: () => "idle",
        raceResults: () => [],
        currentRoundIndex: () => -1,
        programHorses: () => [],
        horseScores: () => [],
        showResultModal: () => false,
        currentModalResults: () => [],
        topHorses: () => [],
      },
      actions: {
        generateGame: vi.fn(),
        startRace: vi.fn(),
        pauseRace: vi.fn(),
        resumeRace: vi.fn(),
        resetGame: vi.fn(),
      },
    },
  },
});

// Global store mock
config.global.mocks = {
  $store: mockStore,
};

// Mock composables
vi.mock("@/composables/useGame", () => ({
  useGame: () => ({
    horses: [],
    currentRound: null,
    gameStatus: "idle",
    isGenerating: false,
    isRacing: false,
    generateGame: vi.fn(),
    startRace: vi.fn(),
    pauseRace: vi.fn(),
    resumeRace: vi.fn(),
    resetGame: vi.fn(),
  }),
}));
