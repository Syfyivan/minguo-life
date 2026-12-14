// 家计账本、六类资产持仓、历史币制通胀（银元→法币→金圆券→1949后）与 B0–B6 企业年度经营循环
import { clamp, round1, random, addFact, addLog, upsertEntity, syncMoneyFromLedger } from './utils.js';

export const FAMILY_ECONOMY_PRESETS = {
  subeipoor: { cash: 3, grain: 2, goldOrFx: 0, toolsAndStock: 1, property: 0, debt: 4, tier: 'rural-poor' },
  shanghailabor: { cash: 3.5, grain: 1.5, goldOrFx: 0, toolsAndStock: 1, property: 0, debt: 3, tier: 'urban-poor' },
  northchinadroughtfarm: { cash: 3, grain: 2.5, goldOrFx: 0, toolsAndStock: 1, property: 1, debt: 3.5, tier: 'rural-poor' },
  hankouport: { cash: 4, grain: 1.5, goldOrFx: 0, toolsAndStock: 1.5, property: 0, debt: 2.5, tier: 'urban-poor' },

  subeiartisans: { cash: 6, grain: 3.5, goldOrFx: 0.5, toolsAndStock: 3.5, property: 1, debt: 2, tier: 'artisan' },
  jiangnansilkwater: { cash: 6.5, grain: 4, goldOrFx: 0.5, toolsAndStock: 3, property: 2, debt: 2.5, tier: 'artisan' },
  tianjinclerks: { cash: 8, grain: 3, goldOrFx: 1, toolsAndStock: 2.5, property: 2, debt: 1.5, tier: 'clerk' },
  northeastsettlers: { cash: 5.5, grain: 5, goldOrFx: 0.5, toolsAndStock: 3, property: 2, debt: 2, tier: 'rural-mid' },
  northeastrailworkers: { cash: 8.5, grain: 3.5, goldOrFx: 1, toolsAndStock: 2, property: 1, debt: 1.5, tier: 'worker' },
  southwestwarworkers: { cash: 7.5, grain: 3, goldOrFx: 1, toolsAndStock: 2, property: 1, debt: 1.5, tier: 'clerk' },
  guanzhongirrigation: { cash: 5.5, grain: 4.5, goldOrFx: 0, toolsAndStock: 2.5, property: 2.5, debt: 2.5, tier: 'rural-mid' },
  xianartisans: { cash: 8, grain: 3.5, goldOrFx: 1, toolsAndStock: 4, property: 2, debt: 2, tier: 'artisan' },

  jiangnanshen: { cash: 11, grain: 5, goldOrFx: 2.5, toolsAndStock: 3, property: 8, debt: 2, tier: 'gentry' },
  hankoucommerce: { cash: 12, grain: 4, goldOrFx: 3, toolsAndStock: 6, property: 5, debt: 3, tier: 'merchant' },
  guangdongqiaoxiang: { cash: 11, grain: 4.5, goldOrFx: 4.5, toolsAndStock: 3.5, property: 6, debt: 2, tier: 'qiaoxiang' },
  guangdongcoastal: { cash: 13, grain: 4, goldOrFx: 5, toolsAndStock: 6, property: 5, debt: 3, tier: 'merchant' },
  sichuanmedicine: { cash: 11.5, grain: 5, goldOrFx: 2.5, toolsAndStock: 6.5, property: 5.5, debt: 2, tier: 'merchant' },

  shanghaigongshang: { cash: 22, grain: 6, goldOrFx: 8, toolsAndStock: 14, property: 18, debt: 4, tier: 'capitalist' },
};

export const CURRENCY_REGIME_LABELS = {
  silver: '银元铜元期',
  fabi: '法币流通期',
  'gold-yuan': '金圆券剧贬风潮',
  'post49-regional': '1949 后地域币制',
};

export const SEASON_NAMES = ['春', '夏', '秋', '冬'];

export const SEASON_PRICE_FACTORS = [
  { name: '春', grain: 1.18, gold: 1.04, note: '青黄不接，米店粮价抬升，招工开市渐旺。' },
  { name: '夏', grain: 1.05, gold: 1.02, note: '梅雨暑热交织，市面平平，旧疾体弱者须防暑湿。' },
  { name: '秋', grain: 0.85, gold: 1.00, note: '新谷登场、茧行与商号进入旺季，正是低价囤粮备冬之时。' },
  { name: '冬', grain: 1.12, gold: 1.08, note: '岁暮年关将近，炭米看涨、账房盘账，讨债与花红一并落定。' },
];

export function computeSeasonalPrices(state) {
  const ledger = ensureEconomyLedger(state);
  const season = clamp(Number(state.season || 0), 0, 3);
  const sf = SEASON_PRICE_FACTORS[season] || SEASON_PRICE_FACTORS[0];
  const regime = getCurrencyRegime(state.year, state.post1949Choice);
  const warSurge = (state.year >= 1937 && state.year <= 1945) ? 1.24
    : (state.year >= 1946 && state.year <= 1949) ? 1.55
    : 1.0;
  const inflFactor = 1 + Math.max(0, (ledger.inflationIndex || 1.0) - 1.0) * 0.45;
  const rumor = state.marketRumor;
  const rumorApplies = Boolean(rumor && rumor.targetYear === state.year && (rumor.targetSeason == null || rumor.targetSeason === season));
  const grainRumorMult = (rumorApplies && rumor.commodity === 'grain') ? Number(rumor.mult || 1.0) : 1.0;
  const goldRumorMult = (rumorApplies && rumor.commodity === 'gold') ? Number(rumor.mult || 1.0) : 1.0;
  const grainBuy = Math.max(0.7, round1(1.08 * sf.grain * warSurge * Math.min(1.65, inflFactor) * grainRumorMult));
  const grainSell = Math.max(0.6, round1(grainBuy * 0.88));
  const goldBase = regime === 'gold-yuan' ? 1.85 : regime === 'fabi' && state.year >= 1942 ? 1.42 : 1.14;
  const goldBuy = Math.max(0.9, round1(goldBase * sf.gold * (state.year >= 1946 && state.year <= 1949 ? 1.22 : 1.0) * goldRumorMult));
  const goldSell = Math.max(0.8, round1(goldBuy * 0.88));
  return {
    season,
    seasonName: sf.name,
    seasonNote: sf.note,
    grainBuy,
    grainSell,
    goldBuy,
    goldSell,
    activeRumor: rumorApplies ? rumor : null,
  };
}

export function createInitialEconomyLedger(familyKey, born) {
  const preset = FAMILY_ECONOMY_PRESETS[familyKey] || { cash: 6, grain: 3, goldOrFx: 0.5, toolsAndStock: 2, property: 1, debt: 2 };
  const ledger = {
    currencyRegime: born >= 1935 ? 'fabi' : 'silver',
    inflationIndex: 1.0,
    holdings: {
      cash: preset.cash,
      grain: preset.grain,
      goldOrFx: preset.goldOrFx,
      toolsAndStock: preset.toolsAndStock,
      property: preset.property,
      debt: preset.debt,
    },
    annualIncome: 0,
    annualFixedExpense: 2.2,
    cashRunwayMonths: 6,
    lastShockNote: null,
    goldYuanHit: false,
    history: [],
    transactions: [],
  };
  return ledger;
}

export function emptyEconomicLife() {
  return {
    positions: [],
    employments: [],
    assets: [],
    enterprises: [],
    shareholders: [],
    debts: [],
    licenses: [],
    concessions: [],
    history: [],
  };
}

export function ensureEconomicLife(state) {
  const empty = emptyEconomicLife();
  state.economicLife = Object.assign(empty, state.economicLife || {});
  Object.keys(empty).forEach((key) => {
    if (!Array.isArray(state.economicLife[key])) state.economicLife[key] = [];
  });
  return state.economicLife;
}

export function ensureEconomyLedger(state) {
  if (!state.economyLedger || !state.economyLedger.holdings) {
    state.economyLedger = createInitialEconomyLedger(state.familyKey, state.identity?.born || 1910);
    // 迁移旧存档：按现有 money 保守校准 cash，绝不伪造历史金银或房产
    if (state.res && Number.isFinite(state.res.money)) {
      state.economyLedger.holdings.cash = Math.max(1, round1(state.res.money / 2.6));
    }
  }
  if (!Array.isArray(state.economyLedger.history)) state.economyLedger.history = [];
  if (!Array.isArray(state.economyLedger.transactions)) state.economyLedger.transactions = [];
  return state.economyLedger;
}

