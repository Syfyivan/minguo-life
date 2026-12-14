// 城埠八坊自由沙盒引擎：不耗精神即时打理（粮金买卖/还债/急借/自主告假离岗/随时跨行申请）与纯精力实地走动（含任意健在联系人三态登门面谈）
import { clamp, round1, addUnique, applyDelta, addChannels, addLog, addFact, syncMoneyFromLedger, isContactMet, stableIndex } from './utils.js';
import { ensureEconomyLedger, computeSeasonalPrices, applyEconomyDelta, computeClassPosition, SEASON_NAMES, recordLedgerTransaction, manageEnterprise, upgradeResidence, buyHeirloom } from './economy.js';
import { beginWorkArrangement, submitCareerApplication, eligibleCareerTransitions, effectiveWorkStatus, retireFromWork } from './career.js';
import { startProject, pauseOrAbandonProject, advanceMatchingProjects } from './projects.js';
import { computeSubjectResponse, attemptRemarriage, courtContact, renameChild } from './relationships.js';
import { applyMedicalTreatment } from './health-gender.js';
import { evaluateMilestones } from './milestones.js';
import { openEraWave } from './history-waves.js';
import { checkAndTriggerStoryArc } from './story-arcs.js';
import { createMasterwork } from './creations.js';

export const PRE1949_RELOCATE_CITIES = [
  { key: 'shanghai', label: '上海商埠', place: '上海市区', note: '十里洋场与工厂行栈林立，营生门路最广' },
  { key: 'tianjin', label: '天津商埠', place: '天津南市', note: '华北航运邮务重镇，商街手艺铺密集' },
  { key: 'hankou', label: '汉口江汉', place: '汉口江汉商街', note: '九省通衢大码头，行栈货路四通八达' },
  { key: 'guangdong', label: '广州商埠', place: '广州城埠', note: '岭南通商大口岸，毗邻港澳南洋信息灵通' },
  { key: 'southwest', label: '西南重庆', place: '重庆江北城区', note: '战时迁建大后方，厂矿学校云集' },
  { key: 'jiangnan', label: '江南苏州', place: '苏州水乡市镇', note: '丝绸书香鱼米之乡，生活舒缓底蕴深厚' },
  { key: 'guanzhong', label: '西安古城', place: '西安城南老街', note: '西北交通枢纽，手艺修配与客店兴旺' },
];

export function computePropertyPrice(state) {
  const infl = Number(state.economyLedger?.inflationIndex || 1);
  const clampedInfl = Math.min(3.2, Math.max(0.9, infl));
  const isMainlandRestricted = state.year >= 1950 && state.year <= 1987 && (!state.post1949Choice || state.post1949Choice === 'mainland');
  const buy = round1(8.0 * clampedInfl);
  const sell = round1(buy * 0.82); // 严格 82% 折价，彻底杜绝低买高卖刷现钞漏洞
  return {
    unitAmount: 2,
    buy,
    sell,
    canBuy: !isMainlandRestricted,
    restrictReason: isMainlandRestricted ? '1950–1987 年大陆实行公有与计划住房制度，暂不开放私人买卖田宅。' : '',
  };
}

export const TOWN_DISTRICTS = [
  { id: 'home', icon: '⌂', defaultName: '家宅院落', role: '整顿家务、管理个人企划与照看亲人' },
  { id: 'workplace', icon: '⚒', defaultName: '营生处所', role: '加班盘账、主动告假休养、调班或离岗结算' },
  { id: 'market', icon: '米', defaultName: '粮行与市集', role: '按本季实时市价买卖存粮、探询街市行情' },
  { id: 'bank', icon: '银', defaultName: '钱庄与当铺', role: '即时兑金银外币、偿还旧债、应急典当借贷' },
  { id: 'teahouse', icon: '茶', defaultName: '茶馆与报馆', role: '看报听书、浏览全部跨行机会并直接递交试工申请' },
  { id: 'clinic', icon: '医', defaultName: '诊所与药铺', role: '抓药调理或延医诊治当下病症' },
  { id: 'contacts', icon: '友', defaultName: '亲友与会馆', role: '挑选任意健在熟人登门叙旧、求助或托其引荐' },
  { id: 'port', icon: '舟', defaultName: '码头与车站', role: '查船期路条、寄信汇款、为远行与寻亲铺路' },
];

export const MAX_FREE_OPS_PER_SEASON = 8;
export const ADULT_ONLY_DISTRICTS = new Set(['workplace', 'bank', 'port']);

export function ensureTownState(state) {
  const prices = computeSeasonalPrices(state);
  if (!state.townState || typeof state.townState !== 'object') {
    state.townState = {
      currentDistrict: 'home',
      customRegionKey: null,
      lastRelocateYear: null,
      grainPrice: prices.grainBuy,
      grainSellPrice: prices.grainSell,
      goldPrice: prices.goldBuy,
      goldSellPrice: prices.goldSell,
      visitedThisSeason: [],
      freeOpsThisSeason: 0,
      recoveryUsedThisTurn: false,
      emergencyBorrowedThisSeason: false,
      lastTownNote: null,
    };
  }
  if (state.townState.customRegionKey === undefined) state.townState.customRegionKey = null;
  if (state.townState.lastRelocateYear === undefined) state.townState.lastRelocateYear = null;
  state.townState.grainPrice = prices.grainBuy;
  state.townState.grainSellPrice = prices.grainSell;
  state.townState.goldPrice = prices.goldBuy;
  state.townState.goldSellPrice = prices.goldSell;
  if (!Array.isArray(state.townState.visitedThisSeason)) state.townState.visitedThisSeason = [];
  if (!Number.isFinite(state.townState.freeOpsThisSeason)) state.townState.freeOpsThisSeason = 0;
  if (typeof state.townState.recoveryUsedThisTurn !== 'boolean') state.townState.recoveryUsedThisTurn = false;
  return state.townState;
}

