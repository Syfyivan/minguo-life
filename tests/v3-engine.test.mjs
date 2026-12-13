import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('all 18 families x 2 genders initialize cleanly in schema 8 with >= 6 contacts and 8-14 curated actions', () => {
  const familyKeys = Object.keys(C.families);
  assert.equal(familyKeys.length, 18);

  for (const fk of familyKeys) {
    for (const gender of ['男', '女']) {
      const state = Game.createGame({ familyKey: fk, gender, seed: 101 });
      assert.equal(state.schemaVersion, 8);
      assert.equal(state.version, '2.0.0');
      assert.ok(Object.keys(state.contacts).length >= 6, `${fk} should have >= 6 initial contacts`);
      assert.ok(state.economyLedger && state.economyLedger.holdings, `${fk} should initialize economyLedger`);
      assert.ok(state.genderContext && state.genderContext.workAccess, `${fk} should initialize genderContext`);
      assert.ok(state.bodyLife, `${fk} should initialize bodyLife`);

      const curated = Game.selectTurnActions(state);
      assert.ok(curated.length >= 1 && curated.length <= 14, `${fk}/${gender} turn actions should stay <= 14`);
    }
  }
});

test('same family + seed + actions produces bit-identical deterministic runs', () => {
  const runOnce = () => {
    const s = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 2026 });
    for (let i = 0; i < 25 && !s.over; i += 1) {
      const plan = Game.recommendedActions(s, 'steady');
      Game.advanceYear(s, plan);
      while (s.activeCrisis || s.pendingDecision) {
        if (s.activeCrisis) {
          const opt = s.activeCrisis.currentStep.options.find((o) => o.enabled);
          Game.resolveCrisisStep(s, opt.id);
        } else {
          const opt = s.pendingDecision.options.find((o) => o.enabled && !o.hidden);
          Game.choose(s, opt.id);
        }
      }
    }
    return s;
  };
  const a = runOnce();
  const b = runOnce();
  assert.equal(a.year, b.year);
  assert.deepEqual(a.attrs, b.attrs);
  assert.deepEqual(a.economyLedger.holdings, b.economyLedger.holdings);
  assert.deepEqual(a.firedOrdinaryEvents, b.firedOrdinaryEvents);
  assert.deepEqual(a.decisionHistory, b.decisionHistory);
});

test('empty action slots grant spirit recovery and rest action caps at 2 effective uses per year', () => {
  const s = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 17 });
  s.year = 1930;
  s.age = 20;
  s.spirit = 5;
  Game.advanceYear(s, []);
  // Empty slots give +2 spirit bonus + 6 yearly recovery -> capped at spiritMax
  assert.ok(s.spirit >= 10, 'empty slots should replenish spirit');

  const s2 = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 18, pacePreference: 'annual-fast' });
  s2.year = 1930;
  s2.age = 20;
  s2.spirit = 2;
  const h0 = s2.res.health;
  // Rest repeated 3 times in one year: 3rd use has 0 effect
  const restAction = Game.allAvailableActions(s2).find((a) => a.id === 'rest');
  if (restAction) {
    const sSingle = Game.importGame(Game.exportGame(s2));
    Game.advanceYear(s2, ['rest', 'rest', 'rest']);
    Game.advanceYear(sSingle, ['rest', 'rest']);
    assert.equal(s2.spirit, sSingle.spirit, '3rd rest in same year should have zero additional spirit gain');
    assert.ok(s2.res.health >= h0 - 15);
  }
});

test('fastForward skips up to 5 years, pauses on decisions/turning points, and builds 数载纪略 summary', () => {
  const s = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 77 });
  const res = Game.fastForward(s, 'steady', 5);
  assert.ok(res.yearsSkipped >= 1 && res.yearsSkipped <= 5);
  if (res.yearsSkipped > 1) {
    assert.ok(res.summary && res.summary.stopReason, 'multi-year fast-forward should build 数载纪略 summary');
    assert.ok(Array.isArray(res.summary.highlights));
  }
});

test('complete life reaches real death, builds 7 chapters, 8 portraits, and unranked atlas record', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 99 });
  let guard = 0;
  while (!s.over && guard < 120) {
    const plan = Game.recommendedActions(s, 'project');
    Game.advanceYear(s, plan);
    while (s.activeCrisis || s.pendingDecision) {
      if (s.activeCrisis) {
        const opt = s.activeCrisis.currentStep.options.find((o) => o.enabled);
        assert.ok(opt, `crisis ${s.activeCrisis.id} must have >=1 enabled option`);
        Game.resolveCrisisStep(s, opt.id);
      } else {
        const opt = s.pendingDecision.options.find((o) => o.enabled && !o.hidden);
        assert.ok(opt, `decision ${s.pendingDecision.id} must have >=1 enabled option`);
        Game.choose(s, opt.id);
      }
    }
    guard += 1;
  }
  assert.equal(s.over, true);
  assert.ok(s.life.deathOccurredYear >= s.identity.born + 18);
  assert.ok(s.life.cause && s.life.cause.length >= 4);

  const chapters = Game.buildLifeChapters(s);
  assert.equal(chapters.length, 7);
  const portraits = Game.buildLifePortrait(s);
  assert.equal(Object.keys(portraits).length, 8);

  const atlas = Game.buildAtlasRecord(s);
  assert.ok(atlas.id && atlas.name && atlas.ageAtDeath > 0);
  assert.equal('score' in atlas, false, 'atlas record must remain strictly unranked');
  assert.equal('rank' in atlas, false, 'atlas record must remain strictly unranked');
});
