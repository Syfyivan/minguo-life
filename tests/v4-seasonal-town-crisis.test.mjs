// 《民国人生》v2.0.0（design-v4.0.0 / schema 8）弹性四季、城埠八坊与六大 4 步危机微距全量专项测试
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { setRoute } from '../src/engine/career.js';
import { startDecisionEnterprise } from '../src/engine/economy.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';
import { renderRightDrawer } from '../src/ui/views/drawers.js';
import { tickSpouseAndMarriage, tickChildrenLifecycle, applyRelationshipResolution } from '../src/engine/relationships.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('adaptive seasonal clock runs annual for 0-12, 4 seasons for 13-64, annual for 65+, and honors pacePreference', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 4001 });
  assert.equal(s.age, 0);
  assert.equal(s.timeMode, 'annual');
  assert.equal(s.season, 0);

  // Age 0 annual step jumps full year
  const y0 = s.year;
  Game.advanceSeason(s, []);
  assert.equal(s.year, y0 + 1);
  assert.equal(s.season, 0);

  // At age 15: adaptive mode activates 4 seasons (春 0 -> 夏 1 -> 秋 2 -> 冬 3 -> next year 春 0)
  s.year = s.identity.born + 15;
  s.age = 15;
  s.timeMode = Game.computeTimeMode(15, 'adaptive');
  s.season = 0;
  assert.equal(s.timeMode, 'seasonal');

  const y15 = s.year;
  const drainSmall = (st) => {
    while (st.activeCrisis || st.historyParticipation?.activeWave || st.storyArcs?.active || st.activeEncounter || st.pendingDecision) {
      if (st.activeCrisis) {
        const opt = st.activeCrisis.currentStep.options.find((o) => o.enabled);
        Game.resolveCrisisStep(st, opt.id);
      } else if (st.historyParticipation?.activeWave) {
        const opt = st.historyParticipation.activeWave.options.find((o) => o.enabled);
        Game.resolveEraWave(st, opt.id);
      } else if (st.storyArcs?.active) {
        const opt = st.storyArcs.active.options.find((o) => o.enabled);
        Game.resolveStoryArcStep(st, opt.id);
      } else if (st.activeEncounter) {
        const opt = st.activeEncounter.options.find((o) => o.enabled);
        Game.resolveEncounter(st, opt.id);
      } else {
        const opt = st.pendingDecision.options.find((o) => o.enabled && !o.hidden);
        Game.choose(st, opt.id);
      }
    }
  };
  Game.advanceSeason(s, []);
  drainSmall(s);
  assert.equal(s.year, y15);
  assert.equal(s.season, 1, 'Spring -> Summer');

  Game.advanceSeason(s, []);
  drainSmall(s);
  assert.equal(s.year, y15);
  assert.equal(s.season, 2, 'Summer -> Autumn');

  Game.advanceSeason(s, []);
  drainSmall(s);
  assert.equal(s.year, y15);
  assert.equal(s.season, 3, 'Autumn -> Winter');

  Game.advanceSeason(s, []);
  drainSmall(s);
  assert.equal(s.year, y15 + 1, 'Winter completion rolls over to next year');
  assert.equal(s.season, 0, 'Next year restarts in Spring');

  // Pace preference switches cleanly
  Game.setPacePreference(s, 'annual-fast');
  assert.equal(s.timeMode, 'annual');
  Game.setPacePreference(s, 'seasonal-always');
  s.age = 70;
  assert.equal(Game.computeTimeMode(70, 'seasonal-always'), 'seasonal');
  assert.equal(Game.computeTimeMode(70, 'adaptive'), 'annual');
});

test('seasonal grain/gold market prices reflect Spring peak & Autumn dip, and bid-ask spread prevents infinite cash exploit', () => {
  const s = Game.createGame({ familyKey: 'jiangnanshen', gender: '男', seed: 4002 });
  s.year = 1932;
  s.age = 24;
  s.timeMode = 'seasonal';

  s.season = 0; // Spring
  const springP = Game.computeSeasonalPrices(s);
  s.season = 2; // Autumn
  const autumnP = Game.computeSeasonalPrices(s);
  assert.ok(springP.grainBuy > autumnP.grainBuy, 'Spring grain price must exceed Autumn harvest price');
  assert.ok(springP.grainSell < springP.grainBuy, 'Bid-ask spread must strictly make sell < buy');
  assert.ok(springP.goldSell < springP.goldBuy, 'Gold sell price must strictly be below buy price');

  // Attempt repeated buy+sell in same season -> cash must decrease, never grow!
  const cashBefore = s.economyLedger.holdings.cash;
  const b1 = Game.executeFreeTownOp(s, { type: 'buy-grain', amount: 2 });
  assert.equal(b1.ok, true);
  const s1 = Game.executeFreeTownOp(s, { type: 'sell-grain', amount: 2 });
  assert.equal(s1.ok, true);
  assert.ok(s.economyLedger.holdings.cash < cashBefore, 'same-season buy+sell cannot print free cash');
});

