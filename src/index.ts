import {
  SurvivalSDKConfig,
  CharacterStats,
  WeatherState,
  ItemDefinition,
  InventoryItem,
  Recipe,
  FacilityDefinition,
  PlacedFacility,
  GameEvent,
  Achievement,
  GatherSpot,
  DisplayMessage,
  TickResult,
  CraftResult,
  GatherResult,
  BuildResult,
  EventResult,
  CampState,
  SurvivalStats,
  ItemCategory,
} from './types';
import { TextProvider } from './texts';
import { CharacterStatusManager } from './character-status';
import { ResourceManager } from './resource-manager';
import { WeatherSystem } from './weather-system';
import { CraftingSystem } from './crafting-system';
import { CampManager } from './camp-manager';
import { EventSystem } from './event-system';
import { AchievementTracker } from './achievement-tracker';

export * from './types';
export { TextProvider } from './texts';
export { CharacterStatusManager } from './character-status';
export { ResourceManager } from './resource-manager';
export { WeatherSystem } from './weather-system';
export { CraftingSystem } from './crafting-system';
export { CampManager } from './camp-manager';
export { EventSystem } from './event-system';
export { AchievementTracker } from './achievement-tracker';

const DEFAULT_ITEMS: ItemDefinition[] = [
  { id: 'wood', name: '木材', category: 'material', description: '基础建材，可用于建造和生火', stackable: true, maxStack: 99, baseValue: 1 },
  { id: 'stone', name: '石头', category: 'material', description: '坚硬的石头，用于建造和制作工具', stackable: true, maxStack: 99, baseValue: 2 },
  { id: 'scrap_metal', name: '废金属', category: 'material', description: '可回收的金属碎片', stackable: true, maxStack: 99, baseValue: 3 },
  { id: 'cloth', name: '布料', category: 'material', description: '布料，用于制作衣物和绷带', stackable: true, maxStack: 99, baseValue: 2 },
  { id: 'rope', name: '绳子', category: 'material', description: '结实的绳子', stackable: true, maxStack: 99, baseValue: 3 },

  { id: 'berry', name: '野果', category: 'food', description: '野生浆果，可以充饥', stackable: true, maxStack: 50, baseValue: 1, foodNutrition: 8, waterHydration: 3, decayRatePerTick: 0.8 },
  { id: 'mushroom', name: '蘑菇', category: 'food', description: '野生蘑菇，小心有毒', stackable: true, maxStack: 50, baseValue: 2, foodNutrition: 10, decayRatePerTick: 0.6, poisonDamagePerTick: 0.05 },
  { id: 'meat_raw', name: '生肉', category: 'food', description: '未经烹饪的生肉', stackable: true, maxStack: 30, baseValue: 5, foodNutrition: 5, decayRatePerTick: 2.0, poisonDamagePerTick: 0.2 },
  { id: 'meat_cooked', name: '烤肉', category: 'food', description: '香喷喷的烤肉', stackable: true, maxStack: 30, baseValue: 10, foodNutrition: 35, decayRatePerTick: 0.4 },
  { id: 'fish_raw', name: '生鱼', category: 'food', description: '新鲜的生鱼', stackable: true, maxStack: 30, baseValue: 4, foodNutrition: 8, decayRatePerTick: 1.8, poisonDamagePerTick: 0.15 },
  { id: 'fish_cooked', name: '烤鱼', category: 'food', description: '美味的烤鱼', stackable: true, maxStack: 30, baseValue: 9, foodNutrition: 30, decayRatePerTick: 0.5 },
  { id: 'canned_food', name: '罐头食品', category: 'food', description: '罐装食品，保质期很长', stackable: true, maxStack: 50, baseValue: 15, foodNutrition: 40, waterHydration: 5 },

  { id: 'dirty_water', name: '生水', category: 'water', description: '未净化的水，可能含有细菌', stackable: true, maxStack: 50, baseValue: 1, waterHydration: 25, decayRatePerTick: 0.5, poisonDamagePerTick: 0.1 },
  { id: 'purified_water', name: '纯净水', category: 'water', description: '干净的饮用水', stackable: true, maxStack: 50, baseValue: 5, waterHydration: 45 },

  { id: 'axe', name: '斧头', category: 'tool', description: '砍伐树木的工具', stackable: false, baseValue: 30, maxDurability: 50, toolPower: 1.5 },
  { id: 'pickaxe', name: '镐子', category: 'tool', description: '开采矿石的工具', stackable: false, baseValue: 35, maxDurability: 50, toolPower: 1.5 },
  { id: 'knife', name: '匕首', category: 'tool', description: '小型切割工具', stackable: false, baseValue: 20, maxDurability: 40, toolPower: 1.2, weaponDamage: 10 },
  { id: 'fishing_rod', name: '鱼竿', category: 'tool', description: '用于钓鱼', stackable: false, baseValue: 25, maxDurability: 30, toolPower: 1.3 },
  { id: 'cooking_pot', name: '烹饪锅', category: 'tool', description: '烹饪食物的锅具', stackable: false, baseValue: 40, maxDurability: 80, toolPower: 1.0 },

  { id: 'spear', name: '长矛', category: 'weapon', description: '简易的长矛武器', stackable: false, baseValue: 25, maxDurability: 40, weaponDamage: 18 },
  { id: 'bow', name: '弓箭', category: 'weapon', description: '远程武器', stackable: false, baseValue: 50, maxDurability: 35, weaponDamage: 22, toolPower: 1.4 },

  { id: 'bandage', name: '绷带', category: 'medicine', description: '包扎伤口的绷带', stackable: true, maxStack: 20, baseValue: 8, medicineHealAmount: 20 },
  { id: 'medicine', name: '药品', category: 'medicine', description: '治疗药物，可解中度毒', stackable: true, maxStack: 20, baseValue: 25, medicineHealAmount: 40, medicineCuresPoison: true },
  { id: 'herbs', name: '草药', category: 'medicine', description: '药用植物', stackable: true, maxStack: 30, baseValue: 5, medicineHealAmount: 12, decayRatePerTick: 0.5 },

  { id: 'fur_clothes', name: '毛皮大衣', category: 'clothing', description: '保暖的毛皮大衣', stackable: false, baseValue: 45, maxDurability: 60, warmthBonus: 8 },
  { id: 'summer_clothes', name: '透气衣物', category: 'clothing', description: '透气凉爽的衣物', stackable: false, baseValue: 35, maxDurability: 50, coolingBonus: 6 },

  { id: 'map_fragment', name: '地图碎片', category: 'material', description: '一片旧地图的碎片', stackable: true, maxStack: 10, baseValue: 50 },
];

