import {
  GameEvent,
  EventType,
  EventSeverity,
  EventResult,
  EventChoice,
  EventEffect,
  DisplayMessage,
  WeatherState,
  Season,
  WeatherType,
} from './types';
import { TextProvider } from './texts';
import { CharacterStatusManager } from './character-status';
import { ResourceManager } from './resource-manager';
import { CampManager } from './camp-manager';

interface DefaultEventTemplates {
  type: EventType;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  severity: EventSeverity;
  weight: number;
  effects: EventEffect[];
  choicesZh?: Omit<EventChoice, 'id'>[];
  choicesEn?: Omit<EventChoice, 'id'>[];
  minDay?: number;
  maxDay?: number;
  requiredWeather?: WeatherType[];
  requiredSeason?: Season[];
}

const DEFAULT_EVENTS_ZH: DefaultEventTemplates[] = [
  {
    type: 'animal_attack',
    titleZh: '野兽袭击',
    titleEn: 'Wild Animal Attack',
    descZh: '一只饥饿的野狼从灌木丛中扑出，朝你袭来！',
    descEn: 'A hungry wolf lunges from the bushes toward you!',
    severity: 'major',
    weight: 10,
    effects: [{ type: 'health', value: -25, message: '狼咬伤了你！' }],
    choicesZh: [
      {
        label: '用武器反击',
        requiredItem: 'axe',
        effects: [],
        successEffects: [{ type: 'health', value: -5 }, { type: 'add_item', value: 1, itemId: 'meat_raw', itemQuantity: 3 }],
        failureEffects: [{ type: 'health', value: -25 }],
        successChance: 0.85,
      },
      {
        label: '逃跑',
        effects: [{ type: 'stamina', value: -30 }],
        successChance: 0.6,
        successEffects: [],
        failureEffects: [{ type: 'health', value: -20 }, { type: 'injure', value: 1 }],
      },
      {
        label: '用食物引开',
        requiredItem: 'meat_raw',
        requiredItemQuantity: 1,
        effects: [{ type: 'remove_item', value: 1, itemId: 'meat_raw', itemQuantity: 1 }],
        successChance: 0.95,
      },
    ],
    minDay: 2,
  },
  {
    type: 'lost',
    titleZh: '迷失方向',
    titleEn: 'Got Lost',
    descZh: '浓雾中你走错了路，现在找不到回营地的路了...',
    descEn: 'You took a wrong turn in the fog and cannot find your way back to camp...',
    severity: 'moderate',
    weight: 8,
    effects: [
      { type: 'stamina', value: -40 },
      { type: 'hunger', value: -15 },
      { type: 'thirst', value: -20 },
      { type: 'days_skipped', value: 1 },
    ],
    choicesZh: [
      { label: '原地等待雾散', effects: [{ type: 'sanity', value: -10 }, { type: 'hunger', value: -10 }, { type: 'thirst', value: -15 }] },
      { label: '凭感觉前进', effects: [], successChance: 0.4, successEffects: [{ type: 'stamina', value: -15 }], failureEffects: [{ type: 'sanity', value: -15 }, { type: 'injure', value: 1 }] },
    ],
    requiredWeather: ['fog'],
  },
  {
    type: 'bandit_raid',
    titleZh: '土匪袭击',
    titleEn: 'Bandit Raid',
    descZh: '一群土匪正在接近你的营地，他们看起来不怀好意！',
    descEn: 'A group of bandits approaches your camp. They look hostile!',
    severity: 'critical',
    weight: 5,
    effects: [{ type: 'modify_safety', value: -20 }],
    choicesZh: [
      {
        label: '奋起反抗',
        requiredItem: 'spear',
        effects: [],
        successEffects: [
          { type: 'health', value: -15 },
          { type: 'add_item', value: 1, itemId: 'bandage', itemQuantity: 2 },
          { type: 'add_item', value: 1, itemId: 'scrap_metal', itemQuantity: 5 },
        ],
        failureEffects: [
          { type: 'health', value: -35 },
          { type: 'remove_item', value: 1, itemId: 'canned_food', itemQuantity: 3 },
          { type: 'damage_facility', value: 30 },
          { type: 'injure', value: 2 },
        ],
        successChance: 0.6,
      },
      {
        label: '给他们一些物资换取和平',
        effects: [{ type: 'remove_item', value: 1, itemId: 'canned_food', itemQuantity: 5 }],
        successChance: 0.85,
        failureEffects: [{ type: 'remove_item', value: 1, itemId: 'canned_food', itemQuantity: 3 }, { type: 'damage_facility', value: 15 }],
      },
      {
        label: '弃营逃跑',
        effects: [
          { type: 'stamina', value: -50 },
          { type: 'sanity', value: -15 },
          { type: 'damage_facility', value: 80 },
        ],
      },
    ],
    minDay: 5,
  },
  {
    type: 'found_supplies',
    titleZh: '发现补给',
    titleEn: 'Found Supplies',
    descZh: '你发现了一个被遗弃的补给箱，里面似乎还有东西...',
    descEn: 'You found an abandoned supply cache. There might still be something inside...',
    severity: 'minor',
    weight: 12,
    effects: [],
    choicesZh: [
      {
        label: '撬开箱子',
        effects: [{ type: 'stamina', value: -10 }],
        successEffects: [
          { type: 'add_item', value: 1, itemId: 'canned_food', itemQuantity: 2 },
          { type: 'add_item', value: 1, itemId: 'purified_water', itemQuantity: 2 },
        ],
        failureEffects: [{ type: 'health', value: -5 }],
        successChance: 0.9,
      },
      { label: '小心检查后打开', effects: [{ type: 'stamina', value: -5 }, { type: 'add_item', value: 1, itemId: 'canned_food', itemQuantity: 1 }, { type: 'add_item', value: 1, itemId: 'scrap_metal', itemQuantity: 2 }] },
    ],
  },
  {
    type: 'rescue',
    titleZh: '救援信号',
    titleEn: 'Rescue Signal',
    descZh: '远处有救援队的信号！你要不要前往？',
    descEn: 'A rescue team signal is seen in the distance! Should you go toward it?',
    severity: 'trivial',
    weight: 3,
    effects: [],
    choicesZh: [
      {
        label: '前往信号处',
        effects: [{ type: 'stamina', value: -40 }],
        successEffects: [
          { type: 'add_item', value: 1, itemId: 'canned_food', itemQuantity: 5 },
          { type: 'add_item', value: 1, itemId: 'purified_water', itemQuantity: 5 },
          { type: 'add_item', value: 1, itemId: 'bandage', itemQuantity: 3 },
          { type: 'health', value: 30 },
        ],
        failureEffects: [{ type: 'stamina', value: -20 }, { type: 'sanity', value: -5 }],
        successChance: 0.7,
      },
      { label: '无视信号', effects: [{ type: 'sanity', value: -10 }] },
    ],
    minDay: 10,
  },
  {
    type: 'traveler',
    titleZh: '过路旅人',
    titleEn: 'Traveler',
    descZh: '一位疲惫的旅人来到你的营地，他说愿意用物资换取食物和水。',
    descEn: 'A weary traveler arrives at your camp. He offers supplies in exchange for food and water.',
    severity: 'minor',
    weight: 7,
    effects: [],
    choicesZh: [
      {
        label: '慷慨相助',
        requiredItem: 'canned_food',
        requiredItemQuantity: 2,
        effects: [
          { type: 'remove_item', value: 1, itemId: 'canned_food', itemQuantity: 2 },
          { type: 'remove_item', value: 1, itemId: 'purified_water', itemQuantity: 2 },
        ],
        successEffects: [
          { type: 'add_item', value: 1, itemId: 'map_fragment', itemQuantity: 1 },
          { type: 'unlock_recipe', value: 1 },
          { type: 'sanity', value: 15 },
        ],
      },
      {
        label: '小气交易',
        requiredItem: 'canned_food',
        requiredItemQuantity: 1,
        effects: [{ type: 'remove_item', value: 1, itemId: 'canned_food', itemQuantity: 1 }],
        successEffects: [{ type: 'add_item', value: 1, itemId: 'scrap_metal', itemQuantity: 3 }],
      },
      { label: '拒绝接待', effects: [{ type: 'sanity', value: -5 }] },
    ],
  },
  {
    type: 'weather_accident',
    titleZh: '天气事故',
    titleEn: 'Weather Accident',
    descZh: '突如其来的极端天气让你措手不及！',
    descEn: 'Sudden extreme weather catches you off guard!',
    severity: 'major',
    weight: 6,
    effects: [],
    choicesZh: [
      { label: '躲在原地', effects: [{ type: 'temperature', value: -5 }, { type: 'health', value: -10 }, { type: 'sanity', value: -5 }] },
    ],
    requiredWeather: ['storm', 'heatwave', 'coldwave'],
  },
  {
    type: 'resource_discovery',
    titleZh: '资源发现',
    titleEn: 'Resource Discovery',
    descZh: '你在探索中发现了一个新的资源点！',
    descEn: 'You discovered a new resource location during exploration!',
    severity: 'trivial',
    weight: 9,
    effects: [
      { type: 'add_item', value: 1, itemId: 'wood', itemQuantity: 5 },
      { type: 'add_item', value: 1, itemId: 'stone', itemQuantity: 3 },
      { type: 'set_flag', value: 1, flagName: 'found_new_resource' },
    ],
  },
  {
    type: 'injury',
    titleZh: '意外受伤',
    titleEn: 'Accidental Injury',
    descZh: '你在行动中不小心受伤了！',
    descEn: 'You accidentally injured yourself during activity!',
    severity: 'moderate',
    weight: 8,
    effects: [{ type: 'injure', value: 1 }, { type: 'health', value: -15 }],
  },
  {
    type: 'illness',
    titleZh: '疾病侵袭',
    titleEn: 'Illness',
    descZh: '你感觉身体不适，可能是生病了...',
    descEn: 'You feel unwell. You might be getting sick...',
    severity: 'moderate',
    weight: 5,
    effects: [
      { type: 'health', value: -10 },
      { type: 'stamina', value: -30 },
      { type: 'hunger', value: -10 },
    ],
    choicesZh: [
      {
        label: '服用药物',
        requiredItem: 'medicine',
        effects: [{ type: 'remove_item', value: 1, itemId: 'medicine', itemQuantity: 1 }, { type: 'health', value: 25 }],
      },
      { label: '休息恢复', effects: [{ type: 'sanity', value: -10 }, { type: 'days_skipped', value: 1 }] },
    ],
  },
];