test('open town sandbox supports 0-spirit free management ops and pure-spirit district visits + 3-state contact negotiation', () => {
  const s = Game.createGame({ familyKey: 'shanghailabor', gender: '女', seed: 4003 });
  s.year = 1930;
  s.age = 20;
  s.timeMode = 'seasonal';
  s.season = 0;
  s.spirit = 5;
  s.economyLedger.holdings.cash = 15;
  s.economyLedger.holdings.debt = 5;
  setRoute(C, s, 'shanghai-textile-worker', 'test-setup');

  // 0-spirit ops do not consume spirit
  assert.equal(Game.executeFreeTownOp(s, { type: 'buy-grain', amount: 2 }).ok, true);
  assert.equal(Game.executeFreeTownOp(s, { type: 'buy-gold', amount: 1 }).ok, true);
  assert.equal(Game.executeFreeTownOp(s, { type: 'repay-debt', amount: 2 }).ok, true);
  assert.equal(Game.executeFreeTownOp(s, { type: 'borrow-emergency' }).ok, true);
  assert.equal(Game.executeFreeTownOp(s, { type: 'borrow-emergency' }).ok, false, 'only 1 emergency borrow per season');
  assert.equal(Game.executeFreeTownOp(s, { type: 'work-arrangement', mode: 'on-leave' }).ok, true);
  assert.equal(Game.effectiveWorkStatus(s), 'on-leave');
  assert.equal(s.spirit, 5, '0-spirit town ops must not consume spirit');

  // Spirit-funded district visits allow 3+ visits if spirit suffices (no artificial 2-slot cap!)
  assert.equal(Game.performDistrictVisit(s, 'teahouse').ok, true);
  assert.equal(s.spirit, 4);
  assert.equal(Game.performDistrictVisit(s, 'teahouse').ok, false, 'cannot spam same district twice in one turn');

  const living = Object.values(s.contacts).find((c) => c.status !== 'deceased');
  assert.ok(living);
  assert.equal(Game.performDistrictVisit(s, 'contacts', { contactId: living.id, intent: 'ask-help' }).ok, true);
  assert.equal(s.spirit, 3);
  assert.equal(Game.performDistrictVisit(s, 'port').ok, true, '3rd visit succeeds freely while spirit >= 2');
  assert.equal(s.spirit, 1);
  assert.equal(Game.performDistrictVisit(s, 'workplace').ok, false, 'visit costing 2 spirit blocked when only 1 spirit left');

  // Regional profile localization switches for post-1949 destinations
  s.year = 1955;
  s.post1949Choice = 'hong-kong';
  s.post1949.place = '香港九龙';
  const hkProf = Game.getTownProfile(s);
  assert.equal(hkProf.regionKey, 'post49:hong-kong');
  assert.match(hkProf.districts.find((d) => d.id === 'market').name, /旺角|南北行/);
});

