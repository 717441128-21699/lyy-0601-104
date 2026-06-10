import { CharacterStats, DisplayMessage, WeatherState, ItemDefinition, InventoryItem } from './types';
import { TextProvider } from './texts';

export class CharacterStatusManager {
  private stats: CharacterStats;
  private textProvider: TextProvider;
  private currentTick: number = 0;

  constructor(textProvider: TextProvider, initialStats?: Partial<CharacterStats>) {
    this.textProvider = textProvider;
    this.stats = {
      hunger: 100,
      thirst: 100,
      temperature: 37,
      health: 100,
      maxHealth: 100,
      stamina: 100,
      maxStamina: 100,
      sanity: 100,
      isInjured: false,
      isPoisoned: false,
      injurySeverity: 0,
      poisonSeverity: 0,
      poisonDurationTicks: 0,
      ...initialStats,
    };
  }

  getStats(): Readonly<CharacterStats> {
    return { ...this.stats };
  }

  getCurrentTick(): number {
    return this.currentTick;
  }

  setHunger(value: number): void {
    this.stats.hunger = Math.max(0, Math.min(100, value));
  }

  setThirst(value: number): void {
    this.stats.thirst = Math.max(0, Math.min(100, value));
  }

  setTemperature(value: number): void {
    this.stats.temperature = Math.max(30, Math.min(45, value));
  }

  setHealth(value: number): void {
    this.stats.health = Math.max(0, Math.min(this.stats.maxHealth, value));
  }

  setStamina(value: number): void {
    this.stats.stamina = Math.max(0, Math.min(this.stats.maxStamina, value));
  }

  setSanity(value: number): void {
    this.stats.sanity = Math.max(0, Math.min(100, value));
  }

  modifyHunger(delta: number): void {
    this.setHunger(this.stats.hunger + delta);
  }

  modifyThirst(delta: number): void {
    this.setThirst(this.stats.thirst + delta);
  }

  modifyTemperature(delta: number): void {
    this.setTemperature(this.stats.temperature + delta);
  }

  modifyHealth(delta: number): void {
    this.setHealth(this.stats.health + delta);
  }

  modifyStamina(delta: number): void {
    this.setStamina(this.stats.stamina + delta);
  }

  modifySanity(delta: number): void {
    this.setSanity(this.stats.sanity + delta);
  }

  injure(severity: number = 1): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    this.stats.isInjured = true;
    this.stats.injurySeverity = Math.min(5, this.stats.injurySeverity + severity);
    this.modifyHealth(-10 * severity);

    messages.push({
      id: `injure-${this.currentTick}`,
      text: this.textProvider.get('status.injured'),
      type: 'danger',
      timestamp: Date.now(),
      category: 'status',
    });