export class EventSystem {
  private events: Map<string, GameEvent> = new Map();
  private textProvider: TextProvider;
  private characterStatus: CharacterStatusManager;
  private resourceManager: ResourceManager;
  private campManager: CampManager;
  private currentTick: number = 0;
  private eventCooldown: number = 0;
  private language: 'zh-CN' | 'en-US';
  private eventsEncountered: number = 0;
  private animalsDefeated: number = 0;
  private npcsMet: number = 0;

  constructor(
    textProvider: TextProvider,
    characterStatus: CharacterStatusManager,
    resourceManager: ResourceManager,
    campManager: CampManager,
    language: 'zh-CN' | 'en-US' = 'zh-CN'
  ) {
    this.textProvider = textProvider;
    this.characterStatus = characterStatus;
    this.resourceManager = resourceManager;
    this.campManager = campManager;
    this.language = language;
    this.registerDefaultEvents();
  }

  getEventsEncountered(): number {
    return this.eventsEncountered;
  }

  getAnimalsDefeated(): number {
    return this.animalsDefeated;
  }

  getNpcsMet(): number {
    return this.npcsMet;
  }

  private registerDefaultEvents(): void {
    DEFAULT_EVENTS_ZH.forEach((template, index) => {
      const choices: EventChoice[] = [];
      const choiceTemplates = this.language === 'zh-CN' ? template.choicesZh : undefined;
      if (choiceTemplates) {
        choiceTemplates.forEach((c, i) => {
          choices.push({ id: `choice-${index}-${i}`, ...c });
        });
      }

      const event: GameEvent = {
        id: `evt-default-${index}`,
        type: template.type,
        severity: template.severity,
        title: this.language === 'zh-CN' ? template.titleZh : template.titleEn,
        description: this.language === 'zh-CN' ? template.descZh : template.descEn,
        choices: choices.length > 0 ? choices : undefined,
        effects: template.effects,
        weight: template.weight,
        minDay: template.minDay,
        maxDay: template.maxDay,
        requiredWeather: template.requiredWeather,
        requiredSeason: template.requiredSeason,
      };
      this.events.set(event.id, event);
    });
  }