const DEFAULT_RECIPES: Omit<Recipe, 'unlocked'>[] = [
  {
    id: 'recipe_axe',
    name: '制作斧头',
    description: '用木材和石头制作一把斧头',
    inputs: [
      { itemId: 'wood', quantity: 3 },
      { itemId: 'stone', quantity: 2 },
    ],
    output: { itemId: 'axe', quantity: 1 },
    craftTimeTicks: 10,
  },
  {
    id: 'recipe_pickaxe',
    name: '制作镐子',
    description: '用木材和石头制作一把镐子',
    inputs: [
      { itemId: 'wood', quantity: 3 },
      { itemId: 'stone', quantity: 3 },
    ],
    output: { itemId: 'pickaxe', quantity: 1 },
    craftTimeTicks: 12,
  },
  {
    id: 'recipe_spear',
    name: '制作长矛',
    description: '制作一把简易长矛',
    inputs: [
      { itemId: 'wood', quantity: 2 },
      { itemId: 'stone', quantity: 1 },
    ],
    output: { itemId: 'spear', quantity: 1 },
    craftTimeTicks: 8,
  },
  {
    id: 'recipe_bandage',
    name: '制作绷带',
    description: '用布料制作绷带',
    inputs: [{ itemId: 'cloth', quantity: 2 }],
    output: { itemId: 'bandage', quantity: 3 },
    craftTimeTicks: 5,
  },
  {
    id: 'recipe_rope',
    name: '制作绳子',
    description: '用布料搓成绳子',
    inputs: [{ itemId: 'cloth', quantity: 3 }],
    output: { itemId: 'rope', quantity: 2 },
    craftTimeTicks: 6,
  },
  {
    id: 'recipe_cook_meat',
    name: '烤肉',
    description: '把生肉烤熟',
    inputs: [{ itemId: 'meat_raw', quantity: 1 }],
    output: { itemId: 'meat_cooked', quantity: 1 },
    craftTimeTicks: 5,
    requiredTools: ['cooking_pot'],
    requiredFacility: 'campfire',
  },
  {
    id: 'recipe_cook_fish',
    name: '烤鱼',
    description: '把生鱼烤熟',
    inputs: [{ itemId: 'fish_raw', quantity: 1 }],
    output: { itemId: 'fish_cooked', quantity: 1 },
    craftTimeTicks: 5,
    requiredTools: ['cooking_pot'],
    requiredFacility: 'campfire',
  },
  {
    id: 'recipe_purify_water',
    name: '净化水',
    description: '把生水烧开净化',
    inputs: [{ itemId: 'dirty_water', quantity: 2 }],
    output: { itemId: 'purified_water', quantity: 1 },
    craftTimeTicks: 6,
    requiredFacility: 'campfire',
  },
  {
    id: 'recipe_knife',
    name: '制作匕首',
    description: '用石头和木头制作匕首',
    inputs: [
      { itemId: 'wood', quantity: 1 },
      { itemId: 'stone', quantity: 2 },
    ],
    output: { itemId: 'knife', quantity: 1 },
    craftTimeTicks: 6,
    unlockCondition: { minSurvivalDays: 2 },
  },
  {
    id: 'recipe_fishing_rod',
    name: '制作鱼竿',
    description: '用木材和绳子制作鱼竿',
    inputs: [
      { itemId: 'wood', quantity: 2 },
      { itemId: 'rope', quantity: 2 },
    ],
    output: { itemId: 'fishing_rod', quantity: 1 },
    craftTimeTicks: 10,
    unlockCondition: { minSurvivalDays: 3 },
  },
  {
    id: 'recipe_fur_clothes',
    name: '缝制毛皮大衣',
    description: '用布料缝制保暖大衣',
    inputs: [
      { itemId: 'cloth', quantity: 8 },
      { itemId: 'rope', quantity: 2 },
    ],
    output: { itemId: 'fur_clothes', quantity: 1 },
    craftTimeTicks: 20,
    requiredFacility: 'workbench',
    unlockCondition: { minSurvivalDays: 5 },
  },
  {
    id: 'recipe_bow',
    name: '制作弓箭',
    description: '制作一把远程武器',
    inputs: [
      { itemId: 'wood', quantity: 4 },
      { itemId: 'rope', quantity: 3 },
      { itemId: 'stone', quantity: 2 },
    ],
    output: { itemId: 'bow', quantity: 1 },
    craftTimeTicks: 15,
    requiredFacility: 'workbench',
    unlockCondition: { minSurvivalDays: 7 },
  },
];

