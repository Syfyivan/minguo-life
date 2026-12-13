// 城埠八坊自由沙盒引擎：不耗精神即时打理（粮金买卖/还债/急借/自主告假离岗/随时跨行申请）与纯精力实地走动（含任意健在联系人三态登门面谈）
import { clamp, round1, addUnique, applyDelta, addChannels, addLog, addFact, syncMoneyFromLedger } from './utils.js';
import { ensureEconomyLedger, computeSeasonalPrices, applyEconomyDelta, computeClassPosition, SEASON_NAMES } from './economy.js';
import { beginWorkArrangement, submitCareerApplication, eligibleCareerTransitions, effectiveWorkStatus } from './career.js';
import { startProject, pauseOrAbandonProject, advanceMatchingProjects } from './projects.js';
import { computeSubjectResponse } from './relationships.js';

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

  const districts = TOWN_DISTRICTS.map((base) => {
    const custom = regionData.districts?.[base.id] || {};
    const visited = ts.visitedThisSeason.some((v) => v.districtId === base.id);
    return {
      id: base.id,
      icon: base.icon,
      name: custom.name || base.defaultName,
      subtitle: custom.subtitle || base.role,
      atmosphere: custom.atmosphere || `${placeName}的${custom.name || base.defaultName}人来人往。`,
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
  if (state.activeEncounter) return { ok: false, message: '眼下正遇突发奇遇，请先定夺眼前这一幕。' };
  if (state.pendingDecision) return { ok: false, message: '请先定夺眼前这桩关键抉择。' };
  if (state.age < 13 && !['start-project', 'abandon-project'].includes(op.type)) {
    return { ok: false, message: '尚在年幼之时，家计钱粮暂由父母长辈当家做主。' };
  }

  const ts = ensureTownState(state);
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;
  const prices = computeSeasonalPrices(state);

  const isFinancialTrade = ['buy-grain', 'sell-grain', 'buy-gold', 'sell-gold', 'repay-debt', 'borrow-emergency'].includes(op.type);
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
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'market';
    message = `在粮行按本季行市（${prices.grainBuy}/份）花 ${cost} 现钞买回 ${amt} 份糙米干粮入仓。`;
  } else if (op.type === 'sell-grain') {
    if ((h.grain || 0) < amt) return { ok: false, message: `仓中存粮不足（当前仅存 ${h.grain} 份）。` };
    const gain = round1(amt * prices.grainSell);
    h.grain = round1(h.grain - amt);
    h.cash = round1((h.cash || 0) + gain);
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'market';
    message = `将 ${amt} 份存粮按本季收购价（${prices.grainSell}/份）折卖给粮行，回笼现钞 ${gain}。`;
  } else if (op.type === 'buy-gold') {
    const cost = round1(amt * prices.goldBuy);
    if ((h.cash || 0) < cost) return { ok: false, message: `手头现钞不足（兑 ${amt} 份硬通货需现钞 ${cost}，当前 ${h.cash}）。` };
    h.cash = round1(h.cash - cost);
    h.goldOrFx = round1((h.goldOrFx || 0) + amt);
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `赴钱庄按时价（${prices.goldBuy}/份）花 ${cost} 现钞兑下 ${amt} 份金银外币压箱底。`;
  } else if (op.type === 'sell-gold') {
    if ((h.goldOrFx || 0) < amt) return { ok: false, message: `箱底金银外币不足（当前仅余 ${h.goldOrFx} 份）。` };
    const gain = round1(amt * prices.goldSell);
    h.goldOrFx = round1(h.goldOrFx - amt);
    h.cash = round1((h.cash || 0) + gain);
    ts.freeOpsThisSeason += 1;
    ts.currentDistrict = 'bank';
    message = `在钱庄按时价（${prices.goldSell}/份）兑出 ${amt} 份硬通货，换回现钞 ${gain} 周转。`;
  } else if (op.type === 'repay-debt') {
    if ((h.debt || 0) <= 0) return { ok: false, message: '当下并无在身欠债。' };
    const payAmt = Math.min(h.debt, Math.max(0.5, Number(op.amount || 3)));
    const useCash = (h.cash || 0) >= payAmt;
    if (useCash) {
      h.cash = round1(h.cash - payAmt);
      h.debt = Math.max(0, round1(h.debt - payAmt));
      message = `持现钞 ${payAmt} 赴账房还清一笔旧债，眼下余债尚有 ${h.debt}。`;
    } else if ((h.goldOrFx || 0) * prices.goldSell >= payAmt) {
      const goldNeeded = round1(payAmt / prices.goldSell);
      h.goldOrFx = Math.max(0, round1(h.goldOrFx - goldNeeded));
      h.debt = Math.max(0, round1(h.debt - payAmt));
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
  } else {
    return { ok: false, message: `未知的城埠打理指令：${op.type}` };
  }

  ts.lastTownNote = message;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  addLog(state, `【城埠打理】${message}`, 'info', 'town');
  return { ok: true, message, state };
}

// 耗精力实地走动（纯精力预算制：只要剩余精神够即可走访各坊区，同坊区每季限实地走访 1 次，休养类限每回合 1 次；严守年龄常识）
export function performDistrictVisit(C, state, districtId, opts = {}) {
  if (state.over) return { ok: false, message: '此生已经落幕。' };
  if (state.activeCrisis) return { ok: false, message: '眼下正处危机紧要关头，请先定夺号外危局。' };
  if (state.activeEncounter) return { ok: false, message: '眼下正遇突发奇遇，请先定夺眼前这一幕。' };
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
    outcomeText = `在${distMeta.name}收拾屋舍、清点柴米账簿，同家人围坐喝了碗热汤，紧绷的神经缓了下来。`;
  } else if (districtId === 'workplace') {
    applyDelta(C, state, { craft: 1, fame: 1 });
    applyEconomyDelta(state, { cash: 0.7 });
    const projOuts = advanceMatchingProjects(C, state, { careerAction: true });
    outcomeText = `在${distMeta.name}加了半晌班、把积压的活计与账单理顺，多挣回 0.7 零花钱，同业与管事都看在眼里。${projOuts.length ? ' ' + projOuts.join(' ') : ''}`;
  } else if (districtId === 'market') {
    applyDelta(C, state, { network: 1, mind: 1 });
    addChannels(state, ['market', 'conversation']);
    const p = profile.prices;
    outcomeText = `在${distMeta.name}挨个摊位问过行市：眼下糙米卖价 ${p.grainBuy}、收购价 ${p.grainSell}。街坊议论纷纷，你把物价冷暖记进了心里。`;
  } else if (districtId === 'bank') {
    applyDelta(C, state, { knowledge: 1, network: 1 });
    addChannels(state, ['correspondence']);
    const regimeHint = state.year >= 1946 && state.year <= 1949
      ? '柜台老伙计压低声音提醒：纸钞一日薄过一日，手里留余粮或硬通货才稳妥。'
      : state.year >= 1935 && state.year <= 1945
        ? '掌柜拨着算盘叹气：时局动荡，法币购买力暗暗走低，能置办些实物莫全压现钞。'
        : '银号柜面秩序尚稳，掌柜也认得你是个守信之人，日后若有急用还可再议。';
    outcomeText = `在${distMeta.name}向老账房打听市面银根与兑率。${regimeHint}`;
  } else if (districtId === 'teahouse') {
    applyDelta(C, state, { knowledge: 1, network: 1 });
    addChannels(state, ['newspaper', 'conversation']);
    const transitions = eligibleCareerTransitions(C, state);
    const transHint = transitions.length
      ? `邻桌熟人顺口说起，眼下城里正有「${transitions.slice(0, 2).map((t) => t.title).join('」「')}」等几处空缺可递投帖。`
      : '茶客们正传阅新印的日报，谈论各地战讯与物价起落。';
    outcomeText = `花一壶茶钱在${distMeta.name}从头翻完今日报纸，听街坊细谈时局。${transHint}`;
  } else if (districtId === 'clinic') {
    const ledger = ensureEconomyLedger(state);
    if ((ledger.holdings.cash || 0) < 1.2) {
      return { ok: false, message: '看诊抓药至少需现钞 1.2，手头现钞不足。' };
    }
    applyEconomyDelta(state, { cash: -1.2 });
    applyDelta(C, state, { health: 6, mind: 1 });
    if (state.lived?.health?.current?.status === 'active') {
      const cur = state.lived.health.current;
      cur.status = 'treated';
      const treatTime = state.timeMode === 'seasonal' ? `${state.year} 年${profile.seasonName}` : `${state.year} 年`;
      cur.result = `${treatTime}赴${distMeta.name}延医服药，${cur.condition}得以缓解。`;
      state.lived.health.treatedCount = (state.lived.health.treatedCount || 0) + 1;
      state.lived.health.history.push({ type: 'treatment', year: state.year, condition: cur.condition, text: cur.result });
      state.lived.health.current = null;
      outcomeText = `赴${distMeta.name}花 1.2 现钞把脉抓药，「${cur.condition}」渐得压制，大夫叮嘱近几月切莫透支。`;
    } else {
      outcomeText = `在${distMeta.name}花 1.2 现钞请大夫把脉开了两帖固本汤药，连日劳顿的身子舒展了不少。`;
    }
  } else if (districtId === 'contacts') {
    const contactId = opts.contactId;
    const contact = contactId ? state.contacts?.[contactId] : Object.values(state.contacts || {}).find((c) => c.status !== 'deceased' && c.status !== 'missing');
    if (!contact || contact.status === 'deceased') {
      return { ok: false, message: '请选择一位目前仍在世且可联络的熟人登门拜访。' };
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
    }
    contact.lastWords = outcomeText.slice(0, 48);
  } else if (districtId === 'port') {
    applyDelta(C, state, { network: 1, position: 1 });
    addChannels(state, ['correspondence']);
    const projOuts = advanceMatchingProjects(C, state, { projectKind: 'migration' });
    const kinOuts = advanceMatchingProjects(C, state, { projectKind: 'search-kin' });
    const extra = [...projOuts, ...kinOuts].join(' ');
    outcomeText = `赴${distMeta.name}打听近日水陆船期车票、顺道托邮路寄出家书，把往来通途的价码与路条规矩摸了个明白。${extra ? ' ' + extra : ''}`;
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
  addLog(state, `【城埠漫步·${distMeta.name}】${outcomeText}`, 'good', 'town');
  return { ok: true, message: outcomeText, state };
}
