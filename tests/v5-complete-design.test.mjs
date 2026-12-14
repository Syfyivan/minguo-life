// 《民国人生》v3.0 全量完备化回归验收套件（Phase 1 -> Phase 5 逐阶段累进固化）
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';
import { renderTownView } from '../src/ui/views/town-view.js';
import { renderRightDrawer } from '../src/ui/views/drawers.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

function resolveAllBlockingModals(state) {
  let guard = 0;
  while (guard < 25 && (state.activeCrisis || state.historyParticipation?.activeWave || state.storyArcs?.active || state.activeEncounter || state.pendingDecision)) {
    guard += 1;
    if (state.activeCrisis) {
      const o = state.activeCrisis.currentStep.options.find((x) => x.enabled);
      Game.resolveCrisisStep(state, o.id);
    } else if (state.historyParticipation?.activeWave) {
      const o = state.historyParticipation.activeWave.options.find((x) => x.enabled);
      Game.resolveEraWave(state, o.id);
    } else if (state.storyArcs?.active) {
      const o = state.storyArcs.active.options.find((x) => x.enabled);
      Game.resolveStoryArcStep(state, o.id);
    } else if (state.activeEncounter) {
      const o = state.activeEncounter.options.find((x) => x.enabled);
      Game.resolveEncounter(state, o.id);
    } else if (state.pendingDecision) {
      const o = state.pendingDecision.options.find((x) => x.enabled && !x.hidden);
      Game.choose(state, o.id);
    }
  }
}

test('Phase 1: zero duplicate action titles, zero class/age/region action mismatches, and realistic teen stat curve', () => {
  // 1. 上海工商家 5 岁幼童不出现“挑水扫院”，14 岁少东显示见习而非“经理”
  const rich = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 12 });
  rich.year = 1913;
  rich.age = 5;
  const richActs5 = Game.selectTurnActions(rich);
  const chore5 = richActs5.find((a) => a.id === 'chores');
  if (chore5) {
    assert.ok(!chore5.note.includes('挑水'), '上海租界工商家 5 岁少爷不应出现乡下挑水扫院文案');
  }
  while (!rich.over && rich.age < 15) {
    resolveAllBlockingModals(rich);
    if (rich.over) break;
    const plan = Game.recommendedActions(rich, 'steady');
    Game.advanceSeason(rich, plan);
  }
  resolveAllBlockingModals(rich);
  if (rich.lived?.career?.role && rich.age < 18) {
    assert.ok(!/经理/.test(rich.lived.career.role), `14–17 岁少东不应直接挂经理头衔（实际：${rich.lived.career.role}）`);
  }

  // 2. 苏北贫农女从 0 岁认真排程玩到 14 岁，六维属性保持写实少年成长区间（不出现 14 岁全 100 满级）
  const poor = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 42 });
  while (!poor.over && poor.age < 14) {
    resolveAllBlockingModals(poor);
    if (poor.over) break;
    const avail = Game.selectTurnActions(poor);
    // 刻意拉满精神排多件事，模拟重度玩家手点
    const plan = [];
    let rem = poor.spirit;
    for (const a of avail) {
      const c = Game.effectiveActionSpirit(poor, a.spirit);
      if (c > 0 && c <= rem && plan.length < 5) {
        plan.push(a.id);
        rem -= c;
      }
    }
    Game.advanceSeason(poor, plan);
  }
  resolveAllBlockingModals(poor);
  const vals14 = Object.values(poor.attrs).map(Number);
  const avg14 = vals14.reduce((a, b) => a + b, 0) / vals14.length;
  const max14 = Math.max(...vals14);
  assert.ok(avg14 < 62, `14 岁六维均值应处于写实少年区间（<62，实际 ${avg14.toFixed(1)}）`);
  assert.ok(max14 < 76, `14 岁单项最高属性不应飙至近满级（<76，实际 ${max14}）`);

  // 3. 1950+ 零重复工作按钮，35 岁老工人不再刷启蒙夜校认工牌，留乡本地人不刷远方家书
  const worker = Game.createGame({ familyKey: 'shanghailabor', gender: '男', seed: 42 });
  while (!worker.over && worker.age <= 68) {
    resolveAllBlockingModals(worker);
    if (worker.over) break;
    const acts = Game.selectTurnActions(worker);
    const names = acts.map((a) => a.name);
    assert.equal(new Set(names).size, names.length, `${worker.year}年(${worker.age}岁) 出现重复行动按钮：${names.join(' | ')}`);
    if (worker.age >= 30) {
      assert.ok(!acts.some((a) => a.id === 'f05-night-school-literacy'), '30 岁后不应再刷基础夜校认工牌');
    }
    if (worker.year >= 1952 && worker.post1949Choice === 'mainland' && !worker.townState?.customRegionKey) {
      assert.ok(!acts.some((a) => a.id === 'act-p49-cross-letters'), '一生未离沪的大陆常住者不应凭空刷出远方家书');
    }
    Game.advanceYear(worker, Game.recommendedActions(worker, 'steady'));
  }
});