const DEFAULT_FACILITIES: FacilityDefinition[] = [
  {
    id: 'campfire',
    name: '篝火',
    category: 'comfort',
    description: '基础篝火，提供温暖和烹饪能力',
    buildCost: [
      { itemId: 'wood', quantity: 5 },
      { itemId: 'stone', quantity: 3 },
    ],
    buildTimeTicks: 8,
    maxDurability: 50,
    warmthBonus: 5,
    foodPreservationRate: 0.8,
    comfortBonus: 5,
  },
  {
    id: 'tent',
    name: '简易帐篷',
    category: 'shelter',
    description: '基础避难所，提供基本保护',
    buildCost: [
      { itemId: 'wood', quantity: 8 },
      { itemId: 'cloth', quantity: 6 },
      { itemId: 'rope', quantity: 4 },
    ],
    buildTimeTicks: 20,
    maxDurability: 100,
    shelterProtection: 20,
    warmthBonus: 2,
    comfortBonus: 10,
  },
  {
    id: 'storage_box',
    name: '储物箱',
    category: 'storage',
    description: '用于存放更多物品',
    buildCost: [
      { itemId: 'wood', quantity: 10 },
      { itemId: 'rope', quantity: 2 },
    ],
    buildTimeTicks: 12,
    maxDurability: 80,
    storageSlots: 50,
  },
  {
    id: 'workbench',
    name: '工作台',
    category: 'crafting',
    description: '用于制作复杂物品',
    buildCost: [
      { itemId: 'wood', quantity: 12 },
      { itemId: 'stone', quantity: 6 },
    ],
    buildTimeTicks: 15,
    maxDurability: 120,
    enablesRecipes: ['recipe_fur_clothes', 'recipe_bow'],
    comfortBonus: 3,
  },
  {
    id: 'wooden_wall',
    name: '木墙',
    category: 'defense',
    description: '提供基础防御',
    buildCost: [
      { itemId: 'wood', quantity: 15 },
      { itemId: 'rope', quantity: 3 },
    ],
    buildTimeTicks: 10,
    maxDurability: 150,
    defenseBonus: 10,
    shelterProtection: 5,
  },
  {
    id: 'water_collector',
    name: '集水器',
    category: 'food',
    description: '收集雨水',
    buildCost: [
      { itemId: 'wood', quantity: 6 },
      { itemId: 'cloth', quantity: 4 },
      { itemId: 'rope', quantity: 2 },
    ],
    buildTimeTicks: 12,
    maxDurability: 80,
    foodPreservationRate: 0.9,
    comfortBonus: 2,
  },
  {
    id: 'spike_trap',
    name: '尖刺陷阱',
    category: 'defense',
    description: '用于防御野兽和敌人',
    buildCost: [
      { itemId: 'wood', quantity: 8 },
      { itemId: 'stone', quantity: 5 },
      { itemId: 'rope', quantity: 2 },
    ],
    buildTimeTicks: 10,
    maxDurability: 60,
    defenseBonus: 15,
  },
  {
    id: 'log_cabin',
    name: '木屋',
    category: 'shelter',
    description: '坚固的木屋，提供良好保护',
    buildCost: [
      { itemId: 'wood', quantity: 50 },
      { itemId: 'stone', quantity: 20 },
      { itemId: 'rope', quantity: 10 },
      { itemId: 'cloth', quantity: 8 },
    ],
    buildTimeTicks: 60,
    maxDurability: 300,
    shelterProtection: 60,
    warmthBonus: 8,
    coolingBonus: 5,
    storageSlots: 30,
    comfortBonus: 25,
  },
  {
    id: 'smoker',
    name: '熏制炉',
    category: 'food',
    description: '熏制食物延长保质期',
    buildCost: [
      { itemId: 'wood', quantity: 10 },
      { itemId: 'stone', quantity: 15 },
      { itemId: 'scrap_metal', quantity: 5 },
    ],
    buildTimeTicks: 20,
    maxDurability: 150,
    foodPreservationRate: 0.3,
    comfortBonus: 2,
  },
];

