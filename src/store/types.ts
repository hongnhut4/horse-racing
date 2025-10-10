// src/store/types.ts
import type { Store } from "vuex";
import type {
  GameState,
  GameStatus,
  Horse,
  RaceResult,
  RaceRound,
  RaceSchedule,
} from "@/types";

export interface RootState {
  game: GameState;
}

export interface GameMutations {
  SET_HORSES: (horses: Horse[]) => void;
  SET_SCHEDULE: (schedule: RaceSchedule) => void;
  SET_CURRENT_ROUND: (round: RaceRound | null) => void;
  SET_GAME_STATUS: (status: GameStatus) => void;
  ADD_RACE_RESULT: (result: RaceResult) => void;
  RESET_GAME: () => void;
}

export interface GameActions {
  generateHorses: (count: number) => Promise<void>;
  generateSchedule: () => Promise<void>;
  startRace: () => Promise<void>;
  pauseRace: () => void;
  resumeRace: () => void;
  resetGame: () => void;
}

export type GameStore = Store<RootState> & {
  commit<K extends keyof GameMutations>(
    key: K,
    payload: Parameters<GameMutations[K]>[1],
  ): ReturnType<GameMutations[K]>;
  dispatch<K extends keyof GameActions>(
    key: K,
    payload?: Parameters<GameActions[K]>[1],
  ): ReturnType<GameActions[K]>;
};
