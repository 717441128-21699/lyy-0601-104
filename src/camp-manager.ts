import {
  FacilityDefinition,
  PlacedFacility,
  BuildResult,
  CampState,
  DisplayMessage,
  WeatherState,
} from './types';
import { TextProvider } from './texts';
import { ResourceManager } from './resource-manager';

export class CampManager {
  private facilityDefinitions: Map<string, FacilityDefinition> = new Map();
  private facilities: PlacedFacility[] = [];
  private textProvider: TextProvider;
  private resourceManager: ResourceManager;
  private currentTick: number = 0;
  private facilitiesBuiltCount: number = 0;
  private flags: Record<string, boolean> = {};

  constructor(textProvider: TextProvider, resourceManager: ResourceManager) {
    this.textProvider = textProvider;
    this.resourceManager = resourceManager;
  }

  getFlags(): Record<string, boolean> {
    return { ...this.flags };
  }

  setFlag(name: string, value: boolean): void {
    this.flags[name] = value;
  }

  getFacilitiesBuiltCount(): number {
    return this.facilitiesBuiltCount;
  }

  getBuiltFacilityIds(): string[] {
    return this.facilities.map((f) => f.facilityId);
  }

  registerFacilityDefinition(definition: FacilityDefinition): void {
    if (this.facilityDefinitions.has(definition.id)) {
      throw new Error(`Facility with id "${definition.id}" already registered.`);
    }
    this.facilityDefinitions.set(definition.id, { ...definition });
  }

  registerFacilityDefinitions(definitions: FacilityDefinition[]): void {
    definitions.forEach((d) => this.registerFacilityDefinition(d));
  }

  getFacilityDefinition(id: string): FacilityDefinition | undefined {
    return this.facilityDefinitions.get(id);
  }

  getAllFacilityDefinitions(): FacilityDefinition[] {
    return Array.from(this.facilityDefinitions.values());
  }

  getPlacedFacilities(): Readonly<PlacedFacility[]> {
    return [...this.facilities];
  }

  getCampState(): CampState {
    let shelterProtection = 0;
    let totalWarmth = 0;
    let totalCooling = 0;
    let storageSlots = 0;
    let defenseBonus = 0;
    let comfort = 0;
    let preservation = 1;
    let hasShelter = false;
    let hasFire = false;
    let hasWaterSource = false;
    let hasDefense = false;

    for (const placed of this.facilities) {
      const def = this.facilityDefinitions.get(placed.facilityId);
      if (!def) continue;

      const durabilityRatio = placed.currentDurability / def.maxDurability;
      const effectiveness = Math.max(0, durabilityRatio);

      if (def.shelterProtection) {
        shelterProtection += def.shelterProtection * effectiveness;
        if (placed.isActive && effectiveness > 0.3) {
          hasShelter = true;
        }
      }
      if (def.warmthBonus) {
        totalWarmth += def.warmthBonus * effectiveness;
        if (def.id.includes('fire') || def.id.includes('campfire') || def.id.includes('heater')) {
          if (placed.isActive) hasFire = true;
        }
      }
      if (def.coolingBonus) {
        totalCooling += def.coolingBonus * effectiveness;
      }
      if (def.storageSlots) {
        storageSlots += def.storageSlots * effectiveness;
      }
      if (def.defenseBonus) {
        defenseBonus += def.defenseBonus * effectiveness;
        if (placed.isActive && effectiveness > 0.3) {
          hasDefense = true;
        }
      }
      if (def.comfortBonus) {
        comfort += def.comfortBonus * effectiveness;
      }
      if (def.foodPreservationRate) {
        preservation *= def.foodPreservationRate;
      }
      if (
        placed.isActive &&
        (def.id.includes('water') || def.id.includes('well') || def.category === 'food')
      ) {
        if (effectiveness > 0.3) {
          hasWaterSource = true;
        }
      }
    }

    const safetyScore = Math.min(
      100,
      Math.round(
        shelterProtection * 3 +
          defenseBonus * 4 +
          (hasShelter ? 15 : 0) +
          (hasFire ? 5 : 0) +
          (hasDefense ? 15 : 0)
      )
    );

    const comfortScore = Math.min(
      100,
      Math.round(
        comfort +
          (hasShelter ? 15 : 0) +
          (hasFire ? 10 : 0) +
          (hasWaterSource ? 10 : 0) +
          storageSlots * 0.5
      )
    );

    return {
      facilities: [...this.facilities],
      storedItems: [...this.resourceManager.getInventory()],
      safetyScore,
      comfortScore,
      hasShelter,
      hasFire,
      hasWaterSource,
      hasDefense,
    };
  }