  registerEvent(event: GameEvent): void {
    if (this.events.has(event.id)) {
      throw new Error(`Event with id "${event.id}" already registered.`);
    }
    this.events.set(event.id, { ...event });
  }

  registerEvents(events: GameEvent[]): void {
    events.forEach((e) => this.registerEvent(e));
  }

  getEvent(id: string): GameEvent | undefined {
    return this.events.get(id);
  }

  getAllEvents(): GameEvent[] {
    return Array.from(this.events.values());
  }

  setLanguage(language: 'zh-CN' | 'en-US'): void {
    this.language = language;
  }

  private getEligibleEvents(
    dayNumber: number,
    weather: WeatherState,
    campSafety: number
  ): GameEvent[] {
    return this.getAllEvents().filter((event) => {
      if (event.minDay !== undefined && dayNumber < event.minDay) return false;
      if (event.maxDay !== undefined && dayNumber > event.maxDay) return false;
      if (event.requiredWeather && !event.requiredWeather.includes(weather.type)) return false;
      if (event.requiredSeason && !event.requiredSeason.includes(weather.season)) return false;
      return true;
    });
  }

  pickRandomEvent(
    dayNumber: number,
    weather: WeatherState,
    campSafety: number
  ): GameEvent | null {
    const eligible = this.getEligibleEvents(dayNumber, weather, campSafety);
    if (eligible.length === 0) return null;

    const adjustedWeights = eligible.map((event) => {
      let weight = event.weight;
      if (event.type === 'bandit_raid' || event.type === 'animal_attack') {
        weight *= (100 - campSafety) / 50;
      }
      if (event.type === 'weather_accident' && (weather.type === 'storm' || weather.type === 'coldwave' || weather.type === 'heatwave')) {
        weight *= 3;
      }
      if (event.type === 'lost' && weather.type === 'fog') {
        weight *= 2.5;
      }
      return weight;
    });

    const totalWeight = adjustedWeights.reduce((sum, w) => sum + w, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < eligible.length; i++) {
      random -= adjustedWeights[i];
      if (random <= 0) {
        return eligible[i];
      }
    }

    return eligible[eligible.length - 1];
  }