export function resetTownSeasonCounters(state) {
  const ts = ensureTownState(state);
  ts.visitedThisSeason = [];
  ts.freeOpsThisSeason = 0;
  ts.recoveryUsedThisTurn = false;
  ts.emergencyBorrowedThisSeason = false;
  ts.lastTownNote = null;
  const prices = computeSeasonalPrices(state);
  ts.grainPrice = prices.grainBuy;
  ts.grainSellPrice = prices.grainSell;
  ts.goldPrice = prices.goldBuy;
  ts.goldSellPrice = prices.goldSell;
  return ts;
}

export function resolveTownRegionKey(state) {
  if (state.year >= 1950 && state.post1949Choice) {
    if (state.post1949Choice !== 'mainland') return `post49:${state.post1949Choice}`;
  }
  if (state.townState?.customRegionKey) return state.townState.customRegionKey;
  const map = {
    subeipoor: 'subei',
    subeiartisans: 'subei',
    jiangnansilkwater: 'jiangnan',
    jiangnanshen: 'jiangnan',
    shanghailabor: 'shanghai',
    shanghaigongshang: 'shanghai',
    northchinadroughtfarm: 'north',
    tianjinclerks: 'tianjin',
    northeastsettlers: 'northeast',
    northeastrailworkers: 'northeast',
    hankouport: 'hankou',
    hankoucommerce: 'hankou',
    guangdongqiaoxiang: 'guangdong',
    guangdongcoastal: 'guangdong',
    southwestwarworkers: 'southwest',
    sichuanmedicine: 'southwest',
    guanzhongirrigation: 'guanzhong',
    xianartisans: 'guanzhong',
  };
  return map[state.familyKey] || 'shanghai';
}

function rollMarketRumor(state) {
  // 预告下季/明年真实涨跌行情（computeSeasonalPrices 严格按此落地），听懂风声低买高卖！
  const isSeasonal = state.timeMode === 'seasonal';
  const curSeason = clamp(Number(state.season || 0), 0, 3);
  const targetYear = (isSeasonal && curSeason < 3) ? state.year : state.year + 1;
  const targetSeason = isSeasonal ? ((curSeason + 1) % 4) : null;
  if (state.marketRumor && state.marketRumor.targetYear === targetYear && state.marketRumor.targetSeason === targetSeason) {
    return null;
  }
  const templates = [
    { commodity: 'grain', mult: 1.28, label: '糙米看涨', text: '【市井真风闻】跑船老客压低声音透露：上游水旱交错、运粮船延误，下回合糙米行市多半看涨近三成，眼下不妨趁低囤几份！' },
    { commodity: 'grain', mult: 0.78, label: '糙米回落', text: '【市井真风闻】粮行伙计说外省丰收大船正往本埠放货，下回合糙米价会明显回落，眼下若有余粮可先高位出手。' },
    { commodity: 'gold', mult: 1.26, label: '金汇走强', text: '【市井真风闻】商街电报房传出风声：口岸银根与汇兑即将吃紧，下回合硬通货（金银外币）恐将跳涨两成半！' },
    { commodity: 'gold', mult: 0.80, label: '金汇回稳', text: '【市井真风闻】钱业与银行风声称外埠调运现汇到埠，下回合硬通货行情会短暂回落，正是低吸或先落袋的好口子。' },
  ];
  const picked = templates[stableIndex(`${state.seed}:rumor:${state.year}:${curSeason}`, templates.length)];
  state.marketRumor = {
    targetYear,
    targetSeason,
    targetLabel: targetSeason != null ? `${targetYear} 年${SEASON_NAMES[targetSeason]}` : `${targetYear} 年`,
    commodity: picked.commodity,
    mult: picked.mult,
    label: picked.label,
    text: picked.text,
  };
  return picked.text;
}