const DEFAULT_GATHER_SPOTS: GatherSpot[] = [
  {
    id: 'forest',
    name: '森林',
    description: '茂密的森林，可以采集木材和野果',
    drops: [
      { itemId: 'wood', minQuantity: 2, maxQuantity: 5, chance: 1.0 },
      { itemId: 'berry', minQuantity: 1, maxQuantity: 3, chance: 0.6 },
      { itemId: 'mushroom', minQuantity: 1, maxQuantity: 2, chance: 0.35 },
      { itemId: 'cloth', minQuantity: 1, maxQuantity: 2, chance: 0.1 },
    ],
    staminaCost: 10,
    dangerLevel: 0.3,
    cooldownTicks: 4,
  },
  {
    id: 'quarry',
    name: '采石场',
    description: '可以开采石头的地方',
    drops: [
      { itemId: 'stone', minQuantity: 2, maxQuantity: 4, chance: 1.0, requiredTool: 'pickaxe', bonusWithTool: 0.5 },
      { itemId: 'scrap_metal', minQuantity: 1, maxQuantity: 2, chance: 0.3, requiredTool: 'pickaxe' },
      { itemId: 'wood', minQuantity: 1, maxQuantity: 2, chance: 0.2 },
    ],
    staminaCost: 15,
    dangerLevel: 0.1,
    cooldownTicks: 5,
  },
  {
    id: 'lake',
    name: '湖泊',
    description: '可以钓鱼和取水',
    drops: [
      { itemId: 'fish_raw', minQuantity: 1, maxQuantity: 3, chance: 0.6, requiredTool: 'fishing_rod', bonusWithTool: 0.8 },
      { itemId: 'dirty_water', minQuantity: 2, maxQuantity: 4, chance: 1.0 },
      { itemId: 'berry', minQuantity: 1, maxQuantity: 2, chance: 0.25 },
    ],
    staminaCost: 8,
    dangerLevel: 0.15,
    cooldownTicks: 3,
  },
  {
    id: 'hunting_ground',
    name: '狩猎区',
    description: '危险的狩猎区，但可以获得肉类',
    drops: [
      { itemId: 'meat_raw', minQuantity: 1, maxQuantity: 3, chance: 0.5, requiredTool: 'spear', bonusWithTool: 0.6 },
      { itemId: 'meat_raw', minQuantity: 1, maxQuantity: 2, chance: 0.3, requiredTool: 'bow', bonusWithTool: 0.9 },
      { itemId: 'cloth', minQuantity: 1, maxQuantity: 3, chance: 0.35 },
      { itemId: 'rope', minQuantity: 1, maxQuantity: 1, chance: 0.2 },
    ],
    staminaCost: 20,
    dangerLevel: 0.6,
    cooldownTicks: 8,
  },
  {
    id: 'ruins',
    name: '废墟',
    description: '旧文明的遗迹，可能有宝物但也很危险',
    drops: [
      { itemId: 'scrap_metal', minQuantity: 1, maxQuantity: 4, chance: 0.7 },
      { itemId: 'cloth', minQuantity: 1, maxQuantity: 3, chance: 0.5 },
      { itemId: 'canned_food', minQuantity: 1, maxQuantity: 2, chance: 0.25 },
      { itemId: 'medicine', minQuantity: 1, maxQuantity: 1, chance: 0.15 },
      { itemId: 'bandage', minQuantity: 1, maxQuantity: 2, chance: 0.2 },
      { itemId: 'map_fragment', minQuantity: 1, maxQuantity: 1, chance: 0.08 },
      { itemId: 'purified_water', minQuantity: 1, maxQuantity: 2, chance: 0.2 },
    ],
    staminaCost: 25,
    dangerLevel: 0.5,
    cooldownTicks: 15,
  },
];