  getWarmthBonus(): number {
    let bonus = 0;
    for (const placed of this.facilities) {
      if (!placed.isActive) continue;
      const def = this.facilityDefinitions.get(placed.facilityId);
      if (def && def.warmthBonus) {
        const ratio = placed.currentDurability / def.maxDurability;
        bonus += def.warmthBonus * Math.max(0, ratio);
      }
    }
    return bonus;
  }

  getCoolingBonus(): number {
    let bonus = 0;
    for (const placed of this.facilities) {
      if (!placed.isActive) continue;
      const def = this.facilityDefinitions.get(placed.facilityId);
      if (def && def.coolingBonus) {
        const ratio = placed.currentDurability / def.maxDurability;
        bonus += def.coolingBonus * Math.max(0, ratio);
      }
    }
    return bonus;
  }

  getFoodPreservationRate(): number {
    let rate = 1;
    for (const placed of this.facilities) {
      const def = this.facilityDefinitions.get(placed.facilityId);
      if (def && def.foodPreservationRate) {
        const ratio = placed.currentDurability / def.maxDurability;
        rate *= 1 - (1 - def.foodPreservationRate) * Math.max(0, ratio);
      }
    }
    return Math.max(0.1, rate);
  }

  isInShelter(): boolean {
    const state = this.getCampState();
    return state.hasShelter;
  }

  evaluateSafety(): {
    score: number;
    level: 'safe' | 'moderate' | 'dangerous';
    message: string;
  } {
    const state = this.getCampState();
    const score = state.safetyScore;
    let level: 'safe' | 'moderate' | 'dangerous';
    let messageKey: string;

    if (score >= 70) {
      level = 'safe';
      messageKey = 'camp.safety.high';
    } else if (score >= 35) {
      level = 'moderate';
      messageKey = 'camp.safety.medium';
    } else {
      level = 'dangerous';
      messageKey = 'camp.safety.low';
    }

    if (!state.hasShelter) {
      return {
        score: 0,
        level: 'dangerous',
        message: this.textProvider.get('camp.shelter.none'),
      };
    }

    return {
      score,
      level,
      message: this.textProvider.get(messageKey),
    };
  }

  canBuild(facilityId: string): { canBuild: boolean; reason?: string } {
    const def = this.facilityDefinitions.get(facilityId);
    if (!def) {
      return { canBuild: false, reason: 'Unknown facility.' };
    }

    if (!this.resourceManager.hasItems(def.buildCost)) {
      return {
        canBuild: false,
        reason: this.textProvider.get('camp.build.fail.materials'),
      };
    }

    return { canBuild: true };
  }

  build(facilityId: string): BuildResult {
    const def = this.facilityDefinitions.get(facilityId);
    if (!def) {
      return {
        success: false,
        consumedItems: [],
        message: 'Unknown facility.',
        ticksSpent: 0,
      };
    }

    const check = this.canBuild(facilityId);
    if (!check.canBuild) {
      return {
        success: false,
        consumedItems: [],
        message: check.reason || 'Cannot build.',
        ticksSpent: 0,
      };
    }

    const consumed = [...def.buildCost];
    this.resourceManager.consumeItems(def.buildCost);

    const placed: PlacedFacility = {
      facilityId,
      currentDurability: def.maxDurability,
      isActive: true,
      placedAtTick: this.currentTick,
    };
    this.facilities.push(placed);
    this.facilitiesBuiltCount++;

    return {
      success: true,
      facility: { ...placed },
      consumedItems: consumed,
      message: this.textProvider.get('camp.build.success', { facilityName: def.name }),
      ticksSpent: def.buildTimeTicks,
    };
  }

