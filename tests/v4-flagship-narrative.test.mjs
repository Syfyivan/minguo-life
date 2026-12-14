import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { renderTownView } from '../src/ui/views/town-view.js';
import { renderRightDrawer } from '../src/ui/views/drawers.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('12yo subeipoor player does NOT see night-school coworker Chen Fusheng or role spoilers, and unlocks at age 16', () => {
  const state = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 12 });
  state.year = 1922;
  state.age = 12;

  const townHtml12 = renderTownView({ Game, state, activeDistrict: 'contacts', selectedContactId: null, relocateCityKey: null });
  const drawerHtml12 = renderRightDrawer({ Game, C, state, activeTab: 'people', logPage: 0 });

  assert.ok(!townHtml12.includes('陈福生'), '12岁苏北乡童城埠客栈不应出现夜校纺厂工友陈福生');
  assert.ok(!drawerHtml12.includes('陈福生'), '12岁苏北乡童家口往来抽屉不应提前出现陈福生');
  assert.ok(!townHtml12.includes('后来可能入队或外出'), '丁友顺身份文案不得含剧透字样');
  assert.ok(townHtml12.includes('清河同龄乡邻'), '丁友顺应显示自然角色身份');

  const blockedVisit = Game.performDistrictVisit(state, 'contacts', { contactId: 'chen_fusheng', intent: 'chat' });
  assert.equal(blockedVisit.ok, false, '未到结识年纪前引擎层应拒绝拜访陈福生');

  // 满 16 岁自然结识解锁
  state.year = 1926;
  state.age = 16;
  const townHtml16 = renderTownView({ Game, state, activeDistrict: 'contacts', selectedContactId: null, relocateCityKey: null });
  assert.ok(townHtml16.includes('陈福生'), '年满 16 岁后应自然结识纺厂夜校同窗陈福生');
});

test('importing an older v2.2.0 age-12 save retroactively hides Chen Fusheng, strips Ding Youshun spoiler, and attaches lifeBeats', () => {
  const state = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 42 });
  state.year = 1922;
  state.age = 12;
  // 模拟旧存档遗留的陈福生无 minAge 与丁友顺旧剧透角色
  delete state.contacts.chen_fusheng.minAge;
  delete state.contacts.ding_youshun.lifeBeats;
  state.contacts.ding_youshun.role = '同龄乡邻，后来可能入队或外出';

  const raw = Game.exportGame(state);
  const migrated = Game.importGame(raw);
  assert.equal(migrated.contacts.chen_fusheng.minAge, 16);
  assert.equal(migrated.contacts.ding_youshun.role, '清河同龄乡邻');
  assert.ok(Array.isArray(migrated.contacts.ding_youshun.lifeBeats) && migrated.contacts.ding_youshun.lifeBeats.length >= 4);
});

test('all 4 flagship families have bespoke 4-act family sagas and reliably start them during a life run', () => {
  const expectedSagas = {
    subeipoor: 'arc-fam-subeipoor',
    shanghaigongshang: 'arc-fam-shanghaigongshang',
    sichuanmedicine: 'arc-fam-sichuanmedicine',
    guangdongqiaoxiang: 'arc-fam-guangdongqiaoxiang',
  };

  for (const [fk, arcId] of Object.entries(expectedSagas)) {
    const state = Game.createGame({ familyKey: fk, gender: '女', seed: 2026 });
    let guard = 0;
    while (!state.over && guard < 180) {
      while (state.activeCrisis || state.historyParticipation?.activeWave || state.storyArcs?.active || state.activeEncounter || state.pendingDecision) {
        if (state.activeCrisis) {
          const opt = state.activeCrisis.currentStep.options.find((o) => o.enabled);
          Game.resolveCrisisStep(state, opt.id);
        } else if (state.historyParticipation?.activeWave) {
          const opt = state.historyParticipation.activeWave.options.find((o) => o.enabled);
          Game.resolveEraWave(state, opt.id);
        } else if (state.storyArcs?.active) {
          const opt = state.storyArcs.active.options.find((o) => o.enabled);
          Game.resolveStoryArcStep(state, opt.id);
        } else if (state.activeEncounter) {
          const opt = state.activeEncounter.options.find((o) => o.enabled);
          Game.resolveEncounter(state, opt.id);
        } else {
          const opt = state.pendingDecision.options.find((o) => o.enabled && !o.hidden);
          Game.choose(state, opt.id);
        }
      }
      if (state.over) break;
      Game.advanceYear(state, Game.recommendedActions(state, 'steady'));
      guard += 1;
    }

    assert.ok(state.storyArcs?.progress?.[arcId], `${fk} 必须开启专属家族列传 ${arcId}`);
    assert.ok((state.storyArcs.progress[arcId].actIndex || 0) >= 2, `${fk} 家族列传至少应推进至第 2 幕以上`);
    const anyBeatFired = Object.values(state.contacts || {}).some((c) => Array.isArray(c.history) && c.history.length > 0);
    assert.ok(anyBeatFired, `${fk} 的核心熟人在整局中至少应触发跨年代独立命运轨迹 lifeBeats`);
  }
});

