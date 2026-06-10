import {
  Achievement,
  AchievementCheckStats,
  DisplayMessage,
} from './types';
import { TextProvider } from './texts';

const createDefaultAchievements = (language: 'zh-CN' | 'en-US'): Achievement[] => {
  const getName = (zh: string, en: string) => (language === 'zh-CN' ? zh : en);
  const getDesc = (zh: string, en: string) => (language === 'zh-CN' ? zh : en);

  return [
    {
      id: 'survivor_1day',
      name: getName('存活一天', 'First Day'),
      description: getDesc('成功存活满1天', 'Survive for 1 full day'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.survivalDays >= 1,
    },
    {
      id: 'survivor_7days',
      name: getName('存活一周', 'One Week'),
      description: getDesc('成功存活满7天', 'Survive for 7 days'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.survivalDays >= 7,
    },
    {
      id: 'survivor_30days',
      name: getName('坚韧不拔', 'One Month'),
      description: getDesc('成功存活满30天', 'Survive for 30 days'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.survivalDays >= 30,
    },
    {
      id: 'survivor_100days',
      name: getName('生存大师', 'Survival Master'),
      description: getDesc('成功存活满100天', 'Survive for 100 days'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.survivalDays >= 100,
    },
    {
      id: 'crafter_first',
      name: getName('初次制作', 'First Craft'),
      description: getDesc('制作第一件物品', 'Craft your first item'),
      category: 'crafting',
      unlocked: false,
      checkCondition: (s) => s.totalItemsCrafted >= 1,
    },
    {
      id: 'crafter_10',
      name: getName('能工巧匠', 'Craftsman'),
      description: getDesc('累计制作10件物品', 'Craft 10 items total'),
      category: 'crafting',
      unlocked: false,
      checkCondition: (s) => s.totalItemsCrafted >= 10,
    },
    {
      id: 'crafter_50',
      name: getName('制作达人', 'Master Crafter'),
      description: getDesc('累计制作50件物品', 'Craft 50 items total'),
      category: 'crafting',
      unlocked: false,
      checkCondition: (s) => s.totalItemsCrafted >= 50,
    },
    {
      id: 'unlock_recipes_5',
      name: getName('配方收集者', 'Recipe Collector'),
      description: getDesc('解锁5个配方', 'Unlock 5 recipes'),
      category: 'crafting',
      unlocked: false,
      checkCondition: (s) => s.totalRecipesUnlocked >= 5,
    },
    {
      id: 'builder_first',
      name: getName('安家落户', 'First Build'),
      description: getDesc('建造第一个设施', 'Build your first facility'),
      category: 'exploration',
      unlocked: false,
      checkCondition: (s) => s.facilitiesBuilt.length >= 1,
    },
    {
      id: 'builder_shelter',
      name: getName('遮风挡雨', 'Shelter Builder'),
      description: getDesc('建造一个避难所', 'Build a shelter'),
      category: 'exploration',
      unlocked: false,
      checkCondition: (s) =>
        s.facilitiesBuilt.some(
          (f) =>
            f.includes('shelter') ||
            f.includes('tent') ||
            f.includes('house') ||
            f.includes('hut') ||
            f.includes('bunker')
        ),
    },
    {
      id: 'hunter',
      name: getName('猎人', 'Hunter'),
      description: getDesc('击退一次野兽袭击', 'Defeat a wild animal attack'),
      category: 'combat',
      unlocked: false,
      checkCondition: (s) => s.totalAnimalsDefeated >= 1,
    },
    {
      id: 'hunter_10',
      name: getName('荒野猎手', 'Wild Hunter'),
      description: getDesc('击退10次野兽袭击', 'Defeat 10 wild animal attacks'),
      category: 'combat',
      unlocked: false,
      checkCondition: (s) => s.totalAnimalsDefeated >= 10,
    },
    {
      id: 'survivor_coldwave',
      name: getName('耐寒者', 'Cold Survivor'),
      description: getDesc('在寒潮中存活下来', 'Survive a cold wave'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.flags['survived_coldwave'] === true,
    },
    {
      id: 'survivor_heatwave',
      name: getName('耐热者', 'Heat Survivor'),
      description: getDesc('在热浪中存活下来', 'Survive a heat wave'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.flags['survived_heatwave'] === true,
    },
    {
      id: 'survivor_storm',
      name: getName('风雨无阻', 'Storm Survivor'),
      description: getDesc('在暴风雨中存活下来', 'Survive a storm'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.flags['survived_storm'] === true,
    },
    {
      id: 'events_survivor_10',
      name: getName('久经沙场', 'Event Survivor'),
      description: getDesc('经历并存活10个事件', 'Survive 10 events'),
      category: 'survival',
      unlocked: false,
      checkCondition: (s) => s.totalEventsSurvived >= 10,
    },
    {
      id: 'collector_wood_100',
      name: getName('伐木工人', 'Lumberjack'),
      description: getDesc('累计收集100单位木材', 'Collect 100 wood units'),
      category: 'exploration',
      unlocked: false,
      checkCondition: (s) => (s.itemsCollected['wood'] || 0) >= 100,
    },
    {
      id: 'collector_stone_50',
      name: getName('采石工人', 'Miner'),
      description: getDesc('累计收集50单位石头', 'Collect 50 stone units'),
      category: 'exploration',
      unlocked: false,
      checkCondition: (s) => (s.itemsCollected['stone'] || 0) >= 50,
    },
    {
      id: 'social_first',
      name: getName('社交达人', 'First Contact'),
      description: getDesc('遇到第一位NPC', 'Meet your first NPC'),
      category: 'social',
      unlocked: false,
      checkCondition: (s) => s.npcsMet >= 1,
    },
    {
      id: 'near_death',
      name: getName('九死一生', 'Near Death'),
      description: getDesc('生命值降到10以下后存活', 'Survive with health below 10'),
      category: 'special',
      unlocked: false,
      checkCondition: (s) => s.lowestHealthReached <= 10 && s.survivalDays >= 1,
    },
    {
      id: 'fasting_3days',
      name: getName('绝食挑战', 'Fasting Challenge'),
      description: getDesc('连续3天不吃东西后存活', 'Survive 3 days without eating'),
      category: 'special',
      unlocked: false,
      checkCondition: (s) => s.longestTimeWithoutEating >= 72 * 60,
    },
  ];
};

export class AchievementTracker {
  private achievements: Map<string, Achievement> = new Map();
  private textProvider: TextProvider;
  private language: 'zh-CN' | 'en-US';
  private currentTick: number = 0;
  private unlockedCount: number = 0;

  constructor(
    textProvider: TextProvider,
    language: 'zh-CN' | 'en-US' = 'zh-CN'
  ) {
    this.textProvider = textProvider;
    this.language = language;
    this.initDefaultAchievements();
  }

  getUnlockedCount(): number {
    return this.unlockedCount;
  }

  private initDefaultAchievements(): void {
    const defaults = createDefaultAchievements(this.language);
    defaults.forEach((a) => this.achievements.set(a.id, a));
  }

  registerAchievement(achievement: Omit<Achievement, 'unlocked'>): void {
    if (this.achievements.has(achievement.id)) {
      throw new Error(`Achievement with id "${achievement.id}" already registered.`);
    }
    this.achievements.set(achievement.id, { ...achievement, unlocked: false });
  }

  registerAchievements(achievements: Omit<Achievement, 'unlocked'>[]): void {
    achievements.forEach((a) => this.registerAchievement(a));
  }

  getAchievement(id: string): Achievement | undefined {
    return this.achievements.get(id);
  }

  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values());
  }

  getUnlockedAchievements(): Achievement[] {
    return this.getAllAchievements().filter((a) => a.unlocked);
  }

  getLockedAchievements(): Achievement[] {
    return this.getAllAchievements().filter((a) => !a.unlocked);
  }

  checkAchievements(checkStats: AchievementCheckStats): {
    newlyUnlocked: Achievement[];
    messages: DisplayMessage[];
  } {
    const newlyUnlocked: Achievement[] = [];
    const messages: DisplayMessage[] = [];
    const now = Date.now();
    let survivalDays = checkStats.survivalDays;

    for (const achievement of this.achievements.values()) {
      if (achievement.unlocked) continue;

      try {
        if (achievement.checkCondition(checkStats)) {
          achievement.unlocked = true;
          achievement.unlockedAtDay = survivalDays;
          newlyUnlocked.push({ ...achievement });
          this.unlockedCount++;
          messages.push({
            id: `achievement-${this.currentTick}-${achievement.id}`,
            text: this.textProvider.get('achievement.unlock', { name: achievement.name }),
            type: 'success',
            timestamp: now,
            category: 'achievement',
          });
        }
      } catch (e) {
        // Ignore errors in achievement condition checks
      }
    }

    return { newlyUnlocked, messages };
  }

  setLanguage(language: 'zh-CN' | 'en-US'): void {
    if (this.language !== language) {
      this.language = language;
      const unlockedIds = new Set(this.getUnlockedAchievements().map((a) => a.id));
      const unlockedDays: Record<string, number> = {};
      for (const a of this.achievements.values()) {
        if (a.unlocked && a.unlockedAtDay !== undefined) {
          unlockedDays[a.id] = a.unlockedAtDay;
        }
      }

      this.achievements.clear();
      this.initDefaultAchievements();

      for (const id of unlockedIds) {
        const ach = this.achievements.get(id);
        if (ach) {
          ach.unlocked = true;
          ach.unlockedAtDay = unlockedDays[id];
        }
      }
    }
  }

  tick(): void {
    this.currentTick++;
  }

  reset(): void {
    this.currentTick = 0;
    this.unlockedCount = 0;
    for (const achievement of this.achievements.values()) {
      achievement.unlocked = false;
      achievement.unlockedAtDay = undefined;
    }
  }
}