test('Phase 1: formal age-60 voluntary retirement, age-65 automatic retirement, and rich senior life actions', () => {
  const s = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 19 });
  s.year = 1972;
  s.age = 61;
  s.post1949Choice = 'mainland';
  s.lived.career.role = '邮局资深分拣员';
  s.lived.career.workplace = '天津南市邮局';
  s.lived.career.active = true;
  s.post1949.employment = { status: 'employed', role: '邮局资深分拣员', workplace: '天津南市邮局', track: 'literate' };
  s.economyLedger.holdings.cash = 18;

  // 城埠营生处应显示满 60 岁办理荣休按钮
  const townBefore = renderTownView({ Game, state: s, activeDistrict: 'workplace' });
  assert.ok(townBefore.includes('办理正式荣休交接'), '满 60 岁在职时城埠营生处应开放荣休按钮');

  const retRes = Game.executeFreeTownOp(s, { type: 'retire-work' });
  assert.equal(retRes.ok, true);
  assert.equal(s.lived.career.retiredYear, 1972);
  assert.equal(s.post1949.employment.status, 'retired');

  const leftHtml = renderLeftLedger({ Game, C, state: s, showExactNumbers: true, attrsOpen: true });
  assert.ok(leftHtml.includes('已荣休'), '荣休后左栏应清晰标注已荣休状态');
  const townAfter = renderTownView({ Game, state: s, activeDistrict: 'workplace' });
  assert.ok(townAfter.includes('不再下车间加班'), '荣休后应禁止继续下车间加班');

  // 荣休后解锁回忆录、传艺与捐资行善等丰富晚年行动
  const acts = Game.selectTurnActions(s);
  const ids = new Set(acts.map((a) => a.id));
  assert.ok(ids.has('dyn-senior-memoir'), '晚年应解锁灯下整理口述回忆录');
  assert.ok(ids.has('dyn-senior-charity'), '晚年宽裕时应解锁捐资修桥助学消费出口');

  Game.advanceYear(s, ['dyn-senior-memoir', 'dyn-senior-charity']);
  assert.equal(s.seniorMemoirCount, 1);
  assert.equal(s.seniorCharityCount, 1);
  assert.ok(s.economyLedger.holdings.cash < 18, '晚年捐资应真实扣减现钞并入流水');
  const chs = Game.buildLifeChapters(s);
  assert.ok(chs[5].text.includes('口述回忆录') && chs[5].text.includes('捐资'), '晚年回忆录与善举应织入终局第六章');
});