test('gender-specific story arcs and family/gender encounters strictly respect character identity', () => {
  // 女性角色不应抽到男性壮丁遭遇，男性角色不应抽到女性填房遭遇
  const fState = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 77 });
  fState.year = 1928;
  fState.age = 20;
  const mState = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 77 });
  mState.year = 1928;
  mState.age = 20;

  assert.ok(C.storyArcsPack.some((a) => a.id === 'arc-woman-breaking-mold' && a.gender === '女'));
  assert.ok(C.storyArcsPack.some((a) => a.id === 'arc-man-weight-of-name' && a.gender === '男'));
  assert.ok(C.encountersPack.length >= 66, `应有 >= 66 桩动态遭遇（当前 ${C.encountersPack.length}）`);
  assert.ok(C.storyArcsPack.length >= 12, `应有 >= 12 条四幕长线剧目（当前 ${C.storyArcsPack.length}）`);

  // 验证苏北、上海、广东侨乡薄弱家庭日常戏份已显著补厚
  const countFamEvs = (fk) => C.ordinaryEvents.filter((e) => Array.isArray(e.families) && e.families.includes(fk) && e.families.length <= 3).length;
  assert.ok(countFamEvs('subeipoor') >= 30, `苏北贫农家日常场景应 >= 30（当前 ${countFamEvs('subeipoor')}）`);
  assert.ok(countFamEvs('shanghaigongshang') >= 30, `上海工商家日常场景应 >= 30（当前 ${countFamEvs('shanghaigongshang')}）`);
  assert.ok(countFamEvs('guangdongqiaoxiang') >= 45, `广东侨乡日常场景应 >= 45（当前 ${countFamEvs('guangdongqiaoxiang')}）`);

  // 确认强制拉起男女专属线运作顺畅
  const fAct = Game.checkAndTriggerStoryArc(fState, { forceArcId: 'arc-woman-breaking-mold' });
  assert.equal(fAct.arcId, 'arc-woman-breaking-mold');
  Game.resolveStoryArcStep(fState, fAct.options[0].id);
  const mAct = Game.checkAndTriggerStoryArc(mState, { forceArcId: 'arc-man-weight-of-name' });
  assert.equal(mAct.arcId, 'arc-man-weight-of-name');
  Game.resolveStoryArcStep(mState, mAct.options[0].id);
});

