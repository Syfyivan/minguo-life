// 《民国人生》v4.0「大时代 · 真传奇 · 全面好玩化」专项回归测试套件
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { renderOpeningView } from '../src/ui/views/opening.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';
import { renderTownView } from '../src/ui/views/town-view.js';
import { renderRightDrawer } from '../src/ui/views/drawers.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('v4.0 Pillar 1: 18 innate talents initialize deterministically, render on opening & left card, and apply bonuses', () => {
  assert.ok((C.talentsPack || []).length >= 18, '应具备至少 18 项开局天生禀赋');

  const openingHtml = renderOpeningView({ C, activeRegion: 'all', autoSummary: null, atlasCount: 0, selectedTalents: ['tl-iron-pen'] });
  assert.ok(openingHtml.includes('挑选天生禀赋') && openingHtml.includes('笔锋如刀'), '开局页应呈现天生禀赋挑选区');

  const plain = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 401, talentIds: ['tl-iron-body', 'tl-calm-mind'] });
  const base = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 401, talentIds: ['tl-iron-pen', 'tl-lucky-star'] });
  assert.deepEqual(base.talents, ['tl-iron-pen', 'tl-lucky-star']);
  assert.ok(base.attrs.knowledge >= (C.families.subeipoor.start.knowledge + 3), '笔锋如刀应生效开局学识加成');
  assert.ok(base.economyLedger.holdings.cash > plain.economyLedger.holdings.cash, '乱世吉星应生效开局现钞加成');

  const leftHtml = renderLeftLedger({ Game, C, state: base, showExactNumbers: true });
  assert.ok(leftHtml.includes('笔锋如刀') && leftHtml.includes('乱世吉星'), '左栏角色卡应展示玩家天生禀赋徽章');
});

test('v4.0 Pillar 2: 21 Era Waves render direct CTA on Era Brief cards (1922 Renxu, 1929 Red Army, 1937 All-out War, 1977 Gaokao) and execute full historical participation', () => {
  assert.ok((C.eraWavesPack || []).length >= 21, '应具备至少 21 处时代浪潮节点');

  // 1. 1922 壬戌学制：直接在「时代近况」下呈现「亲身投身此潮」按钮并可响应报考新学
  const s22 = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 402, talentIds: ['tl-photographic', 'tl-teacher-soul'] });
  s22.year = 1922;
  s22.age = 12;
  s22.economyLedger.holdings.cash = 5;
  s22.currentEraUpdates = [{ scope: '全国文教', title: '壬戌学制颁布与“六三三”新学制', text: '全国推行小学六年、初中三年、高中三年新学制。', known: true }];
  const stage22 = renderCenterStage({ Game, state: s22, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.ok(stage22.includes('亲身投身此潮') && stage22.includes('wave-1922-renxu-school'), '1922 壬戌学制新闻下应直接出现亲身投身此潮按钮');

  const openRes = Game.openEraWave(s22, 'wave-1922-renxu-school');
  assert.equal(openRes.ok, true);
  const waveView = renderCenterStage({ Game, state: s22, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.ok(waveView.includes('壬戌学制') && waveView.includes('契合天生禀赋'), '打开时代浪潮舞台时应高亮禀赋契合加成');

  Game.resolveEraWave(s22, 'enter-normal-vocational');
  assert.equal(s22.historyParticipation.activeWave, null);
  assert.ok(s22.historyParticipation.entries.some((e) => e.id === 'wave-1922-renxu-school'));
  assert.ok(s22.historyParticipation.unlockedLegends.includes('arc-legend-education'));
  assert.ok(Boolean(s22.contacts.leg_tao_xingzhi_like), '响应壬戌学制应结识时代教育先驱陶知行');

  // 2. 1929 偶遇红军与 1937 全面抗战（投笔从戎 & 奔赴延安/敌后八路军新四军）
  const red = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 403, talentIds: ['tl-spark-heart', 'tl-born-commander'] });
  red.year = 1929;
  red.age = 19;
  assert.equal(Game.openEraWave(red, 'wave-1929-red-spark').ok, true);
  Game.resolveEraWave(red, 'join-red-army');
  assert.equal(red.historyParticipation.militaryRank, '红军战士', '选择加入红军应正式授予红军战士履历');
  assert.ok(red.historyParticipation.unlockedLegends.includes('arc-legend-red-spark'));
  assert.ok(Boolean(red.contacts.leg_zhou_xinghuo), '加入红军应结识指导员周星火进入持续人物录');

  red.year = 1937;
  red.age = 27;
  assert.equal(Game.openEraWave(red, 'wave-1937-all-out-war').ok, true);
  Game.resolveEraWave(red, 'go-yanan-eighth-route');
  assert.ok(red.historyParticipation.badges.includes('奔赴延安与敌后抗日战士'));

  // 3. 1977 恢复高考
  red.year = 1977;
  red.age = 67;
  assert.equal(Game.openEraWave(red, 'wave-1977-gaokao-return').ok, true);
  Game.resolveEraWave(red, 'coach-or-sit-gaokao');
  assert.ok(red.historyParticipation.entries.some((e) => e.id === 'wave-1977-gaokao-return'));
});