test('Phase 2: free courtship from real contacts, spouse co-life, child rearing/decisions/grandchildren, and 2-stage wartime medical care', () => {
  // 1. 通讯录具名熟人自由追求与成婚
  const s = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 31 });
  s.year = 1930;
  s.age = 20;
  s.spirit = 12;
  const peer = s.contacts.ding_youshun;
  assert.ok(peer, '应存在同龄熟人丁友顺');
  peer.born = 1909;
  peer.relation = 72;
  peer.agency = 55;
  assert.equal(Game.isContactRomanceEligible(s, peer), true, '同龄未婚熟人应支持自由追求');
  const townC = renderTownView({ Game, state: s, activeDistrict: 'contacts', selectedContactId: peer.id });
  assert.ok(townC.includes('约茶散步示好') && townC.includes('表白议亲结伴'), '亲友坊应显示约茶示好与表白议亲按钮');

  const courtRes = Game.performDistrictVisit(s, 'contacts', { contactId: peer.id, intent: 'court' });
  assert.equal(courtRes.ok, true);
  // 下一回合正式表白议亲成婚
  s.townState.visitedThisSeason = [];
  s.spirit = 12;
  peer.relation = 85;
  const propRes = Game.performDistrictVisit(s, 'contacts', { contactId: peer.id, intent: 'propose' });
  assert.equal(propRes.ok, true);
  assert.equal(s.lived.relationship.spouse?.name, peer.label, '自由表白成功后，该熟人应直接带着真名成为伴侣');

  // 婚后解锁伴侣日常互动
  const marriedActs = Game.allAvailableActions(s);
  assert.ok(marriedActs.some((a) => a.id === 'dyn-spouse-date') && marriedActs.some((a) => a.id === 'dyn-spouse-ledger'), '婚后应解锁伴侣同游与灯下核账日常');

  // 2. 子女改名、教导、7/15/22 岁关键抉择与添孙
  s.lived.children.push({
    name: '李小宝', born: 1923, kind: '子女', status: '幼年成长中',
    aptitude: { book: 25, craft: 20, social: 20 }, grandchildren: [], relationship: 60, milestonesTriggered: {},
  });
  const rn = Game.executeFreeTownOp(s, { type: 'rename-child', childIndex: 0, newName: '李念书' });
  assert.equal(rn.ok, true);
  assert.equal(s.lived.children[0].name, '李念书');

  // 触发 7 岁启蒙择校抉择
  s.economyLedger.holdings.cash = 15;
  s.timeMode = 'annual';
  s.lastEncounterStep = 0;
  s.storyArcs.lastFiredStep = 0;
  Game.advanceYear(s, ['dyn-child-teach']);
  assert.ok(s.lived.children[0].aptitude.book >= 33, '灯下教孩子认字应显著提升书香资质');
  // 找到并处理 child-edu-7:0
  while (s.activeCrisis || s.historyParticipation?.activeWave || s.storyArcs?.active || s.activeEncounter) resolveAllBlockingModals(s);
  if (s.pendingDecision && s.pendingDecision.id === 'child-edu-7:0') {
    Game.choose(s, 'modern-school');
    assert.equal(s.lived.children[0].educationChoice, 'modern-school');
  }

  // 验证 22 岁婚嫁与喜添孙辈
  s.lived.children[0].adultPath = '在中学教书育人';
  s.lived.children[0].marriedYear = 1944;
  s.lived.children[0].spouseName = '林婉清';
  s.year = 1947;
  s.age = 37;
  s.pacePreference = 'annual-fast';
  s.timeMode = 'annual';
  resolveAllBlockingModals(s);
  Game.advanceYear(s, ['rest']);
  assert.ok((s.lived.children[0].grandchildren || []).length >= 1, '子辈成婚 2–3 年后应自然喜添孙辈');
  const drawerPeopleHtml = renderRightDrawer({ Game, C, state: s, activeTab: 'people', logPage: 0 });
  assert.ok(drawerPeopleHtml.includes('孙辈：'), '右栏家口抽屉应展示孙辈名录');

  // 3. 写实两阶段急重症治疗与战时缺药涨价
  const med = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 55 });
  med.year = 1940;
  med.age = 30;
  med.economyLedger.holdings.cash = 10;
  med.lived.health.current = {
    type: 'episode', year: 1940, condition: '劳顿吐血与肺弱', severity: 'severe', status: 'active',
  };
  const feeWar = Game.computeMedicalFee(med, med.lived.health.current);
  assert.ok(feeWar.wartimeShortage && feeWar.fee > 3.5, `抗战期无医界熟人时急重症应体现缺药加价（实际 ${feeWar.fee}）`);
  const stage1 = Game.performDistrictVisit(med, 'clinic');
  assert.equal(stage1.ok, true);
  assert.equal(med.lived.health.current?.status, 'recovering', '急重症首次诊治后应转入恢复静养期而非当场秒愈');
  med.townState.visitedThisSeason = [];
  med.spirit = 12;
  const stage2 = Game.performDistrictVisit(med, 'clinic');
  assert.equal(stage2.ok, true);
  assert.equal(med.lived.health.current, null, '恢复期再次复诊调理后应彻底断根康复');
});