test('entering subei-millworker visibly shifts place, hides village chores & calligraphy, unlocks mill actions & optional rewarded milestones, and keeps attrsDetails open', () => {
  const state = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 13 });
  state.year = 1923;
  state.age = 13;
  state.attrs.knowledge = 50;
  state.attrs.craft = 40;
  state.attrs.body = 50;
  state.routeKey = 'subei-millworker';
  state.routeDomainKey = 'D07';
  // 经旧档导入同步检验：从苏北乡村自动迁入城埠纱厂工房
  const migrated = Game.importGame(Game.exportGame(state));
  assert.equal(migrated.identity.place, '城埠纱厂工房');
  assert.equal(migrated.townState.customRegionKey, 'shanghai');

  const actions = Game.allAvailableActions(migrated, { includeDisabled: false });
  const ids = new Set(actions.map((a) => a.id));
  assert.ok(!ids.has('learn-characters'), '入厂且学识达标后不应再出现描红认字');
  assert.ok(!ids.has('chores'), '离乡住进纱厂工房后不应再出现老家帮做家务');
  assert.ok(!ids.has('market-trade'), '离乡住进纱厂工房后不应再出现苏北乡下赶集卖粮');
  assert.ok(ids.has('dyn-remit-home'), '离乡进厂后应解锁寄工钱与平安家书回老家');
  assert.ok(ids.has('dyn-job-master-craft'), '进厂后应解锁向老领班偷师修车与看纱支');
  assert.ok(ids.has('dyn-job-coworker-coop'), '进厂后应解锁与工友核计件账与互助存会');

  // 验证可选零惩罚阶段志向、读档即时补判与链式达成（现钞 10.4 拿完夜校奖 +2.0 达 12.4 后同回合自动触发《头一回攒钱寄家》）
  assert.ok(migrated.achievedMilestones.some((m) => m.id === 'ms-mill-night-ledger'), '读档后学识>=48且手艺>=36应即时达成《夜校算清计件账》');
  const cascadeState = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 14 });
  cascadeState.year = 1924;
  cascadeState.age = 14;
  cascadeState.routeKey = 'subei-millworker';
  cascadeState.routeDomainKey = 'D07';
  cascadeState.attrs.knowledge = 50;
  cascadeState.attrs.craft = 40;
  cascadeState.economyLedger.holdings.cash = 10.4;
  const newly = Game.evaluateMilestones(cascadeState);
  assert.ok(newly.some((m) => m.id === 'ms-mill-night-ledger'), '应达成《夜校算清计件账》');
  assert.ok(newly.some((m) => m.id === 'ms-mill-first-remit'), '奖励现钞推至>=12后应在同一轮链式达成《头一回攒钱寄家》');
  const activeBefore = Game.getActiveMilestones(migrated, 3);
  assert.ok(activeBefore.some((m) => m.id.startsWith('ms-mill-')), '入纱厂后应继续展示下一级女工专属阶段志向');

  // 验证左栏六维能力默认保持展开且展示阶段志向卡片
  const leftHtml = renderLeftLedger({ Game, C, state: migrated, showExactNumbers: true, attrsOpen: true, milestonesDoneOpen: false });
  assert.ok(leftHtml.includes('id="attrsDetails"') && leftHtml.includes('open>'), '六维能力折叠块应保留 open 状态不被重渲染折上');
  assert.ok(leftHtml.includes('阶段志向') && leftHtml.includes('可选·无惩罚·有奖'), '左栏应展示可选无惩罚有奖的阶段志向');
  assert.ok(leftHtml.includes('data-action="close-drawers"'), '移动端左栏账本抽屉应具备关闭按钮');

  // 验证高属性解锁 9 大才艺与志趣（写诗文赚稿费、画画、唱戏、习乐、练武、外文、厨艺、摄影手工、读书演剧社）
  migrated.attrs.knowledge = 85;
  migrated.attrs.mind = 90;
  migrated.attrs.body = 80;
  migrated.attrs.craft = 45;
  migrated.attrs.network = 50;
  migrated.res.relation = 90;
  migrated.age = 14;
  migrated.year = 1924;
  const pack = Game.selectTurnActions(migrated, { includeLockedPreview: true });
  const allPassions = [...pack.actions, ...(pack.extraPassions || [])].filter((a) => a.category === 'passion');
  assert.equal(allPassions.length, 9, '满足条件后应完整解锁 9 项才艺与志趣');
  assert.ok(pack.actions.length <= 14, '精选主面板行动上限仍严格 <= 14');

  // 执行多达 6 项行动（含才艺与常规静态项），验证顶部完整展示所有事项、零 4 条截断、精确数值变化芯片与链式成就触发
  const cashPreWrite = migrated.economyLedger.holdings.cash;
  migrated.spirit = 12;
  migrated.timeMode = 'seasonal';
  migrated.season = 0;
  Game.advanceSeason(migrated, ['act-passion-write', 'act-passion-opera', 'act-passion-music', 'act-passion-martial', 'act-passion-cooking', 'read-newspaper']);
  assert.equal(migrated.passionCounts.write, 1);
  assert.equal(migrated.passionCounts.opera, 1);
  assert.ok(migrated.economyLedger.holdings.cash > cashPreWrite, '高学识向报刊副刊投稿应获得实在稿费');
  assert.ok((migrated.lastActionFeedback.actionTags || []).length >= 6, '本季已办事项清单应完整保留全部 6 项');
  assert.ok((migrated.lastActionFeedback.outcomes || []).length >= 6, '每项常规与才艺行动都应生成清晰回响且不被截断');
  assert.ok((migrated.lastActionFeedback.changes || []).length >= 1, '本季结算回响必须展示具体数值与家计变化芯片');
  // 若本季恰巧触发了家族列传或突发事件焦点卡，先定夺再校验主舞台回响面板
  if (migrated.historyParticipation?.activeWave) Game.resolveEraWave(migrated, migrated.historyParticipation.activeWave.options[0].id);
  if (migrated.storyArcs?.active) Game.resolveStoryArcStep(migrated, migrated.storyArcs.active.options[0].id);
  if (migrated.activeEncounter) Game.resolveEncounter(migrated, migrated.activeEncounter.options[0].id);
  const stageHtml = renderCenterStage({ Game, state: migrated, plan: [], ffStrategy: 'steady', freshTurn: true });
  assert.ok(stageHtml.includes('已办事项（6）'), '中栏应直接列出上回合全部已办事项数量与名称');
  assert.ok(stageHtml.includes('planner-sticky-bar'), '日程精力条头部应包裹吸顶容器以便下滑选行动时常驻顶部');
  assert.ok(stageHtml.includes('买报与读报'), '常规行动买报与读报也应完整出现在所作回响里不被吞掉');
  assert.equal(migrated.townState.lastTownNote, null, '翻入新季后旧城埠近记应清空不再串季显示');
});