export class SurvivalGameSDK {
  private config: SurvivalSDKConfig;
  private textProvider: TextProvider;
  private characterStatus: CharacterStatusManager;
  private resourceManager: ResourceManager;
  private weatherSystem: WeatherSystem;
  private craftingSystem: CraftingSystem;
  private campManager: CampManager;
  private eventSystem: EventSystem;
  private achievementTracker: AchievementTracker;
  private totalTicks: number = 0;
  private survivalStats: SurvivalStats;
  private weatherFlags: Record<string, boolean> = {};
  private longestFastingTicks: number = 0;
  private currentFastingTicks: number = 0;
  private lowestHealthSeen: number = 100;
  private totalDeathsAvoided: number = 0;
  private lastEventResult: EventResult | null = null;

  constructor(config: SurvivalSDKConfig = {}) {
    this.config = {
      tickIntervalSeconds: 60,
      dayLengthMinutes: 24,
      startSeason: 'spring',
      language: 'zh-CN',
      ...config,
    };

    this.textProvider = new TextProvider(this.config.language || 'zh-CN');
    this.characterStatus = new CharacterStatusManager(this.textProvider);
    this.resourceManager = new ResourceManager(this.textProvider);
    this.weatherSystem = new WeatherSystem(this.textProvider, this.config);
    this.craftingSystem = new CraftingSystem(this.textProvider, this.resourceManager);
    this.campManager = new CampManager(this.textProvider, this.resourceManager);
    this.eventSystem = new EventSystem(
      this.textProvider,
      this.characterStatus,
      this.resourceManager,
      this.campManager,
      this.config.language
    );
    this.achievementTracker = new AchievementTracker(this.textProvider, this.config.language);

    this.survivalStats = {
      survivalDays: 1,
      totalTicks: 0,
      totalDeathsAvoided: 0,
      itemsCrafted: 0,
      recipesUnlocked: 0,
      eventsEncountered: 0,
      animalsDefeated: 0,
      facilitiesBuilt: 0,
      itemsGathered: 0,
      distanceTraveled: 0,
    };
  }

  registerDefaults(): void {
    this.resourceManager.registerItems(DEFAULT_ITEMS);
    this.craftingSystem.registerRecipes(DEFAULT_RECIPES);
    this.campManager.registerFacilityDefinitions(DEFAULT_FACILITIES);
    this.resourceManager.registerGatherSpots(DEFAULT_GATHER_SPOTS);
  }

  getText(key: string, variables?: Record<string, string | number>): string {
    return this.textProvider.get(key, variables);
  }

  setLanguage(language: 'zh-CN' | 'en-US'): void {
    this.textProvider.setLanguage(language);
    this.eventSystem.setLanguage(language);
    this.achievementTracker.setLanguage(language);
  }

  getCharacterStatus(): Readonly<CharacterStats> {
    return this.characterStatus.getStats();
  }

  modifyStatus(deltas: Partial<CharacterStats>): void {
    if (deltas.hunger !== undefined) this.characterStatus.setHunger(deltas.hunger);
    if (deltas.thirst !== undefined) this.characterStatus.setThirst(deltas.thirst);
    if (deltas.temperature !== undefined) this.characterStatus.setTemperature(deltas.temperature);
    if (deltas.health !== undefined) this.characterStatus.setHealth(deltas.health);
    if (deltas.stamina !== undefined) this.characterStatus.setStamina(deltas.stamina);
    if (deltas.sanity !== undefined) this.characterStatus.setSanity(deltas.sanity);
  }

  injure(severity: number = 1): DisplayMessage[] {
    return this.characterStatus.injure(severity);
  }

