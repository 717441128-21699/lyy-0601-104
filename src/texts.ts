type Language = 'zh-CN' | 'en-US';

const texts: Record<Language, Record<string, string>> = {
  'zh-CN': {
    // Status warnings
    'status.hunger.low': '你感到非常饥饿，应该尽快找点东西吃。',
    'status.hunger.critical': '你的胃在剧烈绞痛，再不吃东西就会有生命危险！',
    'status.hunger.normal': '饥饿感有所缓解。',
    'status.thirst.low': '口干舌燥，你急需补充水分。',
    'status.thirst.critical': '严重脱水！再不喝水你就要昏倒了！',
    'status.thirst.normal': '解渴了，感觉好多了。',
    'status.temperature.cold': '你感到寒冷，体温正在下降。',
    'status.temperature.freezing': '体温过低！你快要冻僵了，快找地方取暖！',
    'status.temperature.hot': '天气太热，你开始出汗脱水。',
    'status.temperature.heatstroke': '中暑了！必须立即降温！',
    'status.temperature.normal': '体温恢复正常。',
    'status.health.low': '生命值危急！快使用药品或寻找救援。',
    'status.health.critical': '你濒临死亡！坚持住！',
    'status.health.recover': '伤势有所好转。',
    'status.injured': '你受伤了，行动变得迟缓。',
    'status.injured.cured': '伤口已经愈合。',
    'status.poisoned': '你中毒了，身体正在不断恶化。',
    'status.poisoned.cured': '毒素已经被清除。',
    'status.sanity.low': '你感到精神恍惚，出现了幻觉...',
    'status.stamina.low': '你疲惫不堪，需要休息。',
    'status.stamina.recovered': '精力恢复，状态良好。',

    // Weather messages
    'weather.change.clear': '天空放晴了，阳光明媚。',
    'weather.change.cloudy': '天空开始转阴。',
    'weather.change.rain': '开始下雨了，记得找地方避雨。',
    'weather.change.storm': '暴风雨来袭！赶紧躲避！',
    'weather.change.snow': '开始下雪了，注意保暖。',
    'weather.change.heatwave': '热浪滚滚！多喝水，避免中暑。',
    'weather.change.coldwave': '寒潮来袭！立刻寻找取暖方式！',
    'weather.change.fog': '起雾了，视线变得模糊。',
    'weather.time.dawn': '黎明破晓，新的一天开始了。',
    'weather.time.morning': '早晨到来，空气清新。',
    'weather.time.noon': '正午时分，太阳高悬。',
    'weather.time.afternoon': '下午时光，天气宜人。',
    'weather.time.dusk': '黄昏降临，夕阳西下。',
    'weather.time.night': '夜幕降临，保持警惕。',
    'weather.time.midnight': '深夜了，万物俱寂。',
    'weather.season.spring': '春天来了，万物复苏。',
    'weather.season.summer': '夏日炎炎，注意防暑。',
    'weather.season.autumn': '秋意渐浓，天气转凉。',
    'weather.season.winter': '寒冬将至，准备好保暖物资。',

    // Crafting
    'craft.success': '成功制作了：{itemName} x{quantity}',
    'craft.fail.missingMaterials': '材料不足，无法制作 {itemName}。',
    'craft.fail.missingTool': '缺少必要的工具：{toolName}。',
    'craft.fail.missingFacility': '需要使用设施：{facilityName}。',
    'craft.fail.locked': '配方尚未解锁。',
    'craft.unlock': '解锁了新配方：{recipeName}！',

    // Gathering
    'gather.success': '采集到了 {itemName} x{quantity}。',
    'gather.fail.stamina': '体力不足，无法采集。',
    'gather.fail.tool': '需要使用 {toolName} 才能采集。',
    'gather.fail.cooldown': '此处资源尚未恢复，请稍后再来。',

    // Camp
    'camp.build.success': '成功建造了 {facilityName}！',
    'camp.build.fail.materials': '建造材料不足。',
    'camp.facility.damaged': '{facilityName} 受损了。',
    'camp.facility.destroyed': '{facilityName} 已经毁坏。',
    'camp.facility.repaired': '成功修复了 {facilityName}。',
    'camp.safety.high': '营地固若金汤，很安全。',
    'camp.safety.medium': '营地还算安全，注意防范。',
    'camp.safety.low': '营地防御薄弱，容易遭受袭击！',
    'camp.shelter.none': '你没有任何避难所，暴露在野外很危险。',

    // Events
    'event.triggered': '突发事件：{eventTitle}',
    'event.choice.success': '选择成功！{message}',
    'event.choice.failure': '选择失败...{message}',
    'event.animal_attack': '野兽袭击！',
    'event.lost': '你在荒野中迷失了方向...',
    'event.rescue': '救援队找到了你！',
    'event.found_supplies': '你发现了一批补给物资！',
    'event.bandit_raid': '土匪袭击了营地！',
    'event.traveler': '一位旅行者路过你的营地。',
    'event.resource_discovery': '你发现了一个新的资源点！',

    // Achievements
    'achievement.unlock': '成就解锁：{name}！',
    'achievement.survivor_1day': '存活了一天',
    'achievement.survivor_7days': '存活了一周',
    'achievement.survivor_30days': '存活了一个月',
    'achievement.survivor_100days': '生存大师！存活了100天',
    'achievement.crafter_first': '初次制作',
    'achievement.crafter_10': '制作了10件物品',
    'achievement.builder_first': '初次建造',
    'achievement.hunter': '击退了野兽袭击',
    'achievement.survivor_coldwave': '在寒潮中存活',
    'achievement.survivor_heatwave': '在热浪中存活',
    'achievement.survivor_storm': '在暴风雨中存活',

    // General
    'general.dayPassed': '第 {dayNumber} 天结束了。',
    'general.newDay': '第 {dayNumber} 天开始。',
    'general.item.decayed': '{itemName} 已经腐烂变质了。',
    'general.item.broken': '{itemName} 已经损坏无法使用。',
    'general.item.consumed': '使用了 {itemName}。',
    'general.gameOver': '你没能活下来...生存了 {days} 天。',
  },
  'en-US': {
    // Status warnings
    'status.hunger.low': 'You are very hungry. Find something to eat.',
    'status.hunger.critical': 'Your stomach is in agony. Find food NOW or risk death!',
    'status.hunger.normal': 'Your hunger has been relieved.',
    'status.thirst.low': 'Your mouth is dry. You need water urgently.',
    'status.thirst.critical': 'Severe dehydration! Drink water NOW or collapse!',
    'status.thirst.normal': 'Quenched your thirst. Feeling better.',
    'status.temperature.cold': 'You are feeling cold. Body temperature dropping.',
    'status.temperature.freezing': 'Hypothermia! Find warmth NOW before you freeze!',
    'status.temperature.hot': 'It is too hot. You are sweating and dehydrating.',
    'status.temperature.heatstroke': 'Heatstroke! Cool down immediately!',
    'status.temperature.normal': 'Body temperature back to normal.',
    'status.health.low': 'Health critical! Use medicine or find help.',
    'status.health.critical': 'You are dying! Hang on!',
    'status.health.recover': 'Your wounds are healing.',
    'status.injured': 'You are injured. Movement is slowed.',
    'status.injured.cured': 'Wounds have healed.',
    'status.poisoned': 'You are poisoned. Your condition is worsening.',
    'status.poisoned.cured': 'Poison has been cleansed from your body.',
    'status.sanity.low': 'You feel delirious. Hallucinations appear...',
    'status.stamina.low': 'You are exhausted. Need to rest.',
    'status.stamina.recovered': 'Stamina restored. Feeling good.',

    // Weather messages
    'weather.change.clear': 'The sky clears. Sunny weather.',
    'weather.change.cloudy': 'The sky becomes overcast.',
    'weather.change.rain': 'It started raining. Find shelter.',
    'weather.change.storm': 'Storm incoming! Take cover NOW!',
    'weather.change.snow': 'It started snowing. Keep warm.',
    'weather.change.heatwave': 'Heatwave! Drink more water to avoid heatstroke.',
    'weather.change.coldwave': 'Cold snap! Find warmth immediately!',
    'weather.change.fog': 'Fog rolled in. Visibility is reduced.',
    'weather.time.dawn': 'Dawn breaks. A new day begins.',
    'weather.time.morning': 'Morning arrives. Fresh air.',
    'weather.time.noon': 'Noon. The sun is high in the sky.',
    'weather.time.afternoon': 'Afternoon. Pleasant weather.',
    'weather.time.dusk': 'Dusk falls. Sun sets in the west.',
    'weather.time.night': 'Night falls. Stay alert.',
    'weather.time.midnight': 'Midnight. All is silent.',
    'weather.season.spring': 'Spring is here. Nature awakens.',
    'weather.season.summer': 'Summer heat. Stay cool.',
    'weather.season.autumn': 'Autumn approaches. Weather cools.',
    'weather.season.winter': 'Winter is coming. Prepare warm supplies.',

    // Crafting
    'craft.success': 'Successfully crafted: {itemName} x{quantity}',
    'craft.fail.missingMaterials': 'Insufficient materials to craft {itemName}.',
    'craft.fail.missingTool': 'Missing required tool: {toolName}.',
    'craft.fail.missingFacility': 'Requires facility: {facilityName}.',
    'craft.fail.locked': 'Recipe not yet unlocked.',
    'craft.unlock': 'New recipe unlocked: {recipeName}!',

    // Gathering
    'gather.success': 'Gathered {itemName} x{quantity}.',
    'gather.fail.stamina': 'Not enough stamina to gather.',
    'gather.fail.tool': 'Requires {toolName} to gather.',
    'gather.fail.cooldown': 'Resources have not regenerated yet. Come back later.',

    // Camp
    'camp.build.success': 'Successfully built {facilityName}!',
    'camp.build.fail.materials': 'Insufficient building materials.',
    'camp.facility.damaged': '{facilityName} has been damaged.',
    'camp.facility.destroyed': '{facilityName} has been destroyed.',
    'camp.facility.repaired': 'Successfully repaired {facilityName}.',
    'camp.safety.high': 'Camp is very safe and well-defended.',
    'camp.safety.medium': 'Camp is reasonably safe. Stay vigilant.',
    'camp.safety.low': 'Camp defenses are weak. Vulnerable to attacks!',
    'camp.shelter.none': 'You have no shelter. Exposed in the wild is dangerous.',

    // Events
    'event.triggered': 'Event: {eventTitle}',
    'event.choice.success': 'Success! {message}',
    'event.choice.failure': 'Failed... {message}',
    'event.animal_attack': 'Wild animal attack!',
    'event.lost': 'You got lost in the wilderness...',
    'event.rescue': 'A rescue team found you!',
    'event.found_supplies': 'You found a supply cache!',
    'event.bandit_raid': 'Bandits are raiding the camp!',
    'event.traveler': 'A traveler passes through your camp.',
    'event.resource_discovery': 'You discovered a new resource location!',

    // Achievements
    'achievement.unlock': 'Achievement Unlocked: {name}!',
    'achievement.survivor_1day': 'Survived one day',
    'achievement.survivor_7days': 'Survived one week',
    'achievement.survivor_30days': 'Survived one month',
    'achievement.survivor_100days': 'Survival Master! Survived 100 days',
    'achievement.crafter_first': 'First Craft',
    'achievement.crafter_10': 'Crafted 10 items',
    'achievement.builder_first': 'First Build',
    'achievement.hunter': 'Defeated a wild animal',
    'achievement.survivor_coldwave': 'Survived a cold wave',
    'achievement.survivor_heatwave': 'Survived a heat wave',
    'achievement.survivor_storm': 'Survived a storm',

    // General
    'general.dayPassed': 'Day {dayNumber} has ended.',
    'general.newDay': 'Day {dayNumber} begins.',
    'general.item.decayed': '{itemName} has decayed and is no longer edible.',
    'general.item.broken': '{itemName} is broken and unusable.',
    'general.item.consumed': 'Used {itemName}.',
    'general.gameOver': 'You did not survive... Lasted {days} days.',
  },
};

export class TextProvider {
  private language: Language;

  constructor(language: Language = 'zh-CN') {
    this.language = language;
  }

  setLanguage(language: Language): void {
    this.language = language;
  }

  get(key: string, variables: Record<string, string | number> = {}): string {
    let text = texts[this.language][key] || texts['en-US'][key] || key;
    for (const [varKey, varValue] of Object.entries(variables)) {
      text = text.replace(`{${varKey}}`, String(varValue));
    }
    return text;
  }

  has(key: string): boolean {
    return key in texts[this.language] || key in texts['en-US'];
  }
}
