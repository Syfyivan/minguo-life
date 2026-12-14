import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { computeSubjectResponse } from '../src/engine/relationships.js';
import { tickPublicLifeDynamics, applyPublicEffect } from '../src/engine/public-life.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('all 71 routes (48 domains) have non-trivial male vs female variants with zero gender title mismatches', () => {
  const routes = Object.keys(C.routes);
  assert.equal(routes.length, 71);
  for (const rk of routes) {
    const m = C.routeCareerProfilesByGender[rk]?.['男'];
    const f = C.routeCareerProfilesByGender[rk]?.['女'];
    assert.ok(m && f, `route ${rk} must have both male and female career profiles`);
    assert.doesNotMatch(`${m.role || ''}${m.routeLabel || ''}`, /新女性/, `male variant of ${rk} must not use 新女性`);
    assert.notEqual(`${m.role}|${m.duties}`, `${f.role}|${f.duties}`, `gender variants of ${rk} must differ meaningfully`);
  }

  // Verify dynamic genderContext shifts across eras (1908 vs 1955 mainland)
  const sF = Game.createGame({ familyKey: 'jiangnanshen', gender: '女', seed: 5 });
  const earlyWork = sF.genderContext.workAccess.level;
  const earlyProp = sF.genderContext.propertyControl.level;
  sF.year = 1955; sF.age = 47; sF.post1949Choice = 'mainland';
  Game.advanceYear(sF, []);
  assert.notEqual(sF.genderContext.workAccess.level, earlyWork, 'workAccess should evolve dynamically across eras');
  assert.notEqual(sF.genderContext.propertyControl.level, earlyProp, 'propertyControl should evolve dynamically across eras');
});

test('multi-turn personal projects respect max-2 cap, advance across turns, and grant tangible rewards', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 33 });
  s.year = 1930;
  s.age = 22;

  const p1 = Game.startProject(s, 'proj-night-accounting');
  const p2 = Game.startProject(s, 'proj-urban-studio');
  const p3 = Game.startProject(s, 'proj-english-correspondence');
  assert.equal(p1.ok, true);
  assert.equal(p2.ok, true);
  assert.equal(p3.ok, false, 'should cap active personal projects at 2');

  // Advance project via seasonal/annual dynamic turn actions until completion
  let completed = false;
  for (let i = 0; i < 24 && !s.over; i += 1) {
    const acts = Game.allAvailableActions(s);
    const adv = acts.find((a) => a.id === 'dyn-proj-adv:proj-night-accounting');
    Game.advanceSeason(s, adv ? [adv.id] : []);
    while (s.activeCrisis || s.historyParticipation?.activeWave || s.storyArcs?.active || s.activeEncounter || s.pendingDecision) {
      if (s.activeCrisis) {
        const opt = s.activeCrisis.currentStep.options.find((o) => o.enabled);
        Game.resolveCrisisStep(s, opt.id);
      } else if (s.historyParticipation?.activeWave) {
        const opt = s.historyParticipation.activeWave.options.find((o) => o.enabled);
        Game.resolveEraWave(s, opt.id);
      } else if (s.storyArcs?.active) {
        const opt = s.storyArcs.active.options.find((o) => o.enabled);
        Game.resolveStoryArcStep(s, opt.id);
      } else if (s.activeEncounter) {
        const opt = s.activeEncounter.options.find((o) => o.enabled);
        Game.resolveEncounter(s, opt.id);
      } else {
        const opt = s.pendingDecision.options.find((o) => o.enabled && !o.hidden);
        Game.choose(s, opt.id);
      }
    }
    if (s.projects.find((p) => p.id === 'proj-night-accounting')?.status === 'completed') {
      completed = true;
      break;
    }
  }
  assert.equal(completed, true, 'proj-night-accounting should reach 100% completion across multi-turn actions');
  assert.ok(s.credentials.includes('cert-accounting'), 'completed credential project should grant credential');
});

test('autonomous NPC negotiation yields 3 distinct responses (accept / conditional / refuse)', () => {
  const s = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 12 });
  const friendly = { label: '周淑兰', relation: 78, agency: 65, boundary: '不借高利贷' };
  const moderate = { label: '陈福生', relation: 48, agency: 75, boundary: '公私分明' };
  const guarded = { label: '赵有德', relation: 25, agency: 85, boundary: '绝不免租' };

  assert.equal(computeSubjectResponse(s, friendly, { alignment: 10 }).decision, 'accept');
  assert.equal(computeSubjectResponse(s, moderate, { alignment: 0 }).decision, 'conditional');
  assert.equal(computeSubjectResponse(s, guarded, { violatesBoundary: true }).decision, 'refuse');
});

test('age 0 newborn only sees infant-appropriate actions (no chores) and Macau 1956 surfaces concession project first', () => {
  const baby = Game.createGame({ familyKey: 'subeipoor', gender: '女', seed: 1 });
  const age0Ids = Game.selectTurnActions(baby).map((a) => a.id);
  assert.equal(age0Ids.includes('chores'), false, '0-year-old newborn must not see chores');
  assert.equal(age0Ids.includes('care-mother'), false, '0-year-old newborn must not see care-mother');
  assert.equal(age0Ids.includes('dyn-infant-grow'), true, '0-year-old should see infant growth action');

  const mo = Game.createGame({ familyKey: 'guangdongcoastal', gender: '男', seed: 1414 });
  mo.year = 1956;
  mo.age = 46;
  mo.post1949Choice = 'macau';
  const templates = Game.availableProjectTemplates(mo);
  assert.equal(templates[0].id, 'proj-macau-consortium-bid', 'Macau 1956 window must prioritize concession project at index 0');
  const turnIds = Game.selectTurnActions(mo).map((a) => a.id);
  assert.equal(turnIds.includes('dyn-proj-start:proj-macau-consortium-bid'), true, 'Macau 1956 turn actions must expose concession project');
});

test('public-life trust and exposure dynamically drive crisis aid and pressure events', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 66 });
  s.year = 1938;
  s.age = 30;
  applyPublicEffect(C, s, {
    status: 'member',
    organizationKey: 'civic-mutual',
    secrecy: 'secret',
    exposureDelta: 60,
    historyText: '在商埠承担有限互助联络。',
  }, 'test');

  const pos0 = s.res.position;
  const pressureNote = tickPublicLifeDynamics(C, s);
  assert.ok(pressureNote && pressureNote.includes('生面孔'), 'high exposure >= 55 must trigger concrete pressure event');
  assert.ok(s.res.position < pos0, 'exposure pressure should impact position');

  // High trust + low position triggers peer aid
  s.year = 1941;
  s.publicLife.exposure = 20;
  s.publicLife.trust = 35;
  s.res.position = 25;
  const aidNote = tickPublicLifeDynamics(C, s);
  assert.ok(aidNote && aidNote.includes('旧日社团'), 'high trust >= 25 during low position should trigger concrete aid');
  assert.ok(s.res.position > 25);
});