test('all 6 four-step Crisis Zoom scenarios trigger under their historical/dynamic conditions and resolve cleanly', () => {
  const runFullCrisis = (state, expectedId) => {
    assert.ok(state.activeCrisis, `Expected crisis ${expectedId} to be active`);
    assert.equal(state.activeCrisis.id, expectedId);
    assert.equal(state.activeCrisis.totalSteps, 4);
    for (let step = 0; step < 4; step += 1) {
      assert.equal(state.activeCrisis.stepIndex, step);
      const opt = state.activeCrisis.currentStep.options.find((o) => o.enabled);
      assert.ok(opt, `${expectedId} step ${step + 1} must have >=1 enabled option`);
      Game.resolveCrisisStep(state, opt.id);
    }
    assert.equal(state.activeCrisis, null, `${expectedId} should close cleanly after step 4`);
    assert.ok(state.completedCrises.includes(expectedId));
    assert.ok(state.facts.some((f) => f.id === `crisis-done:${expectedId}`));
  };

  // 1. 1931 Flood (Subei / Jiangnan / Hankou)
  const s31 = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 4101 });
  s31.year = 1931; s31.age = 21; s31.timeMode = 'seasonal'; s31.season = 0;
  Game.advanceSeason(s31, []);
  runFullCrisis(s31, 'crisis-zoom-1931-flood');

  // 2. 1937 War Outbreak
  const s37 = Game.createGame({ familyKey: 'tianjinclerks', gender: '女', seed: 4102 });
  s37.year = 1937; s37.age = 27; s37.timeMode = 'seasonal'; s37.season = 1;
  Game.advanceSeason(s37, []);
  runFullCrisis(s37, 'crisis-zoom-1937-war-outbreak');

  // 3. 1948 Gold Yuan 100 Days (and suppresses duplicate legacy crisis-gold-yuan-1948)
  const s48 = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 4103 });
  s48.year = 1948; s48.age = 40; s48.timeMode = 'seasonal'; s48.season = 1;
  Game.advanceSeason(s48, []);
  runFullCrisis(s48, 'crisis-zoom-1948-gold-yuan');
  assert.ok(s48.firedDecisions.includes('crisis-gold-yuan-1948'), 'must suppress duplicate single-card 1948 crisis');

  // 4. 1949 Eve
  const s49 = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 4104 });
  s49.year = 1949; s49.age = 41; s49.timeMode = 'seasonal'; s49.season = 0;
  Game.checkAndTriggerCrisis(s49);
  runFullCrisis(s49, 'crisis-zoom-1949-eve');

  // 5. Business Bank Run (operating enterprise in distress)
  const sBiz = Game.createGame({ familyKey: 'hankoucommerce', gender: '男', seed: 4105 });
  sBiz.year = 1935; sBiz.age = 25; sBiz.timeMode = 'seasonal'; sBiz.season = 0;
  const ent = startDecisionEnterprise(C, sBiz, { name: '汉江德兴商行', domainKey: 'D44', scaleTier: 'B3', employees: 6 }, 'test');
  ent.cash = -5;
  ent.distressYears = 1;
  Game.checkAndTriggerCrisis(sBiz);
  runFullCrisis(sBiz, 'crisis-zoom-biz-run');

  // 6. 1961 Macau Public Concession Bid
  const sMo = Game.createGame({ familyKey: 'guangdongcoastal', gender: '男', seed: 4106 });
  sMo.year = 1961; sMo.age = 51; sMo.post1949Choice = 'macau'; sMo.credentials.push('macau-consortium-ready');
  sMo.timeMode = 'seasonal'; sMo.season = 0;
  Game.checkAndTriggerCrisis(sMo);
  runFullCrisis(sMo, 'crisis-zoom-1961-macau-bid');
});

test('fastForward stops immediately when a Crisis Zoom triggers', () => {
  const s = Game.createGame({ familyKey: 'shanghailabor', gender: '女', seed: 4200 });
  s.year = 1937;
  s.age = 27;
  s.timeMode = 'seasonal';
  s.season = 0;
  // 屏蔽中途普通遭遇与长线，纯粹测试快进遇到 1937 秋号外危机时立即停机
  s.lastEncounterStep = 0;
  s.storyArcs.lastFiredStep = 0;
  const res = Game.fastForward(s, 'steady', 3);
  assert.ok(s.activeCrisis, 'fastForward must pause immediately on 1937 autumn crisis zoom');
  assert.equal(s.activeCrisis.id, 'crisis-zoom-1937-war-outbreak');
  assert.match(res.summary.stopReason, /号外危机/);
});

test('schema 7 save migrates deterministically to schema 8 without triggering past crises', () => {
  const schema7Save = {
    format: 'minguo-life-save',
    schemaVersion: 7,
    gameVersion: '1.0.0',
    state: {
      identity: { id: 's7-1', name: '陈明华', gender: '女', sex: 'female', familyKey: 'shanghaigongshang', familyName: '上海工商家', born: 1908, place: '上海法租界' },
      familyKey: 'shanghaigongshang',
      year: 1952,
      age: 44,
      over: false,
      seed: 707,
      randomState: 707,
      post1949Choice: 'hong-kong',
      attrs: { body: 45, knowledge: 62, craft: 40, mind: 58, network: 55, fame: 48 },
      res: { money: 40, health: 68, relation: 55, position: 50 },
      facts: [{ id: 'birth', year: 1908, kind: 'identity', text: '旧档事实' }],
    },
  };

  const migrated = Game.importGame(JSON.stringify(schema7Save));
  assert.equal(migrated.schemaVersion, 10);
  assert.equal(migrated.timeMode, 'seasonal');
  assert.equal(migrated.season, 0);
  assert.ok(migrated.townState && migrated.townState.grainPrice > 0);
  assert.ok(migrated.completedCrises.includes('crisis-zoom-1937-war-outbreak'), 'past 1937 crisis must be marked skipped');
  assert.ok(migrated.completedCrises.includes('crisis-zoom-1948-gold-yuan'), 'past 1948 crisis must be marked skipped');
  assert.ok(migrated.migrationHistory.some((m) => m.migration === 'schema-7-to-10'));
});

