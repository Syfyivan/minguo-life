// 《民国人生》v2.1.0 全量固定种子回归脚本（144 固定种子弹性四季 + 六大危机微距 + 突发波澜/叩门/奇迹 + 8 大后半生去向 + 96 性别变体）
import assert from 'node:assert/strict';
import { loadContent } from './src/content/loader.js';
import { createEngine } from './src/engine/index.js';

const POST49_CHOICES = [
  'stay-mainland',
  'move-hong-kong',
  'move-taiwan',
  'move-macau',
  'move-southeast-asia',
  'move-overseas',
  'remain-in-motion',
  'leave-unsettled',
];

async function main() {
  const t0 = Date.now();
  const C = await loadContent();
  const Game = createEngine(C);
  const familyKeys = Object.keys(C.families);
  assert.equal(familyKeys.length, 18);

  // 1. 18 家庭 × 8 去向 = 144 固定种子完整人生回归（交替男女，全部走到真实死亡）
  let completed = 0;
  let totalEncounters = 0;
  let totalMiracles = 0;
  let totalStoryArcActs = 0;
  let totalStoryArcsCompleted = 0;
  let totalEraWaves = 0;
  const reachedDests = new Set();
  const visitedDomains = new Set();

  for (let fi = 0; fi < familyKeys.length; fi += 1) {
    const fk = familyKeys[fi];
    for (let di = 0; di < POST49_CHOICES.length; di += 1) {
      const gender = (fi + di) % 2 === 0 ? '女' : '男';
      const seed = 202600 + fi * 100 + di;
      const targetChoice = POST49_CHOICES[di];
      const state = Game.createGame({ familyKey: fk, gender, seed });

      let turns = 0;
      while (!state.over && turns < 180) {
        while (state.activeCrisis || state.historyParticipation?.activeWave || state.storyArcs?.active || state.activeEncounter || state.pendingDecision) {
          if (state.activeCrisis) {
            const eligible = state.activeCrisis.currentStep.options.filter((o) => o.enabled);
            assert.ok(eligible.length > 0, `Crisis ${state.activeCrisis.id} step had 0 eligible options`);
            Game.resolveCrisisStep(state, eligible[(fi + di + state.activeCrisis.stepIndex) % eligible.length].id);
          } else if (state.historyParticipation?.activeWave) {
            const eligible = state.historyParticipation.activeWave.options.filter((o) => o.enabled);
            assert.ok(eligible.length > 0, `EraWave ${state.historyParticipation.activeWave.id} had 0 eligible options`);
            Game.resolveEraWave(state, eligible[(fi + di + state.year) % eligible.length].id);
            totalEraWaves += 1;
          } else if (state.storyArcs?.active) {
            const eligible = state.storyArcs.active.options.filter((o) => o.enabled);
            assert.ok(eligible.length > 0, `Story arc ${state.storyArcs.active.arcId} had 0 eligible options`);
            Game.resolveStoryArcStep(state, eligible[(fi + di + state.storyArcs.active.actNumber) % eligible.length].id);
            totalStoryArcActs += 1;
          } else if (state.activeEncounter) {
            const eligible = state.activeEncounter.options.filter((o) => o.enabled);
            assert.ok(eligible.length > 0, `Encounter ${state.activeEncounter.id} had 0 eligible options`);
            Game.resolveEncounter(state, eligible[(fi + di + state.year) % eligible.length].id);
            totalEncounters += 1;
          } else {
            const eligible = state.pendingDecision.options.filter((o) => o.enabled && !o.hidden);
            assert.ok(eligible.length > 0, `Decision ${state.pendingDecision.id} had 0 eligible options`);
            let pick = eligible[0];
            if (state.pendingDecision.id === 'final-1949') {
              pick = eligible.find((o) => o.id === targetChoice) || eligible[0];
            }
            Game.choose(state, pick.id);
          }
        }
        if (state.over) break;
        const plan = Game.recommendedActions(state, di % 3 === 0 ? 'project' : 'steady');
        Game.advanceYear(state, plan);
        turns += 1;
      }

      assert.equal(state.over, true, `${fk}/${gender}/seed=${seed} did not reach death`);
      assert.ok(state.life.deathOccurredYear >= state.identity.born + 16);
      assert.ok((state.miraclesCount || 0) <= 3, `Miracle hard cap <= 3 violated (${state.miraclesCount})`);
      totalMiracles += state.miraclesCount || 0;
      totalStoryArcsCompleted += (state.storyArcs?.completedIds || []).length;
      assert.equal(Game.buildLifeChapters(state).length, 7);
      assert.equal(Object.keys(Game.buildLifePortrait(state)).length, 8);

      // 校验存档导出导入往返不丢失终局信息（schema 10）
      const restored = Game.importGame(Game.exportGame(state));
      assert.equal(restored.endYear, state.endYear);
      assert.equal(restored.schemaVersion, 10);

      if (state.post1949Choice) reachedDests.add(state.post1949Choice);
      (state.domainHistory || []).forEach((d) => { if (d.domainKey) visitedDomains.add(d.domainKey); });
      completed += 1;
    }
  }

  // 2. 校验 8 种后半生去向全部实测走通
  assert.equal(reachedDests.size, 8, `Expected all 8 post-1949 destinations, got ${[...reachedDests].join(', ')}`);

  // 3. 校验全部 48 领域（71 路线）男女 96 组性别变体无错位、非同质
  let checkedVariants = 0;
  Object.keys(C.routes).forEach((rk) => {
    const m = C.routeCareerProfilesByGender[rk]?.['男'];
    const f = C.routeCareerProfilesByGender[rk]?.['女'];
    assert.ok(m && f, `Route ${rk} missing gender variants`);
    assert.doesNotMatch(`${m.role || ''}${m.routeLabel || ''}`, /新女性/);
    assert.notEqual(`${m.role}|${m.duties}`, `${f.role}|${f.duties}`);
    checkedVariants += 2;
  });

  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(`[PASS] demo-regression.mjs (v4.0.0 / schema 10) 完成：144 固定种子（18 家庭 × 8 去向）弹性四季 + 时代浪潮 + 传奇史诗 + 危机微距 + 突发奇遇 100% 死亡终局，覆盖 ${reachedDests.size}/8 后半生去向，亲历 ${totalEraWaves} 场历史浪潮、${totalStoryArcActs} 幕羁绊与传奇剧目（完整落幕 ${totalStoryArcsCompleted} 部）与 ${totalEncounters} 桩突发/叩门/奇迹（其中奇迹 ${totalMiracles} 次），校验 ${checkedVariants} 组路线性别变体，耗时 ${elapsed}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