test('v4.0 Pillar 3: all 7 five-act Legend Arcs (literature, architecture, general, red-spark, industry, medicine, education) play end-to-end and crown legendary titles', () => {
  const legendArcs = (C.storyArcsPack || []).filter((a) => a.category === 'legend-saga');
  assert.equal(legendArcs.length, 7, '应具备完整 7 大一代宗师/乱世脊梁 5 幕传奇长线');
  assert.ok((C.legendContactsPack || []).length >= 21, '应具备 21 位时代风流人物');

  for (const arc of legendArcs) {
    assert.equal(arc.acts.length, 5, `${arc.id} 必须为完整 5 幕史诗`);
    const s = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 404 });
    s.economyLedger.holdings.cash = 25;
    s.economyLedger.holdings.grain = 10;
    for (let step = 0; step < 5; step += 1) {
      s.year = 1928 + step * 7;
      s.age = s.year - s.identity.born;
      const presented = Game.checkAndTriggerStoryArc(s, { forceArcId: arc.id });
      assert.ok(presented && presented.options.length >= 1, `${arc.id} 第 ${step + 1} 幕未能展开`);
      const opt = presented.options.find((o) => o.enabled);
      Game.resolveStoryArcStep(s, opt.id);
    }
    assert.equal(s.storyArcs.progress[arc.id]?.completed, true, `${arc.id} 5 幕完成后应正式完结`);
    assert.ok((s.legendTitles || []).length >= 1, `${arc.id} 通关后应正式加冕传世封号`);
  }

  // 校验城埠「主动投身时代风口」面板可主动开启传奇线
  const h = Game.createGame({ familyKey: 'jiangnanshen', gender: '男', seed: 405, talentIds: ['tl-iron-pen', 'tl-master-artisan'] });
  h.year = 1927;
  h.age = 19;
  const townHtml = renderTownView({ Game, state: h, activeDistrict: 'teahouse' });
  assert.ok(townHtml.includes('主动投身时代风口') && townHtml.includes('名作与建树工坊'), '城埠茶馆应渲染主动风口与名作工坊');
  const startRes = Game.executeFreeTownOp(h, { type: 'start-legend-arc', arcId: 'arc-legend-literature' });
  assert.equal(startRes.ok, true);
  assert.equal(h.storyArcs.active?.arcId, 'arc-legend-literature');
});

