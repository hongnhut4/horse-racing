import type {
  GameState,
  GameStatus,
  Horse,
  RaceSchedule,
  RaceRound,
  RaceResult,
} from "@/types";
import { HorseService } from "@/services/HorseService";
import { RaceService } from "@/services/RaceService";
import type { ActionContext } from "vuex";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface GameActionContext extends ActionContext<GameState, any> {}

const state: GameState = {
  horses: [],
  schedule: null,
  currentRound: null,
  gameStatus: "idle",
  raceResults: [],
  currentRoundIndex: -1,
  programHorses: [],
  horseScores: [],
  showResultModal: false,
  currentModalResults: [],
  raceInterval: null,
};

const mutations = {
  SET_HORSES(state: GameState, horses: Horse[]) {
    state.horses = horses;
  },
  SET_SCHEDULE(state: GameState, schedule: RaceSchedule) {
    state.schedule = schedule;
  },
  SET_CURRENT_ROUND(state: GameState, round: RaceRound | null) {
    state.currentRound = round;
  },
  SET_GAME_STATUS(state: GameState, status: GameStatus) {
    state.gameStatus = status;
  },
  ADD_RACE_RESULT(state: GameState, result: RaceResult) {
    state.raceResults.push(result);
  },
  RESET_GAME(state: GameState) {
    state.horses = [];
    state.schedule = null;
    state.currentRound = null;
    state.gameStatus = "idle";
    state.raceResults = [];
  },
  SET_PROGRAM_HORSES(state: GameState, horses: Horse[]) {
    state.programHorses = horses;
  },
  SET_CURRENT_ROUND_INDEX(state: GameState, idx: number) {
    state.currentRoundIndex = idx;
  },
  SET_ROUND_RESULTS(
    state: GameState,
    payload: { roundId: string; results: RaceResult[] },
  ) {
    const round = state.schedule?.rounds.find((r) => r.id === payload.roundId);
    if (round) {
      round.results = payload.results;
    }
  },
  UPDATE_HORSE_SCORES(state: GameState, results: RaceResult[]) {
    results.forEach((result) => {
      const existingScore = state.horseScores.find(
        (s) => s.horse.id === result.horse.id,
      );
      if (existingScore) {
        existingScore.totalPoints += result.points;
        existingScore.wins += result.position === 1 ? 1 : 0;
        existingScore.averagePosition =
          (existingScore.averagePosition + result.position) / 2;
      } else {
        state.horseScores.push({
          horse: result.horse,
          totalPoints: result.points,
          wins: result.position === 1 ? 1 : 0,
          averagePosition: result.position,
        });
      }
    });
  },
  SET_SHOW_RESULT_MODAL(state: GameState, show: boolean) {
    state.showResultModal = show;
  },
  SET_CURRENT_RESULTS(state: GameState, results: RaceResult[]) {
    state.currentModalResults = results;
  },
  RESET_HORSE_SCORES(state: GameState) {
    state.horseScores = [];
  },
  SET_RACE_INTERVAL(state: GameState, interval: number | null) {
    state.raceInterval = interval;
  },
};