test('v2.0.0 UI renders seasonal badge, pace selector, Town Sandbox 8-district view, and Red Newspaper-Extra Crisis view', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 4300 });
  s.year = 1937;
  s.age = 29;
  s.timeMode = 'seasonal';
  s.season = 1;

  const leftHtml = renderLeftLedger({ Game, C, state: s, showExactNumbers: true });
  assert.match(leftHtml, /1937 年 · 夏 · 29 岁/);
  assert.match(leftHtml, /pacePreferenceSelect/);
  assert.match(leftHtml, /本季市价/);

  const townHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: false, centerTab: 'town', activeDistrict: 'market' });
  assert.match(townHtml, /id="townSandboxPanel"/);
  assert.equal((townHtml.match(/data-action="select-district"/g) || []).length, 8);
  assert.match(townHtml, /粮行实时挂牌/);
  assert.doesNotMatch(townHtml, /合成|虚构|不提供现实/);

  // Trigger 1937 Autumn Crisis Zoom and verify red newspaper-extra view takes over stage
  Game.advanceSeason(s, []);
  const crisisHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: true });
  assert.match(crisisHtml, /id="crisisFocus"/);
  assert.match(crisisHtml, /炮火骤临 · 战时三十日抉择/);
  assert.match(crisisHtml, /data-action="crisis-choose"/);
  assert.doesNotMatch(crisisHtml, /合成|虚构|不提供现实|correspondence|market/);
});

test('repeatable actions support multi-click (x2/x3) with diminishing returns, mid-year seasonal stories vary, child town gates hold, dead-parent actions hide, and 1949 ship ticket unlocks sea passages', () => {
  // 1. Repeatable action x3 in one turn
  const s7 = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 4401 });
  s7.year = 1917;
  s7.age = 7;
  s7.spirit = 12;
  const eval3 = Game.evaluatePlanSpirit(s7, ['learn-characters', 'learn-characters', 'learn-characters']);
  assert.equal(eval3.valid, true, 'repeatable study action can be queued 3 times within spirit');
  assert.equal(eval3.positiveSpent, 6);
  const k0 = s7.attrs.knowledge;
  Game.advanceYear(s7, ['learn-characters', 'learn-characters', 'learn-characters']);
  assert.ok(s7.attrs.knowledge > k0 + 2, '3x repeated study yields diminishing positive gain');
  assert.equal(s7.lastActionFeedback.actions.length, 3);

  // 2. Child town sandbox age boundaries
  const baby = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 4402 });
  assert.equal(Game.performDistrictVisit(baby, 'workplace').ok, false, 'infant cannot roam town');
  const babyHtml = renderCenterStage({ Game, state: baby, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.doesNotMatch(babyHtml, /data-tab="town"/, 'age < 6 must hide town sandbox tab');

  baby.age = 7; baby.year = baby.identity.born + 7;
  assert.equal(Game.performDistrictVisit(baby, 'workplace').ok, false, 'age 7 cannot work overtime in town workplace');
  assert.equal(Game.performDistrictVisit(baby, 'bank').ok, false, 'age 7 cannot visit bank alone');
  assert.equal(Game.performDistrictVisit(baby, 'market').ok, true, 'age 7 can visit market');

  // 3. Dead parent actions vanish automatically
  const sp = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 4403 });
  sp.age = 16; sp.year = sp.identity.born + 16;
  sp.lived.parents.father.deathYear = sp.year - 1;
  sp.subjects.father.status = 'dead-confirmed';
  const availAfterFatherDeath = Game.allAvailableActions(sp);
  assert.equal(availAfterFatherDeath.some((a) => /父亲/.test(a.name)), false, 'no father actions after father died');

  // 4. Mid-year seasonal story engine varies across consecutive seasons & years
  const ss = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 4404 });
  ss.year = 1928; ss.age = 20; ss.timeMode = 'seasonal'; ss.season = 0;
  const clearEnc = (st) => {
    while (st.activeEncounter || st.storyArcs?.active || st.historyParticipation?.activeWave) {
      if (st.historyParticipation?.activeWave) {
        const opt = st.historyParticipation.activeWave.options.find((o) => o.enabled);
        Game.resolveEraWave(st, opt.id);
      } else if (st.storyArcs?.active) {
        const opt = st.storyArcs.active.options.find((o) => o.enabled);
        Game.resolveStoryArcStep(st, opt.id);
      } else {
        const opt = st.activeEncounter.options.find((o) => o.enabled);
        Game.resolveEncounter(st, opt.id);
      }
    }
  };
  Game.advanceSeason(ss, []);
  clearEnc(ss);
  const summer28 = ss.seasonSnapshot?.text;
  Game.advanceSeason(ss, []);
  clearEnc(ss);
  const autumn28 = ss.seasonSnapshot?.text;
  Game.advanceSeason(ss, []);
  clearEnc(ss);
  const winter28 = ss.seasonSnapshot?.text;
  assert.ok(summer28 && autumn28 && winter28);
  assert.notEqual(summer28, autumn28, 'Summer and Autumn stories must differ');
  assert.notEqual(autumn28, winter28, 'Autumn and Winter stories must differ');

  // 5. 1949 ship ticket credential unlocks sea passage at final-1949 even with low cash
  const s49 = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 4405 });
  s49.year = 1949; s49.age = 39;
  s49.economyLedger.holdings.cash = 0;
  s49.economyLedger.holdings.grain = 0;
  s49.economyLedger.holdings.goldOrFx = 0;
  s49.res.money = 0;
  s49.information.channels = [];
  s49.credentials.push('passage-ticket-1949');
  s49.completedCrises.push('crisis-zoom-1949-eve');
  let g49 = 0;
  while (!s49.pendingDecision && s49.year === 1949 && g49 < 6) {
    Game.advanceYear(s49, []);
    clearEnc(s49);
    g49 += 1;
  }
  assert.equal(s49.pendingDecision?.id, 'final-1949');
  const hkOpt = s49.pendingDecision.options.find((o) => o.id === 'move-hong-kong');
  assert.equal(hkOpt?.enabled, true, 'passage-ticket-1949 must unlock Hong Kong sea passage');
});