export function getTownProfile(C, state) {
  const ts = ensureTownState(state);
  const prices = computeSeasonalPrices(state);
  const regionKey = resolveTownRegionKey(state);
  const pack = C.townPack || {};
  const regionData = pack.regions?.[regionKey] || pack.regions?.shanghai || {};
  const season = clamp(Number(state.season || 0), 0, 3);
  const seasonName = SEASON_NAMES[season] || '春';
  const placeName = state.post1949?.place || state.identity?.place || regionData.title || '所在城埠';
  const seasonVignette = regionData.seasonVignettes?.[season] || prices.seasonNote;

  const isPost49Mainland = state.year >= 1950 && (!state.post1949Choice || state.post1949Choice === 'mainland');
  const districts = TOWN_DISTRICTS.map((base) => {
    const custom = regionData.districts?.[base.id] || {};
    const visited = ts.visitedThisSeason.some((v) => v.districtId === base.id);
    let name = custom.name || base.defaultName;
    let subtitle = custom.subtitle || base.role;
    let atmosphere = custom.atmosphere || `${placeName}的${name}人来人往。`;
    if (isPost49Mainland && base.id === 'bank') {
      name = '储蓄所与信用社';
      subtitle = '存折存取、核清旧账与应急周转';
      atmosphere = '柜台前居民持存折办理存取汇款与清账，算盘声清脆齐整。';
    } else if (isPost49Mainland && base.id === 'workplace' && /洋行/.test(name)) {
      name = state.year >= 1979 ? '海河商贸公司与企事业单位' : '海河国营厂与百货站';
    }
    return {
      id: base.id,
      icon: base.icon,
      name,
      subtitle,
      atmosphere,
      visited,
    };
  });

  return {
    regionKey,
    placeName,
    regionTitle: regionData.title || placeName,
    season,
    seasonName,
    seasonVignette,
    prices,
    districts,
    visitedThisSeason: ts.visitedThisSeason,
    freeOpsThisSeason: ts.freeOpsThisSeason,
    maxFreeOps: MAX_FREE_OPS_PER_SEASON,
    lastTownNote: ts.lastTownNote,
    marketRumor: state.marketRumor || null,
  };
}

// v4.1.0 纯精力预算制：不再硬卡 2/3 格槽位，导出兼容助手统一返回当前精力预算
export function seasonSlotCap(C, state) {
  return state?.spiritMax || 12;
}

export function remainingSeasonSlots(C, state) {
  return Math.max(0, Number(state?.spirit || 0));
}

