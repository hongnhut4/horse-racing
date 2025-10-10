import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import HorseList from "../../components/HorseList.vue";
import type { Horse } from "../../types";

describe("HorseList", () => {
  const mockHorses: Horse[] = [
    { id: "1", name: "Thunder", color: "red", condition: 85 },
    { id: "2", name: "Lightning", color: "blue", condition: 92 },
    { id: "3", name: "Storm", color: "green", condition: 78 },
  ];

  it("renders horses list correctly", () => {
    const wrapper = mount(HorseList, {
      props: { horses: mockHorses, loading: false },
    });

    expect(wrapper.findAll(".horse-item").length).toBe(3);
    expect(wrapper.text()).toContain("Thunder");
    expect(wrapper.text()).toContain("Lightning");
    expect(wrapper.text()).toContain("Storm");
  });

  it("shows loading state", () => {
    const wrapper = mount(HorseList, {
      props: { horses: [], loading: true },
    });

    expect(wrapper.find(".loading").exists()).toBe(true);
  });

  it("displays horse condition as percentage", () => {
    const wrapper = mount(HorseList, {
      props: { horses: mockHorses, loading: false },
    });

    expect(wrapper.text()).toContain("85");
    expect(wrapper.text()).toContain("92");
    expect(wrapper.text()).toContain("78");
  });

  it("shows empty state when no horses", () => {
    const wrapper = mount(HorseList, {
      props: { horses: [], loading: false },
    });

    expect(wrapper.text()).toContain("No horses generated yet");
  });
});