  applyEffects(effects: EventEffect[]): DisplayMessage[] {
    const messages: DisplayMessage[] = [];

    for (const effect of effects) {
      switch (effect.type) {
        case 'health':
          this.characterStatus.modifyHealth(effect.value);
          break;
        case 'hunger':
          this.characterStatus.modifyHunger(effect.value);
          break;
        case 'thirst':
          this.characterStatus.modifyThirst(effect.value);
          break;
        case 'temperature':
          this.characterStatus.modifyTemperature(effect.value);
          break;
        case 'sanity':
          this.characterStatus.modifySanity(effect.value);
          break;
        case 'stamina':
          this.characterStatus.modifyStamina(effect.value);
          break;
        case 'add_item':
          if (effect.itemId && effect.itemQuantity) {
            this.resourceManager.addItem(effect.itemId, effect.itemQuantity);
            const def = this.resourceManager.getItemDefinition(effect.itemId);
            messages.push({
              id: `add-item-${this.currentTick}-${effect.itemId}`,
              text: this.textProvider.get('gather.success', {
                itemName: def?.name || effect.itemId,
                quantity: effect.itemQuantity,
              }),
              type: 'success',
              timestamp: Date.now(),
              category: 'event',
            });
          }
          break;
        case 'remove_item':
          if (effect.itemId && effect.itemQuantity) {
            this.resourceManager.removeItem(effect.itemId, effect.itemQuantity);
          }
          break;
        case 'unlock_recipe':
          messages.push({
            id: `unlock-${this.currentTick}`,
            text: this.textProvider.get('craft.unlock', { recipeName: '神秘配方' }),
            type: 'success',
            timestamp: Date.now(),
            category: 'event',
          });
          break;
        case 'damage_facility':
          const facilities = this.campManager.getPlacedFacilities();
          if (facilities.length > 0) {
            const idx = Math.floor(Math.random() * facilities.length);
            messages.push(...this.campManager.damageFacility(idx, effect.value));
          }
          break;
        case 'set_flag':
          if (effect.flagName) {
            this.campManager.setFlag(effect.flagName, true);
          }
          break;
        case 'modify_safety':
          break;
        case 'days_skipped':
          break;
        case 'poison':
          messages.push(...this.characterStatus.poison(Math.max(1, effect.value)));
          break;
        case 'injure':
          messages.push(...this.characterStatus.injure(Math.max(1, effect.value)));
          break;
      }

      if (effect.message) {
        messages.push({
          id: `effect-msg-${this.currentTick}-${Math.random().toString(36).substr(2, 9)}`,
          text: effect.message,
          type: 'info',
          timestamp: Date.now(),
          category: 'event',
        });
      }
    }

    return messages;
  }