test('Phase 3: enterprise management desk, residence & heirloom consumption loop, project mid-way crossroads, and living town micro-events', () => {
  // 1. 字号经营台：方略切换、扩充规模、注资/提现、体面盘出
  const biz = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 77 });
  biz.year = 1930;
  biz.age = 22;
  biz.economyLedger.holdings.cash = 35;
  biz.economicLife.enterprises.push({
    id: 'ent-test-1',
    name: '振华印染行',
    domainKey: 'D43',
    scaleTier: 'B1',
    strategy: 'steady',
    employees: 2,
    cash: 6,
    debt: 0,
    openedYear: 1928,
    yearsOperating: 2,
    status: 'operating',
  });
  const townWork = renderTownView({ Game, state: biz, activeDistrict: 'workplace' });
  assert.ok(townWork.includes('字号经营台') && townWork.includes('振华印染行'), '营生坊应渲染在营字号经营台');

  assert.equal(Game.executeFreeTownOp(biz, { type: 'biz-strategy', enterpriseId: 'ent-test-1', strategy: 'generous' }).ok, true);
  assert.equal(biz.economicLife.enterprises[0].strategy, 'generous');

  assert.equal(Game.executeFreeTownOp(biz, { type: 'biz-upgrade', enterpriseId: 'ent-test-1' }).ok, true);
  assert.equal(biz.economicLife.enterprises[0].scaleTier, 'B2', '注资扩充后字号规模应由 B1 升至 B2');
  assert.equal(biz.economicLife.enterprises[0].employees, 5);

  const beforeInject = biz.economicLife.enterprises[0].cash;
  assert.equal(Game.executeFreeTownOp(biz, { type: 'biz-inject', enterpriseId: 'ent-test-1', amount: 3 }).ok, true);
  assert.ok(biz.economicLife.enterprises[0].cash > beforeInject);

  const beforeWithdrawCash = biz.economyLedger.holdings.cash;
  assert.equal(Game.executeFreeTownOp(biz, { type: 'biz-withdraw', enterpriseId: 'ent-test-1' }).ok, true);
  assert.ok(biz.economyLedger.holdings.cash > beforeWithdrawCash);

  assert.equal(Game.executeFreeTownOp(biz, { type: 'biz-handover', enterpriseId: 'ent-test-1' }).ok, true);
  assert.equal(biz.economicLife.enterprises[0].status, 'ended-or-transferred');

  // 2. 居所升级与传家雅物购置消费循环（含 1950-1987 大陆购置独院守卫）
  const live = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 88 });
  live.year = 1933;
  live.age = 23;
  live.economyLedger.holdings.cash = 40;
  assert.equal(live.residenceTier, 0);
  assert.equal(Game.executeFreeTownOp(live, { type: 'upgrade-residence' }).ok, true);
  assert.equal(live.residenceTier, 1);
  assert.equal(Game.executeFreeTownOp(live, { type: 'upgrade-residence' }).ok, true);
  assert.equal(live.residenceTier, 2);

  // 验证 1960 年大陆不开放升至私人洋楼
  live.year = 1960;
  live.post1949Choice = 'mainland';
  const blockedRes = Game.executeFreeTownOp(live, { type: 'upgrade-residence' });
  assert.equal(blockedRes.ok, false, '1950-1987 大陆不应允许私人购置独院洋楼');

  // 雅购传家器物并校验终局传记与抽屉显示
  assert.equal(Game.executeFreeTownOp(live, { type: 'buy-heirloom', heirloomId: 'heirloom-books' }).ok, true);
  assert.equal(Game.executeFreeTownOp(live, { type: 'buy-heirloom', heirloomId: 'heirloom-books' }).ok, false, '传家雅物不可重复购置');
  assert.equal(live.heirlooms.length, 1);
  const billsHtml = renderRightDrawer({ Game, C, state: live, activeTab: 'bills', logPage: 0 });
  assert.ok(billsHtml.includes('善本古籍与新学丛书箱'), '账单抽屉应展示珍藏雅物与居所档次');
  const chsLive = Game.buildLifeChapters(live);
  assert.ok(chsLive[5].text.includes('善本古籍与新学丛书箱') && chsLive[5].text.includes('宽敞厢房'), '终局第六章应织入居所与传家雅物');

  // 3. 企划 50% 中盘风波抉择
  const pr = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 23 });
  pr.year = 1931;
  pr.age = 20;
  pr.pacePreference = 'annual-fast';
  pr.timeMode = 'annual';
  pr.economyLedger.holdings.cash = 12;
  const tpl = Game.availableProjectTemplates(pr)[0];
  assert.ok(tpl, '20 岁应存在可立项个人企划');
  assert.equal(Game.startProject(pr, tpl.id).ok, true);
  pr.projects[0].progress = 52;
  pr.lastEncounterStep = 0;
  pr.storyArcs.lastFiredStep = 0;
  Game.advanceYear(pr, ['rest']);
  while (pr.activeCrisis || pr.historyParticipation?.activeWave || pr.storyArcs?.active || pr.activeEncounter) resolveAllBlockingModals(pr);
  let sawCrossroad = false;
  while (pr.pendingDecision) {
    if (String(pr.pendingDecision.id).startsWith('project-crossroad:')) {
      sawCrossroad = true;
      Game.choose(pr, 'push-cash');
      break;
    }
    const o = pr.pendingDecision.options.find((x) => x.enabled && !x.hidden);
    Game.choose(pr, o.id);
  }
  assert.equal(sawCrossroad, true, '企划进度过半应触发中盘风波抉择');
  assert.equal(pr.projects[0].crossroadDone, true);
  assert.ok(pr.projects[0].progress >= 76, `选择现钞加码后企划进度应跃升（实际 ${pr.projects[0].progress}）`);

  // 4. 城埠八坊活态街头微奇遇：不同年份走访同一坊区呈现不同街头景致
  const tv = Game.createGame({ familyKey: 'hankoucommerce', gender: '男', seed: 101 });
  tv.year = 1928;
  tv.age = 18;
  tv.spirit = 12;
  const v1 = Game.performDistrictVisit(tv, 'market');
  assert.equal(v1.ok, true);
  tv.year = 1929;
  tv.townState.visitedThisSeason = [];
  tv.spirit = 12;
  const v2 = Game.performDistrictVisit(tv, 'market');
  assert.equal(v2.ok, true);
  tv.year = 1930;
  tv.townState.visitedThisSeason = [];
  tv.spirit = 12;
  const v3 = Game.performDistrictVisit(tv, 'market');
  assert.equal(v3.ok, true);
  assert.ok(new Set([v1.message, v2.message, v3.message]).size >= 2, '连年走访城埠粮市应随活态微奇遇呈现不同街头景致');
});

