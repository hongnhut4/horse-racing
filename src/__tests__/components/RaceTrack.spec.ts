import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createStore } from "vuex";
import RaceTrack from "../../components/RaceTrack.vue";

const mockRound = {
  id: "round-1",
  roundNumber: 1,
  distance: 1200,
  horses: [
    { id: "1", name: "Thunder", color: "red", condition: 85 },
    { id: "2", name: "Lightning", color: "blue", condition: 92 },
  ],
  status: "pending",
  results: [],
};

function makeStore() {
  return createStore({
    modules: {
      game: {
        namespaced: true,
        getters: {
          showResultModal: () => false,
          currentModalResults: () => [],
          horseScores: () => [],
          schedule: () => ({ rounds: [mockRound] }),
          topHorses: () => [],
          currentRoundIndex: () => 0,
          currentRound: () => mockRound,
        },
        actions: {
          completeRound: () => {},
        },
      },
    },
  });
}

describe("RaceTrack", () => {
  it("renders basic layout and lanes", () => {
    const store = makeStore();
    const wrapper = mount(RaceTrack, {
      props: { currentRound: mockRound, gameStatus: "idle", isRacing: false },
      global: { plugins: [store] },
    });

    expect(wrapper.text()).toContain("Race Track");
    // 10 lanes rendered
    expect(wrapper.findAll(".race-lane-bg").length).toBe(10);
  });
});