test('v2.1.0 encounters trigger twist, dynamic living-contact knock, rare miracle (hard cap <= 3), and multi-year delayedPayoffs', () => {
  const s = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 4501 });
  s.year = 1930;
  s.age = 22;
  s.timeMode = 'seasonal';
  s.season = 0;

  // 1. Sudden Twist with delayed payoff
  const tw = Game.checkAndTriggerEncounter(s, { force: true, forceId: 'tw-midnight-fire' });
  assert.ok(tw && tw.tier === 'twist');
  const twRes = Game.resolveEncounter(s, 'help-put-out');
  assert.ok(twRes.outcome.length > 10);
  assert.equal(s.activeEncounter, null);
  assert.equal(s.lastEncounterOutcome?.tier, 'twist');
  assert.equal(s.delayedPayoffs.length, 1);
  assert.equal(s.delayedPayoffs[0].dueYear, 1933);

  // 2. Dynamic Knock bound to real living contact & updates contact.relation
  const kn = Game.checkAndTriggerEncounter(s, { force: true, forceId: 'kn-shelter-crate' });
  assert.ok(kn && kn.tier === 'knock');
  assert.ok(kn.contactId && s.contacts[kn.contactId], 'knock must bind to a real living contact');
  const relBefore = s.contacts[kn.contactId].relation;
  Game.resolveEncounter(s, 'shelter-it');
  assert.ok(s.contacts[kn.contactId].relation > relBefore, 'supporting knocking contact must raise relation');
  assert.equal(s.delayedPayoffs.length, 2);

  // 3. Rare Miracle increments miraclesCount, writes ending=true fact, and respects hard cap <= 3
  const mir = Game.checkAndTriggerEncounter(s, { force: true, forceId: 'mir-rare-book-box' });
  assert.ok(mir && mir.tier === 'miracle');
  assert.equal(s.miraclesCount, 1);
  const mirHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: true });
  assert.match(mirHtml, /id="encounterFocus"/);
  assert.match(mirHtml, /encounter-card miracle/);
  assert.match(mirHtml, /data-action="encounter-choose"/);
  assert.doesNotMatch(mirHtml, /合成|虚构|不提供现实|correspondence|market|on-leave|D\d{2}/);

  Game.resolveEncounter(s, 'return-to-descendant');
  assert.ok(s.facts.some((f) => f.source === 'mir-rare-book-box' && f.ending === true), 'miracle must write ending-level fact');
  const outHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.match(outHtml, /encounter-outcome-banner/);
  assert.match(outHtml, /废匣遗珍/);

  // Verify hard cap < 3 prevents 4th random miracle
  s.miraclesCount = 3;
  const blockedMir = Game.checkAndTriggerEncounter(s, { force: true, forceTier: 'miracle' });
  assert.equal(blockedMir, null, 'miraclesCount >= 3 must strictly block further miracles');

  // 4. Advance year to dueYear and verify delayedPayoff fires automatically with reward & banner
  const goldBefore = s.economyLedger.holdings.goldOrFx;
  s.year = 1932;
  const firedPayoff = Game.processDelayedPayoffs(s);
  assert.ok(firedPayoff && firedPayoff.title.includes('木匣'));
  assert.ok(s.economyLedger.holdings.goldOrFx > goldBefore);
  assert.equal(s.lastEncounterOutcome?.tier, 'payoff');
  const payoffHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.match(payoffHtml, /旧日因果 · 多年回响/);
});