export function recordLedgerTransaction(state, tx = {}) {
  if (!state) return;
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const clean = {
    year: state.year,
    season: state.timeMode === 'seasonal' ? clamp(Number(state.season || 0), 0, 3) : null,
    seasonName: state.timeMode === 'seasonal' ? (SEASON_NAMES[clamp(Number(state.season || 0), 0, 3)] || '春') : '',
    kind: tx.kind || 'misc',
    title: String(tx.title || '家计往来'),
    cash: tx.cash ? round1(tx.cash) : 0,
    grain: tx.grain ? round1(tx.grain) : 0,
    goldOrFx: tx.goldOrFx ? round1(tx.goldOrFx) : 0,
    toolsAndStock: tx.toolsAndStock ? round1(tx.toolsAndStock) : 0,
    property: tx.property ? round1(tx.property) : 0,
    debt: tx.debt ? round1(tx.debt) : 0,
    cashAfter: h.cash ?? 0,
    debtAfter: h.debt ?? 0,
    note: tx.note ? String(tx.note) : '',
  };
  if (!clean.cash && !clean.grain && !clean.goldOrFx && !clean.toolsAndStock && !clean.property && !clean.debt) return;
  ledger.transactions.push(clean);
  if (ledger.transactions.length > 140) {
    ledger.transactions.splice(0, ledger.transactions.length - 140);
  }
}

export function getCurrencyRegime(year, post1949Choice) {
  if (year >= 1950 || post1949Choice) return 'post49-regional';
  if (year >= 1948) return 'gold-yuan';
  if (year >= 1935) return 'fabi';
  return 'silver';
}

export function applyEconomyDelta(state, econDelta, txMeta = null) {
  if (!econDelta) return;
  const h = ensureEconomyLedger(state).holdings;
  const actual = {};
  ['cash', 'grain', 'goldOrFx', 'toolsAndStock', 'property', 'debt'].forEach((key) => {
    if (econDelta[key] != null) {
      const before = Number(h[key] || 0);
      const after = Math.max(0, round1(before + Number(econDelta[key])));
      h[key] = after;
      const diff = round1(after - before);
      if (diff) actual[key] = diff;
    }
  });
  if (txMeta && Object.keys(actual).length) {
    const meta = typeof txMeta === 'string' ? { title: txMeta } : txMeta;
    recordLedgerTransaction(state, Object.assign({ kind: 'action' }, meta, actual));
  }
  syncMoneyFromLedger(state);
}

export function convertHolding(state, fromKey, toKey, amount) {
  const h = ensureEconomyLedger(state).holdings;
  const available = Number(h[fromKey] || 0);
  const actual = Math.min(available, Math.max(0, Number(amount || 0)));
  if (actual <= 0) return { ok: false, moved: 0 };
  const friction = (fromKey === 'goldOrFx' || toKey === 'goldOrFx') ? 0.92 : 0.96;
  h[fromKey] = round1(available - actual);
  if (toKey === 'debt') {
    const pay = Math.min(h.debt || 0, actual);
    h.debt = Math.max(0, round1((h.debt || 0) - pay));
  } else {
    h[toKey] = round1((h[toKey] || 0) + actual * friction);
  }
  syncMoneyFromLedger(state);
  return { ok: true, moved: round1(actual) };
}

function baseRoleAnnualIncome(C, state) {
  if (state.age < 15) return 0;
  const career = state.lived?.career;
  const postEmp = state.post1949?.employment;
  if (state.year >= 1950 && postEmp) {
    const dest = state.post1949Choice || 'mainland';
    if (postEmp.status === 'retired') {
      return dest === 'mainland' ? 2.4 : 1.5;
    }
    if (postEmp.status === 'not-started' || postEmp.status === 'seeking') return 0.9;
    const trackPay = { manual: 3.1, skilled: 4.1, literate: 4.3, care: 4.0 }[postEmp.track] || 3.5;
    const statusFactor = { casual: 0.62, trial: 0.80, employed: 1.0, 'reduced-hours': 0.58 }[postEmp.status] || 0.72;
    // 1950–1978 大陆计划期低现金盈余高保障，1979+ 开放增收；港澳台/南洋/海外 1950s 初抵紧绷，1965+ 工业腾飞
    const eraFactor = dest === 'mainland'
      ? (state.year < 1979 ? 0.78 : 1.05)
      : (['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas'].includes(dest)
        ? (state.year < 1962 ? 0.92 : 1.24)
        : 0.85);
    return round1(trackPay * statusFactor * eraFactor);
  }
  if (!career || !career.role) return state.age >= 16 ? 1.8 : 0.8;
  const arr = state.workArrangement;
  if (arr && arr.routeKey === state.routeKey) {
    const eff = (arr.effectiveYear && state.year >= arr.effectiveYear && arr.confirmedStatus) ? arr.confirmedStatus : arr.status;
    if (eff === 'ended' || eff === 'on-leave' || eff === 'awaiting-shift') return 0;
    if (eff === 'reduced-hours') return 2.2;
  }
  if (career.retiredYear && state.year >= career.retiredYear) return 1.5;
  const domain = state.routeDomainKey || 'D01';
  const highDomains = ['D16', 'D27', 'D32', 'D33', 'D35', 'D43', 'D44', 'D45', 'D46', 'D47', 'D48'];
  const midDomains = ['D06', 'D09', 'D11', 'D12', 'D14', 'D15', 'D17', 'D20', 'D21', 'D22', 'D24', 'D25', 'D26', 'D28', 'D31', 'D34', 'D36'];
  const base = highDomains.includes(domain) ? 5.8 : midDomains.includes(domain) ? 4.2 : 3.1;
  // 历史性别薪酬差距来自工作机会与薪级结构，不改动人物六维能力
  const genderPayFactor = state.identity.gender === '女' && state.year < 1950 && !['D20', 'D26', 'D44'].includes(domain) ? 0.88 : 1.0;
  return base * genderPayFactor;
}

export const ENTERPRISE_STRATEGIES = {
  steady: {
    key: 'steady',
    label: '稳健现结',
    desc: '现银结账、低负债稳步经营，风浪最轻',
    revFactor: 1.0,
    swingBase: 0.88,
    swingSpan: 0.24,
    payrollFactor: 1.0,
    fameDelta: 0,
  },
  expand: {
    key: 'expand',
    label: '薄利扩销',
    desc: '放账扩产、营收上限高但现金流起伏更大',
    revFactor: 1.22,
    swingBase: 0.76,
    swingSpan: 0.48,
    payrollFactor: 1.04,
    fameDelta: 1,
  },
  generous: {
    key: 'generous',
    label: '厚薪分红',
    desc: '善待伙计与老主顾，分红稍薄但口碑声望稳升、遇险更抗压',
    revFactor: 0.96,
    swingBase: 0.90,
    swingSpan: 0.20,
    payrollFactor: 1.12,
    fameDelta: 2,
  },
};

export const ENTERPRISE_TIER_UPGRADES = {
  B0: { nextTier: 'B1', label: '租下固定铺面挂牌', cashCost: 4.5, addEmployees: 1, fameGain: 2 },
  B1: { nextTier: 'B2', label: '添置机具扩充字号', cashCost: 9.0, addEmployees: 3, fameGain: 3 },
  B2: { nextTier: 'B3', label: '开设联号与专职账房', cashCost: 16.0, addEmployees: 6, fameGain: 4 },
  B3: { nextTier: 'B4', label: '扩建厂栈成商埠名号', cashCost: 26.0, addEmployees: 12, fameGain: 6 },
  B4: { nextTier: 'B5', label: '联合财团建区域大字号', cashCost: 42.0, addEmployees: 22, fameGain: 8 },
};