const actions = {
  async generateGame(
    { commit }: GameActionContext,
    payload: { horseCount: number; roundCount: number },
  ) {
    const { horseCount, roundCount } = payload;
    commit("SET_GAME_STATUS", "generating");
    const horses = HorseService.generateHorses(
      Math.max(1, Math.min(horseCount, 20)),
    );
    commit("SET_HORSES", horses);
    const schedule = RaceService.generateSchedule(
      horses,
      Math.max(1, roundCount),
      1200,
      200,
      10,
    );
    commit("SET_SCHEDULE", schedule);
    commit("SET_GAME_STATUS", "idle");
  },

  async generateHorses({ commit }: GameActionContext, count: number) {
    try {
      commit("SET_GAME_STATUS", "generating");
      const horses = HorseService.generateHorses(count);
      commit("SET_HORSES", horses);
      commit("SET_GAME_STATUS", "idle");
    } catch (error) {
      console.error("Error generating horses:", error);
      commit("SET_GAME_STATUS", "idle");
      throw error;
    }
  },

  async generateSchedule({ commit, state }: GameActionContext) {
    try {
      commit("SET_GAME_STATUS", "generating");
      const schedule = RaceService.generateSchedule(state.horses);
      commit("SET_SCHEDULE", schedule);
      commit("SET_GAME_STATUS", "idle");
    } catch (error) {
      console.error("Error generating schedule:", error);
      commit("SET_GAME_STATUS", "idle");
      throw error;
    }
  },

  resetGame({ commit }: GameActionContext) {
    if (state.raceInterval) {
      clearInterval(state.raceInterval);
      commit("SET_RACE_INTERVAL", null);
    }

    commit("RESET_GAME");
    commit("RESET_HORSE_SCORES");
    commit("SET_CURRENT_ROUND_INDEX", -1);
    commit("SET_PROGRAM_HORSES", []);
    commit("SET_SHOW_RESULT_MODAL", false);
    commit("SET_CURRENT_RESULTS", []);
  },

  async generateProgram({ commit, state }: GameActionContext) {
    commit("SET_GAME_STATUS", "generating");

    commit("RESET_HORSE_SCORES");

    const pool = state.horses.length
      ? state.horses
      : HorseService.generateHorses(20);
    if (!state.horses.length) commit("SET_HORSES", pool);

    const roster = RaceService.selectRandomHorses(pool, 10);
    commit("SET_PROGRAM_HORSES", roster);

    const distances = [1200, 1400, 1600, 1800, 2000, 2200];
    const rounds = distances.map((d, i) => ({
      id: `round-${i + 1}`,
      roundNumber: i + 1,
      distance: d,
      horses: roster,
      status: "pending",
      results: [],
    }));
    commit("SET_SCHEDULE", {
      id: `schedule-${Date.now()}`,
      rounds,
      createdAt: new Date(),
      status: "generated",
    });
    commit("SET_CURRENT_ROUND_INDEX", -1);
    commit("SET_CURRENT_ROUND", null);
    commit("SET_GAME_STATUS", "idle");
  },

  async startRace({ commit, state }: GameActionContext) {
    if (!state.schedule) return;

    commit("SET_GAME_STATUS", "racing");

    // Bắt đầu round đầu tiên
    const firstRound = state.schedule.rounds[0];
    commit("SET_CURRENT_ROUND_INDEX", 0);
    commit("SET_CURRENT_ROUND", firstRound);
  },

  pauseRace({ commit }: GameActionContext) {
    commit("SET_GAME_STATUS", "paused");
  },

  resumeRace({ commit }: GameActionContext) {
    commit("SET_GAME_STATUS", "racing");
  },

  async completeRound({ commit, state }: GameActionContext) {
    if (!state.schedule) return;

    const nextRoundIndex = state.currentRoundIndex + 1;

    if (nextRoundIndex >= state.schedule.rounds.length) {
      commit("SET_CURRENT_ROUND", null);
      commit("SET_CURRENT_ROUND_INDEX", -1);
      commit("SET_GAME_STATUS", "completed");
      return;
    }

    const nextRound = state.schedule.rounds[nextRoundIndex];
    commit("SET_CURRENT_ROUND_INDEX", nextRoundIndex);
    commit("SET_CURRENT_ROUND", nextRound);
  },
};

const getters = {
  horses: (state: GameState) => state.horses,
  schedule: (state: GameState) => state.schedule,
  currentRound: (state: GameState) => state.currentRound,
  gameStatus: (state: GameState) => state.gameStatus,
  raceResults: (state: GameState) => state.raceResults,
  currentRoundIndex: (state: GameState) => state.currentRoundIndex,
  programHorses: (state: GameState) => state.programHorses,
  showResultModal: (state: GameState) => state.showResultModal,
  currentModalResults: (state: GameState) => state.currentModalResults,

  horseScores: (state: GameState) => state.horseScores,

  topHorses: (state: GameState) => {
    return [...state.horseScores]
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, 3);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