test('working parents and married spouse genuinely share household debt repayment and income', () => {
  const s = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 10 });
  s.year = 1916;
  s.age = 6;
  const debtBefore = s.economyLedger.holdings.debt;
  assert.equal(debtBefore, 4);
  Game.advanceYear(s, ['rest']);
  assert.equal(s.economyLedger.holdings.debt, 3.7, '在世做工的贫农父母每年应共同分担削减 0.3 旧债，不再全压小孩一人');
  assert.ok((s.lastActionFeedback.outcomes || []).some((o) => o.includes('共同还掉了')), '年终回响应明确展示父母共担还债');

  const leftHtml = renderLeftLedger({ Game, C, state: s, showExactNumbers: true, attrsOpen: true });
  assert.ok(leftHtml.includes('全家共用账本'), '童年左栏家计账本应明确说明父母同扛家用与旧债');

  // 验证四季模式冬季年终结算下，已婚在职伴侣也真实分担旧债与贡献家庭年收入
  const m = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 18 });
  m.year = 1933;
  m.age = 23;
  m.timeMode = 'seasonal';
  m.season = 3;
  m.lived.parents.father.deathYear = 1930;
  m.lived.parents.mother.deathYear = 1931;
  Object.assign(m.lived.relationship, {
    status: 'married',
    spouse: { name: '林致远', born: 1909, occupation: '机修学徒', status: 'alive' },
  });
  m.economyLedger.holdings.cash = 10;
  m.economyLedger.holdings.debt = 2.0;
  m.lastEncounterStep = 0;
  m.storyArcs.lastFiredStep = 0;
  Game.advanceSeason(m, ['rest']);
  assert.ok(m.economyLedger.holdings.debt <= 1.7, '四季模式下已婚伴侣在年终也应一同削减旧债');
  assert.ok((m.lastActionFeedback.outcomes || []).some((o) => o.includes('伴侣林致远')), '年终回响应明确展示伴侣共担还债');
  const marriedLeftHtml = renderLeftLedger({ Game, C, state: m, showExactNumbers: true, attrsOpen: true });
  assert.ok(marriedLeftHtml.includes('与伴侣林致远共同持家'), '婚后左栏应明确说明与伴侣共同持家共扛旧债');

  // 验证离乡进厂后寄钱回家同时帮父母消减旧债
  const r = Game.createGame({ familyKey: 'subeipoor', gender: '女', name: '李秀禾', seed: 22 });
  r.year = 1924;
  r.age = 14;
  r.timeMode = 'seasonal';
  r.season = 0;
  r.routeKey = 'subei-millworker';
  r.routeDomainKey = 'D07';
  r.identity.place = '城埠纱厂工房';
  r.economyLedger.holdings.cash = 6.0;
  r.economyLedger.holdings.debt = 2.0;
  Game.advanceSeason(r, ['dyn-remit-home']);
  assert.equal(r.economyLedger.holdings.debt, 1.2, '离乡寄工钱回老家应同时帮父母消掉 0.8 旧债');

  // 验证中栏常驻目标指南与右栏独立「账单」流水/历年总账视图
  if (r.historyParticipation?.activeWave) Game.resolveEraWave(r, r.historyParticipation.activeWave.options[0].id);
  if (r.storyArcs?.active) Game.resolveStoryArcStep(r, r.storyArcs.active.options[0].id);
  if (r.activeEncounter) Game.resolveEncounter(r, r.activeEncounter.options[0].id);
  const buyRes = Game.executeFreeTownOp(r, { type: 'buy-grain', amount: 1 });
  assert.equal(buyRes.ok, true);
  assert.ok((r.economyLedger.transactions || []).some((t) => t.title.includes('籴粮')), '城埠买粮应记入逐笔收支流水');
  assert.ok((r.economyLedger.transactions || []).some((t) => t.title.includes('寄工钱')), '寄工钱回家应记入逐笔收支流水');
  const stageGoalHtml = renderCenterStage({ Game, state: r, plan: [], ffStrategy: 'steady', freshTurn: false });
  assert.ok(stageGoalHtml.includes('眼下盼头与阶段目标') && stageGoalHtml.includes('时代风向'), '中栏应清晰展示当前目标、进度与时代风向');
  const billsHtml = renderRightDrawer({ Game, C, state: r, activeTab: 'bills', logPage: 0 });
  assert.ok(billsHtml.includes('逐笔收支流水') && billsHtml.includes('历年年度总账') && billsHtml.includes('粮行籴粮'), '账单页签应完整展示当前收支结构、逐笔流水与历年年度总账');
});