export const RESIDENCE_TIERS = [
  { tier: 0, name: '简陋租屋 / 老屋', cost: 0, desc: '挡风遮雨的起家之处，省俭度日。', healthKeep: 0, mindGain: 0, positionGain: 0, fameGain: 0 },
  { tier: 1, name: '整饬砖瓦安居', cost: 6, desc: '翻修屋瓦、添置齐整家具与炉具，冬暖夏凉，年终稳健养身。', healthKeep: 1, mindGain: 2, positionGain: 3, fameGain: 1 },
  { tier: 2, name: '宽敞厢房 / 独院小宅', cost: 16, desc: '自置独立堂屋与院落，招待亲友、延师课子皆体面从容。', healthKeep: 1, mindGain: 3, positionGain: 5, fameGain: 3 },
  { tier: 3, name: '敞亮洋楼 / 书香大院', cost: 32, desc: '院落宽深、窗明几净，备有独立书房与药柜，足慰平生辛劳。', healthKeep: 2, mindGain: 4, positionGain: 6, fameGain: 6 },
];

export const HEIRLOOM_CATALOG = [
  { id: 'heirloom-books', name: '善本古籍与新学丛书箱', cost: 4.5, desc: '囊括经史、报刊合订与实用算学书，灯下翻阅受益终身。', delta: { knowledge: 3, mind: 2 } },
  { id: 'heirloom-sewing', name: '脚踏铁架缝纫机', cost: 6.0, desc: '全家衣裳缝补与接零活的传家耐用品，逢荒年还能替人裁衣贴补。', delta: { craft: 3, relation: 2 }, econ: { toolsAndStock: 2 } },
  { id: 'heirloom-gramophone', name: '手摇留声机与京昆唱片', cost: 7.5, desc: '逢年过节摇起曲柄，满屋京韵丝竹，亲友街坊都爱来坐。', delta: { mind: 3, relation: 3 } },
  { id: 'heirloom-camera', name: '折叠胶片相机与暗房盒', cost: 10.0, desc: '替一家老小与老街旧友留住半世容颜，闲时亦能冲印寄人。', delta: { craft: 3, fame: 3 } },
  { id: 'heirloom-scroll', name: '名家水墨中堂立轴', cost: 14.0, desc: '悬于堂屋正中，文人客商登门皆赞主家雅趣与眼界。', delta: { fame: 4, mind: 3 } },
  { id: 'heirloom-watch', name: '瑞士金壳怀表', cost: 18.0, desc: '走时分秒不差，既是商埠体面信物，乱世亦具硬通货成色。', delta: { fame: 4, position: 3 }, econ: { goldOrFx: 2 } },
];

export function ensureLivingAssets(state) {
  if (!state) return;
  if (!Number.isInteger(state.residenceTier)) {
    const tier = FAMILY_ECONOMY_PRESETS[state.familyKey]?.tier || 'artisan';
    state.residenceTier = ['gentry', 'merchant', 'qiaoxiang', 'capitalist'].includes(tier) ? 1 : 0;
  }
  state.residenceTier = clamp(state.residenceTier, 0, RESIDENCE_TIERS.length - 1);
  if (!Array.isArray(state.heirlooms)) state.heirlooms = [];
}

export function upgradeResidence(C, state) {
  ensureLivingAssets(state);
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const nextTier = state.residenceTier + 1;
  if (nextTier >= RESIDENCE_TIERS.length) {
    return { ok: false, message: '居所已是最敞亮体面的院落，无需再行扩建。' };
  }
  const spec = RESIDENCE_TIERS[nextTier];
  const isMainlandRestricted = state.year >= 1950 && state.year <= 1987 && (!state.post1949Choice || state.post1949Choice === 'mainland');
  if (isMainlandRestricted && nextTier >= 2) {
    return { ok: false, message: '1950–1987 年大陆实行公有与单位分房制度，暂不开放私人置办独院洋楼（但仍可整饬翻修当前居室）。' };
  }
  if ((h.cash || 0) < spec.cost) {
    return { ok: false, message: `升级至「${spec.name}」需现钞 ${spec.cost}（当前仅 ${h.cash || 0}）。` };
  }
  h.cash = round1(h.cash - spec.cost);
  if (nextTier >= 2) {
    h.property = round1((h.property || 0) + (nextTier === 2 ? 2 : 4));
  }
  state.residenceTier = nextTier;
  state.res.position = clamp(round1((state.res.position || 20) + spec.positionGain), 0, 100);
  state.attrs.mind = clamp(round1((state.attrs.mind || 20) + spec.mindGain), 0, 100);
  if (spec.fameGain) state.attrs.fame = clamp(round1((state.attrs.fame || 10) + spec.fameGain), 0, 100);
  state.res.health = clamp(round1((state.res.health || 50) + 2), 0, 100);

  recordLedgerTransaction(state, {
    kind: 'living',
    title: `居所升级：${spec.name}`,
    cash: -spec.cost,
    property: nextTier >= 2 ? (nextTier === 2 ? 2 : 4) : 0,
    note: spec.desc,
  });
  addFact(state, {
    id: `residence-tier:${nextTier}`,
    kind: 'life',
    text: `${state.year} 年攒资将居所升级为「${spec.name}」，一家老小住得更安稳体面。`,
    source: 'living-assets',
    ending: nextTier >= 2,
  });
  syncMoneyFromLedger(state);
  return {
    ok: true,
    tier: nextTier,
    message: `花费现钞 ${spec.cost} 置办妥当，一家人搬进「${spec.name}」——${spec.desc}`,
  };
}

export function buyHeirloom(C, state, heirloomId) {
  ensureLivingAssets(state);
  const spec = HEIRLOOM_CATALOG.find((item) => item.id === heirloomId);
  if (!spec) return { ok: false, message: '未找到这件器物。' };
  if (state.heirlooms.some((x) => x.id === heirloomId)) {
    return { ok: false, message: `家中已经珍藏了「${spec.name}」，不必重复购置。` };
  }
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  if ((h.cash || 0) < spec.cost) {
    return { ok: false, message: `购置「${spec.name}」需现钞 ${spec.cost}（当前仅 ${h.cash || 0}）。` };
  }
  h.cash = round1(h.cash - spec.cost);
  if (spec.econ) {
    Object.entries(spec.econ).forEach(([k, v]) => {
      h[k] = round1((h[k] || 0) + v);
    });
  }
  Object.entries(spec.delta || {}).forEach(([k, v]) => {
    if (k in state.attrs) state.attrs[k] = clamp(round1((state.attrs[k] || 0) + v), 0, 100);
    else if (k in state.res) state.res[k] = clamp(round1((state.res[k] || 0) + v), 0, 100);
  });
  state.heirlooms.push({ id: spec.id, name: spec.name, year: state.year });
  recordLedgerTransaction(state, Object.assign({
    kind: 'living',
    title: `雅购传家物：${spec.name}`,
    cash: -spec.cost,
    note: spec.desc,
  }, spec.econ || {}));
  addFact(state, {
    id: `heirloom:${spec.id}`,
    kind: 'life',
    text: `${state.year} 年花现钞 ${spec.cost} 购入「${spec.name}」留作传家雅物。`,
    source: 'living-assets',
    ending: state.heirlooms.length <= 3,
  });
  syncMoneyFromLedger(state);
  return {
    ok: true,
    item: spec,
    message: `花现钞 ${spec.cost} 收入「${spec.name}」摆进家中——${spec.desc}`,
  };
}