    return messages;
  }

  healInjury(): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    if (this.stats.isInjured) {
      this.stats.isInjured = false;
      this.stats.injurySeverity = 0;
      messages.push({
        id: `heal-injury-${this.currentTick}`,
        text: this.textProvider.get('status.injured.cured'),
        type: 'success',
        timestamp: Date.now(),
        category: 'status',
      });
    }
    return messages;
  }

  poison(severity: number = 1, durationTicks: number = 20): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    this.stats.isPoisoned = true;
    this.stats.poisonSeverity = Math.min(5, this.stats.poisonSeverity + severity);
    this.stats.poisonDurationTicks = Math.max(this.stats.poisonDurationTicks, durationTicks);

    messages.push({
      id: `poison-${this.currentTick}`,
      text: this.textProvider.get('status.poisoned'),
      type: 'danger',
      timestamp: Date.now(),
      category: 'status',
    });

    return messages;
  }

  curePoison(): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    if (this.stats.isPoisoned) {
      this.stats.isPoisoned = false;
      this.stats.poisonSeverity = 0;
      this.stats.poisonDurationTicks = 0;
      messages.push({
        id: `cure-poison-${this.currentTick}`,
        text: this.textProvider.get('status.poisoned.cured'),
        type: 'success',
        timestamp: Date.now(),
        category: 'status',
      });
    }
    return messages;
  }

  consumeFood(item: ItemDefinition, inventoryItem: InventoryItem): DisplayMessage[] {
    const messages: DisplayMessage[] = [];

    if (item.foodNutrition) {
      this.modifyHunger(item.foodNutrition);
    }
    if (item.waterHydration) {
      this.modifyThirst(item.waterHydration);
    }
    if (item.medicineHealAmount) {
      this.modifyHealth(item.medicineHealAmount);
    }
    if (item.medicineCuresPoison && this.stats.isPoisoned) {
      messages.push(...this.curePoison());
    }
    if (item.poisonDamagePerTick && item.poisonDamagePerTick > 0) {
      messages.push(...this.poison(1, 15));
    }
    if (item.warmthBonus) {
      this.modifyTemperature(item.warmthBonus);
    }
    if (item.coolingBonus) {
      this.modifyTemperature(-item.coolingBonus);
    }

    messages.push({
      id: `consume-${this.currentTick}-${item.id}`,
      text: this.textProvider.get('general.item.consumed', { itemName: item.name }),
      type: 'info',
      timestamp: Date.now(),
      category: 'status',
    });

    return messages;
  }

  tick(weather: WeatherState, inShelter: boolean, warmthBonus: number = 0, coolingBonus: number = 0): DisplayMessage[] {
    this.currentTick++;
    const messages: DisplayMessage[] = [];
    const oldStats = { ...this.stats };

    this.modifyHunger(-0.5);
    this.modifyThirst(-0.8);

    if (this.stats.isInjured) {
      this.modifyStamina(-0.5 * this.stats.injurySeverity);
      if (this.currentTick % 5 === 0) {
        this.modifyHealth(-this.stats.injurySeverity);
      }
    }

    if (this.stats.isPoisoned) {
      this.modifyHealth(-this.stats.poisonSeverity * 0.5);
      this.stats.poisonDurationTicks--;
      if (this.stats.poisonDurationTicks <= 0) {
        messages.push(...this.curePoison());
      }
    }

    let targetTemp = weather.temperature;
    if (inShelter) {
      if (weather.temperature < 20) {
        targetTemp = Math.min(20, weather.temperature + 5 + warmthBonus);
      } else if (weather.temperature > 30) {
        targetTemp = Math.max(30, weather.temperature - 5 - coolingBonus);
      }
    } else {
      if (weather.type === 'rain' || weather.type === 'storm') {
        targetTemp -= 3;
      }
      if (weather.type === 'snow') {
        targetTemp -= 5;
      }
    }

    const tempDiff = targetTemp - this.stats.temperature;
    if (Math.abs(tempDiff) > 0.5) {
      this.modifyTemperature(Math.sign(tempDiff) * Math.min(Math.abs(tempDiff), 0.3));
    }

    if (this.stats.temperature < 35) {
      this.modifyHealth(-0.5);
      if (this.stats.temperature < 33) {
        this.modifyHealth(-1);
      }
    } else if (this.stats.temperature > 40) {
      this.modifyHealth(-0.3);
      this.modifyThirst(-0.5);
      if (this.stats.temperature > 42) {
        this.modifyHealth(-0.8);
      }
    }

    if (this.stats.hunger <= 0) {
      this.modifyHealth(-1);
    }
    if (this.stats.thirst <= 0) {
      this.modifyHealth(-1.5);
    }

    if (this.stats.hunger > 60 && this.stats.thirst > 60 && this.stats.health > 50) {
      this.modifyStamina(1);
      this.modifyHealth(0.1);
    }

    if (weather.type === 'storm' && !inShelter) {
      this.modifySanity(-0.5);
    }
    if (weather.timeOfDay === 'night' && !inShelter) {
      this.modifySanity(-0.2);
    }
    if (this.stats.health < 30) {
      this.modifySanity(-0.3);
    }
    if (this.stats.sanity < 30) {
      this.modifyHunger(-0.3);
      this.modifyThirst(-0.3);
    }

    messages.push(...this.checkStatusWarnings(oldStats));

    return messages;
  }

  private checkStatusWarnings(oldStats: CharacterStats): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    const now = Date.now();

    const createWarning = (id: string, key: string, type: DisplayMessage['type']) => ({
      id: `${id}-${this.currentTick}`,
      text: this.textProvider.get(key),
      type,
      timestamp: now,
      category: 'status' as const,
    });

    if (oldStats.hunger > 30 && this.stats.hunger <= 30 && this.stats.hunger > 10) {
      messages.push(createWarning('hunger-low', 'status.hunger.low', 'warning'));
    }
    if (oldStats.hunger > 10 && this.stats.hunger <= 10) {
      messages.push(createWarning('hunger-critical', 'status.hunger.critical', 'danger'));
    }

    if (oldStats.thirst > 30 && this.stats.thirst <= 30 && this.stats.thirst > 10) {
      messages.push(createWarning('thirst-low', 'status.thirst.low', 'warning'));
    }
    if (oldStats.thirst > 10 && this.stats.thirst <= 10) {
      messages.push(createWarning('thirst-critical', 'status.thirst.critical', 'danger'));
    }

    if (oldStats.temperature > 35 && this.stats.temperature <= 35 && this.stats.temperature > 33) {
      messages.push(createWarning('temp-cold', 'status.temperature.cold', 'warning'));
    }
    if (oldStats.temperature > 33 && this.stats.temperature <= 33) {
      messages.push(createWarning('temp-freezing', 'status.temperature.freezing', 'danger'));
    }
    if (oldStats.temperature < 40 && this.stats.temperature >= 40 && this.stats.temperature < 42) {
      messages.push(createWarning('temp-hot', 'status.temperature.hot', 'warning'));
    }
    if (oldStats.temperature < 42 && this.stats.temperature >= 42) {
      messages.push(createWarning('temp-heatstroke', 'status.temperature.heatstroke', 'danger'));
    }

    if (oldStats.health > 30 && this.stats.health <= 30 && this.stats.health > 10) {
      messages.push(createWarning('health-low', 'status.health.low', 'warning'));
    }
    if (oldStats.health > 10 && this.stats.health <= 10) {
      messages.push(createWarning('health-critical', 'status.health.critical', 'danger'));
    }

    if (oldStats.sanity > 30 && this.stats.sanity <= 30) {
      messages.push(createWarning('sanity-low', 'status.sanity.low', 'warning'));
    }

    if (oldStats.stamina > 20 && this.stats.stamina <= 20) {
      messages.push(createWarning('stamina-low', 'status.stamina.low', 'warning'));
    }

    return messages;
  }

  isDead(): boolean {
    return this.stats.health <= 0;
  }

  rest(ticks: number = 5): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    this.modifyStamina(5 * ticks);
    this.modifyHealth(0.5 * ticks);
    this.modifyHunger(-0.3 * ticks);
    this.modifyThirst(-0.5 * ticks);

    if (this.stats.stamina >= this.stats.maxStamina * 0.9) {
      messages.push({
        id: `rest-${this.currentTick}`,
        text: this.textProvider.get('status.stamina.recovered'),
        type: 'success',
        timestamp: Date.now(),
        category: 'status',
      });
    }

    return messages;
  }

  reset(): void {
    this.stats = {
      hunger: 100,
      thirst: 100,
      temperature: 37,
      health: 100,
      maxHealth: 100,
      stamina: 100,
      maxStamina: 100,
      sanity: 100,
      isInjured: false,
      isPoisoned: false,
      injurySeverity: 0,
      poisonSeverity: 0,
      poisonDurationTicks: 0,
    };
    this.currentTick = 0;
  }
}
