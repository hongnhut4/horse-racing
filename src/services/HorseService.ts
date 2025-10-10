import type { Horse, HorseColor } from "@/types";

export class HorseService {
  private static readonly HORSE_NAMES = [
    "Thunder",
    "Lightning",
    "Storm",
    "Blaze",
    "Spirit",
    "Shadow",
    "Phoenix",
    "Dragon",
    "Falcon",
    "Eagle",
    "Tiger",
    "Lion",
    "Wolf",
    "Bear",
    "Fox",
    "Arrow",
    "Blade",
    "Sword",
    "Shield",
    "Crown",
  ];

  private static readonly HORSE_COLORS: HorseColor[] = [
    "red",
    "blue",
    "green",
    "yellow",
    "purple",
    "pink",
    "indigo",
    "orange",
    "teal",
    "cyan",
    "lime",
    "amber",
    "emerald",
    "rose",
    "violet",
    "sky",
    "stone",
    "neutral",
    "zinc",
    "slate",
  ];

  static generateHorses(count: number): Horse[] {
    if (count < 1 || count > 20) {
      throw new Error("Horse count must be between 1 and 20");
    }

    const horses: Horse[] = [];
    const usedColors = new Set<HorseColor>();

    for (let i = 0; i < count; i++) {
      const name = this.getRandomName();
      const color = this.getUniqueColor(usedColors);
      const condition = this.generateCondition();

      horses.push({
        id: `horse-${i + 1}`,
        name,
        color,
        condition,
        speed: this.calculateSpeed(condition),
      });
    }

    return horses;
  }

  private static getRandomName(): string {
    const randomIndex = Math.floor(Math.random() * this.HORSE_NAMES.length);
    return this.HORSE_NAMES[randomIndex];
  }

  private static getUniqueColor(usedColors: Set<HorseColor>): HorseColor {
    const availableColors = this.HORSE_COLORS.filter(
      (color) => !usedColors.has(color),
    );
    if (availableColors.length === 0) {
      throw new Error("No more unique colors available");
    }

    const randomIndex = Math.floor(Math.random() * availableColors.length);
    const selectedColor = availableColors[randomIndex];
    usedColors.add(selectedColor);
    return selectedColor;
  }

  private static generateCondition(): number {
    return Math.floor(Math.random() * 100) + 1;
  }

  private static calculateSpeed(condition: number): number {
    // Speed calculation based on condition (1-100)
    // Higher condition = faster speed
    return (condition / 100) * 10 + 1; // Speed range: 1-11
  }
}