export function manageEnterprise(C, state, enterpriseId, action, opts = {}) {
  const econ = ensureEconomicLife(state);
  const ent = enterpriseId
    ? econ.enterprises.find((e) => e.id === enterpriseId && e.status === 'operating')
    : econ.enterprises.find((e) => e.status === 'operating');
  if (!ent) return { ok: false, message: '名下当前没有正在经营的字号。' };
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;

  if (action === 'strategy') {
    const strat = ENTERPRISE_STRATEGIES[opts.strategy];
    if (!strat) return { ok: false, message: '未知的字号经营方略。' };
    if ((ent.strategy || 'steady') === strat.key) return { ok: false, message: `「${ent.name}」当前正是「${strat.label}」方略。` };
    ent.strategy = strat.key;
    return { ok: true, message: `将字号「${ent.name}」的经营方略调整为「${strat.label}」：${strat.desc}。` };
  }

  if (action === 'upgrade') {
    const isMainlandRestricted = state.year >= 1956 && state.year <= 1978 && (!state.post1949Choice || state.post1949Choice === 'mainland');
    if (isMainlandRestricted) {
      return { ok: false, message: '1956–1978 年大陆实行公私合营与计划体制，暂不开放私营字号扩张升级。' };
    }
    const curTier = ent.scaleTier || 'B1';
    const spec = ENTERPRISE_TIER_UPGRADES[curTier];
    if (!spec) return { ok: false, message: `「${ent.name}」已达 ${curTier} 规模，眼下无更高扩张阶梯。` };
    if ((h.cash || 0) < spec.cashCost) {
      return { ok: false, message: `将「${ent.name}」扩充至 ${spec.nextTier}（${spec.label}）需现钞 ${spec.cashCost}（当前 ${h.cash || 0}）。` };
    }
    h.cash = round1(h.cash - spec.cashCost);
    h.toolsAndStock = round1((h.toolsAndStock || 0) + 1.5);
    ent.scaleTier = spec.nextTier;
    ent.employees = (ent.employees || 1) + spec.addEmployees;
    ent.cash = round1((ent.cash || 0) + Math.round(spec.cashCost * 0.25 * 10) / 10);
    state.attrs.fame = clamp(round1((state.attrs.fame || 10) + spec.fameGain), 0, 100);
    state.res.position = clamp(round1((state.res.position || 20) + 3), 0, 100);
    if (state.lived?.career?.business) state.lived.career.business.employees = ent.employees;
    recordLedgerTransaction(state, {
      kind: 'enterprise',
      title: `字号扩充：${ent.name}（升至 ${spec.nextTier}）`,
      cash: -spec.cashCost,
      toolsAndStock: 1.5,
      note: `${spec.label}，雇员增至 ${ent.employees} 人`,
    });
    addFact(state, {
      id: `enterprise-upgrade:${ent.id}:${spec.nextTier}`,
      kind: 'enterprise',
      text: `${state.year} 年注资扩充字号「${ent.name}」至 ${spec.nextTier}（${spec.label}，雇员 ${ent.employees} 人）。`,
      source: 'enterprise-desk',
      ending: true,
    });
    state.classPosition = computeClassPosition(state);
    syncMoneyFromLedger(state);
    return {
      ok: true,
      message: `投入现钞 ${spec.cashCost}，顺利替「${ent.name}」完成「${spec.label}」，规模升至 ${spec.nextTier}（雇员 ${ent.employees} 人，声望 +${spec.fameGain}）。`,
    };
  }

  if (action === 'inject') {
    const amt = Math.min(Number(opts.amount || 3.0), h.cash || 0);
    if (amt < 1.0) return { ok: false, message: '手头现钞不足 1.0，暂无法向字号注资周转。' };
    const cleanAmt = round1(amt);
    h.cash = round1(h.cash - cleanAmt);
    ent.cash = round1((ent.cash || 0) + cleanAmt);
    if (ent.distressYears > 0 && ent.cash >= 0) ent.distressYears = Math.max(0, ent.distressYears - 1);
    recordLedgerTransaction(state, {
      kind: 'enterprise',
      title: `向字号「${ent.name}」注资周转`,
      cash: -cleanAmt,
      note: `字号账面备付金增至 ${ent.cash}`,
    });
    syncMoneyFromLedger(state);
    return { ok: true, message: `从家计账划出 ${cleanAmt} 现钞注入「${ent.name}」账面（字号备付金升至 ${ent.cash}），稳住了雇员工钱与货款周转。` };
  }

  if (action === 'withdraw') {
    const reserve = Number(ent.cash || 0);
    if (reserve < 4.0) return { ok: false, message: `「${ent.name}」账面备付金仅 ${reserve}（须留足 2.0 运营底金，满 4.0 方可提现）。` };
    const draw = round1(Math.min(3.5, reserve - 2.0));
    ent.cash = round1(reserve - draw);
    h.cash = round1((h.cash || 0) + draw);
    recordLedgerTransaction(state, {
      kind: 'enterprise',
      title: `从字号「${ent.name}」提取盈余`,
      cash: draw,
      note: `字号留存备付金 ${ent.cash}`,
    });
    syncMoneyFromLedger(state);
    return { ok: true, message: `从「${ent.name}」账面盈余中提取 ${draw} 现钞转入家计账本（字号留存 ${ent.cash} 备付）。` };
  }

  if (action === 'handover') {
    if (state.year <= ent.openedYear && (ent.yearsOperating || 0) < 1) {
      return { ok: false, message: '字号刚刚挂牌尚不足一年，须至少经营满一年方可议价交接盘出。' };
    }
    const baseVal = (TIER_BASE_REVENUE[ent.scaleTier] || 5.0) * 0.72;
    const payout = round1(clamp(baseVal + Math.max(0, ent.cash || 0) * 0.55, 2.0, 36.0));
    ent.status = 'ended-or-transferred';
    ent.closedYear = state.year;
    ent.closureReason = '体面出让交接字号股权与商誉';
    h.cash = round1((h.cash || 0) + payout);
    if (state.lived?.career?.business) state.lived.career.business.active = false;
    econ.history.push({ year: state.year, kind: 'enterprise-handover', entityId: ent.id, text: `体面出让交接「${ent.name}」，收回股本与商誉现钞 ${payout}。` });
    recordLedgerTransaction(state, {
      kind: 'enterprise',
      title: `体面盘出交接字号「${ent.name}」`,
      cash: payout,
      note: `按 ${ent.scaleTier} 规模与账面存底议价结算`,
    });
    addFact(state, {
      id: `enterprise-handover:${ent.id}:${state.year}`,
      kind: 'enterprise',
      text: `${state.year} 年将经营 ${Math.max(1, state.year - ent.openedYear)} 年的字号「${ent.name}」体面交接出让，收回股本 ${payout}。`,
      source: 'enterprise-desk',
      ending: true,
    });
    state.classPosition = computeClassPosition(state);
    syncMoneyFromLedger(state);
    return { ok: true, message: `请中人清点存货与商誉后，将「${ent.name}」体面交接出让，回笼现钞 ${payout}，此后一身轻省。` };
  }

  return { ok: false, message: `未知的字号操作：${action}` };
}

const TIER_BASE_REVENUE = { B0: 1.6, B1: 3.0, B2: 5.5, B3: 9.5, B4: 16.0, B5: 26.0, B6: 42.0 };

