// 《民国人生》v1.0.0 全量固定种子回归脚本（144 固定种子 + 36 家庭出生性别 + 96 领域性别变体 + 8 大后半生去向）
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
      while (!state.over && turns < 120) {
        const plan = Game.recommendedActions(state, di % 3 === 0 ? 'project' : 'steady');
        Game.advanceYear(state, plan);
        while (state.pendingDecision) {
          const eligible = state.pendingDecision.options.filter((o) => o.enabled && !o.hidden);
          assert.ok(eligible.length > 0, `Decision ${state.pendingDecision.id} had 0 eligible options`);
          let pick = eligible[0];
          if (state.pendingDecision.id === 'final-1949') {
            pick = eligible.find((o) => o.id === targetChoice) || eligible[0];
          }
          Game.choose(state, pick.id);
        }
        turns += 1;
      }

      assert.equal(state.over, true, `${fk}/${gender}/seed=${seed} did not reach death`);
      assert.ok(state.life.deathOccurredYear >= state.identity.born + 16);
      assert.equal(Game.buildLifeChapters(state).length, 7);
      assert.equal(Object.keys(Game.buildLifePortrait(state)).length, 8);

      // 校验存档导出导入往返不丢失终局信息
      const restored = Game.importGame(Game.exportGame(state));
      assert.equal(restored.endYear, state.endYear);
      assert.equal(restored.schemaVersion, 7);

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
  console.log(`[PASS] demo-regression.mjs 完成：144 固定种子（18 家庭 × 8 去向）100% 死亡终局，覆盖 ${reachedDests.size}/8 后半生去向，校验 ${checkedVariants} 组路线性别变体，耗时 ${elapsed}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