// 不耗精神即时打理（买/卖粮、买/卖金银、还债、应急典当借贷、主动告假/调班/离岗、投递跨行申请、企划管理）
export function executeFreeTownOp(C, state, op = {}) {
  if (state.over) return { ok: false, message: '此生已经落幕，不能再行买卖或变动。' };
  if (state.activeCrisis) return { ok: false, message: '眼下正处危机紧要关头，请先定夺号外危局。' };
  if (state.storyArcs?.active) return { ok: false, message: '眼前正有一幕重要羁绊剧情待你定夺。' };
  if (state.activeEncounter) return { ok: false, message: '眼下正遇突发奇遇，请先定夺眼前这一幕。' };
  if (state.historyParticipation?.activeWave) return { ok: false, message: '眼下正遇时代浪潮历史抉择，请先定夺。' };
  if (state.pendingDecision) return { ok: false, message: '请先定夺眼前这桩关键抉择。' };
  if (state.age < 13 && !['start-project', 'abandon-project', 'open-era-wave'].includes(op.type)) {
    return { ok: false, message: '尚在年幼之时，家计钱粮暂由父母长辈当家做主。' };
  }

  const ts = ensureTownState(state);
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const prices = computeSeasonalPrices(state);

  const isFinancialTrade = ['buy-grain', 'sell-grain', 'buy-gold', 'sell-gold', 'buy-property', 'sell-property', 'repay-debt', 'borrow-emergency'].includes(op.type);
  if (isFinancialTrade && ts.freeOpsThisSeason >= MAX_FREE_OPS_PER_SEASON) {
    return { ok: false, message: '本季已多次进出粮行钱庄，余下账目留待下季再行打理。' };
  }

  let message = '';
  const amt = Math.max(1, Math.min(20, Math.round(Number(op.amount || 1))));

  if (op.type === 'buy-grain') {
    const cost = round1(amt * prices.grainBuy);
    if ((h.cash || 0) < cost) return { ok: false, message: `手头现钞不足（买 ${amt} 份存粮需现钞 ${cost}，当前 ${h.cash}）。` };
    h.cash = round1(h.cash - cost);
    h.grain = round1((h.grain || 0) + amt);
    recordLedgerTransaction(state, { kind: 'town', title: `粮行籴粮 ${amt} 份`, cash: -cost, grain: amt, note: `时价 ${prices.grainBuy}/份` });
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'market';
    message = `在粮行按本季行市（${prices.grainBuy}/份）花 ${cost} 现钞买回 ${amt} 份糙米干粮入仓。`;
  } else if (op.type === 'sell-grain') {
    if ((h.grain || 0) < amt) return { ok: false, message: `仓中存粮不足（当前仅存 ${h.grain} 份）。` };
    const gain = round1(amt * prices.grainSell);
    h.grain = round1(h.grain - amt);
    h.cash = round1((h.cash || 0) + gain);
    recordLedgerTransaction(state, { kind: 'town', title: `粮行卖粮 ${amt} 份`, cash: gain, grain: -amt, note: `收购价 ${prices.grainSell}/份` });
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'market';
    message = `将 ${amt} 份存粮按本季收购价（${prices.grainSell}/份）折卖给粮行，回笼现钞 ${gain}。`;
  } else if (op.type === 'buy-gold') {
    const cost = round1(amt * prices.goldBuy);
    if ((h.cash || 0) < cost) return { ok: false, message: `手头现钞不足（兑 ${amt} 份硬通货需现钞 ${cost}，当前 ${h.cash}）。` };
    h.cash = round1(h.cash - cost);
    h.goldOrFx = round1((h.goldOrFx || 0) + amt);
    recordLedgerTransaction(state, { kind: 'town', title: `钱庄兑金银外币 ${amt} 份`, cash: -cost, goldOrFx: amt, note: `兑价 ${prices.goldBuy}/份` });
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `赴钱庄按时价（${prices.goldBuy}/份）花 ${cost} 现钞兑下 ${amt} 份金银外币压箱底。`;
  } else if (op.type === 'sell-gold') {
    if ((h.goldOrFx || 0) < amt) return { ok: false, message: `箱底金银外币不足（当前仅余 ${h.goldOrFx} 份）。` };
    const gain = round1(amt * prices.goldSell);
    h.goldOrFx = round1(h.goldOrFx - amt);
    h.cash = round1((h.cash || 0) + gain);
    recordLedgerTransaction(state, { kind: 'town', title: `钱庄变现硬通货 ${amt} 份`, cash: gain, goldOrFx: -amt, note: `变现价 ${prices.goldSell}/份` });
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `在钱庄按时价（${prices.goldSell}/份）兑出 ${amt} 份硬通货，换回现钞 ${gain} 周转。`;
  } else if (op.type === 'buy-property') {
    const pp = computePropertyPrice(state);
    if (!pp.canBuy) return { ok: false, message: pp.restrictReason };
    if ((h.cash || 0) < pp.buy) return { ok: false, message: `置办田产房产需现钞 ${pp.buy}（当前仅 ${h.cash || 0}）。` };
    h.cash = round1(h.cash - pp.buy);
    h.property = round1((h.property || 0) + pp.unitAmount);
    recordLedgerTransaction(state, { kind: 'town', title: `房牙购置田产房产`, cash: -pp.buy, property: pp.unitAmount, note: '年底可收租息' });
    state.res.position = clamp(round1((state.res.position || 20) + 2), 0, 100);
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `经房牙立契，花现钞 ${pp.buy} 购置 ${pp.unitAmount} 份实在田宅物业（年终可收租息），家底愈发殷实。`;
    addFact(state, { id: `buy-prop:${state.year}:${h.property}`, kind: 'economy', text: `${state.year} 年攒资经房牙购置实在田产房产。`, source: 'town-property' });
  } else if (op.type === 'sell-property') {
    const pp = computePropertyPrice(state);
    if ((h.property || 0) < pp.unitAmount) return { ok: false, message: `名下可出手的田产房产不足 ${pp.unitAmount} 份（当前 ${h.property || 0}）。` };
    h.property = round1(h.property - pp.unitAmount);
    h.cash = round1((h.cash || 0) + pp.sell);
    recordLedgerTransaction(state, { kind: 'town', title: `房牙变卖田产房产`, cash: pp.sell, property: -pp.unitAmount, note: '折价变现周转' });
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `在房牙折价出脱 ${pp.unitAmount} 份田产房产，回笼现钞 ${pp.sell} 应急周转。`;
  } else if (op.type === 'repay-debt') {
    if ((h.debt || 0) <= 0) return { ok: false, message: '当下并无在身欠债。' };
    const payAmt = Math.min(h.debt, Math.max(0.5, Number(op.amount || 3)));
    const useCash = (h.cash || 0) >= payAmt;
    if (useCash) {
      h.cash = round1(h.cash - payAmt);
      h.debt = Math.max(0, round1(h.debt - payAmt));
      recordLedgerTransaction(state, { kind: 'town', title: '赴钱庄账房偿还旧债', cash: -payAmt, debt: -payAmt });
      message = `持现钞 ${payAmt} 赴账房还清一笔旧债，眼下余债尚有 ${h.debt}。`;
    } else if ((h.goldOrFx || 0) * prices.goldSell >= payAmt) {
      const goldNeeded = round1(payAmt / prices.goldSell);
      h.goldOrFx = Math.max(0, round1(h.goldOrFx - goldNeeded));
      h.debt = Math.max(0, round1(h.debt - payAmt));
      recordLedgerTransaction(state, { kind: 'town', title: '以硬通货折抵偿还旧债', goldOrFx: -goldNeeded, debt: -payAmt });
      message = `拿 ${goldNeeded} 份硬通货折抵清偿了 ${payAmt} 旧债，余债降至 ${h.debt}。`;
    } else {
      return { ok: false, message: '手头现钞与硬通货均不足以偿付此笔旧债。' };
    }
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
  } else if (op.type === 'borrow-emergency') {
    if (ts.emergencyBorrowedThisSeason) return { ok: false, message: '本季已办过急难借贷，钱庄与当铺暂不肯再加放款。' };
    if ((h.debt || 0) >= 24) return { ok: false, message: '旧债已压顶，当铺掌柜摇头不再放新账。' };
    h.cash = round1((h.cash || 0) + 3);
    h.debt = round1((h.debt || 0) + 3.8);
    recordLedgerTransaction(state, { kind: 'town', title: '当铺急难典当借款', cash: 3, debt: 3.8, note: '本息合计记债 3.8' });
    state.res.position = clamp(round1((state.res.position || 20) - 1), 0, 100);
    ts.freeOpsThisSeason += 1;
    ts.emergencyBorrowedThisSeason = true;
    ts.currentDistrict = 'bank';
    message = '在当铺钱庄立下字据救急借入现钞 3.0，记入本息欠债 3.8，暂解燃眉之急。';
  } else if (op.type === 'work-arrangement') {
    if (!state.routeKey && !state.lived?.career?.role) {
      return { ok: false, message: '当前尚无正式在职岗位，无需办理告假或离岗。' };
    }
    const mode = op.mode;
    if (!['on-leave', 'awaiting-shift', 'ended'].includes(mode)) {
      return { ok: false, message: '未知的岗位变动方式。' };
    }
    const curStatus = effectiveWorkStatus(state);
    if (curStatus === mode) return { ok: false, message: '当前岗位已处于此状态。' };
    const factText = beginWorkArrangement(C, state, mode, { symptom: op.symptom || '个人与家计考量' });
    ts.currentDistrict = 'workplace';
    message = factText || '已向东家或管事正式递交岗位调整口信与账单。';
  } else if (op.type === 'retire-work') {
    if (state.age < 60) return { ok: false, message: '须年满 60 岁方可办理正式荣休交接。' };
    const res = retireFromWork(C, state, '年满花甲，自主向处所办妥荣休交接');
    if (!res.ok) return res;
    ts.currentDistrict = 'workplace';
    message = res.message;
  } else if (op.type === 'rename-child') {
    const res = renameChild(state, Number(op.childIndex || 0), op.newName);
    if (!res.ok) return res;
    ts.currentDistrict = 'home';
    message = res.message;
  } else if (op.type === 'upgrade-residence') {
    const res = upgradeResidence(C, state);
    if (!res.ok) return res;
    ts.currentDistrict = 'home';
    message = res.message;
  } else if (op.type === 'buy-heirloom') {
    const res = buyHeirloom(C, state, op.heirloomId);
    if (!res.ok) return res;
    ts.currentDistrict = 'market';
    message = res.message;
  } else if (['biz-strategy', 'biz-upgrade', 'biz-inject', 'biz-withdraw', 'biz-handover'].includes(op.type)) {
    const actionMap = {
      'biz-strategy': 'strategy',
      'biz-upgrade': 'upgrade',
      'biz-inject': 'inject',
      'biz-withdraw': 'withdraw',
      'biz-handover': 'handover',
    };
    const res = manageEnterprise(C, state, op.enterpriseId, actionMap[op.type], { strategy: op.strategy, amount: op.amount });
    if (!res.ok) return res;
    ts.currentDistrict = 'workplace';
    message = res.message;
  } else if (op.type === 'apply-transition') {
    const res = submitCareerApplication(C, state, op.transitionId);
    if (!res.ok) return { ok: false, message: res.reason || '当前不满足跨行申请条件。' };
    ts.currentDistrict = 'teahouse';
    message = `在茶馆托熟人递交了「${res.application.title}」试做申请，静候来年覆信。`;
  } else if (op.type === 'start-project') {
    const res = startProject(C, state, op.templateId);
    if (!res.ok) return { ok: false, message: res.reason || '当前无法开启这项企划。' };
    ts.currentDistrict = 'home';
    message = `在灯下立下新企划「${res.project.title}」，此后每季相关行动都会推它向前。`;
  } else if (op.type === 'abandon-project') {
    const ok = pauseOrAbandonProject(state, op.projectId, op.status || 'abandoned');
    if (!ok) return { ok: false, message: '未找到进行中的对应企划。' };
    ts.currentDistrict = 'home';
    message = op.status === 'paused' ? '已暂缓这项企划，先把精力收归眼前生计。' : '已放下这项企划，此前攒下的阅历与人脉仍留在身上。';
  } else if (op.type === 'create-masterwork') {
    const res = createMasterwork(C, state, { type: op.creationType, title: op.title });
    if (!res.ok) return res;
    ts.currentDistrict = 'teahouse';
    message = res.message;
  } else if (op.type === 'open-era-wave') {
    const res = openEraWave(C, state, op.waveId, { resumeFinishYear: false });
    if (!res.ok) return res;
    message = `已投身「${res.wave.title}」，请即刻定夺你的历史抉择！`;
  } else if (op.type === 'start-legend-arc') {
    const presented = checkAndTriggerStoryArc(C, state, { forceArcId: op.arcId, resumeFinishYear: false });
    if (!presented) return { ok: false, message: '当前暂不满足开启该传奇长线的条件或已完结。' };
    message = `已正式开启五幕传奇《${presented.arcTitle}》！`;
  } else {
    return { ok: false, message: `未知的城埠打理指令：${op.type}` };
  }

  ts.lastTownNote = message;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  evaluateMilestones(C, state);
  addLog(state, `【城埠打理】${message}`, 'info', 'town');
  return { ok: true, message, state };
}