function settleEnterprises(C, state, ledger) {
  const econ = ensureEconomicLife(state);
  let totalOwnerNet = 0;
  const activeEnterprises = econ.enterprises.filter((e) => e.status === 'operating');

  activeEnterprises.forEach((ent) => {
    // 跨地域经营守卫：迁离原经营地后，不再继续现场日常经营
    if (state.year >= 1950 && state.post1949Choice && state.post1949Choice !== 'mainland' && ent.openedYear < 1950 && ent.domainKey !== 'D48' && !ent.post1949Relocated) {
      ent.status = 'ended-or-transferred';
      ent.closedYear = 1949;
      ent.closureReason = '离境迁居后交由留守合伙人清理或停业';
      econ.history.push({ year: state.year, kind: 'enterprise-close', entityId: ent.id, text: `${ent.name}因迁居异地结束本人现场经营。` });
      return;
    }

    const tier = ent.scaleTier || (ent.employees >= 20 ? 'B4' : ent.employees >= 6 ? 'B3' : ent.employees >= 1 ? 'B2' : 'B1');
    ent.scaleTier = tier;
    const strat = ENTERPRISE_STRATEGIES[ent.strategy] || ENTERPRISE_STRATEGIES.steady;
    ent.strategy = strat.key;
    const baseRev = TIER_BASE_REVENUE[tier] || 5.0;
    const marketFactor = (state.year >= 1937 && state.year <= 1945) ? 0.70
      : (state.year === 1948 || state.year === 1949) ? 0.55
      : (state.year >= 1956 && state.year <= 1976 && state.post1949Choice === 'mainland') ? 0.62
      : (state.year >= 1962 && ['hong-kong', 'taiwan', 'macau', 'southeast-asia'].includes(state.post1949Choice)) ? 1.18
      : 1.0;

    const skillBonus = 0.82 + 0.36 * clamp(((state.attrs.craft || 30) + (state.attrs.knowledge || 30) + (state.attrs.network || 30)) / 300, 0, 1);
    const swing = strat.swingBase + random(state) * strat.swingSpan;
    const revenue = round1(baseRev * marketFactor * skillBonus * strat.revFactor * swing);
    const payroll = round1(Math.max(0.55, (ent.employees || 1) * 0.68 * strat.payrollFactor));
    const overhead = round1(baseRev * 0.40 * (ledger.inflationIndex > 1.2 ? 1.18 : 1.0));
    const debtCost = round1((ent.debt || 0) * 0.11);
    const net = round1(revenue - payroll - overhead - debtCost);

    ent.cash = round1((ent.cash ?? baseRev * 0.8) + net);
    ent.lastAnnualSummary = `${state.year} 年（${strat.label}）营收 ${revenue}，成本 ${round1(payroll + overhead + debtCost)}，结余 ${net >= 0 ? '+' + net : net}（备付 ${ent.cash}）`;
    ent.yearsOperating = (ent.yearsOperating || 0) + 1;

    if (net > 0) {
      const shareRatio = ent.partnerCount ? 1 / (ent.partnerCount + 1) : 0.75;
      const dividend = round1(net * shareRatio);
      totalOwnerNet += dividend;
      ent.cash = round1(ent.cash - dividend);
      if (strat.fameDelta) {
        state.attrs.fame = clamp(round1((state.attrs.fame || 10) + strat.fameDelta), 0, 100);
        if (strat.key === 'generous') state.res.relation = clamp(round1((state.res.relation || 40) + 1), 0, 100);
      }
    } else if (ent.cash < -baseRev * (strat.key === 'generous' ? 0.9 : 0.7)) {
      // 真实经营危机：可能陷入严重亏损或被迫清算
      ent.distressYears = (ent.distressYears || 0) + 1;
      if (ent.distressYears >= 2) {
        ent.status = 'liquidated';
        ent.closedYear = state.year;
        ent.closureReason = '连年现金流断裂，清点存货与欠薪后停业清算';
        ledger.holdings.debt = round1(ledger.holdings.debt + Math.min(8, Math.abs(ent.cash) * 0.4));
        addFact(state, {
          id: `enterprise-liquidated:${ent.id}:${state.year}`,
          kind: 'enterprise',
          text: `${state.year} 年，${ent.name}因周转难以为继，结清雇员工钱并登记余债后正式停业清算。`,
          source: 'economy-engine',
          ending: true,
        });
        addLog(state, `【经营清算】${ent.name}周转断绝，结清账目后关门歇业，留下一笔待偿尾债。`, 'bad', 'enterprise');
      } else {
        addLog(state, `【经营吃紧】${ent.name}本年周转见紧（${ent.lastAnnualSummary}），发完雇员工钱后账面所剩无几。`, 'bad', 'enterprise');
      }
    }
  });

  return round1(totalOwnerNet);
}

export function getExpenseBreakdown(C, state) {
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const urbanFamilies = ['shanghailabor', 'shanghaigongshang', 'tianjinclerks', 'hankouport', 'hankoucommerce', 'southwestwarworkers', 'xianartisans'];
  const baseCost = (state.post1949Choice === 'hong-kong' || state.post1949Choice === 'overseas')
    ? 3.4
    : urbanFamilies.includes(state.familyKey) ? 2.8 : 2.3;
  const parentsAlive = Object.values(state.lived?.parents || {}).filter((p) => p && !p.deathYear).length;
  const workingParents = Object.values(state.lived?.parents || {}).filter((p) => p && !p.deathYear && (state.year - (p.born || 1878)) <= 62).length;
  const rel = state.lived?.relationship;
  const spouseActive = Boolean(rel?.spouse && rel.spouse.status !== 'dead' && rel.status === 'married');
  const spouseWorking = spouseActive && (state.year - (rel.spouse.born || state.identity.born)) >= 16 && (state.year - (rel.spouse.born || state.identity.born)) <= 62;
  const youngChildren = (state.lived?.children || []).filter((c) => state.year - (c.born || state.year) < 16).length;
  const medicalCost = state.lived?.health?.current?.status === 'active' ? 1.4 : 0;
  const debtInterest = h.debt > 0 ? Math.min(3.0, Math.max(0.3, round1(h.debt * 0.08))) : 0;
  const lifestyleUpkeep = (h.cash || 0) > 22 ? round1(((h.cash || 0) - 22) * 0.035) : 0;

  const isAdultExpense = state.age >= 15;
  const livingBase = isAdultExpense ? round1(baseCost) : 0;
  const dependentsCost = isAdultExpense ? round1(baseCost * ((parentsAlive > 0 ? 0.16 * parentsAlive : 0) + (spouseActive ? 0.15 : 0) + youngChildren * 0.22)) : 0;
  const totalFixed = isAdultExpense ? round1(livingBase + dependentsCost + medicalCost + debtInterest + lifestyleUpkeep) : 0;

  const roleIncome = baseRoleAnnualIncome(C, state);
  const skillFactor = 1 + Math.min(0.32, ((state.attrs.craft || 25) + (state.attrs.knowledge || 25)) / 420);
  const estAnnualWage = state.age < 15 ? 0 : round1(roleIncome * skillFactor);
  const tier = FAMILY_ECONOMY_PRESETS[state.familyKey]?.tier || 'artisan';
  const estSpouseIncome = spouseWorking
    ? ((tier === 'capitalist' || tier === 'merchant' || tier === 'gentry' || tier === 'qiaoxiang') ? 1.5 : (tier === 'clerk' || tier === 'artisan' || tier === 'worker' ? 1.15 : 0.85))
    : 0;
  const estPropertyYield = computePropertyAnnualYield(state, h);
  const estTotalIncome = round1(estAnnualWage + estSpouseIncome + estPropertyYield);

  return {
    isAdultExpense,
    estAnnualWage,
    estSpouseIncome,
    estPropertyYield,
    estTotalIncome,
    livingBase,
    dependentsCost,
    medicalCost: isAdultExpense ? medicalCost : 0,
    debtInterest: isAdultExpense ? debtInterest : 0,
    lifestyleUpkeep: isAdultExpense ? lifestyleUpkeep : 0,
    totalFixed,
    parentsAlive,
    workingParents,
    spouseWorking,
    spouseName: rel?.spouse?.name || null,
    youngChildren,
  };
}

function computeFixedAnnualExpense(state, h) {
  if (state.age < 15) return 0;
  const urbanFamilies = ['shanghailabor', 'shanghaigongshang', 'tianjinclerks', 'hankouport', 'hankoucommerce', 'southwestwarworkers', 'xianartisans'];
  const baseCost = (state.post1949Choice === 'hong-kong' || state.post1949Choice === 'overseas')
    ? 3.4
    : urbanFamilies.includes(state.familyKey) ? 2.8 : 2.3;
  const parentsAlive = Object.values(state.lived?.parents || {}).filter((p) => !p.deathYear).length;
  const spouseActive = state.lived?.relationship?.spouse && state.lived.relationship.status === 'married';
  const youngChildren = (state.lived?.children || []).filter((c) => state.year - (c.born || state.year) < 16).length;
  const householdFactor = 1.0 + (parentsAlive > 0 ? 0.16 * parentsAlive : 0) + (spouseActive ? 0.15 : 0) + youngChildren * 0.22;
  const medicalCost = state.lived?.health?.current?.status === 'active' ? 1.4 : 0;
  const debtInterest = h.debt > 0 ? Math.min(3.0, Math.max(0.3, round1(h.debt * 0.08))) : 0;
  // 宽裕人家随现钞与产业增长会有自然的人情往来、修缮与生活体面开销，防止所有家庭晚年都无限堆出虚胖现金
  const lifestyleUpkeep = (h.cash || 0) > 22 ? round1(((h.cash || 0) - 22) * 0.035) : 0;
  return round1(baseCost * householdFactor + medicalCost + debtInterest + lifestyleUpkeep);
}