  repairFacility(index: number, itemId: string, quantity: number = 1): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    const placed = this.facilities[index];
    if (!placed) return messages;

    const def = this.facilityDefinitions.get(placed.facilityId);
    if (!def) return messages;

    if (!this.resourceManager.hasItems([{ itemId, quantity }])) {
      return messages;
    }

    this.resourceManager.consumeItems([{ itemId, quantity }]);
    const repairAmount = def.maxDurability * 0.25;
    placed.currentDurability = Math.min(def.maxDurability, placed.currentDurability + repairAmount);

    messages.push({
      id: `repair-${this.currentTick}-${index}`,
      text: this.textProvider.get('camp.facility.repaired', { facilityName: def.name }),
      type: 'success',
      timestamp: Date.now(),
      category: 'camp',
    });

    return messages;
  }

  damageFacility(index: number, damage: number): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    const placed = this.facilities[index];
    if (!placed) return messages;

    const def = this.facilityDefinitions.get(placed.facilityId);
    if (!def) return messages;

    const before = placed.currentDurability;
    placed.currentDurability = Math.max(0, placed.currentDurability - damage);

    if (placed.currentDurability < before) {
      messages.push({
        id: `damage-facility-${this.currentTick}-${index}`,
        text: this.textProvider.get('camp.facility.damaged', { facilityName: def.name }),
        type: 'warning',
        timestamp: Date.now(),
        category: 'camp',
      });
    }

    if (placed.currentDurability <= 0) {
      messages.push({
        id: `destroy-facility-${this.currentTick}-${index}`,
        text: this.textProvider.get('camp.facility.destroyed', { facilityName: def.name }),
        type: 'danger',
        timestamp: Date.now(),
        category: 'camp',
      });
      this.facilities.splice(index, 1);
    }

    return messages;
  }

  toggleFacility(index: number): boolean {
    if (index < 0 || index >= this.facilities.length) return false;
    this.facilities[index].isActive = !this.facilities[index].isActive;
    return this.facilities[index].isActive;
  }

  tick(weather: WeatherState): {
    damaged: PlacedFacility[];
    messages: DisplayMessage[];
  } {
    this.currentTick++;
    const damaged: PlacedFacility[] = [];
    const messages: DisplayMessage[] = [];

    for (let i = this.facilities.length - 1; i >= 0; i--) {
      const placed = this.facilities[i];
      const def = this.facilityDefinitions.get(placed.facilityId);
      if (!def) continue;

      let damage = 0;
      if (weather.type === 'storm') damage += 0.5;
      if (weather.type === 'snow') damage += 0.1;
      if (weather.type === 'heatwave') damage += 0.1;
      if (weather.windSpeed > 20) damage += (weather.windSpeed - 20) * 0.02;

      damage += 0.02;

      if (damage > 0) {
        const before = placed.currentDurability;
        placed.currentDurability = Math.max(0, placed.currentDurability - damage);

        if (placed.currentDurability < before * 0.8 && before >= def.maxDurability * 0.8) {
          messages.push({
            id: `facility-damage-${this.currentTick}-${i}`,
            text: this.textProvider.get('camp.facility.damaged', { facilityName: def.name }),
            type: 'warning',
            timestamp: Date.now(),
            category: 'camp',
          });
        }

        if (placed.currentDurability <= 0) {
          damaged.push({ ...placed });
          messages.push({
            id: `facility-destroy-${this.currentTick}-${i}`,
            text: this.textProvider.get('camp.facility.destroyed', { facilityName: def.name }),
            type: 'danger',
            timestamp: Date.now(),
            category: 'camp',
          });
          this.facilities.splice(i, 1);
        }
      }
    }

    return { damaged, messages };
  }

  reset(): void {
    this.facilities = [];
    this.currentTick = 0;
    this.facilitiesBuiltCount = 0;
    this.flags = {};
  }
}