  healInjury(): DisplayMessage[] {
    return this.characterStatus.healInjury();
  }

  poison(severity: number = 1, durationTicks: number = 20): DisplayMessage[] {
    return this.characterStatus.poison(severity, durationTicks);
  }

  curePoison(): DisplayMessage[] {
    return this.characterStatus.curePoison();
  }

  rest(ticks: number = 5): DisplayMessage[] {
    return this.characterStatus.rest(ticks);
  }

  registerItem(definition: ItemDefinition): void {
    this.resourceManager.registerItem(definition);
  }

  registerItems(definitions: ItemDefinition[]): void {
    this.resourceManager.registerItems(definitions);
  }

  getItemDefinition(id: string): ItemDefinition | undefined {
    return this.resourceManager.getItemDefinition(id);
  }

  getAllItemDefinitions(): ItemDefinition[] {
    return this.resourceManager.getAllItemDefinitions();
  }

  getInventory(): Readonly<InventoryItem[]> {
    return this.resourceManager.getInventory();
  }

  getInventoryQuantity(itemId: string): number {
    return this.resourceManager.getInventoryQuantity(itemId);
  }

  addItem(itemId: string, quantity: number = 1): InventoryItem | null {
    return this.resourceManager.addItem(itemId, quantity);
  }

  removeItem(itemId: string, quantity: number = 1): boolean {
    return this.resourceManager.removeItem(itemId, quantity);
  }

  useItem(itemId: string): DisplayMessage[] {
    const result = this.resourceManager.useItem(itemId);
    const messages: DisplayMessage[] = [...result.messages];
    if (result.item) {
      const inventoryItem = this.getInventory().find((i) => i.itemId === itemId);
      if (
        result.item.category === 'food' ||
        result.item.category === 'water' ||
        result.item.category === 'medicine'
      ) {
        if (inventoryItem) {
          messages.push(...this.characterStatus.consumeFood(result.item, inventoryItem));
        }
        if (result.item.foodNutrition && result.item.foodNutrition > 0) {
          this.currentFastingTicks = 0;
        }
      }
    }
    return messages;
  }

  registerGatherSpot(spot: GatherSpot): void {
    this.resourceManager.registerGatherSpot(spot);
  }

  registerGatherSpots(spots: GatherSpot[]): void {
    this.resourceManager.registerGatherSpots(spots);
  }

  getAllGatherSpots(): GatherSpot[] {
    return this.resourceManager.getAllGatherSpots();
  }

  gather(spotId: string, toolId?: string): GatherResult {
    const stamina = this.characterStatus.getStats().stamina;
    const result = this.resourceManager.gather(spotId, stamina, toolId);
    if (result.staminaUsed > 0) {
      this.characterStatus.modifyStamina(-result.staminaUsed);
    }
    return result;
  }

  getWeatherState(): Readonly<WeatherState> {
    return this.weatherSystem.getState();
  }

  setWeather(type: WeatherState['type'], durationTicks?: number): DisplayMessage[] {
    return this.weatherSystem.setWeather(type, durationTicks);
  }

  forceSeason(season: WeatherState['season']): DisplayMessage[] {
    return this.weatherSystem.forceSeason(season);
  }

  registerRecipe(recipe: Omit<Recipe, 'unlocked'>): void {
    this.craftingSystem.registerRecipe(recipe);
  }

  registerRecipes(recipes: Omit<Recipe, 'unlocked'>[]): void {
    this.craftingSystem.registerRecipes(recipes);
  }

  getRecipe(id: string): Recipe | undefined {
    return this.craftingSystem.getRecipe(id);
  }

  getAllRecipes(): Recipe[] {
    return this.craftingSystem.getAllRecipes();
  }

  getUnlockedRecipes(): Recipe[] {
    return this.craftingSystem.getUnlockedRecipes();
  }

  canCraft(recipeId: string): { canCraft: boolean; reason?: string } {
    return this.craftingSystem.canCraft(recipeId, [...this.campManager.getPlacedFacilities()]);
  }

  craft(recipeId: string): CraftResult {
    const placed = [...this.campManager.getPlacedFacilities()];
    const result = this.craftingSystem.craft(recipeId, placed);
    if (result.success) {
      this.survivalStats.itemsCrafted++;
    }
    return result;
  }

  registerFacilityDefinition(definition: FacilityDefinition): void {
    this.campManager.registerFacilityDefinition(definition);
  }

  registerFacilityDefinitions(definitions: FacilityDefinition[]): void {
    this.campManager.registerFacilityDefinitions(definitions);
  }