test('Phase 4: 18/18 birth families have bespoke 4-act family-saga, >= 4 bespoke encounters, and 6/6 contacts with multi-decade lifeBeats', () => {
  const familyKeys = Object.keys(C.families);
  assert.equal(familyKeys.length, 18);

  const arcs = C.storyArcsPack || [];
  const encs = C.encountersPack || [];
  assert.ok(arcs.length >= 26, `应至少包含 26 部 4 幕剧目（18 家族列传 + 2 性别线 + 6 经典长线，实际 ${arcs.length}）`);
  assert.ok(encs.length >= 130, `应至少包含 130 桩突发/叩门/奇迹（实际 ${encs.length}）`);

  for (const fk of familyKeys) {
    const fam = C.families[fk];
    assert.ok(!/重庆重庆/.test(fam.place || ''), `${fk} 地名不应含重复词：${fam.place}`);

    // 1. 专属 4 幕家族列传存在且全 4 幕可完整推进通关
    const saga = arcs.find((a) => a.category === 'family-saga' && Array.isArray(a.families) && a.families.includes(fk));
    assert.ok(saga, `家庭 ${fk} 缺少专属 family-saga 家族列传`);
    assert.equal(saga.acts.length, 4, `${saga.id} 必须为完整 4 幕`);

    const s = Game.createGame({ familyKey: fk, gender: '女', seed: 19 });
    s.economyLedger.holdings.cash = 20;
    s.economyLedger.holdings.grain = 10;
    s.economyLedger.holdings.goldOrFx = 5;
    s.post1949Choice = 'mainland';
    for (let step = 0; step < 4; step += 1) {
      s.year = (fk === 'southwestwarworkers' ? 1945 : 1926) + step * 11;
      s.age = s.year - s.identity.born;
      const presented = Game.checkAndTriggerStoryArc(s, { forceArcId: saga.id });
      assert.ok(presented && presented.options.length >= 2, `${saga.id} 第 ${step + 1} 幕未能正常展开`);
      const opt = presented.options.find((o) => o.enabled);
      assert.ok(opt, `${saga.id} 第 ${step + 1} 幕缺少可用选项`);
      Game.resolveStoryArcStep(s, opt.id);
    }
    assert.equal(s.storyArcs.progress[saga.id]?.completed, true, `${saga.id} 4 幕完成后应正式标记落幕`);

    // 2. 至少 4 桩本家专属突发/叩门/奇迹
    const famEncs = encs.filter((e) => Array.isArray(e.families) && e.families.includes(fk));
    assert.ok(famEncs.length >= 4, `家庭 ${fk} 专属突发奇遇不足 4 桩（实际 ${famEncs.length}）`);
    assert.ok(famEncs.some((e) => e.tier === 'knock'), `家庭 ${fk} 缺少本家具名熟人叩门`);
    assert.ok(famEncs.some((e) => e.tier === 'miracle'), `家庭 ${fk} 缺少本家专属写实奇迹`);

    // 3. 全部 6 名核心熟人均具备跨年代 lifeBeats（>= 2 个节点）
    const contacts = Object.values(fam.contacts || {});
    assert.ok(contacts.length >= 6, `家庭 ${fk} 初始核心熟人不足 6 人`);
    contacts.forEach((c) => {
      assert.ok(Array.isArray(c.lifeBeats) && c.lifeBeats.length >= 2, `家庭 ${fk} 熟人 ${c.id}(${c.label}) 缺少跨年代 lifeBeats`);
    });
  }
});

