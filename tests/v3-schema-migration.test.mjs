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

test('schema 9 export/import round-trip preserves checksum and state integrity', () => {
  const s = Game.createGame({ familyKey: 'guangdongcoastal', gender: '女', seed: 1414 });
  for (let i = 0; i < 8 && !s.over; i += 1) {
    Game.advanceYear(s, Game.recommendedActions(s, 'steady'));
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
  const exported = Game.exportGame(s);
  const parsed = JSON.parse(exported);
  assert.equal(parsed.schemaVersion, 10);
  assert.ok(parsed.checksum && parsed.checksum.length >= 4);

  const restored = Game.importGame(exported);
  assert.equal(restored.year, s.year);
  assert.deepEqual(restored.economyLedger, s.economyLedger);
  assert.deepEqual(restored.attrs, s.attrs);

  // Strict checksum corruption test
  parsed.strictChecksum = true;
  parsed.state.year = 1999;
  assert.throws(() => Game.importGame(JSON.stringify(parsed)), /校验和/);
});

test('migrates legacy schema 4 (v0.4 1949-ended) save seamlessly into 1950 post-1949 life without fabricating facts', () => {
  const legacy4 = {
    format: 'minguo-life-save',
    schemaVersion: 4,
    state: {
      identity: { id: 'legacy-1', name: '李春生', gender: '男', familyKey: 'subeipoor', familyName: '苏北贫农家', born: 1910, place: '苏北清河埠' },
      familyKey: 'subeipoor',
      routeKey: 'subei-millworker',
      year: 1949,
      age: 39,
      over: true,
      finalChoice: 'hktw',
      seed: 12,
      randomState: 12,
      attrs: { body: 40, knowledge: 25, craft: 38, mind: 32, network: 26, fame: 18 },
      res: { money: 28, health: 58, relation: 45, position: 30 },
      facts: [{ id: 'birth', year: 1910, kind: 'identity', text: '旧档出生记录' }],
    },
  };

  const migrated = Game.importGame(JSON.stringify(legacy4));
  assert.equal(migrated.schemaVersion, 10);
  assert.equal(migrated.over, false, 'v0.4 1949-ended save without death must reopen into 1950');
  assert.equal(migrated.year, 1950);
  assert.equal(migrated.post1949Choice, 'hong-kong');
  assert.ok(migrated.migrationHistory.some((m) => m.migration === 'schema-4-to-10'));
  assert.ok(migrated.economyLedger && migrated.genderContext && migrated.bodyLife);
  assert.equal(migrated.facts.length, 1, 'migration must not fabricate past historical facts');
});

test('migrates legacy schema 5/6 save with ccp/kmt publicLife into archived legacy-unaligned record', () => {
  const legacy6 = {
    format: 'minguo-life-save',
    schemaVersion: 6,
    state: {
      identity: { id: 'legacy-6', name: '沈清仪', gender: '女', familyKey: 'jiangnanshen', familyName: '江南沈家', born: 1908, place: '江南鹤川' },
      familyKey: 'jiangnanshen',
      routeKey: 'shen-scholar',
      year: 1938,
      age: 30,
      over: false,
      seed: 88,
      randomState: 88,
      attrs: { body: 35, knowledge: 52, craft: 28, mind: 45, network: 38, fame: 30 },
      res: { money: 34, health: 66, relation: 50, position: 42 },
      publicLife: {
        status: 'member',
        organizationKey: 'ccp',
        pendingOrganizationKey: 'kmt',
        history: [{ year: 1936, organizationKey: 'ccp', status: 'member' }],
      },
    },
  };

  const migrated = Game.importGame(JSON.stringify(legacy6));
  assert.equal(migrated.schemaVersion, 10);
  assert.equal(migrated.publicLife.organizationKey, 'legacy-unaligned');
  assert.equal(migrated.publicLife.pendingOrganizationKey, null);
  assert.equal(migrated.publicLife.status, 'inactive');
  assert.equal(migrated.publicLife.history[0].organizationKey, 'legacy-unaligned');
  assert.ok(migrated.migrationHistory.some((m) => m.migration === 'schema-6-to-10'));
});
