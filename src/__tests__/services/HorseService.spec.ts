import { describe, it, expect } from "vitest";
import { HorseService } from "../../services/HorseService";

describe("HorseService", () => {
  it("generates the requested number of horses with unique ids and colors", () => {
    const count = 10;
    const horses = HorseService.generateHorses(count);

    expect(horses.length).toBe(count);
    const ids = new Set(horses.map((h) => h.id));
    expect(ids.size).toBe(count);
    const colors = new Set(horses.map((h) => h.color));
    expect(colors.size).toBe(count);
  });

  it("throws when count is out of range (<=0 or >20)", () => {
    expect(() => HorseService.generateHorses(0)).toThrow();
    expect(() => HorseService.generateHorses(21)).toThrow();
  });

  it("assigns condition and speed within expected ranges", () => {
    const horses = HorseService.generateHorses(5);
    for (const h of horses) {
      expect(h.condition).toBeGreaterThanOrEqual(1);
      expect(h.condition).toBeLessThanOrEqual(100);
      expect(typeof h.speed).toBe("number");
      // Speed range: (condition/100)*10 + 1 -> between 1 and 11
      expect(h.speed!).toBeGreaterThanOrEqual(1);
      expect(h.speed!).toBeLessThanOrEqual(11);
    }
  });
});
