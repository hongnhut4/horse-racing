export interface Horse {
  id: string;
  name: string;
  color: HorseColor;
  condition: number; // 1-100
  speed?: number; // calculated from condition
}

export type HorseColor =
  | "red"
  | "blue"
  | "green"
  | "yellow"
  | "purple"
  | "pink"
  | "indigo"
  | "orange"
  | "teal"
  | "cyan"
  | "lime"
  | "amber"
  | "emerald"
  | "rose"
  | "violet"
  | "sky"
  | "stone"
  | "neutral"
  | "zinc"
  | "slate";

export interface RaceRound {
  id: string;
  roundNumber: number;
  distance: number; // meters
  horses: Horse[];
  startTime?: Date;
  endTime?: Date;
  status: RaceStatus;
  results?: RaceResult[];
}

export type RaceStatus = "pending" | "running" | "completed" | "paused";

export interface RaceResult {
  position: number;
  horse: Horse;
  finishTime: Date;
  duration: number;
  points: number;
}

export interface HorseScore {
  horse: Horse;
  totalPoints: number;
  wins: number;
  averagePosition: number;
}

export interface RaceSchedule {
  id: string;
  rounds: RaceRound[];
  createdAt: Date;
  status: ScheduleStatus;
}

export type ScheduleStatus = "draft" | "generated" | "running" | "completed";

export interface GameState {
  horses: Horse[];
  schedule: RaceSchedule | null;
  currentRound: RaceRound | null;
  gameStatus: GameStatus;
  raceResults: RaceResult[];
  currentRoundIndex: number;
  programHorses: Horse[];
  horseScores: HorseScore[];
  showResultModal: boolean;
  currentModalResults: RaceResult[];
  raceInterval: number | null;
}

export type GameStatus =
  | "idle"
  | "generating"
  | "racing"
  | "paused"
  | "completed";

export interface AnimationState {
  isAnimating: boolean;
  progress: number;
  duration: number;
}
