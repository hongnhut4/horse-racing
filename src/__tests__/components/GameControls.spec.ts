import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import GameControls from "../../components/GameControls.vue";
import type { GameStatus } from "../../types";

describe("GameControls", () => {
  const defaultProps = {
    gameStatus: "idle" as GameStatus,
    isGenerating: false,
    isRacing: false,
  };

  it("renders correctly with default props", () => {
    const wrapper = mount(GameControls, { props: defaultProps });

    expect(wrapper.find("h1").text()).toBe("Horse Racing");
    const input: HTMLInputElement = wrapper.find('input[type="number"]')
      .element as HTMLInputElement;
    expect(input?.value).toBe("20");
    expect(wrapper.find("button").text()).toContain("GENERATE PROGRAM");
  });

  it("emits generate-game event with correct payload", async () => {
    const wrapper = mount(GameControls, { props: defaultProps });

    await wrapper.find("button").trigger("click");

    expect(wrapper.emitted("generate-game")).toBeTruthy();
    expect(wrapper.emitted("generate-game")?.[0]).toEqual([
      {
        horseCount: 20,
        roundCount: 6,
      },
    ]);
  });

  it("shows start button when game status is idle", () => {
    const wrapper = mount(GameControls, { props: defaultProps });
    const startBtn = wrapper
      .findAll("button")
      .find((b) => b.text().trim() === "START RACE");
    expect(startBtn?.exists()).toBe(true);
  });

  it("shows pause button when game status is racing", () => {
    const wrapper = mount(GameControls, {
      props: { ...defaultProps, gameStatus: "racing" as GameStatus },
    });

    const pauseBtn = wrapper
      .findAll("button")
      .find((b) => b.text().trim() === "PAUSE");
    expect(pauseBtn?.exists()).toBe(true);
  });

  it("shows resume button when game status is paused", () => {
    const wrapper = mount(GameControls, {
      props: { ...defaultProps, gameStatus: "paused" as GameStatus },
    });

    const resumeBtn = wrapper
      .findAll("button")
      .find((b) => b.text().trim() === "RESUME");
    expect(resumeBtn?.exists()).toBe(true);
  });

  it("emits reset-game event when reset button is clicked", async () => {
    const wrapper = mount(GameControls, { props: defaultProps });

    const resetButton = wrapper
      .findAll("button")
      .find((b) => b.text().trim() === "RESET");
    await resetButton?.trigger("click");

    expect(wrapper.emitted("reset-game")).toBeTruthy();
  });

  it("disables generate button when generating", () => {
    const wrapper = mount(GameControls, {
      props: { ...defaultProps, isGenerating: true },
    });

    const generateButton = wrapper
      .findAll("button")
      .find((b) => b.text().trim() === "Generating...");
    expect(generateButton?.attributes("disabled")).toBeDefined();
  });

  it("validates horse count input", async () => {
    const wrapper = mount(GameControls, { props: defaultProps });

    const horseInput = wrapper.find('input[type="number"]');
    await horseInput.setValue(25);
    await wrapper.find("button").trigger("click");

    expect(wrapper.emitted("generate-game")?.[0]).toEqual([
      {
        horseCount: 20, // Should be clamped to max 20
        roundCount: 6,
      },
    ]);
  });
});