test('Phase 5: schema 8 save migrates cleanly to schema 9 / v3.0.0 with living assets, enterprise strategies, child aptitudes, and contact lifeBeats preserved', () => {
  const schema8Save = {
    format: 'minguo-life-save',
    schemaVersion: 8,
    gameVersion: '2.3.0',
    state: {
      identity: { id: 's8-1', name: '李秀禾', gender: '女', sex: 'female', familyKey: 'subeipoor', familyName: '苏北贫农家', born: 1910, place: '苏北乡村' },
      familyKey: 'subeipoor',
      year: 1932,
      age: 22,
      season: 1,
      timeMode: 'seasonal',
      pacePreference: 'adaptive',
      over: false,
      seed: 808,
      randomState: 808,
      attrs: { body: 46, knowledge: 50, craft: 44, mind: 52, network: 42, fame: 25 },
      res: { money: 30, health: 80, relation: 60, position: 32 },
      lived: {
        children: [{ name: '李小宝', born: 1930, kind: '子女', status: '幼年成长中' }],
      },
      economicLife: {
        enterprises: [{ id: 'ent-old', name: '清河布摊', scaleTier: 'B1', employees: 1, cash: 5, openedYear: 1930, status: 'operating' }],
      },
      facts: [{ id: 'birth', year: 1910, kind: 'identity', text: '旧档事实' }],
    },
  };

  const migrated = Game.importGame(JSON.stringify(schema8Save));
  assert.equal(migrated.schemaVersion, 10);
  assert.equal(migrated.version, '4.0.0');
  assert.equal(migrated.registryVersion, 'design-v6.0.0');
  assert.ok(migrated.migrationHistory.some((m) => m.migration === 'schema-8-to-10'));
  assert.equal(migrated.residenceTier, 0);
  assert.ok(Array.isArray(migrated.heirlooms));
  assert.equal(migrated.economicLife.enterprises[0].strategy, 'steady');
  assert.ok(migrated.lived.children[0].aptitude && Array.isArray(migrated.lived.children[0].grandchildren));
  assert.ok(Array.isArray(migrated.contacts.ding_youshun?.lifeBeats) && migrated.contacts.ding_youshun.lifeBeats.length >= 2);
});

