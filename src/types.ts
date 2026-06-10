export interface SurvivalSDKConfig {
  tickIntervalSeconds?: number;
  dayLengthMinutes?: number;
  startSeason?: Season;
  language?: 'zh-CN' | 'en-US';
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type WeatherType = 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'heatwave' | 'coldwave' | 'fog';

export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night' | 'midnight';

export interface WeatherState {
  type: WeatherType;
  temperature: number;
  humidity: number;
  windSpeed: number;
  season: Season;
  timeOfDay: TimeOfDay;
  dayNumber: number;
  durationTicks: number;
}

export interface CharacterStats {
  hunger: number;
  thirst: number;
  temperature: number;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  sanity: number;
  isInjured: boolean;
  isPoisoned: boolean;
  injurySeverity: number;
  poisonSeverity: number;
  poisonDurationTicks: number;
}

export type ItemCategory = 'food' | 'water' | 'tool' | 'weapon' | 'material' | 'medicine' | 'clothing';

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  icon?: string;
  stackable: boolean;
  maxStack?: number;
  baseValue: number;
  foodNutrition?: number;
  waterHydration?: number;
  decayRatePerTick?: number;
  maxDurability?: number;
  toolPower?: number;
  weaponDamage?: number;
  medicineHealAmount?: number;
  medicineCuresPoison?: boolean;
  warmthBonus?: number;
  coolingBonus?: number;
  poisonDamagePerTick?: number;
}

export interface InventoryItem {
  itemId: string;
  quantity: number;
  currentDurability?: number;
  currentFreshness?: number;
  createdAtTick: number;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  inputs: { itemId: string; quantity: number }[];
  output: { itemId: string; quantity: number };
  craftTimeTicks: number;
  requiredTools?: string[];
  requiredFacility?: string;
  unlockCondition?: RecipeUnlockCondition;
  unlocked: boolean;
}

export interface RecipeUnlockCondition {
  minSurvivalDays?: number;
  requiredItems?: string[];
  requiredFacilities?: string[];
  customCondition?: () => boolean;
}

export type FacilityCategory = 'shelter' | 'storage' | 'crafting' | 'food' | 'defense' | 'comfort';

export interface FacilityDefinition {
  id: string;
  name: string;
  category: FacilityCategory;
  description: string;
  buildCost: { itemId: string; quantity: number }[];
  buildTimeTicks: number;
  maxDurability: number;
  shelterProtection?: number;
  warmthBonus?: number;
  coolingBonus?: number;
  storageSlots?: number;
  defenseBonus?: number;
  enablesRecipes?: string[];
  foodPreservationRate?: number;
  comfortBonus?: number;
  requiresElectricity?: boolean;
}

export interface PlacedFacility {
  facilityId: string;
  currentDurability: number;
  isActive: boolean;
  placedAtTick: number;
}

export interface CampState {
  facilities: PlacedFacility[];
  storedItems: InventoryItem[];
  safetyScore: number;
  comfortScore: number;
  hasShelter: boolean;
  hasFire: boolean;
  hasWaterSource: boolean;
  hasDefense: boolean;
}

export type EventType =
  | 'animal_attack'
  | 'lost'
  | 'rescue'
  | 'found_supplies'
  | 'illness'
  | 'injury'
  | 'poisoning'
  | 'traveler'
  | 'bandit_raid'
  | 'resource_discovery'
  | 'weather_accident'
  | 'npc_encounter';

export type EventSeverity = 'trivial' | 'minor' | 'moderate' | 'major' | 'critical';

export interface GameEvent {
  id: string;
  type: EventType;
  severity: EventSeverity;
  title: string;
  description: string;
  choices?: EventChoice[];
  effects: EventEffect[];
  weight: number;
  minDay?: number;
  maxDay?: number;
  requiredWeather?: WeatherType[];
  requiredSeason?: Season[];
  probabilityMultiplier?: number;
}

export interface EventChoice {
  id: string;
  label: string;
  successChance?: number;
  requiredItem?: string;
  requiredItemQuantity?: number;
  effects: EventEffect[];
  successEffects?: EventEffect[];
  failureEffects?: EventEffect[];
}

export interface EventEffect {
  type: 'health' | 'hunger' | 'thirst' | 'temperature' | 'sanity' | 'stamina'
    | 'add_item' | 'remove_item' | 'unlock_recipe' | 'add_facility' | 'damage_facility'
    | 'trigger_event' | 'set_flag' | 'modify_safety' | 'days_skipped' | 'poison' | 'injure';
  value: number;
  itemId?: string;
  itemQuantity?: number;
  flagName?: string;
  facilityId?: string;
  message?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  unlocked: boolean;
  unlockedAtDay?: number;
  category: 'survival' | 'crafting' | 'exploration' | 'combat' | 'social' | 'special';
  checkCondition: (stats: AchievementCheckStats) => boolean;
}

export interface AchievementCheckStats {
  survivalDays: number;
  totalItemsCrafted: number;
  totalEventsSurvived: number;
  totalAnimalsDefeated: number;
  totalRecipesUnlocked: number;
  facilitiesBuilt: string[];
  itemsCollected: Record<string, number>;
  longestTimeWithoutEating: number;
  lowestHealthReached: number;
  npcsMet: number;
  flags: Record<string, boolean>;
}

export interface GatherDrop {
  itemId: string;
  minQuantity: number;
  maxQuantity: number;
  chance: number;
  requiredTool?: string;
  bonusWithTool?: number;
}

export interface GatherSpot {
  id: string;
  name: string;
  description: string;
  drops: GatherDrop[];
  staminaCost: number;
  dangerLevel: number;
  cooldownTicks: number;
}

export interface DisplayMessage {
  id: string;
  text: string;
  type: 'info' | 'warning' | 'danger' | 'success' | 'event';
  timestamp: number;
  category: 'status' | 'weather' | 'crafting' | 'event' | 'achievement' | 'camp';
}

export interface SurvivalStats {
  survivalDays: number;
  totalTicks: number;
  totalDeathsAvoided: number;
  itemsCrafted: number;
  recipesUnlocked: number;
  eventsEncountered: number;
  animalsDefeated: number;
  facilitiesBuilt: number;
  itemsGathered: number;
  distanceTraveled: number;
}

export interface EventResult {
  event: GameEvent;
  effectsApplied: EventEffect[];
  choiceMade?: string;
  success?: boolean;
  messages: DisplayMessage[];
}

export interface CraftResult {
  success: boolean;
  outputItem?: InventoryItem;
  consumedItems: { itemId: string; quantity: number }[];
  message: string;
  ticksSpent: number;
}

export interface GatherResult {
  success: boolean;
  itemsGathered: InventoryItem[];
  staminaUsed: number;
  dangerTriggered?: GameEvent;
  messages: DisplayMessage[];
}

export interface BuildResult {
  success: boolean;
  facility?: PlacedFacility;
  consumedItems: { itemId: string; quantity: number }[];
  message: string;
  ticksSpent: number;
}

export interface TickResult {
  tickNumber: number;
  weatherChanged: boolean;
  newWeather?: WeatherState;
  timeAdvanced: boolean;
  dayPassed: boolean;
  newDayNumber?: number;
  statusChanges: Partial<CharacterStats>;
  itemsDecayed: InventoryItem[];
  itemsBroken: InventoryItem[];
  facilitiesDamaged: PlacedFacility[];
  triggeredEvent?: GameEvent;
  messages: DisplayMessage[];
  newAchievements: Achievement[];
}