// 按种子+年份+季节+时代边界抽取城埠各坊活态街头微奇遇（让每次进城都有合乎年代的新景致与实在收获）
export function rollDistrictMicroEvent(C, state, districtId) {
  const rawPool = C.townPack?.districtMicroEvents?.[districtId];
  if (!Array.isArray(rawPool) || !rawPool.length) return null;
  const pool = rawPool.filter((it) => {
    if (it.minYear != null && state.year < it.minYear) return false;
    if (it.maxYear != null && state.year > it.maxYear) return false;
    return true;
  });
  const active = pool.length ? pool : rawPool;
  const idx = stableIndex(`${state.seed}:${state.year}:${state.season || 0}:${districtId}:micro`, active.length);
  const picked = active[idx];
  if (!picked) return null;
  if (picked.delta) applyDelta(C, state, picked.delta);
  if (picked.econ) applyEconomyDelta(state, picked.econ, { kind: 'town', title: `城埠偶得（${districtId}）` });
  return picked.text;
}

// 耗精力实地走动（纯精力预算制：只要剩余精神够即可走访各坊区，同坊区每季限实地走访 1 次，休养类限每回合 1 次；严守年龄常识）
export function performDistrictVisit(C, state, districtId, opts = {}) {
  if (state.over) return { ok: false, message: '此生已经落幕。' };
  if (state.activeCrisis) return { ok: false, message: '眼下正处危机紧要关头，请先定夺号外危局。' };
  if (state.storyArcs?.active) return { ok: false, message: '眼前正有一幕重要羁绊剧情待你定夺。' };
  if (state.activeEncounter) return { ok: false, message: '眼下正遇突发奇遇，请先定夺眼前这一幕。' };
  if (state.historyParticipation?.activeWave) return { ok: false, message: '眼下正遇时代浪潮历史抉择，请先定夺。' };
  if (state.pendingDecision) return { ok: false, message: '请先定夺眼前这桩关键抉择。' };
  if (state.age < 6) {
    return { ok: false, message: '尚在幼龄，还不宜独自出门在城埠里走动。' };
  }
  if (state.age < 13 && ADULT_ONLY_DISTRICTS.has(districtId)) {
    return { ok: false, message: '年满 13 岁起方可自行进出此坊打理营生、钱庄或远路事务。' };
  }
  if (state.age < 13 && districtId === 'contacts' && opts.intent && opts.intent !== 'chat') {
    return { ok: false, message: '年少之时只能随长辈登门问好叙旧，借贷与求荐须待长大成人。' };
  }

  const ts = ensureTownState(state);
  const visitKey = districtId === 'contacts' ? `contacts:${opts.contactId || 'any'}` : districtId;
  if (ts.visitedThisSeason.some((v) => v.visitKey === visitKey)) {
    return { ok: false, message: '本回合刚去过这处，换个坊区走动或留待下回合再来吧。' };
  }

  const spiritCosts = {
    home: -1,
    workplace: 2,
    market: 1,
    bank: 1,
    teahouse: 1,
    clinic: 1,
    contacts: 1,
    port: 2,
  };
  const spiritCost = spiritCosts[districtId] ?? 1;
  if (spiritCost < 0 && ts.recoveryUsedThisTurn) {
    return { ok: false, message: '本回合已经休整过一次了，不必再重复宅中歇息。' };
  }
  if (spiritCost > 0 && state.spirit < spiritCost) {
    return { ok: false, message: `剩余精神不足（需 ${spiritCost} 点，当前仅余 ${state.spirit} 点），先过完本回合或稍作休养再出门。` };
  }

  const profile = getTownProfile(C, state);
  const distMeta = profile.districts.find((d) => d.id === districtId) || { name: districtId };
  let outcomeText = '';
  let label = `走访${distMeta.name}`;

  if (districtId === 'home') {
    applyDelta(C, state, { mind: 1, relation: 1, health: 1 });
    const micro = rollDistrictMicroEvent(C, state, 'home');
    outcomeText = `在${distMeta.name}收拾屋舍、清点柴米账簿。${micro || '同家人围坐喝了碗热汤，紧绷的神经缓了下来。'}`;
  } else if (districtId === 'workplace') {
    applyDelta(C, state, { craft: 1, fame: 1 });
    applyEconomyDelta(state, { cash: 0.7 }, { kind: 'town', title: `${distMeta.name}加班零用` });
    const projOuts = advanceMatchingProjects(C, state, { careerAction: true });
    const micro = rollDistrictMicroEvent(C, state, 'workplace');
    outcomeText = `在${distMeta.name}加了半晌班、把积压的活计理顺（零用 +0.7）。${micro ? micro : ''}${projOuts.length ? ' ' + projOuts.join(' ') : ''}`;
  } else if (districtId === 'market') {
    applyDelta(C, state, { network: 1, mind: 1 });
    addChannels(state, ['market', 'conversation']);
    const p = profile.prices;
    const micro = rollDistrictMicroEvent(C, state, 'market');
    const rumorTip = rollMarketRumor(state);
    outcomeText = `在${distMeta.name}问过行市（糙米卖价 ${p.grainBuy}、回收 ${p.grainSell}）。${micro || '街坊议论纷纷，你把物价冷暖记进了心里。'}${rumorTip ? ' ' + rumorTip : ''}`;
  } else if (districtId === 'bank') {
    applyDelta(C, state, { knowledge: 1, network: 1 });
    addChannels(state, ['correspondence']);
    const isPost49Mainland = state.year >= 1950 && (!state.post1949Choice || state.post1949Choice === 'mainland');
    const regimeHint = state.year >= 1946 && state.year <= 1949
      ? '柜台老伙计压低声音提醒：纸钞一日薄过一日，手里留余粮或硬通货才稳妥。'
      : state.year >= 1935 && state.year <= 1945
        ? '掌柜拨着算盘叹气：时局动荡，法币购买力暗暗走低，能置办些实物莫全压现钞。'
        : '';
    const micro = rollDistrictMicroEvent(C, state, 'bank');
    outcomeText = isPost49Mainland
      ? `在${distMeta.name}核对存折、利息与家庭账目。${micro || '柜台出纳仔细替你复核了每一笔出入，账目清清爽爽。'}`
      : `在${distMeta.name}探询市面银根与兑率。${regimeHint ? regimeHint + ' ' : ''}${micro || '柜台老伙计也认得你是个守信之人。'}`;
  } else if (districtId === 'teahouse') {
    applyDelta(C, state, { knowledge: 1, network: 1 });
    addChannels(state, ['newspaper', 'conversation']);
    const transitions = eligibleCareerTransitions(C, state);
    const transHint = transitions.length
      ? `眼下城里正有「${transitions.slice(0, 2).map((t) => t.title).join('」「')}」等几处空缺可递投帖。`
      : '';
    const micro = rollDistrictMicroEvent(C, state, 'teahouse');
    const rumorTip = rollMarketRumor(state);
    outcomeText = `花一壶茶钱在${distMeta.name}翻阅今日报纸。${micro || ''}${rumorTip ? ' ' + rumorTip : ''}${transHint ? ' ' + transHint : ''}`;
  } else if (districtId === 'clinic') {
    const res = applyMedicalTreatment(C, state, distMeta.name);
    if (!res.ok) return res;
    const micro = res.stage === 'wellness' ? rollDistrictMicroEvent(C, state, 'clinic') : null;
    outcomeText = micro ? `${res.message} ${micro}` : res.message;
  } else if (districtId === 'contacts') {
    const contactId = opts.contactId;
    const contact = contactId ? state.contacts?.[contactId] : Object.values(state.contacts || {}).find((c) => isContactMet(state, c));
    if (!contact || !isContactMet(state, contact)) {
      return { ok: false, message: '请选择一位目前已结识且在世的熟人登门拜访。' };
    }
    const intent = opts.intent || 'chat';
    label = `登门拜访${contact.label}`;
    contact.lastInteractYear = state.year;

    if (intent === 'chat') {
      const resp = computeSubjectResponse(state, contact, { alignment: 14 });
      addChannels(state, ['conversation']);
      if (resp.decision === 'accept') {
        contact.relation = clamp(round1((contact.relation || 25) + 5), 0, 100);
        applyDelta(C, state, { relation: 2, mind: 1 });
        outcomeText = `提点茶食登门看望${contact.label}（${contact.role}）。对方留你长坐细谈，聊起近来忙于「${contact.agenda || '自家营生'}」，临别还诚恳叮嘱有事尽管开口。`;
      } else if (resp.decision === 'conditional') {
        contact.relation = clamp(round1((contact.relation || 25) + 2), 0, 100);
        applyDelta(C, state, { relation: 1 });
        outcomeText = `登门见了${contact.label}。对方眼下正为「${contact.agenda || '生计'}」奔忙，与你客气寒暄片刻，也坦白自家底线是「${contact.boundary || '公私分明'}」。`;
      } else {
        outcomeText = `去敲${contact.label}的门，对方正遇烦心事，隔着门框礼貌谢绝长坐，重申「${contact.boundary || '自顾不暇'}」，你留下口信识趣告辞。`;
      }
    } else if (intent === 'ask-help') {
      const resp = computeSubjectResponse(state, contact, { alignment: 4, personBurden: true });
      if (resp.decision === 'accept') {
        applyEconomyDelta(state, { cash: 2.5, debt: 2.0 });
        contact.relation = clamp(round1((contact.relation || 25) + 1), 0, 100);
        outcomeText = `向${contact.label}坦言眼前难处。对方念在旧交，爽快挪出 2.5 现钞相借（记作友好欠款 2.0，不收重息），解了你一阵窘迫。`;
      } else if (resp.decision === 'conditional') {
        applyEconomyDelta(state, { cash: 1.2, debt: 1.2 });
        outcomeText = `${contact.label}闻言沉吟许久，说自家也正惦记着「${contact.agenda || '家口开销'}」，只能先匀出 1.2 现钞周转，约好来年清还。`;
      } else {
        contact.relation = clamp(round1((contact.relation || 25) - 2), 0, 100);
        outcomeText = `向${contact.label}开口周转，对方正色摇头：「${contact.boundary || '钱财上历来不轻易借贷作保'}，此事恕难从命。」`;
      }
    } else if (intent === 'ask-intro') {
      const transitions = eligibleCareerTransitions(C, state);
      const resp = computeSubjectResponse(state, contact, { alignment: 8, personBurden: transitions.length === 0 });
      if (resp.decision === 'accept' && transitions.length) {
        const picked = transitions[0];
        submitCareerApplication(C, state, picked.id);
        applyDelta(C, state, { network: 2, fame: 1 });
        contact.relation = clamp(round1((contact.relation || 25) + 2), 0, 100);
        outcomeText = `${contact.label}听明你的打算，当场提笔写了封荐信，帮你向「${picked.title}」递进了试做门路。`;
      } else if (resp.decision === 'conditional') {
        applyDelta(C, state, { network: 1 });
        addChannels(state, ['correspondence', 'conversation']);
        outcomeText = `${contact.label}坦言不便直接具名担保，但悄悄指点了两个打听招工风声的门路，叫你自己先去探探底。`;
      } else {
        outcomeText = `${contact.label}合手婉拒了引荐之请，言明「${contact.boundary || '宁缺毋滥，不替未摸清底细的差事写保单'}」。`;
      }
    } else if (intent === 'court' || intent === 'propose') {
      const res = courtContact(C, state, contact.id, intent === 'propose' ? 'propose' : 'date');
      if (!res.ok) return res;
      label = intent === 'propose' ? `向${contact.label}表白议亲` : `约${contact.label}品茗散步`;
      outcomeText = res.message;
    } else if (intent === 'remarry') {
      const rm = attemptRemarriage(C, state, contact);
      if (!rm.ok) return rm;
      label = `托${contact.label}说媒议亲`;
      outcomeText = rm.message;
    }
    contact.lastWords = outcomeText.slice(0, 48);
  } else if (districtId === 'port') {
    if (opts.relocateCityKey) {
      if (state.age < 16) return { ok: false, message: '年满 16 岁起方可独自买票跨埠迁徙。' };
      if (state.year >= 1949) return { ok: false, message: '1949 年后跨区落脚由大时代去向统筹安排，此处不再办理民初自由跨埠搬迁。' };
      if (ts.lastRelocateYear != null && (state.year - ts.lastRelocateYear) < 3) {
        return { ok: false, message: `刚迁居不久（须间隔 3 年方可再次举家跨埠，最早 ${ts.lastRelocateYear + 3} 年）。` };
      }
      const target = PRE1949_RELOCATE_CITIES.find((c) => c.key === opts.relocateCityKey);
      if (!target) return { ok: false, message: '未找到目标商埠。' };
      if (resolveTownRegionKey(state) === target.key) {
        return { ok: false, message: `眼下你本就在${target.label}一带，无需另购远行车船票。` };
      }
      const ledger = ensureEconomyLedger(state);
      const isWartime = state.year >= 1937 && state.year <= 1945;
      const fareCash = isWartime ? 6.5 : 4.5;
      const fareGold = 2.0;
      let paidDesc = '';
      if ((ledger.holdings.cash || 0) >= fareCash) {
        ledger.holdings.cash = round1(ledger.holdings.cash - fareCash);
        paidDesc = `现钞 ${fareCash}`;
      } else if ((ledger.holdings.goldOrFx || 0) >= fareGold) {
        ledger.holdings.goldOrFx = round1(ledger.holdings.goldOrFx - fareGold);
        paidDesc = `金银外币 ${fareGold}`;
      } else {
        return { ok: false, message: `跨埠车船盘缠不足（需现钞 ${fareCash} 或金银外币 ${fareGold}）。` };
      }
      const oldPlace = state.identity.place;
      ts.customRegionKey = target.key;
      ts.lastRelocateYear = state.year;
      state.identity.place = target.place;
      if (!Array.isArray(state.migrationHistory)) state.migrationHistory = [];
      state.migrationHistory.push({ year: state.year, from: oldPlace, to: target.place, regionKey: target.key });
      applyDelta(C, state, { network: 2, mind: 2 });
      addChannels(state, ['correspondence', 'newspaper']);
      label = `乘船车迁往${target.label}`;
      outcomeText = `花了 ${paidDesc} 买妥车船票，收拾箱笼挥别${oldPlace}，几日颠簸后终于在${target.place}重新租屋落脚！城埠八坊风貌与市井门路随之焕然一新。`;
      addFact(state, {
        id: `relocate:${state.year}:${target.key}`,
        kind: 'life',
        text: `${state.year} 年自筹盘缠由${oldPlace}主动迁往${target.place}谋生闯荡。`,
        source: 'town-relocate',
        ending: true,
      });
    } else {
      applyDelta(C, state, { network: 1, position: 1 });
      addChannels(state, ['correspondence']);
      const projOuts = advanceMatchingProjects(C, state, { projectKind: 'migration' });
      const kinOuts = advanceMatchingProjects(C, state, { projectKind: 'search-kin' });
      const micro = rollDistrictMicroEvent(C, state, 'port');
      const extra = [...projOuts, ...kinOuts].join(' ');
      outcomeText = `赴${distMeta.name}打听近日水陆船期车票、顺道托邮路寄出家书。${micro || ''}${extra ? ' ' + extra : ''}`;
    }
  } else {
    return { ok: false, message: `未知的城埠坊区：${districtId}` };
  }

  if (spiritCost < 0) ts.recoveryUsedThisTurn = true;
  state.spirit = clamp(state.spirit - spiritCost, 0, state.spiritMax);
  ts.currentDistrict = districtId;
  ts.visitedThisSeason.push({
    districtId,
    visitKey,
    label,
    note: outcomeText,
    spiritCost,
  });
  ts.lastTownNote = outcomeText;

  if (!state.lastActionFeedback || state.lastActionFeedback.year !== state.year || state.lastActionFeedback.season !== state.season) {
    state.lastActionFeedback = {
      year: state.year,
      season: state.season,
      actions: [label],
      gains: [],
      risks: [],
      affectedPeople: [],
      channels: [],
      spirit: Math.max(0, spiritCost),
      outcomes: [outcomeText],
    };
  } else {
    state.lastActionFeedback.actions.push(label);
    state.lastActionFeedback.outcomes.push(outcomeText);
    state.lastActionFeedback.spirit += Math.max(0, spiritCost);
  }

  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  evaluateMilestones(C, state);
  addLog(state, `【城埠漫步·${distMeta.name}】${outcomeText}`, 'good', 'town');
  return { ok: true, message: outcomeText, state };
}