// 田产与房产的写实租金/物业年收益：1949 前全境有效；1950+ 仅港澳台/南洋/海外保留私产收租（大陆土改后停止私租）
function computePropertyAnnualYield(state, h) {
  const prop = Number(h.property || 0);
  if (prop <= 0 || state.age < 16) return 0;
  if (state.year < 1950) {
    const warFactor = (state.year >= 1937 && state.year <= 1945) ? 0.65 : (state.year >= 1948 ? 0.45 : 1.0);
    return round1(prop * 0.16 * warFactor);
  }
  if (['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas'].includes(state.post1949Choice)) {
    return round1(prop * 0.12);
  }
  return 0;
}

// 父母与同住伴侣真实共同分担家计与清偿旧债（告别“全家旧债只压玩家一人”的假账！）
function settleFamilySharedSupport(state, h, opts = {}) {
  const isQuarter = Boolean(opts.quarterOnlyForWage);
  const notes = [];
  let spouseIncome = 0;
  let annualSpouseIncome = 0;
  let sharedDebtPaid = 0;
  const tier = FAMILY_ECONOMY_PRESETS[state.familyKey]?.tier || 'artisan';
  const isPoorTier = tier === 'rural-poor' || tier === 'urban-poor';

  // 1. 在世且尚具劳作能力的父母（未逢 1937–1949 极端战乱/崩盘年）每年共同分担削减家中旧债
  const parents = Object.values(state.lived?.parents || {});
  const workingParents = parents.filter((p) => p && !p.deathYear && (state.year - (p.born || 1878)) <= 62);
  const harshEra = (state.year >= 1937 && state.year <= 1945) || state.year === 1948 || state.year === 1949;
  if (workingParents.length > 0 && h.debt > 0 && !harshEra) {
    // 婴幼期家中开销大微幅缓还，学龄少年期稳定共担，贫寒家慢磨、中产及以上家清偿更快
    const perParent = state.age < 5
      ? 0.1
      : (state.age < 18 ? (isPoorTier ? 0.15 : 0.25) : 0.15);
    const rawPay = round1(workingParents.length * perParent);
    const actualPay = Math.min(h.debt, rawPay);
    if (actualPay >= 0.1) {
      h.debt = Math.max(0, round1(h.debt - actualPay));
      sharedDebtPaid = round1(sharedDebtPaid + actualPay);
      const who = workingParents.length >= 2 ? '父母二人' : (workingParents[0].name || '家中长辈');
      notes.push(`${who}靠自家营生省吃俭用，替家里共同还掉了 ${actualPay} 旧债（余债 ${h.debt}）`);
    }
  }

  // 2. 在世且同住的伴侣（62 岁前）同样拥有正当营生，为家用贡献实在收入并在有债时一同清偿
  const rel = state.lived?.relationship;
  const spouse = rel?.spouse;
  if (spouse && spouse.status !== 'dead' && rel.status === 'married') {
    const spouseAge = state.year - (spouse.born || state.identity.born);
    if (spouseAge >= 16 && spouseAge <= 62) {
      annualSpouseIncome = (tier === 'capitalist' || tier === 'merchant' || tier === 'gentry' || tier === 'qiaoxiang')
        ? 1.5
        : (tier === 'clerk' || tier === 'artisan' || tier === 'worker' ? 1.15 : 0.85);
      spouseIncome = round1(annualSpouseIncome * (isQuarter ? 0.25 : 1.0));
      if (h.debt > 0) {
        const spouseDebtHelp = Math.min(h.debt, 0.35);
        h.debt = Math.max(0, round1(h.debt - spouseDebtHelp));
        sharedDebtPaid = round1(sharedDebtPaid + spouseDebtHelp);
        notes.push(`伴侣${spouse.name}将工钱贴补家用并一同清掉 ${spouseDebtHelp} 旧债（余债 ${h.debt}）`);
      }
    }
  }

  if (notes.length) {
    addLog(state, `【家计共担】${notes.join('；')}。`, 'good', 'economy');
    if (sharedDebtPaid > 0) {
      recordLedgerTransaction(state, {
        kind: 'shared',
        title: '家人共担清偿旧债',
        debt: -sharedDebtPaid,
        note: notes.join('；'),
      });
    }
  }
  return { spouseIncome, annualSpouseIncome, sharedDebtPaid, note: notes.join('；') || null };
}

// 春 / 夏 / 秋三季轻结算：仅结算当年 1/4 工资与刚性开销 + 时令生态（严防通胀与衰老被重复跑 4 次）
export function settleSeasonalEconomy(C, state) {
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const season = clamp(Number(state.season || 0), 0, 3);
  const seasonName = SEASON_NAMES[season] || '春';
  ledger.currencyRegime = getCurrencyRegime(state.year, state.post1949Choice);

  const roleIncome = baseRoleAnnualIncome(C, state);
  const skillFactor = 1 + Math.min(0.32, ((state.attrs.craft || 25) + (state.attrs.knowledge || 25)) / 420);
  const rel = state.lived?.relationship;
  const spouse = rel?.spouse;
  let spouseQuarterIncome = 0;
  if (spouse && spouse.status !== 'dead' && rel.status === 'married' && (state.year - (spouse.born || state.identity.born)) <= 62) {
    const tier = FAMILY_ECONOMY_PRESETS[state.familyKey]?.tier || 'artisan';
    const annualSpousePay = (tier === 'capitalist' || tier === 'merchant' || tier === 'gentry' || tier === 'qiaoxiang') ? 1.5 : (tier === 'clerk' || tier === 'artisan' || tier === 'worker' ? 1.15 : 0.85);
    spouseQuarterIncome = round1(annualSpousePay * 0.25);
  }
  const quarterIncome = state.age < 15 ? 0 : round1((roleIncome * skillFactor) * 0.25 + spouseQuarterIncome);
  const quarterExpense = state.age < 15 ? 0 : round1(computeFixedAnnualExpense(state, h) * 0.25);

  let seasonalNote = null;
  // 季节生态：秋收农/粮家微添存粮，夏暑体弱者微受暑湿
  const ruralGrainFamilies = ['subeipoor', 'subeiartisans', 'jiangnansilkwater', 'northchinadroughtfarm', 'northeastsettlers', 'guanzhongirrigation'];
  if (season === 2 && state.year < 1950 && ruralGrainFamilies.includes(state.familyKey)) {
    h.grain = round1((h.grain || 0) + 0.35);
    seasonalNote = '秋收开镰，粮囤里添了些新打的糙谷。';
  } else if (season === 1 && state.res.health < 42) {
    state.res.health = clamp(round1(state.res.health - 1), 0, 100);
    seasonalNote = '三伏暑湿闷热，身子骨本就偏弱，夜里睡得不太安稳。';
  }

  const netCash = round1(quarterIncome - quarterExpense);
  const beforeCash = h.cash || 0;
  const beforeGrain = h.grain || 0;
  const beforeDebt = h.debt || 0;
  if (netCash >= 0) {
    h.cash = round1((h.cash || 0) + netCash);
  } else {
    let deficit = Math.abs(netCash);
    if (h.cash >= deficit) {
      h.cash = round1(h.cash - deficit);
      deficit = 0;
    } else {
      deficit = round1(deficit - h.cash);
      h.cash = 0;
    }
    if (deficit > 0 && h.grain > 0) {
      const fromGrain = Math.min(h.grain, deficit);
      h.grain = round1(h.grain - fromGrain);
      deficit = round1(deficit - fromGrain);
    }
    if (deficit > 0) {
      h.debt = round1((h.debt || 0) + deficit);
    }
  }

  if (quarterIncome > 0 || quarterExpense > 0 || (h.grain - beforeGrain) !== 0) {
    recordLedgerTransaction(state, {
      kind: 'settlement',
      title: `${seasonName}季薪资与固定家用结算`,
      cash: round1((h.cash || 0) - beforeCash),
      grain: round1((h.grain || 0) - beforeGrain),
      debt: round1((h.debt || 0) - beforeDebt),
      note: `季入 ${quarterIncome}${spouseQuarterIncome > 0 ? `（含伴侣 +${spouseQuarterIncome}）` : ''} · 固定开销 ${quarterExpense}${seasonalNote ? ` · ${seasonalNote}` : ''}`,
    });
  }

  ledger.annualIncome = round1(quarterIncome * 4);
  ledger.annualFixedExpense = round1(quarterExpense * 4);
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  return { season, seasonName, quarterIncome, quarterExpense, netCash, seasonalNote };
}

