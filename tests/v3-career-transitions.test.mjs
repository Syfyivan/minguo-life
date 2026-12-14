import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { setRoute } from '../src/engine/career.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('universal work arrangement supports on-leave, awaiting-shift, and real exit with wage settlement', () => {
  for (const mode of ['on-leave', 'awaiting-shift', 'ended']) {
    const s = Game.createGame({ familyKey: 'southwestwarworkers', gender: '女', seed: 1514 });
    s.year = 1945;
    s.age = 15;
    setRoute(C, s, 'southwest-clinic-records-clerk', 'test-setup');
    s.res.health = 65;

    Game.beginWorkArrangement(s, mode, { supervisor: '许文忠', unpaidWages: 2 });
    assert.equal(s.lived.career.active, false);
    assert.equal(s.workArrangement.unpaidWages, 2);
    assert.equal(s.workArrangement.handoverPending, true);

    if (mode === 'ended') {
      const ep = s.careerHistory.find((e) => e.routeKey === 'southwest-clinic-records-clerk');
      assert.equal(ep.status, 'ended', 'ended mode must truly close careerHistory episode');
      assert.equal(ep.endedYear, 1945);
      assert.equal(s.domainHistory[s.domainHistory.length - 1].endYear, 1945);
    }

    // Finish current year (1945 -> 1946), then during 1946 advanceYear supervisor settles unpaid wages & updates arrangement
    let yGuard = 0;
    while (s.year < 1947 && yGuard < 8) {
      Game.advanceYear(s, []);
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
      yGuard += 1;
    }
    assert.equal(s.workArrangement.unpaidWages, 0, `${mode} unpaid wages should settle next year`);
    assert.equal(s.workArrangement.settledWages, 2);
    assert.equal(s.workArrangement.handoverPending, false);

    if (mode === 'on-leave') assert.equal(Game.effectiveWorkStatus(s), 'full');
    if (mode === 'awaiting-shift') assert.equal(Game.effectiveWorkStatus(s), 'reduced-hours');
    if (mode === 'ended') {
      assert.equal(Game.effectiveWorkStatus(s), 'ended');
      assert.equal(s.lived.career.active, false);
    }
  }
});

test('F15 ordinary D31 -> D28 Chongqing hospital records clerk transition works cleanly with zero disclaimer words', () => {
  const s = Game.createGame({ familyKey: 'southwestwarworkers', gender: '女', seed: 1528 });
  s.year = 1944;
  s.age = 14;
  setRoute(C, s, 'southwest-clinic-records-clerk', 'test-setup');
  // 检验 3 年在职沉淀冷却：刚入行当年不触发盲目跳槽
  assert.equal(Game.eligibleCareerTransitions(s).length, 0, 'should enforce 3-year tenure cooldown after entering new domain');

  s.year = 1947;
  s.age = 17;
  s.attrs.knowledge = 35;
  s.attrs.craft = 35;
  s.attrs.network = 30;
  s.attrs.mind = 30;
  assert.equal(s.routeDomainKey, 'D31');

  const eligible = Game.eligibleCareerTransitions(s);
  const tr = eligible.find((t) => t.id === 'tr-f15-d28-hospital-records');
  assert.ok(tr, 'F15 D31 clerk should see D28 hospital records transition');
  assert.doesNotMatch(tr.workplace, /合成|虚构/);

  const submit = Game.submitCareerApplication(s, tr.id);
  assert.equal(submit.ok, true);
  assert.equal(s.careerApplications[0].status, 'applied');

  // Finish 1947 -> during 1948 advanceYear: receipted & trial (auto-resolve 1948 crisis zoom & encounters if triggered)
  const drainEvents = (st) => {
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
  let guard = 0;
  while (s.year < 1949 && guard < 12) {
    Game.advanceYear(s, []);
    drainEvents(s);
    guard += 1;
  }
  assert.equal(s.careerApplications[0].status, 'trial');

  // During 1949 advanceYear: retained into D28!
  guard = 0;
  while (s.year < 1950 && s.careerApplications[0].status !== 'retained' && guard < 12) {
    Game.advanceYear(s, []);
    drainEvents(s);
    guard += 1;
  }
  assert.equal(s.careerApplications[0].status, 'retained');
  assert.equal(s.routeDomainKey, 'D28');
  assert.match(s.lived.career.workplace, /重庆江北住区医院病案室/);
  assert.ok(s.contacts.gong_huiwen_d28 && s.contacts.xie_yongqiu_d28 && s.contacts.chen_shuhua_d28);
});

test('F03 ordinary D01 -> D06 water ledger clerk transition works via careerApplications', () => {
  const s = Game.createGame({ familyKey: 'jiangnansilkwater', gender: '男', seed: 306 });
  s.year = 1927;
  s.age = 17;
  setRoute(C, s, 'jiangnan-tenant-water-farmer', 'test-setup');
  s.year = 1930;
  s.age = 20;
  s.attrs.knowledge = 30;
  s.attrs.craft = 30;
  s.attrs.network = 25;
  s.attrs.mind = 25;
  assert.equal(s.routeDomainKey, 'D01');

  const tr = Game.eligibleCareerTransitions(s).find((t) => t.id === 'tr-f03-d06-water-ledger');
  assert.ok(tr, 'F03 should be able to apply for D06 water ledger transition');
  Game.submitCareerApplication(s, tr.id);
  for (let i = 0; i < 12 && s.routeDomainKey !== 'D06'; i += 1) {
    Game.advanceYear(s, []);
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
  }
  assert.equal(s.routeDomainKey, 'D06');
});

test('all 48/48 domains have >= 2 reachable birth families and complete 48x8 post-1949 job profiles', () => {
  const domainFamilies = {};
  for (let i = 1; i <= 48; i += 1) domainFamilies[`D${String(i).padStart(2, '0')}`] = new Set();

  (C.decisions || []).forEach((dec) => {
    const fams = dec.families || [];
    (dec.options || []).forEach((opt) => {
      if (opt.route && C.legacyRouteDomainMap?.[opt.route]) {
        const d = C.legacyRouteDomainMap[opt.route];
        (opt.families || fams).forEach((fk) => domainFamilies[d]?.add(fk));
      }
    });
  });
  (C.careerTransitions || []).forEach((tr) => {
    (tr.fromFamilies || []).forEach((fk) => domainFamilies[tr.targetDomainKey]?.add(fk));
  });

  for (let i = 1; i <= 48; i += 1) {
    const d = `D${String(i).padStart(2, '0')}`;
    assert.ok(domainFamilies[d].size >= 2, `${d} must have >= 2 reachable birth families, got ${domainFamilies[d].size}`);
    for (const dest of ['mainland', 'hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion', 'unsettled']) {
      assert.ok(C.post1949DomainJobs[d]?.[dest]?.role, `missing post1949 job for ${d}:${dest}`);
    }
  }
});
