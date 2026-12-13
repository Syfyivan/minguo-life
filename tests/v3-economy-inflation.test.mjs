import assert from 'node:assert/strict';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { getCurrencyRegime, convertHolding, settleAnnualEconomy, startDecisionEnterprise } from '../src/engine/economy.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('18 families have structurally distinct opening ledgers (F01 poor vs F06 industrialist)', () => {
  const poor = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 1 });
  const rich = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 1 });
  assert.ok(poor.economyLedger.holdings.debt > 0);
  assert.ok(rich.economyLedger.holdings.cash > poor.economyLedger.holdings.cash * 4);
  assert.ok(rich.economyLedger.holdings.goldOrFx > poor.economyLedger.holdings.goldOrFx);
  assert.ok(rich.economyLedger.holdings.property > poor.economyLedger.holdings.property);
});

test('currency regimes follow historical timeline: silver -> fabi -> gold-yuan -> post49-regional', () => {
  assert.equal(getCurrencyRegime(1920, null), 'silver');
  assert.equal(getCurrencyRegime(1936, null), 'fabi');
  assert.equal(getCurrencyRegime(1947, null), 'fabi');
  assert.equal(getCurrencyRegime(1948, null), 'gold-yuan');
  assert.equal(getCurrencyRegime(1955, 'hong-kong'), 'post49-regional');
  assert.equal(getCurrencyRegime(1955, 'mainland'), 'post49-regional');
});

test('1948 Gold Yuan hyperinflation erodes idle cash sharply while gold/grain hedging preserves net worth', () => {
  const idle = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 10 });
  const hedged = Game.createGame({ familyKey: 'shanghaigongshang', gender: '男', seed: 10 });

  idle.year = 1948; idle.age = 40;
  hedged.year = 1948; hedged.age = 40;
  idle.economyLedger.holdings.cash = 30;
  idle.economyLedger.holdings.goldOrFx = 0;
  hedged.economyLedger.holdings.cash = 30;
  hedged.economyLedger.holdings.goldOrFx = 0;

  // Hedged player converts 20 cash to goldOrFx before the crash settles
  const conv = convertHolding(hedged, 'cash', 'goldOrFx', 20);
  assert.equal(conv.ok, true);

  settleAnnualEconomy(C, idle);
  settleAnnualEconomy(C, hedged);

  const worth = (h) => h.cash + h.grain + h.goldOrFx * 1.4 + h.toolsAndStock + h.property - h.debt;
  assert.ok(worth(hedged.economyLedger.holdings) > worth(idle.economyLedger.holdings) + 8,
    'hedging cash into goldOrFx before 1948 Gold Yuan crash must protect substantial real wealth');
});

test('enterprise B2-B5 annual loop processes payroll, revenue, and liquidation on severe insolvency', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 25 });
  s.year = 1934;
  s.age = 26;
  const ent = startDecisionEnterprise(C, s, {
    name: '清雅织造小厂',
    domainKey: 'D43',
    scaleTier: 'B3',
    employees: 10,
    product: '棉布成衣',
    workplace: '上海沪东厂房',
  }, 'test');
  assert.equal(ent.status, 'operating');

  // Healthy cashflow year
  s.attrs.craft = 55;
  s.attrs.network = 55;
  s.economyLedger.holdings.cash = 25;
  settleAnnualEconomy(C, s);
  assert.equal(ent.status, 'operating');
  assert.equal(Game.computeClassPosition(s).enterpriseCount, 1);

  // Forced insolvency liquidation test: 2 consecutive distress years with deep negative enterprise cash
  s.year = 1948;
  s.age = 40;
  s.attrs.craft = 5;
  s.attrs.network = 5;
  ent.cash = -10;
  ent.debt = 30;
  settleAnnualEconomy(C, s);
  assert.equal(ent.status, 'operating', 'first distress year gives warning before liquidation');
  s.year = 1949;
  s.age = 41;
  settleAnnualEconomy(C, s);
  assert.equal(ent.status, 'liquidated', 'two consecutive distress years should liquidate insolvent enterprise');
});

test('1948 Gold Yuan 4-step crisis zoom triggers in 1948 and offers real hedging vs compliance choices', () => {
  const s = Game.createGame({ familyKey: 'tianjinclerks', gender: '男', seed: 48 });
  s.year = 1948;
  s.age = 38;
  s.timeMode = 'seasonal';
  s.season = 1; // 夏 -> 推进进入 1948 秋触发金圆券百日 4 步微距
  Game.advanceSeason(s, []);
  assert.ok(s.activeCrisis, '1948 autumn should trigger 4-step crisis-zoom-1948-gold-yuan');
  assert.equal(s.activeCrisis.id, 'crisis-zoom-1948-gold-yuan');
  assert.equal(s.activeCrisis.totalSteps, 4);
  const optIds = s.activeCrisis.currentStep.options.map((o) => o.id);
  assert.ok(optIds.includes('hide-hard-assets'));
  assert.ok(optIds.includes('obey-exchange'));
});
