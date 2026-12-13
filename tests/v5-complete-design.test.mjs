// 《民国人生》v3.0 全量完备化回归验收套件（Phase 1 -> Phase 5 逐阶段累进固化）
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';
import { renderTownView } from '../src/ui/views/town-view.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

function resolveAllBlockingModals(state) {
  let guard = 0;
  while (guard < 25 && (state.activeCrisis || state.storyArcs?.active || state.activeEncounter || state.pendingDecision)) {
    guard += 1;
    if (state.activeCrisis) {
      const o = state.activeCrisis.currentStep.options.find((x) => x.enabled);
      Game.resolveCrisisStep(state, o.id);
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