test('Post-audit hardening: choose-no-children fix, free-marriage child decision, 3rd spouse care action, residence spirit bonus, era-aware town micro-events, and 4 new milestones', () => {
  // 1. 决定“不生孩子（choose-no-children）”不得误生成子嗣
  const nc = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 301 });
  nc.year = 1934;
  nc.age = 24;
  nc.lived.relationship = { status: 'married', startedYear: 1933, spouse: { name: '丁友顺', born: 1910, occupation: '货场记账', values: '踏实', status: 'alive' }, conflictCount: 0, history: [], previousSpouses: [] };
  const rawFamDec = C.decisions.find((d) => d.id === 'family-future');
  assert.ok(rawFamDec, '应存在 family-future 抉择');
  nc.pendingDecision = Object.assign({}, rawFamDec, {
    options: rawFamDec.options.map((o) => Object.assign({ enabled: true, hidden: false }, o)),
  });
  Game.choose(nc, 'choose-no-children');
  assert.equal(nc.lived.children.length, 0, '选择 choose-no-children 时绝对不可误生成子嗣');
  assert.equal(nc.subjects.children.status, 'no-children-by-choice');

  // 2. 24 岁后自由相识成婚：解锁第 3 项伴侣照料日常 + 次年自然弹出自主添丁抉择
  const fm = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 302 });
  fm.year = 1936;
  fm.age = 26;
  fm.pacePreference = 'annual-fast';
  fm.timeMode = 'annual';
  const peer = fm.contacts.ding_youshun;
  peer.relation = 86;
  peer.agency = 60;
  const prop = Game.performDistrictVisit(fm, 'contacts', { contactId: peer.id, intent: 'propose' });
  assert.equal(prop.ok, true);
  assert.equal(fm.lived.relationship.spouse?.contactId, peer.id);
  const marriedActs = Game.allAvailableActions(fm);
  assert.ok(marriedActs.some((a) => a.id === 'dyn-spouse-care'), '婚后应同时提供第 3 项伴侣分担照料日常');
  // 推进至次年（成婚满一载），应触发自由婚配可选添丁抉择
  fm.lastEncounterStep = 0;
  fm.storyArcs.lastFiredStep = 0;
  Game.advanceYear(fm, ['dyn-spouse-care']);
  resolveAllBlockingModals(fm);
  fm.lastEncounterStep = 0;
  fm.storyArcs.lastFiredStep = 0;
  Game.advanceYear(fm, ['rest']);
  while (fm.activeCrisis || fm.historyParticipation?.activeWave || fm.storyArcs?.active || fm.activeEncounter) resolveAllBlockingModals(fm);
  let sawFreeBirth = false;
  while (fm.pendingDecision) {
    if (fm.pendingDecision.id === 'child-free-birth:0') {
      sawFreeBirth = true;
      Game.choose(fm, 'welcome-child');
      break;
    }
    const o = fm.pendingDecision.options.find((x) => x.enabled && !x.hidden);
    Game.choose(fm, o.id);
  }
  assert.equal(sawFreeBirth, true, '自由相识成婚满一年且无子女时应弹出可选添丁抉择');
  assert.equal(fm.lived.children.length, 1, '选择迎接新生命后应真实添丁');

  // 3. residenceTier >= 2 居所每回合额外 +1 自然精神恢复（与预测一致）
  const sp = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 303 });
  sp.year = 1930;
  sp.age = 22;
  sp.timeMode = 'seasonal';
  sp.season = 0;
  sp.residenceTier = 2;
  sp.spirit = 4;
  assert.equal(Game.nextSpiritRecoveryOf(sp), 5, '宽敞独院及以上居所春季自然回神预测应为 +5');
  Game.advanceSeason(sp, []);
  assert.equal(sp.spirit, 9, '宽敞独院及以上居所跨季应实际恢复 +5 精神（4 -> 9）');

  // 4. 1972 年后半生走访城埠 7 大非人脉坊区，不得出现民国旧币/东家/钱庄/洋行穿帮词
  const p72 = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 304 });
  p72.year = 1972;
  p72.age = 61;
  p72.post1949Choice = 'mainland';
  p72.economyLedger.holdings.cash = 10;
  const anachronismRe = /银元|现大洋|现洋|当铺|钱庄|银号|东家|洋行|黄包车|租界/;
  const prof72 = Game.getTownProfile(p72);
  prof72.districts.forEach((d) => {
    assert.ok(!anachronismRe.test(`${d.name} ${d.subtitle}`), `1972 大陆城埠坊区名不应含旧制穿帮：${d.name} / ${d.subtitle}`);
  });
  for (const dk of ['home', 'workplace', 'market', 'bank', 'teahouse', 'clinic', 'port']) {
    for (let y = 1970; y <= 1975; y += 1) {
      p72.year = y;
      p72.townState.visitedThisSeason = [];
      p72.townState.recoveryUsedThisTurn = false;
      p72.spirit = 12;
      const res = Game.performDistrictVisit(p72, dk);
      assert.equal(res.ok, true, `1970s 走访 ${dk} 应成功（${res.message}）`);
      assert.ok(!anachronismRe.test(res.message || ''), `1970s 走访 ${dk} 出现时代穿帮：${res.message}`);
    }
  }

  // 5. 4 项新增系统阶段志向可正确结算达成
  const ms = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 305 });
  ms.year = 1935;
  ms.age = 27;
  ms.lived.relationship.status = 'married';
  ms.lived.relationship.spouse = { name: '周敬之', born: 1908, occupation: '账房', values: '守信', contactId: 'c_zhou', status: 'alive' };
  ms.residenceTier = 2;
  ms.heirlooms = [{ id: 'heirloom-books', name: '善本古籍与新学丛书箱', acquiredYear: 1933 }, { id: 'heirloom-watch', name: '瑞士怀表与银质链坠', acquiredYear: 1934 }];
  ms.economicLife.enterprises.push({ id: 'e-ms', name: '沪光布庄', scaleTier: 'B2', status: 'operating', strategy: 'steady', employees: 5, cash: 10, debt: 0, openedYear: 1931 });
  Game.evaluateMilestones(ms);
  for (const id of ['ms-free-romance', 'ms-residence-upgrade', 'ms-heirloom-collector', 'ms-enterprise-grow']) {
    assert.ok(ms.achievedMilestones.some((m) => m.id === id), `应成功达成新阶段志向 ${id}`);
  }
});