test('fastForward pauses immediately when a sudden encounter or miracle triggers', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 4602 });
  s.year = 1926;
  s.age = 18;
  s.timeMode = 'seasonal';
  s.season = 0;
  let stoppedOnEncounter = false;
  for (let attempt = 0; attempt < 6 && !s.over; attempt += 1) {
    const res = Game.fastForward(s, 'steady', 3);
    if (s.activeEncounter) {
      stoppedOnEncounter = true;
      assert.match(res.summary?.stopReason || s.activeEncounter.badge, /突发|叩门|奇遇/);
      break;
    }
    while (s.activeCrisis || s.historyParticipation?.activeWave || s.storyArcs?.active || s.pendingDecision) {
      if (s.activeCrisis) Game.resolveCrisisStep(s, s.activeCrisis.currentStep.options.find((o) => o.enabled).id);
      else if (s.historyParticipation?.activeWave) Game.resolveEraWave(s, s.historyParticipation.activeWave.options.find((o) => o.enabled).id);
      else if (s.storyArcs?.active) Game.resolveStoryArcStep(s, s.storyArcs.active.options.find((o) => o.enabled).id);
      else Game.choose(s, s.pendingDecision.options.find((o) => o.enabled && !o.hidden).id);
    }
  }
  assert.equal(stoppedOnEncounter, true, 'fastForward should encounter and pause on a dynamic twist/knock/miracle within adult years');
});

test('UI has zero stale slot wording, respects annual-vs-seasonal labels, disables clinic when cash < 1.2, avoids stale spring tag, and weaves miracles into ending chapters', () => {
  // 1. Annual mode (age 7) must never display "本季" or "0 槽" in left ledger or town sandbox
  const s7 = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 4701 });
  s7.year = 1917;
  s7.age = 7;
  s7.timeMode = 'annual';
  s7.economyLedger.holdings.cash = 0.5;

  const left7 = renderLeftLedger({ Game, C, state: s7, showExactNumbers: true });
  assert.match(left7, /当年市价/);
  assert.doesNotMatch(left7, /本季|0\s*槽|企划槽/);

  for (const dist of ['market', 'bank', 'workplace', 'teahouse', 'home', 'contacts', 'clinic', 'port']) {
    const html = renderCenterStage({ Game, state: s7, plan: [], ffStrategy: 'steady', freshTurn: false, centerTab: 'town', activeDistrict: dist });
    assert.doesNotMatch(html, /0\s*槽|1\s*槽|企划槽|本季/, `annual town:${dist} must not leak slot or seasonal words`);
    if (dist === 'clinic') {
      assert.match(html, /手头现钞不足 1\.2/);
    }
  }

  // 2. Spring story tag must not mislabel previous year's year-end story as "YYYY 年 · 春"
  const s25 = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 4702 });
  s25.year = 1925;
  s25.age = 17;
  s25.timeMode = 'seasonal';
  s25.season = 0;
  s25.lastOrdinaryEvent = { year: 1924, title: '岁末记事', text: '去年冬末记事正文。' };
  const springStage = renderCenterStage({ Game, state: s25, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.match(springStage, /1924 年岁末回望/);
  assert.doesNotMatch(springStage, /1924 年 · 春/);

  // 3. Experienced miracles & delayed payoffs must appear in 7-chapter biography and ending facts
  const mir = Game.checkAndTriggerEncounter(s25, { force: true, forceId: 'mir-rare-book-box' });
  assert.ok(mir);
  Game.resolveEncounter(s25, 'return-to-descendant');
  const chText = Game.buildLifeChapters(s25).map((c) => c.text).join('\n');
  assert.match(chText, /孤本|金戒|完璧归赵/);
  const endFacts = Game.buildEndingFacts(s25).join('\n');
  assert.match(endFacts, /平生奇遇与跨年回响/);
});

