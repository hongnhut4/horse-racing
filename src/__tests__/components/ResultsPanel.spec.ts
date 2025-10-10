import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createStore } from "vuex";
import ResultsPanel from "../../components/ResultsPanel.vue";

function makeStoreEmpty() {
  return createStore({
    modules: {
      game: {
        namespaced: true,
        getters: {
          schedule: () => ({ rounds: [] }),
          horseScores: () => [],
          currentRound: () => null,
        },
      },
    },
  });
}

function makeStoreWithData() {
  const roundCompleted = {
    id: "r1",
    roundNumber: 1,
    distance: 1200,
    horses: [],
    status: "completed",
    results: [
      {
        position: 1,
        horse: { id: "1", name: "Thunder", color: "red", condition: 90 },
        finishTime: new Date(),
        duration: 120000,
        points: 10,
      },
      {
        position: 2,
        horse: { id: "2", name: "Lightning", color: "blue", condition: 85 },
        finishTime: new Date(),
        duration: 121000,
        points: 8,
      },
    ],
  };
  return createStore({
    modules: {
      game: {
        namespaced: true,
        getters: {
          schedule: () => ({ rounds: [roundCompleted] }),
          horseScores: () => [
            {
              horse: { id: "1", name: "Thunder", color: "red", condition: 90 },
              totalPoints: 10,
              wins: 1,
              averagePosition: 1,
            },
          ],
          currentRound: () => roundCompleted,
        },
      },
    },
  });
}

describe("ResultsPanel", () => {
  it("shows empty state when no rounds", () => {
    const store = makeStoreEmpty();
    const wrapper = mount(ResultsPanel, { global: { plugins: [store] } });
    expect(wrapper.text()).toContain("No races completed yet");
  });

  it("shows leaderboard and round results when data present", () => {
    const store = makeStoreWithData();
    const wrapper = mount(ResultsPanel, { global: { plugins: [store] } });
    expect(wrapper.text()).toContain("Overall Leaderboard");
    expect(wrapper.text()).toContain("Thunder");
  });
});
