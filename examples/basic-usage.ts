import { SurvivalGameSDK } from '../src';

function log(label: string, value: any): void {
  const separator = '─'.repeat(50);
  console.log(`\n${separator}`);
  console.log(`📌 ${label}`);
  console.log(separator);
  if (value !== undefined && value !== null) {
    if (typeof value === 'object') {
      console.log(JSON.stringify(value, null, 2));
    } else {
      console.log(value);
    }
  }
}

function runExample(): void {
  console.log('\n' + '═'.repeat(60));
  console.log('  🏕️  Survival Game SDK - 使用示例');
  console.log('═'.repeat(60));

  const sdk = new SurvivalGameSDK({
    tickIntervalSeconds: 60,
    startSeason: 'spring',
    language: 'zh-CN',
  });

  sdk.registerDefaults();
  log('SDK 初始化完成', '已注册默认物品、配方、设施和采集点');

  const items = sdk.getAllItemDefinitions();
  log(`已注册物品总数 (${items.length})`, items.slice(0, 5).map((i) => `${i.id}: ${i.name} [${i.category}]`));

  const recipes = sdk.getAllRecipes();
  log(`已注册配方总数 (${recipes.length})`, recipes.map((r) => `${r.id}: ${r.name} (${r.unlocked ? '已解锁' : '未解锁'})`));

  const facilities = sdk.getAllFacilityDefinitions();
  log(`已注册设施总数 (${facilities.length})`, facilities.map((f) => `${f.id}: ${f.name}`));

  const spots = sdk.getAllGatherSpots();
  log(`已注册采集点总数 (${spots.length})`, spots.map((s) => `${s.id}: ${s.name}`));

  sdk.addItem('wood', 20);
  sdk.addItem('stone', 15);
  sdk.addItem('cloth', 10);
  sdk.addItem('rope', 5);
  sdk.addItem('berry', 8);
  sdk.addItem('purified_water', 5);
  sdk.addItem('bandage', 3);
  log('初始库存', sdk.getInventory().map((i) => {
    const def = sdk.getItemDefinition(i.itemId);
    return `${def?.name || i.itemId} x${i.quantity}`;
  }));

  let gatherResult = sdk.gather('forest', 'axe');
  log('【第1次采集 - 森林 (使用斧头)】', gatherResult.messages.map((m) => m.text));

  gatherResult = sdk.gather('lake');
  log('【第2次采集 - 湖泊】', gatherResult.messages.map((m) => m.text));

  const buildResult1 = sdk.build('campfire');
  log('【建造 - 篝火】', buildResult1.message);

  const buildResult2 = sdk.build('tent');
  log('【建造 - 简易帐篷】', buildResult2.message);

  const canCraftAxe = sdk.canCraft('recipe_axe');
  log('【能否制作斧头】', `${canCraftAxe.canCraft} - ${canCraftAxe.reason || '可以制作'}`);

  if (canCraftAxe.canCraft) {
    const craftResult = sdk.craft('recipe_axe');
    log('【制作 - 斧头】', craftResult.message);
  }

  const canCraftSpear = sdk.canCraft('recipe_spear');
  if (canCraftSpear.canCraft) {
    const craftResult = sdk.craft('recipe_spear');
    log('【制作 - 长矛】', craftResult.message);
  }

  log('【当前库存】', sdk.getInventory().map((i) => {
    const def = sdk.getItemDefinition(i.itemId);
    return `${def?.name || i.itemId} x${i.quantity}`;
  }));

  log('【当前角色状态】', sdk.getCharacterStatus());
  log('【当前天气】', sdk.getWeatherState());
  log('【营地状态】', {
    hasShelter: sdk.getCampState().hasShelter,
    hasFire: sdk.getCampState().hasFire,
    hasDefense: sdk.getCampState().hasDefense,
    safetyScore: sdk.getCampState().safetyScore,
    comfortScore: sdk.getCampState().comfortScore,
  });

  const safetyEval = sdk.evaluateSafety();
  log('【安全评估】', `${safetyEval.level} (${safetyEval.score}/100) - ${safetyEval.message}`);

  console.log('\n' + '─'.repeat(60));
  console.log('⏱️  开始推进时间 (模拟 20 个 tick)');
  console.log('─'.repeat(60));

  for (let i = 1; i <= 20; i++) {
    const tickResult = sdk.tick();

    const notableMessages = tickResult.messages.filter(
      (m) => m.type !== 'info' || tickResult.dayPassed || tickResult.weatherChanged
    );

    if (notableMessages.length > 0 || tickResult.newAchievements.length > 0 || tickResult.triggeredEvent) {
      console.log(`\n── Tick ${tickResult.tickNumber} ──`);
      if (tickResult.dayPassed) {
        console.log(`  📅 第 ${tickResult.newDayNumber} 天!`);
      }
      if (tickResult.weatherChanged && tickResult.newWeather) {
        console.log(`  🌤️  天气变化: ${tickResult.newWeather.type} (${tickResult.newWeather.temperature}°C)`);
      }
      notableMessages.forEach((m) => {
        const emoji = m.type === 'danger' ? '⚠️ ' : m.type === 'warning' ? '⚡ ' : m.type === 'success' ? '✅ ' : 'ℹ️  ';
        console.log(`  ${emoji}${m.text}`);
      });
      if (tickResult.newAchievements.length > 0) {
        tickResult.newAchievements.forEach((a) => {
          console.log(`  🏆 成就: ${a.name} - ${a.description}`);
        });
      }
      if (tickResult.triggeredEvent) {
        const event = tickResult.triggeredEvent;
        console.log(`  🎲 事件: [${event.severity}] ${event.title}`);
        console.log(`      ${event.description}`);
        if (event.choices && event.choices.length > 0) {
          console.log(`      可选选项:`);
          event.choices.forEach((c) => {
            const reqText = c.requiredItem ? ` [需要: ${c.requiredItem}${c.requiredItemQuantity ? 'x' + c.requiredItemQuantity : ''}]` : '';
            const chanceText = c.successChance ? ` (成功率: ${Math.round(c.successChance * 100)}%)` : '';
            console.log(`        - ${c.label}${reqText}${chanceText}`);
          });
          if (event.choices.length > 0) {
            const choiceId = event.choices[event.choices.length - 1].id;
            const choiceResult = sdk.makeEventChoice(choiceId);
            if (choiceResult && choiceResult.choiceMade) {
              console.log(`      -> 做出选择: ${event.choices.find(c => c.id === choiceId)?.label}`);
              console.log(`      -> 结果: ${choiceResult.success ? '成功!' : '失败...'}`);
            }
          }
        }
      }
    }

    if (sdk.isGameOver()) {
      console.log('\n💀 游戏结束!');
      console.log(sdk.getGameOverMessage());
      break;
    }
  }

  log('【最终角色状态】', sdk.getCharacterStatus());
  log('【最终天气】', {
    type: sdk.getWeatherState().type,
    season: sdk.getWeatherState().season,
    timeOfDay: sdk.getWeatherState().timeOfDay,
    temperature: sdk.getWeatherState().temperature,
    dayNumber: sdk.getWeatherState().dayNumber,
  });

  const stats = sdk.getSurvivalStats();
  log('【生存统计数据】', {
    生存天数: stats.survivalDays,
    总tick数: stats.totalTicks,
    制作物品数: stats.itemsCrafted,
    建造设施数: stats.facilitiesBuilt,
    采集物品数: stats.itemsGathered,
    遭遇事件数: stats.eventsEncountered,
    击退野兽数: stats.animalsDefeated,
    解锁配方数: stats.recipesUnlocked,
    死里逃生次数: stats.totalDeathsAvoided,
  });

  const unlockedAchievements = sdk.getUnlockedAchievements();
  log(`【已解锁成就 (${unlockedAchievements.length} / ${sdk.getAllAchievements().length})】`,
    unlockedAchievements.map((a) => `[${a.category}] ${a.name}`)
  );

  const allAchievements = sdk.getAllAchievements();
  log('【所有成就列表】', allAchievements.map((a) =>
    `${a.unlocked ? '✅' : '🔒'} ${a.name} - ${a.description}`
  ));

  console.log('\n' + '─'.repeat(60));
  console.log('📖 示例: 使用物品');
  console.log('─'.repeat(60));

  console.log('使用野果前的状态:');
  console.log(`  饥饿: ${sdk.getCharacterStatus().hunger.toFixed(1)}`);
  console.log(`  口渴: ${sdk.getCharacterStatus().thirst.toFixed(1)}`);

  const useMessages = sdk.useItem('berry');
  log('【使用野果】', useMessages.map((m) => m.text));

  console.log('使用野果后的状态:');
  console.log(`  饥饿: ${sdk.getCharacterStatus().hunger.toFixed(1)}`);
  console.log(`  口渴: ${sdk.getCharacterStatus().thirst.toFixed(1)}`);

  console.log('\n' + '─'.repeat(60));
  console.log('📖 示例: 测试提示文案获取');
  console.log('─'.repeat(60));

  const testTexts: { key: string; vars: Record<string, string | number> }[] = [
    { key: 'status.hunger.low', vars: {} },
    { key: 'status.health.critical', vars: {} },
    { key: 'weather.change.storm', vars: {} },
    { key: 'craft.success', vars: { itemName: '测试物品', quantity: 3 } },
    { key: 'general.dayPassed', vars: { dayNumber: 99 } },
    { key: 'camp.safety.high', vars: {} },
    { key: 'achievement.unlock', vars: { name: '传奇生存者' } },
  ];

  testTexts.forEach(({ key, vars }) => {
    console.log(`  ${key} => "${sdk.getText(key, vars)}"`);
  });

  console.log('\n' + '═'.repeat(60));
  console.log('  ✅ 示例运行完成!');
  console.log('═'.repeat(60) + '\n');
}

runExample();