test('v2.2.0 4-act Story Arcs remember prior choices across decades, render stage/drawer cards, and weave into ending chapters', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 4801 });
  s.year = 1926; s.age = 18; s.economyLedger.holdings.cash = 12;

  // Act 1 -> bail out friend
  const a1 = Game.checkAndTriggerStoryArc(s, { forceArcId: 'arc-childhood-oath' });
  assert.equal(a1.actNumber, 1);
  assert.equal(a1.totalActs, 4);
  const stageHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: true });
  assert.match(stageHtml, /id="storyArcFocus"/);
  assert.match(stageHtml, /旧巷故人 · 半生分途/);
  assert.match(stageHtml, /data-action="story-arc-choose"/);
  Game.resolveStoryArcStep(s, 'bail-out');
  assert.equal(s.storyArcs.progress['arc-childhood-oath'].flags.bond, 'deep');

  // Act 2 remembers Act 1 & displays recap
  s.year = 1933; s.age = 25;
  const a2 = Game.checkAndTriggerStoryArc(s, { forceArcId: 'arc-childhood-oath' });
  assert.equal(a2.actNumber, 2);
  assert.match(a2.prompt, /赎债/);
  assert.ok(a2.recaps.length === 1);
  Game.resolveStoryArcStep(s, 'partner-risk');

  // Act 3 remembers Act 2
  s.year = 1941; s.age = 33;
  const a3 = Game.checkAndTriggerStoryArc(s, { forceArcId: 'arc-childhood-oath' });
  assert.equal(a3.actNumber, 3);
  assert.match(a3.prompt, /搭伙/);
  Game.resolveStoryArcStep(s, 'shelter-and-vow');

  // Act 4 final reunion & biography weaving
  s.year = 1966; s.age = 58;
  const a4 = Game.checkAndTriggerStoryArc(s, { forceArcId: 'arc-childhood-oath' });
  assert.equal(a4.actNumber, 4);
  assert.match(a4.prompt, /河桥/);
  const r4 = Game.resolveStoryArcStep(s, 'warm-closure');
  assert.equal(r4.completed, true);
  assert.ok(s.storyArcs.completedIds.includes('arc-childhood-oath'));

  const drawerHtml = renderRightDrawer({ Game, C, state: s, activeTab: 'people', logPage: 0 });
  assert.match(drawerHtml, /半生剧目 · 长线羁绊/);
  assert.match(drawerHtml, /已落幕/);

  const chapters = Game.buildLifeChapters(s).map((c) => c.text).join('\n');
  assert.match(chapters, /旧巷故人 · 半生分途/);

  // Post-1949 arc customizes across mainland / hktwmo / overseas
  const sHk = Game.createGame({ familyKey: 'guangdongcoastal', gender: '女', seed: 4802 });
  sHk.year = 1955; sHk.age = 45; sHk.post1949Choice = 'hong-kong'; sHk.post1949.place = '香港九龙';
  const hkAct1 = Game.checkAndTriggerStoryArc(sHk, { forceArcId: 'arc-new-era-horizon' });
  assert.match(hkAct1.actTitle, /木屋铁皮雨/);
});

