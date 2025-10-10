import { describe, it, expect, vi } from "vitest";
import { RaceService } from "../../services/RaceService";

const horses = [
  { id: "1", name: "A", color: "red", condition: 90 },
  { id: "2", name: "B", color: "blue", condition: 80 },
  { id: "3", name: "C", color: "green", condition: 70 },
];

describe("RaceService", () => {
  it("generates schedule with given rounds and distances", () => {
    const schedule = RaceService.generateSchedule(horses, 3, 1200, 200, 2);
    expect(schedule.rounds.length).toBe(3);
    expect(schedule.rounds[0].distance).toBe(1200);
    expect(schedule.rounds[1].distance).toBe(1400);
    expect(schedule.rounds[2].distance).toBe(1600);
    // capped per round
    expect(schedule.rounds[0].horses.length).toBeLessThanOrEqual(2);
  });

  it("runRace returns ordered results by finish time when no progress given", async () => {
    vi.useFakeTimers();
    const round = {
      id: "r1",
      roundNumber: 1,
      distance: 1200,
      horses,
      status: "pending" as const,
    };
    const promise = RaceService.runRace(round as any);
    // Resolve timers
    vi.runAllTimers();
    const results = await promise;

    expect(results.length).toBe(horses.length);
    // positions are 1..n
    expect(results[0].position).toBe(1);
    expect(results[results.length - 1].position).toBe(results.length);
    // points assigned
    expect(results[0].points).toBeGreaterThan(results[1].points);
    vi.useRealTimers();
  });

  it("runRace orders by provided progress when given", async () => {
    vi.useFakeTimers();
    const round = {
      id: "r1",
      roundNumber: 1,
      distance: 1200,
      horses,
      status: "pending" as const,
    };
    const progress = { "1": 30, "2": 80, "3": 50 };
    const promise = RaceService.runRace(round as any, progress);
    vi.runAllTimers();
    const results = await promise;

    // Expect position 1 is horse with highest progress (id '2')
    expect(results[0].horse.id).toBe("2");
    expect(results[1].horse.id).toBe("3");
    expect(results[2].horse.id).toBe("1");
    vi.useRealTimers();
  });
});
