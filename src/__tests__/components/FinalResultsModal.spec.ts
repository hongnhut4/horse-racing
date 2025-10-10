import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import FinalResultsModal from "../../components/FinalResultsModal.vue";

const mockScores = [
  {
    horse: { id: "1", name: "Thunder", color: "red", condition: 90 },
    totalPoints: 100,
    wins: 3,
    averagePosition: 1.3,
  },
  {
    horse: { id: "2", name: "Lightning", color: "blue", condition: 85 },
    totalPoints: 90,
    wins: 2,
    averagePosition: 2.0,
  },
  {
    horse: { id: "3", name: "Storm", color: "green", condition: 80 },
    totalPoints: 75,
    wins: 1,
    averagePosition: 2.5,
  },
];

describe("FinalResultsModal", () => {
  it("renders when open and shows winner/podium", () => {
    const wrapper = mount(FinalResultsModal, {
      props: { isOpen: true, horseScores: mockScores, totalRounds: 6 },
    });

    expect(wrapper.text()).toContain("CHAMPIONSHIP RESULTS");
    expect(wrapper.text()).toContain("Thunder");
    expect(wrapper.text()).toContain("6 Rounds Completed");
  });

  it("emits close on button click", async () => {
    const wrapper = mount(FinalResultsModal, {
      props: { isOpen: true, horseScores: mockScores, totalRounds: 6 },
    });

    await wrapper.find("button").trigger("click");
    expect(wrapper.emitted("close")).toBeTruthy();
  });
});