  getFacilityDefinition(id: string): FacilityDefinition | undefined {
    return this.campManager.getFacilityDefinition(id);
  }

  getAllFacilityDefinitions(): FacilityDefinition[] {
    return this.campManager.getAllFacilityDefinitions();
  }

  getPlacedFacilities(): Readonly<PlacedFacility[]> {
    return this.campManager.getPlacedFacilities();
  }

  getCampState(): CampState {
    return this.campManager.getCampState();
  }

  evaluateSafety(): { score: number; level: 'safe' | 'moderate' | 'dangerous'; message: string } {
    return this.campManager.evaluateSafety();
  }

  canBuild(facilityId: string): { canBuild: boolean; reason?: string } {
    return this.campManager.canBuild(facilityId);
  }

  build(facilityId: string): BuildResult {
    const result = this.campManager.build(facilityId);
    if (result.success) {
      this.survivalStats.facilitiesBuilt++;
    }
    return result;
  }

  repairFacility(index: number, itemId: string, quantity: number = 1): DisplayMessage[] {
    return this.campManager.repairFacility(index, itemId, quantity);
  }

  damageFacility(index: number, damage: number): DisplayMessage[] {
    return this.campManager.damageFacility(index, damage);
  }

  toggleFacility(index: number): boolean {
    return this.campManager.toggleFacility(index);
  }

  registerEvent(event: GameEvent): void {
    this.eventSystem.registerEvent(event);
  }

  registerEvents(events: GameEvent[]): void {
    this.eventSystem.registerEvents(events);
  }

  getAllEvents(): GameEvent[] {
    return this.eventSystem.getAllEvents();
  }

  getLastEventResult(): EventResult | null {
    return this.lastEventResult;
  }

  makeEventChoice(choiceId: string): EventResult | null {
    if (!this.lastEventResult) return null;
    this.lastEventResult = this.eventSystem.makeChoice(this.lastEventResult, choiceId);
    return this.lastEventResult;
  }

  registerAchievement(achievement: Omit<Achievement, 'unlocked'>): void {
    this.achievementTracker.registerAchievement(achievement);
  }

  registerAchievements(achievements: Omit<Achievement, 'unlocked'>[]): void {
    this.achievementTracker.registerAchievements(achievements);
  }

  getAllAchievements(): Achievement[] {
    return this.achievementTracker.getAllAchievements();
  }

  getUnlockedAchievements(): Achievement[] {
    return this.achievementTracker.getUnlockedAchievements();
  }

  getSurvivalStats(): Readonly<SurvivalStats> {
    return { ...this.survivalStats };
  }