export function settleAnnualEconomy(C, state, opts = {}) {
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const regime = getCurrencyRegime(state.year, state.post1949Choice);
  ledger.currencyRegime = regime;
  ledger.lastShockNote = null;

  // 1. 历史币制与通胀冲击（仅侵蚀现钞 cash；存粮 grain 与金银外币 goldOrFx 具保值作用）
  let cashErosion = 0;
  if (regime === 'silver') {
    ledger.inflationIndex = 1.02;
    cashErosion = 0.01;
  } else if (regime === 'fabi') {
    if (state.year <= 1936) {
      ledger.inflationIndex = 1.05;
      cashErosion = 0.04;
    } else if (state.year <= 1945) {
      ledger.inflationIndex = 1.28;
      cashErosion = 0.22;
      ledger.lastShockNote = '战时物价飞涨，柜里压着的法币现钞一年间又薄去两成多，换了存粮与实物的人家稍能喘气。';
    } else {
      ledger.inflationIndex = 1.55;
      cashErosion = 0.38;
      ledger.lastShockNote = '战后法币贬值加剧，发薪日刚领到手就得赶去粮行买米，现钞搁不住几日。';
    }
  } else if (regime === 'gold-yuan') {
    ledger.inflationIndex = 2.8;
    if (!ledger.goldYuanHit && state.year === 1948) {
      ledger.goldYuanHit = true;
      const beforeCash = h.cash;
      cashErosion = 0.72;
      const lost = round1(beforeCash * cashErosion);
      ledger.lastShockNote = beforeCash >= 5
        ? `金圆券骤贬，手中未及时换物的现钞瞬间蒸发大半（约折损 ${lost} 购买力），唯有存粮、工具与少量硬通货还撑得住家计。`
        : '金圆券风潮席卷街市，物价一日三跳，幸而手里本无多少纸钞，主要靠手艺和存粮硬撑。';
      addFact(state, {
        id: 'economy-gold-yuan-1948',
        kind: 'era',
        text: `1948 年金圆券剧贬冲击家计账本，${beforeCash >= 8 ? '大量现钞购买力缩水' : '勉强以实物和手艺稳住口粮'}。`,
        source: 'economy-engine',
        ending: beforeCash >= 8,
      });
    } else {
      cashErosion = 0.52;
      ledger.lastShockNote = '金圆券信用崩塌，街市交易多改用银元、米谷或港币计价。';
    }
  } else {
    ledger.inflationIndex = 1.04;
    cashErosion = 0.02;
    // 1950 币制换代：民国纸钞剧贬同步大幅核折陈年名义旧债（仅执行一次）
    if (!ledger.post49DebtReset && state.year >= 1950 && h.debt >= 2) {
      ledger.post49DebtReset = true;
      const oldDebt = h.debt;
      h.debt = round1(h.debt * 0.35);
      addLog(state, `【旧账核折】币制改换与清账之后，民国年间留下的纸钞旧债由 ${oldDebt} 核折至 ${h.debt}。`, 'info', 'economy');
    }
  }

  let erosionLost = 0;
  if (cashErosion > 0 && h.cash > 0) {
    const beforeErosion = h.cash;
    h.cash = Math.max(0, round1(h.cash * (1 - cashErosion)));
    erosionLost = round1(beforeErosion - h.cash);
    if (erosionLost >= 0.3) {
      recordLedgerTransaction(state, {
        kind: 'shock',
        title: `${CURRENCY_REGIME_LABELS[regime] || '币制'}物价折损`,
        cash: -erosionLost,
        note: `物价指数 ×${ledger.inflationIndex}，留存纸钞购买力缩水`,
      });
    }
  }
  // 存粮自然微耗（防无限囤粮）
  if (h.grain > 10) {
    h.grain = round1(h.grain * 0.96);
  }

  // 2. 年度收入与固定开支（四季模式下前三季已结算 3/4，冬末仅结最后 1/4 工资与刚性支出 + 全年企业年报、田产租息与父母/伴侣共同分担！）
  const wageScale = opts.quarterOnlyForWage ? 0.25 : 1.0;
  const shared = settleFamilySharedSupport(state, h, opts);
  const enterpriseNet = settleEnterprises(C, state, ledger);
  const propertyYield = computePropertyAnnualYield(state, h);
  const roleIncome = baseRoleAnnualIncome(C, state);
  const skillFactor = 1 + Math.min(0.32, ((state.attrs.craft || 25) + (state.attrs.knowledge || 25)) / 420);
  const fullYearWage = state.age < 15 ? 0 : round1(roleIncome * skillFactor);
  const settledWage = round1(fullYearWage * wageScale);
  // 冬季在职年关小花红（非停工、非失业时微添 0.35，烘托年关感）
  const winterBonus = (opts.quarterOnlyForWage && state.age >= 16 && roleIncome >= 2.5) ? 0.35 : 0;
  const totalIncome = round1(settledWage + shared.spouseIncome + enterpriseNet + propertyYield + winterBonus);

  const fullFixedExpense = computeFixedAnnualExpense(state, h);
  const fixedExpense = round1(fullFixedExpense * wageScale);

  ledger.annualIncome = round1(fullYearWage + (shared.annualSpouseIncome || 0) + enterpriseNet + propertyYield + winterBonus);
  ledger.annualFixedExpense = fullFixedExpense;

  const netCash = round1(totalIncome - fixedExpense);
  const preCash = h.cash || 0;
  const preGrain = h.grain || 0;
  const preDebt = h.debt || 0;
  if (netCash >= 0) {
    h.cash = round1(h.cash + netCash);
  } else {
    let deficit = Math.abs(netCash);
    if (h.cash >= deficit) {
      h.cash = round1(h.cash - deficit);
      deficit = 0;
    } else {
      deficit = round1(deficit - h.cash);
      h.cash = 0;
    }
    if (deficit > 0 && h.grain > 0) {
      const fromGrain = Math.min(h.grain, deficit);
      h.grain = round1(h.grain - fromGrain);
      deficit = round1(deficit - fromGrain);
    }
    if (deficit > 0) {
      h.debt = round1(h.debt + deficit);
      state.res.position = clamp(round1(state.res.position - 1.5), 0, 100);
      if (h.debt >= 24 && (h.property > 2 || h.toolsAndStock > 3)) {
        // 现实典产/变现抵债，避免无限虚胖复利负债，同时真实体现家道中落
        const sellProp = Math.min(h.property, 6);
        const sellTools = sellProp < 4 ? Math.min(h.toolsAndStock, 4) : 0;
        const offset = round1((sellProp + sellTools) * 1.15);
        h.property = round1(h.property - sellProp);
        h.toolsAndStock = round1(h.toolsAndStock - sellTools);
        h.debt = Math.max(0, round1(h.debt - offset));
        addLog(state, `【典产抵债】债主逼账难缓，只得变卖部分产业与存货折抵 ${offset} 单位旧债，家底随之瘦了一截。`, 'bad', 'economy');
        addFact(state, { id: `debt-seizure:${state.year}`, kind: 'economy', text: `${state.year} 年因债务承压变卖部分田房存货抵债，家计格局明显收缩。`, source: 'economy-engine' });
      } else if (h.debt >= 14) {
        state.res.health = clamp(round1(state.res.health - 2), 0, 100);
        addLog(state, `【家计吃紧】入不敷出，新添欠账后旧债已积至 ${h.debt}，日常口粮与体面同时受压。`, 'bad', 'economy');
      }
    }
  }

  if (totalIncome > 0 || fixedExpense > 0) {
    const parts = [];
    if (settledWage > 0) parts.push(`薪资 +${settledWage}`);
    if (shared.spouseIncome > 0) parts.push(`伴侣 +${shared.spouseIncome}`);
    if (enterpriseNet !== 0) parts.push(`字号 ${enterpriseNet > 0 ? '+' : ''}${enterpriseNet}`);
    if (propertyYield > 0) parts.push(`租息 +${propertyYield}`);
    if (winterBonus > 0) parts.push(`花红 +${winterBonus}`);
    if (fixedExpense > 0) parts.push(`家用与债息 -${fixedExpense}`);
    recordLedgerTransaction(state, {
      kind: 'settlement',
      title: opts.quarterOnlyForWage ? '冬末薪资与年终总账' : `${state.year} 年薪资与固定家用`,
      cash: round1((h.cash || 0) - preCash),
      grain: round1((h.grain || 0) - preGrain),
      debt: round1((h.debt || 0) - preDebt),
      note: parts.join(' · '),
    });
  }

  // 居所品质与传家雅物带来的细水长流滋养（宽裕生活换取真实身心余裕）
  ensureLivingAssets(state);
  const resSpec = RESIDENCE_TIERS[state.residenceTier || 0];
  if (resSpec && resSpec.healthKeep > 0 && state.age >= 18) {
    state.res.health = clamp(round1((state.res.health || 50) + resSpec.healthKeep), 0, 100);
    if (state.residenceTier >= 2) {
      state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 0.5), 0, 100);
    }
  }

  // 更新多维阶层状态 classPosition
  state.classPosition = computeClassPosition(state);

  ledger.history.push({
    year: state.year,
    regime,
    income: ledger.annualIncome,
    expense: ledger.annualFixedExpense,
    settledIncome: totalIncome,
    settledExpense: fixedExpense,
    cash: h.cash,
    grain: h.grain,
    goldOrFx: h.goldOrFx,
    debt: h.debt,
    erosionLost,
    sharedDebtPaid: shared.sharedDebtPaid || 0,
  });
  if (ledger.history.length > 90) ledger.history.shift();

  syncMoneyFromLedger(state);
  return { totalIncome, fixedExpense, netCash, shock: ledger.lastShockNote, sharedNote: shared.note };
}

