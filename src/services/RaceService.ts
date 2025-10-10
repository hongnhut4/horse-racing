// src/services/RaceService.ts
import type { RaceRound, RaceSchedule, Horse, RaceResult } from "@/types";

export class RaceService {
  private static readonly ROUND_DISTANCES = [
    1200, 1400, 1600, 1800, 2000, 2200,
  ];

  static generateSchedule(
    horses: Horse[],
    roundCount = 6,
    base = 1200,
    step = 200,
    horsesPerRound = 10,
  ): RaceSchedule {
    if (horses.length < 1) throw new Error("Need horses to generate schedule");
    const perRound = Math.min(horsesPerRound, horses.length);
    const rounds: RaceRound[] = Array.from({ length: roundCount }).map(
      (_, i) => ({
        id: `round-${i + 1}`,
        roundNumber: i + 1,
        distance: base + i * step,
        horses: this.selectRandomHorses(horses, perRound),
        status: "pending",
      }),
    );
    return {
      id: `schedule-${Date.now()}`,
      rounds,
      createdAt: new Date(),
      status: "generated",
    };
  }

  static selectRandomHorses(horses: Horse[], count: number): Horse[] {
    const shuffled = [...horses].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  static async runRace(
    round: RaceRound,
    horseProgress?: Record<string, number>,
  ): Promise<RaceResult[]> {
    return new Promise((resolve) => {
      const results: RaceResult[] = [];
      const startTime = new Date();

      if (horseProgress) {
        const sortedHorses = round.horses
          .map((horse) => ({
            horse,
            progress: horseProgress[horse.id] || 0,
          }))
          .sort((a, b) => b.progress - a.progress);

        sortedHorses.forEach((item, index) => {
          const duration = this.calculateRaceDuration(
            item.horse,
            round.distance,
          );
          const finishTime = new Date(startTime.getTime() + duration);

          results.push({
            position: index + 1,
            horse: item.horse,
            finishTime,
            duration,
            points: this.getPointsForPosition(index + 1),
          });
        });
      } else {
        round.horses.forEach((horse) => {
          const duration = this.calculateRaceDuration(horse, round.distance);
          const finishTime = new Date(startTime.getTime() + duration);

          results.push({
            position: 0,
            horse,
            finishTime,
            duration,
            points: 0,
          });
        });

        results.sort((a, b) => a.finishTime.getTime() - b.finishTime.getTime());
        results.forEach((result, index) => {
          result.position = index + 1;
          result.points = this.getPointsForPosition(index + 1);
        });
      }

      const raceDuration = Math.random() * 2000 + 3000;
      setTimeout(() => resolve(results), raceDuration);
    });
  }

  private static calculateRaceDuration(horse: Horse, distance: number): number {
    const baseDuration = distance * 2; // 2ms per meter
    const randomFactor = Math.random() * 1000; // 0-1 second random
    const conditionModifier = (100 - horse.condition) * 10; // Slower horses take longer

    return baseDuration + randomFactor + conditionModifier;
  }

  private static getPointsForPosition(position: number): number {
    const pointsTable = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]; // F1 points system
    return pointsTable[position - 1] || 0;
  }
}