test('v4.0 Pillar 4 & 5: custom Masterwork Workshop, annual royalties, real Market Rumor arbitrage, and青史馆/终局传记 weaving', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 406, talentIds: ['tl-iron-pen', 'tl-golden-abacus'] });
  s.year = 1930;
  s.age = 22;
  s.attrs.knowledge = 85;
  s.attrs.mind = 80;
  s.economyLedger.holdings.cash = 20;
  s.spirit = 12;

  // 1. 自定义命名创作并发表名作
  const cr = Game.executeFreeTownOp(s, { type: 'create-masterwork', creationType: 'book', title: '申江晨雾集' });
  assert.equal(cr.ok, true, `名作发表应成功（${cr.message}）`);
  assert.equal(s.creations.length, 1);
  assert.equal(s.creations[0].title, '申江晨雾集');
  assert.ok(['buzz', 'classic', 'legendary'].includes(s.creations[0].quality), `高属性+笔锋如刀应产出热议以上佳作（实际 ${s.creations[0].quality}）`);

  // 2. 市井真风闻真正左右下季市价（套利闭环！）
  const beforePrice = Game.computeSeasonalPrices(s).grainBuy;
  s.marketRumor = { targetYear: 1930, targetSeason: 1, targetLabel: '1930 年夏', commodity: 'grain', mult: 1.28, label: '糙米看涨', text: '风闻看涨' };
  s.season = 1;
  const rumorPrice = Game.computeSeasonalPrices(s);
  assert.ok(rumorPrice.activeRumor && rumorPrice.grainBuy > beforePrice, '市井真风闻应在对应目标季度真实推升市价供套利');

  // 3. 右栏《青史留名与传世名作馆》与终局传记第六章均应收录名作、封号与历史浪潮
  s.legendTitles.push('一代新文学巨匠');
  s.historyParticipation.entries.push({ id: 'wave-1922-renxu-school', year: 1922, eraTag: '壬戌学制', title: '壬戌学制', choiceId: 'enter-normal-vocational', choiceLabel: '报考师范科', badge: '壬戌新学第一届学子', fact: '报考新学' });
  const drawerHtml = renderRightDrawer({ Game, C, state: s, activeTab: 'timeline', logPage: 0 });
  assert.ok(drawerHtml.includes('青史留名与传世名作馆') && drawerHtml.includes('申江晨雾集') && drawerHtml.includes('一代新文学巨匠'), '生平轨迹抽屉应展示青史名作馆');
  const chs = Game.buildLifeChapters(s);
  assert.ok(chs[5].text.includes('一代新文学巨匠') && chs[5].text.includes('申江晨雾集') && chs[5].text.includes('壬戌学制'), '终局第六章应完整织入封号、名作与亲历历史');
});

test('v4.0 Pillar 6: schema 9 save migrates cleanly to schema 10 / v4.0.0 without re-triggering past historical waves', () => {
  const schema9Save = {
    format: 'minguo-life-save',
    schemaVersion: 9,
    gameVersion: '3.0.0',
    state: {
      identity: { id: 's9-1', name: '李秀禾', gender: '女', sex: 'female', familyKey: 'subeipoor', familyName: '苏北贫农家', born: 1910, place: '苏北乡村' },
      familyKey: 'subeipoor',
      year: 1955,
      age: 45,
      season: 0,
      timeMode: 'seasonal',
      pacePreference: 'adaptive',
      over: false,
      seed: 909,
      randomState: 909,
      attrs: { body: 55, knowledge: 62, craft: 54, mind: 66, network: 52, fame: 40 },
      res: { money: 40, health: 78, relation: 70, position: 48 },
      post1949Choice: 'mainland',
      facts: [{ id: 'birth', year: 1910, kind: 'identity', text: '旧档事实' }],
    },
  };
  const migrated = Game.importGame(JSON.stringify(schema9Save));
  assert.equal(migrated.schemaVersion, 10);
  assert.equal(migrated.version, '4.0.0');
  assert.equal(migrated.registryVersion, 'design-v6.0.0');
  assert.ok(migrated.migrationHistory.some((m) => m.migration === 'schema-9-to-10'));
  assert.equal(migrated.talents.length, 2, '迁移旧档应保守补齐 2 项天生禀赋');
  assert.ok(migrated.historyParticipation.completedIds.includes('wave-1915-new-youth'), '1955 年旧档迁移后应自动跳过早已过去的 1915 历史浪潮');
  assert.ok(!migrated.historyParticipation.completedIds.includes('wave-1977-gaokao-return'), '1955 年旧档迁移后应保留未来 1977 恢复高考浪潮');
});