export function computeClassPosition(state) {
  const h = ensureEconomyLedger(state).holdings;
  const econ = ensureEconomicLife(state);
  const operating = econ.enterprises.filter((e) => e.status === 'operating');
  const totalAssets = (h.cash || 0) + (h.grain || 0) + (h.goldOrFx || 0) + (h.toolsAndStock || 0) + (h.property || 0);
  const netWorth = totalAssets - (h.debt || 0);
  const subsistenceSecurity = netWorth < 2 || h.debt >= 16 ? 'precarious'
    : netWorth < 10 ? 'fragile'
    : netWorth < 28 ? 'buffered' : 'secure';
  const laborPosition = operating.some((e) => ['B4', 'B5', 'B6'].includes(e.scaleTier)) ? 'owner'
    : operating.length ? 'partner'
    : ['D20', 'D21', 'D24', 'D27', 'D28', 'D32', 'D33'].includes(state.routeDomainKey) ? 'professional'
    : state.lived?.career?.role ? 'wage' : 'dependent';
  const assetControl = h.property + h.toolsAndStock >= 20 ? 'controlling'
    : h.property + h.toolsAndStock >= 8 ? 'shared'
    : h.toolsAndStock >= 2 ? 'limited' : 'none';
  const creditState = h.debt >= 18 ? 'distressed'
    : (state.attrs.fame || 0) >= 45 && netWorth >= 12 ? 'established'
    : (state.attrs.network || 0) >= 25 ? 'informal' : 'excluded';

  return {
    subsistenceSecurity,
    laborPosition,
    assetControl,
    creditState,
    enterpriseCount: operating.length,
    highestTier: operating.reduce((best, e) => (e.scaleTier > best ? e.scaleTier : best), 'B0'),
  };
}

export function startDecisionEnterprise(C, state, config, sourceId) {
  if (!config || !config.name) return null;
  const econ = ensureEconomicLife(state);
  const domainKey = config.domainKey || state.routeDomainKey || 'D43';
  const safeId = config.id || String(sourceId || config.name).replace(/[^\w\u4e00-\u9fa5-]+/g, '-');
  const enterpriseId = `enterprise:decision:${safeId}:${state.year}`;
  const scaleTier = config.scaleTier || (config.concession ? 'B6' : Number(config.employees || 0) >= 12 ? 'B4' : Number(config.employees || 0) >= 4 ? 'B3' : 'B2');

  const enterprise = upsertEntity(econ.enterprises, enterpriseId, {
    name: config.name,
    domainKey,
    kind: config.kind || 'small-enterprise',
    scaleTier,
    strategy: config.strategy || 'steady',
    workplace: config.workplace || state.lived?.career?.workplace || state.identity.place,
    supplier: config.supplier || null,
    product: config.product || null,
    employees: Number(config.employees || 1),
    shareStatus: config.shareStatus || '出资、劳动与分红按书面约定分别入账',
    partnerCount: (config.partners || []).length,
    cash: config.initialCash ?? 5,
    debt: config.debt ? 4 : 0,
    openedYear: state.year,
    closedYear: null,
    post1949Relocated: state.year >= 1950,
    status: 'operating',
    source: sourceId,
  });

  upsertEntity(econ.shareholders, `shareholder:${enterpriseId}:${state.identity.id}`, {
    enterpriseId,
    personId: state.identity.id,
    role: config.ownerRole || '主要经营与劳动责任人',
    shareStatus: enterprise.shareStatus,
    startedYear: state.year,
    endedYear: null,
    source: sourceId,
  });

  (config.partners || []).forEach((partner) => {
    upsertEntity(econ.shareholders, `shareholder:${enterpriseId}:${partner.personId}`, {
      enterpriseId,
      personId: partner.personId,
      role: partner.role || '合伙人',
      shareStatus: partner.shareStatus || '按书面约定的股本与劳动分别入账',
      startedYear: state.year,
      endedYear: null,
      source: sourceId,
    });
  });

  if (config.asset) {
    upsertEntity(econ.assets, `asset:${enterpriseId}:${config.asset.id || 'tools'}`, {
      enterpriseId,
      ownerPersonId: state.identity.id,
      kind: config.asset.kind || 'tools-and-stock',
      description: config.asset.description || '登记在册的营生工具与首批存货',
      status: 'in-use',
      acquiredYear: state.year,
      source: sourceId,
    });
    applyEconomyDelta(state, { toolsAndStock: 3 });
  }
  if (config.debt) {
    upsertEntity(econ.debts, `debt:${enterpriseId}:${config.debt.id || 'opening'}`, {
      enterpriseId,
      debtorPersonId: state.identity.id,
      creditor: config.debt.creditor || '具名出借人',
      purpose: config.debt.purpose || '开业工具与铺面押金',
      status: 'outstanding',
      startedYear: state.year,
      source: sourceId,
    });
    applyEconomyDelta(state, { debt: 3.5 });
  }
  if (config.license) {
    upsertEntity(econ.licenses, `license:${enterpriseId}:${config.license.id || 'operating'}`, {
      enterpriseId,
      holderPersonId: state.identity.id,
      kind: config.license.kind || 'operating-license',
      authority: config.license.authority || '地方商事登记机关',
      scope: config.license.scope || '仅限执照所列业务范围',
      status: config.license.status || 'active',
      startedYear: state.year,
      endedYear: null,
      source: sourceId,
    });
  }
  if (config.concession) {
    upsertEntity(econ.concessions, `concession:${enterpriseId}:${config.concession.id || 'public-award'}`, {
      enterpriseId,
      holderPersonId: state.identity.id,
      kind: config.concession.kind || 'public-concession',
      authority: config.concession.authority || '澳门政府公开竞投委员会',
      scope: config.concession.scope || '依公开合约在指定场所与期限内经营',
      awardMethod: config.concession.awardMethod || '公开竞投程序',
      status: config.concession.status || 'active',
      startedYear: config.concession.startedYear || state.year,
      endedYear: null,
      source: sourceId,
    });
  }

  econ.history.push({
    year: state.year,
    kind: 'enterprise-start',
    entityId: enterpriseId,
    source: sourceId,
    text: config.historyText || `创办「${config.name}」（${scaleTier}），股本、工薪、设备与客户账册分别入账。`,
  });

  const career = state.lived?.career;
  if (career) {
    career.kind = 'business';
    career.employer = config.name;
    career.workplace = config.workplace || career.workplace;
    career.business = {
      name: config.name,
      openedYear: state.year,
      active: true,
      employees: enterprise.employees,
      ordersHandled: 0,
      lastCustomer: null,
      lastProblem: config.historyText || '字号新开，首批订单与原料账目已立册。',
    };
  }
  state.classPosition = computeClassPosition(state);
  return enterprise;
}
