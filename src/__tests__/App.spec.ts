import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createStore } from "vuex";
import App from "../App.vue";
import GameControls from "../components/GameControls.vue";
import HorseList from "../components/HorseList.vue";
import RaceTrack from "../components/RaceTrack.vue";
import ProgramPanel from "../components/ProgramPanel.vue";
import ResultsPanel from "../components/ResultsPanel.vue";

vi.mock("../composables/useGame", () => ({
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

describe("App", () => {
  it("renders header and main components", () => {
    const store = createStore({
      modules: {
        game: {
          namespaced: true,
          getters: {
            // Used by ProgramPanel
            schedule: () => ({ rounds: [] }),
            currentRoundIndex: () => -1,
            // Used by ResultsPanel
            horseScores: () => [],
            currentRound: () => null,
            // Used by RaceTrack
            showResultModal: () => false,
            currentModalResults: () => [],
            topHorses: () => [],
          },
          actions: {
            completeRound: () => {},
          },
        },
      },
    });

    const wrapper = mount(App, { global: { plugins: [store] } });
    expect(wrapper.text()).toContain("Horse Racing");

    expect(wrapper.findComponent(GameControls).exists()).toBe(true);
    expect(wrapper.findComponent(HorseList).exists()).toBe(true);
    expect(wrapper.findComponent(RaceTrack).exists()).toBe(true);
    expect(wrapper.findComponent(ProgramPanel).exists()).toBe(true);
    expect(wrapper.findComponent(ResultsPanel).exists()).toBe(true);
  });
});