  tick(): TickResult {
    this.totalTicks++;
    const messages: DisplayMessage[] = [];
    const weather = this.weatherSystem.getState();

    const oldHealth = this.characterStatus.getStats().health;
    const oldDay = weather.dayNumber;

    const weatherResult = this.weatherSystem.tick();
    messages.push(...weatherResult.messages);

    const newWeather = this.weatherSystem.getState();
    if (newWeather.type === 'coldwave') this.weatherFlags['survived_coldwave'] = true;
    if (newWeather.type === 'heatwave') this.weatherFlags['survived_heatwave'] = true;
    if (newWeather.type === 'storm') this.weatherFlags['survived_storm'] = true;

    const inShelter = this.campManager.isInShelter();
    const warmthBonus = this.campManager.getWarmthBonus();
    const coolingBonus = this.campManager.getCoolingBonus();
    messages.push(...this.characterStatus.tick(newWeather, inShelter, warmthBonus, coolingBonus));

    const currentStats = this.characterStatus.getStats();
    if (currentStats.health < this.lowestHealthSeen) {
      this.lowestHealthSeen = currentStats.health;
    }
    if (oldHealth <= 5 && currentStats.health > 5) {
      this.totalDeathsAvoided++;
    }

    if (currentStats.hunger < 50) {
      this.currentFastingTicks++;
      if (this.currentFastingTicks > this.longestFastingTicks) {
        this.longestFastingTicks = this.currentFastingTicks;
      }
    } else {
      this.currentFastingTicks = 0;
    }

    const preservationRate = this.campManager.getFoodPreservationRate();
    const resourceResult = this.resourceManager.tick(newWeather, preservationRate);
    messages.push(...resourceResult.messages);

    const campResult = this.campManager.tick(newWeather);
    messages.push(...campResult.messages);

    this.craftingSystem.tick();
    this.eventSystem.tick();
    this.achievementTracker.tick();

    const unlockMessages = this.craftingSystem.checkUnlockConditions(
      newWeather.dayNumber,
      [...this.campManager.getPlacedFacilities()],
      new Map(
        this.campManager
          .getAllFacilityDefinitions()
          .map((d) => [d.id, d] as [string, FacilityDefinition])
      ),
      this.campManager.getFlags()
    );
    messages.push(...unlockMessages);

    const campState = this.campManager.getCampState();
    const eventResult = this.eventSystem.triggerEvent(
      newWeather.dayNumber,
      newWeather,
      campState.safetyScore
    );
    if (eventResult) {
      this.lastEventResult = eventResult;
      messages.push(...eventResult.messages);
      this.survivalStats.eventsEncountered++;
    }

    this.survivalStats.survivalDays = newWeather.dayNumber;
    this.survivalStats.totalTicks = this.totalTicks;
    this.survivalStats.totalDeathsAvoided = this.totalDeathsAvoided;
    this.survivalStats.itemsCrafted = this.craftingSystem.getItemsCrafted();
    this.survivalStats.recipesUnlocked = this.craftingSystem.getRecipesUnlockedCount();
    this.survivalStats.eventsEncountered = this.eventSystem.getEventsEncountered();
    this.survivalStats.animalsDefeated = this.eventSystem.getAnimalsDefeated();
    this.survivalStats.facilitiesBuilt = this.campManager.getFacilitiesBuiltCount();
    this.survivalStats.itemsGathered = this.resourceManager.getItemsGatheredCount();

    const checkStats = {
      survivalDays: this.survivalStats.survivalDays,
      totalItemsCrafted: this.survivalStats.itemsCrafted,
      totalEventsSurvived: this.survivalStats.eventsEncountered,
      totalAnimalsDefeated: this.survivalStats.animalsDefeated,
      totalRecipesUnlocked: this.survivalStats.recipesUnlocked,
      facilitiesBuilt: this.campManager.getBuiltFacilityIds(),
      itemsCollected: this.resourceManager.getItemsCollected(),
      longestTimeWithoutEating: this.longestFastingTicks * (this.config.tickIntervalSeconds || 60),
      lowestHealthReached: this.lowestHealthSeen,
      npcsMet: this.eventSystem.getNpcsMet(),
      flags: { ...this.weatherFlags, ...this.campManager.getFlags() },
    };

    const achievementResult = this.achievementTracker.checkAchievements(checkStats);
    messages.push(...achievementResult.messages);

    if (weatherResult.dayPassed && weatherResult.newDayNumber) {
      messages.push({
        id: `day-summary-${this.totalTicks}`,
        text: this.textProvider.get('general.dayPassed', { dayNumber: oldDay }),
        type: 'info',
        timestamp: Date.now(),
        category: 'weather',
      });
    }

    return {
      tickNumber: this.totalTicks,
      weatherChanged: weatherResult.weatherChanged,
      newWeather: weatherResult.newWeather,
      timeAdvanced: weatherResult.timeAdvanced,
      dayPassed: weatherResult.dayPassed,
      newDayNumber: weatherResult.newDayNumber,
      statusChanges: { ...this.characterStatus.getStats() },
      itemsDecayed: resourceResult.decayed,
      itemsBroken: resourceResult.broken,
      facilitiesDamaged: campResult.damaged,
      triggeredEvent: eventResult?.event,
      messages,
      newAchievements: achievementResult.newlyUnlocked,
    };
  }

  isGameOver(): boolean {
    return this.characterStatus.isDead();
  }

  getGameOverMessage(): string {
    return this.textProvider.get('general.gameOver', {
      days: this.survivalStats.survivalDays,
    });
  }

  reset(): void {
    this.totalTicks = 0;
    this.longestFastingTicks = 0;
    this.currentFastingTicks = 0;
    this.lowestHealthSeen = 100;
    this.totalDeathsAvoided = 0;
    this.weatherFlags = {};
    this.lastEventResult = null;
    this.survivalStats = {
      survivalDays: 1,
      totalTicks: 0,
      totalDeathsAvoided: 0,
      itemsCrafted: 0,
      recipesUnlocked: 0,
      eventsEncountered: 0,
      animalsDefeated: 0,
      facilitiesBuilt: 0,
      itemsGathered: 0,
      distanceTraveled: 0,
    };
    this.characterStatus.reset();
    this.resourceManager.reset();
    this.weatherSystem.reset();
    this.craftingSystem.reset();
    this.campManager.reset();
    this.eventSystem.reset();
    this.achievementTracker.reset();
  }
}

export default SurvivalGameSDK;