  triggerEvent(
    dayNumber: number,
    weather: WeatherState,
    campSafety: number
  ): EventResult | null {
    if (this.eventCooldown > 0) {
      this.eventCooldown--;
      return null;
    }

    const baseChance = 0.15;
    const dangerModifier = Math.max(0, (100 - campSafety) / 200);
    const totalChance = baseChance + dangerModifier;

    if (Math.random() > totalChance) {
      return null;
    }

    const event = this.pickRandomEvent(dayNumber, weather, campSafety);
    if (!event) return null;

    this.eventsEncountered++;
    this.eventCooldown = 5;

    const messages: DisplayMessage[] = [
      {
        id: `event-trigger-${this.currentTick}`,
        text: this.textProvider.get('event.triggered', { eventTitle: event.title }),
        type: event.severity === 'critical' || event.severity === 'major' ? 'danger' : 'warning',
        timestamp: Date.now(),
        category: 'event',
      },
    ];

    if (event.type === 'npc_encounter' || event.type === 'traveler' || event.type === 'rescue') {
      this.npcsMet++;
    }

    const effectsApplied = [...event.effects];
    messages.push(...this.applyEffects(event.effects));

    return {
      event,
      effectsApplied,
      messages,
    };
  }

  makeChoice(eventResult: EventResult, choiceId: string): EventResult {
    const event = eventResult.event;
    if (!event.choices) return eventResult;

    const choice = event.choices.find((c) => c.id === choiceId);
    if (!choice) return eventResult;

    const messages: DisplayMessage[] = [...eventResult.messages];
    let effectsApplied = [...eventResult.effectsApplied];
    let success = true;

    if (choice.requiredItem) {
      const qty = choice.requiredItemQuantity || 1;
      if (this.resourceManager.getInventoryQuantity(choice.requiredItem) < qty) {
        messages.push({
          id: `choice-no-item-${this.currentTick}`,
          text: '缺少所需物品，无法执行此选择。',
          type: 'warning',
          timestamp: Date.now(),
          category: 'event',
        });
        return { ...eventResult, messages, effectsApplied, choiceMade: choiceId, success: false };
      }
    }

    effectsApplied.push(...choice.effects);
    messages.push(...this.applyEffects(choice.effects));

    if (choice.successChance !== undefined) {
      success = Math.random() < choice.successChance;
      if (success && choice.successEffects) {
        effectsApplied.push(...choice.successEffects);
        messages.push(...this.applyEffects(choice.successEffects));
        messages.push({
          id: `choice-success-${this.currentTick}`,
          text: this.textProvider.get('event.choice.success', { message: '' }),
          type: 'success',
          timestamp: Date.now(),
          category: 'event',
        });

        if (event.type === 'animal_attack') {
          this.animalsDefeated++;
        }
      } else if (!success && choice.failureEffects) {
        effectsApplied.push(...choice.failureEffects);
        messages.push(...this.applyEffects(choice.failureEffects));
        messages.push({
          id: `choice-fail-${this.currentTick}`,
          text: this.textProvider.get('event.choice.failure', { message: '' }),
          type: 'danger',
          timestamp: Date.now(),
          category: 'event',
        });
      }
    }

    return {
      ...eventResult,
      effectsApplied,
      messages,
      choiceMade: choiceId,
      success,
    };
  }

  tick(): void {
    this.currentTick++;
    if (this.eventCooldown > 0) this.eventCooldown--;
  }

  reset(): void {
    this.currentTick = 0;
    this.eventCooldown = 0;
    this.eventsEncountered = 0;
    this.animalsDefeated = 0;
    this.npcsMet = 0;
  }
}