test('v2.2.0 fixes divorce->widowed bug, supports remarriage & filial child support, town property buy/sell, pre-1949 relocation, and age-aware 1949 prompt', () => {
  // 1. Divorced ex-spouse death must NOT flip status to widowed
  const sDiv = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 4901 });
  sDiv.year = 1930; sDiv.age = 22;
  sDiv.lived.relationship.status = 'married';
  sDiv.lived.relationship.spouse = { name: '顾君白', born: 1906, occupation: '教员', status: 'alive', targetDeathYear: 1960 };
  applyRelationshipResolution(sDiv, 'divorce');
  assert.equal(sDiv.lived.relationship.status, 'divorced');
  sDiv.year = 1960; sDiv.age = 52;
  tickSpouseAndMarriage(C, sDiv);
  assert.equal(sDiv.lived.relationship.spouse.status, 'dead');
  assert.equal(sDiv.lived.relationship.status, 'divorced', 'divorced player must not become widowed when ex-spouse dies');

  // 2. Remarriage & adult child filial support
  sDiv.res.relation = 78;
  const rm = Game.attemptRemarriage(sDiv, { label: '严伯修', relation: 60 });
  assert.equal(rm.ok, true);
  assert.equal(rm.matched, true);
  assert.ok(['married', 'partnered-separate-homes'].includes(sDiv.lived.relationship.status));

  sDiv.year = 1972; sDiv.age = 64; sDiv.res.health = 45;
  sDiv.lived.children = [{ name: '沈知遥', born: 1934, kind: '子女', status: '成年自立', adultPath: '中学教员' }];
  const hpBefore = sDiv.res.health;
  const childNote = tickChildrenLifecycle(sDiv);
  assert.ok(childNote && childNote.includes('沈知遥'));
  assert.ok(sDiv.res.health > hpBefore, 'adult child must care for ailing senior parent');

  // 3. Property buy/sell spread anti-exploit + 1950-1987 mainland restriction
  const sProp = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 4902 });
  sProp.year = 1932; sProp.age = 24; sProp.economyLedger.holdings.cash = 30;
  const cash0 = sProp.economyLedger.holdings.cash;
  const prop0 = sProp.economyLedger.holdings.property;
  assert.equal(Game.executeFreeTownOp(sProp, { type: 'buy-property' }).ok, true);
  assert.equal(sProp.economyLedger.holdings.property, prop0 + 2);
  assert.equal(Game.executeFreeTownOp(sProp, { type: 'sell-property' }).ok, true);
  assert.equal(sProp.economyLedger.holdings.property, prop0);
  assert.ok(sProp.economyLedger.holdings.cash < cash0, 'buy+sell property must never mint free cash');

  sProp.year = 1958; sProp.post1949Choice = 'mainland';
  const blockedProp = Game.executeFreeTownOp(sProp, { type: 'buy-property' });
  assert.equal(blockedProp.ok, false, '1950-1987 mainland must restrict private property buying');

  // 4. Pre-1949 voluntary city relocation switches place & town region & enforces 3-year cooldown
  const sMove = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 4903 });
  sMove.year = 1930; sMove.age = 20; sMove.spirit = 10; sMove.economyLedger.holdings.cash = 10;
  const mv = Game.performDistrictVisit(sMove, 'port', { relocateCityKey: 'shanghai' });
  assert.equal(mv.ok, true);
  assert.equal(sMove.identity.place, '上海市区');
  assert.equal(Game.getTownProfile(sMove).regionKey, 'shanghai');
  sMove.townState.visitedThisSeason = [];
  const mvTooSoon = Game.performDistrictVisit(sMove, 'port', { relocateCityKey: 'tianjin' });
  assert.equal(mvTooSoon.ok, false, 'relocation must respect 3-year cooldown');

  // 5. F15 born 1930 reaches 1949 at age 19 -> final-1949 prompt reflects age 19, NOT "39-41"!
  const s15 = Game.createGame({ familyKey: 'southwestwarworkers', gender: '女', seed: 4904 });
  s15.year = 1949; s15.age = 19; s15.completedCrises.push('crisis-zoom-1949-eve');
  let g15 = 0;
  while (s15.pendingDecision?.id !== 'final-1949' && s15.year === 1949 && g15 < 8) {
    if (s15.pendingDecision) Game.choose(s15, s15.pendingDecision.options.find((o) => o.enabled && !o.hidden).id);
    else if (s15.historyParticipation?.activeWave) Game.resolveEraWave(s15, s15.historyParticipation.activeWave.options.find((o) => o.enabled).id);
    else if (s15.storyArcs?.active) Game.resolveStoryArcStep(s15, s15.storyArcs.active.options.find((o) => o.enabled).id);
    else if (s15.activeEncounter) Game.resolveEncounter(s15, s15.activeEncounter.options.find((o) => o.enabled).id);
    else Game.advanceYear(s15, []);
    g15 += 1;
  }
  assert.equal(s15.pendingDecision?.id, 'final-1949');
  assert.match(s15.pendingDecision.prompt, /19 岁/);
  assert.doesNotMatch(s15.pendingDecision.prompt, /三十九至四十一岁/);
});
