import { describe, it, expect, vi, beforeEach } from "vitest";
import gameModule from "../../store/modules/game";
import { HorseService } from "../../services/HorseService";
import { RaceService } from "../../services/RaceService";

vi.mock("../../services/HorseService", () => ({
  HorseService: {
    generateHorses: vi.fn(() => [
      { id: "1", name: "A", color: "red", condition: 90 },
      { id: "2", name: "B", color: "blue", condition: 80 },
    ]),
  },
}));

vi.mock("../../services/RaceService", () => ({
  RaceService: {
    generateSchedule: vi.fn((horses: any[], roundCount = 6) => ({
      id: "s1",
      createdAt: new Date(),
      status: "generated",
      rounds: Array.from({ length: roundCount }).map((_, i) => ({
        id: `r${i + 1}`,
        roundNumber: i + 1,
        distance: 1200 + i * 200,
        horses,
        status: "pending",
        results: [],
      })),
    })),
    selectRandomHorses: vi.fn((horses: any[], count: number) =>
      horses.slice(0, count),
    ),
  },
}));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function makeCtx(overrides: any = {}) {
  const state = structuredClone((gameModule as any).state);
  const committed: any[] = [];
  const ctx = {
    state,
    commit: (type: string, payload?: any) => committed.push([type, payload]),
  };
  return { ctx: ctx as any, committed, state };
}

describe("game vuex module", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generateGame sets horses, schedule and status transitions", async () => {
    const { ctx, committed } = makeCtx();
    await (gameModule as any).actions.generateGame(ctx, {
      horseCount: 10,
      roundCount: 3,
    });
    const types = committed.map((c) => c[0]);
    expect(types).toContain("SET_HORSES");
    expect(types).toContain("SET_SCHEDULE");
    expect(
      types.filter((t) => t === "SET_GAME_STATUS").length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("startRace sets status racing and current round", async () => {
    const { ctx, committed, state } = makeCtx();
    // prepare schedule
    state.horses = HorseService.generateHorses(2) as any;
    state.schedule = RaceService.generateSchedule(state.horses, 2) as any;
    await (gameModule as any).actions.startRace(ctx);
    const types = committed.map((c) => c[0]);
    expect(types).toContain("SET_GAME_STATUS");
    expect(types).toContain("SET_CURRENT_ROUND");
    expect(types).toContain("SET_CURRENT_ROUND_INDEX");
  });

  it("resetGame clears state and related flags", () => {
    const { ctx, committed, state } = makeCtx();
    state.horses = [{ id: "1" }] as any;
    state.currentRoundIndex = 3;
    (gameModule as any).actions.resetGame(ctx);
    const types = committed.map((c) => c[0]);
    expect(types).toContain("RESET_GAME");
    expect(types).toContain("RESET_HORSE_SCORES");
    expect(types).toContain("SET_CURRENT_ROUND_INDEX");
    expect(types).toContain("SET_SHOW_RESULT_MODAL");
  });
});
