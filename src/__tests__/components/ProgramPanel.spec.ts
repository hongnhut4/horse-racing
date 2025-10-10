import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createStore } from "vuex";
import ProgramPanel from "../../components/ProgramPanel.vue";

const schedule = {
  id: "s1",
  createdAt: new Date(),
  status: "generated",
  rounds: [
    {
      id: "r1",
      roundNumber: 1,
      distance: 1200,
      horses: [{ id: "1", name: "A", color: "red", condition: 80 }],
      status: "pending",
      results: [],
    },
    {
      id: "r2",
      roundNumber: 2,
      distance: 1400,
      horses: [{ id: "2", name: "B", color: "blue", condition: 85 }],
      status: "pending",
      results: [],
    },
  ],
};

function makeStore(currentIndex = 0) {
  return createStore({
    modules: {
      game: {
        namespaced: true,
        getters: {
          schedule: () => schedule,
          currentRoundIndex: () => currentIndex,
        },
      },
    },
  });
}

describe("ProgramPanel", () => {
  it("renders rounds from schedule", () => {
    const store = makeStore(0);
    const wrapper = mount(ProgramPanel, { global: { plugins: [store] } });
    expect(wrapper.text()).toContain("Program");
    expect(wrapper.text()).toContain("1ST Lap - 1200m");
    expect(wrapper.text()).toContain("2ST Lap - 1400m");
  });
});
