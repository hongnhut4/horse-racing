import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import RaceResultModal from "../../components/RaceResultModal.vue";

const results = [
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
];

describe("RaceResultModal", () => {
  it("renders when open and shows results", () => {
    const wrapper = mount(RaceResultModal, {
      props: {
        isOpen: true,
        results,
        roundNumber: 1,
        distance: 1200,
        topHorses: [],
      },
    });
    expect(wrapper.text()).toContain("Round 1 Results");
    expect(wrapper.text()).toContain("Thunder");
  });

  it("emits close on button click", async () => {
    const wrapper = mount(RaceResultModal, {
      props: {
        isOpen: true,
        results,
        roundNumber: 1,
        distance: 1200,
        topHorses: [],
      },
    });
    await wrapper.find("button").trigger("click");
    expect(wrapper.emitted("close")).toBeTruthy();
  });
});
