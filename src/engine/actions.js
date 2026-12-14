// 年度行动可用性、5 分类 8–14 项动态精选算法、定性预览与年度行动结算
import { clone, clamp, round1, has, addUnique, random, applyDelta, applySubjectEffects, applyContactEffects, addChannels, addLog, subjectIsDead, isContactMet } from './utils.js';
import { ensureEconomyLedger, convertHolding, applyEconomyDelta } from './economy.js';
import { ensureEmployment, effectiveWorkStatus, resolveEmployment, recordAnnualCareerWork, eligibleCareerTransitions, submitCareerApplication } from './career.js';
import { ensurePublicLife, applyPublicEffect, publicConditionResult } from './public-life.js';
import { activeProjects, advanceMatchingProjects, availableProjectTemplates, startProject } from './projects.js';
import { computeSubjectResponse, ensureChildFields } from './relationships.js';
import { computeMedicalFee, applyMedicalTreatment } from './health-gender.js';
import { ensureTownState } from './town.js';
import { TALENTS_BY_ID } from '../content/talents-pack.js';

export function effectiveActionSpirit(state, rawSpirit) {
  const n = Number(rawSpirit || 0);
  if (state?.timeMode !== 'seasonal') return n;
  if (n > 0) return Math.max(1, Math.round(n * 0.7));
  if (n < 0) return Math.min(-1, Math.round(n * 0.7));
  return 0;
}

export function nextSpiritRecoveryOf(C, state) {
  const resBonus = (state?.residenceTier || 0) >= 2 ? 1 : 0;
  if (state?.timeMode === 'seasonal') {
    return ((state.season || 0) >= 3 ? 5 : 4) + resBonus;
  }
  return (C?.yearlySpiritRecovery || 6) + resBonus;
}

export function isWorkingAwayFromHome(state) {
  if (!state) return false;
  if (['subei-millworker', 'subei-soldier', 'subei-refugee', 'shen-refugee'].includes(state.routeKey)) return true;
  if (state.townState?.customRegionKey) return true;
  if (state.year >= 1950 && state.post1949Choice && state.post1949Choice !== 'mainland') return true;
  return false;
}

export function isSingleUseAction(action) {
  if (!action) return true;
  if (Number(action.spirit || 0) < 0) return true;
  return ['treat-active-illness', 'start-project', 'apply-transition', 'visit-contact'].includes(action._handler);
}

// 统一纯精力预算评估器（引擎结算与前端日程栏共用同一套计算，彻底杜绝双口径！）
export function evaluatePlanSpirit(C, state, actionIds = [], actionLookup = null) {
  const map = actionLookup || new Map(allAvailableActions(C, state, { includeDisabled: true, includeHidden: true }).map((a) => [a.id, a]));
  const ts = ensureTownState(state);
  let positiveSpent = 0;
  let recoveryGain = 0;
  let recoveryUsed = Boolean(ts.recoveryUsedThisTurn);
  const singleSeen = new Set();
  let valid = true;
  let error = '';

  (actionIds || []).forEach((id) => {
    const act = map.get(id);
    if (!act) return;
    const cost = effectiveActionSpirit(state, act.spirit);
    if (cost < 0) {
      if (recoveryUsed) {
        valid = false;
        error = '每回合最多安排 1 次休养回神行动';
      } else {
        recoveryUsed = true;
        recoveryGain += Math.abs(cost);
      }
    } else {
      if (isSingleUseAction(act)) {
        if (singleSeen.has(id)) {
          valid = false;
          error = '此项专项事务每回合只需办理一次';
        }
        singleSeen.add(id);
      }
      if (cost > 0) positiveSpent += cost;
    }
  });

  if (positiveSpent > state.spirit) {
    valid = false;
    error = '安排耗神超过当前可用精神';
  }

  const spendableRemaining = Math.max(0, state.spirit - positiveSpent);
  const projectedEndSpirit = clamp(state.spirit - positiveSpent + recoveryGain, 0, state.spiritMax);
  const nextRecovery = nextSpiritRecoveryOf(C, state);
  const nextTurnSpirit = clamp(projectedEndSpirit + nextRecovery, 0, state.spiritMax);
  const willOverwork = projectedEndSpirit <= 2;

  return {
    valid,
    error,
    positiveSpent,
    recoveryGain,
    recoveryUsed,
    spendableRemaining,
    projectedEndSpirit,
    nextRecovery,
    nextTurnSpirit,
    willOverwork,
  };
}

export const ACTION_CATEGORY_LABELS = {
  urgent: '急务与交接',
  livelihood: '谋生与经营',
  people: '家人与人情',
  growth: '学识与身心',
  passion: '才艺与志趣',
  project: '企划与远路',
};

export function stageOf(C, age) {
  let stage = C.stages[0];
  C.stages.forEach((cand) => {
    if (age >= cand.minAge) stage = cand;
  });
  return stage;
}

export function gateResult(C, state, gate) {
  if (!gate) return { ok: true, reason: '' };
  const flat = Object.assign({}, state.attrs, state.res, { age: state.age, year: state.year });
  const failed = Object.keys(gate).find((k) => Number(flat[k] || 0) < Number(gate[k]));
  if (!failed) return { ok: true, reason: '' };
  const meta = C.attributes.concat(C.resources).find((item) => item.key === failed);
  const label = meta ? meta.name : failed;
  const current = Math.round(Number(flat[failed] || 0));
  return { ok: false, reason: `需要${label}达到 ${gate[failed]}（当前 ${current}）。` };
}

export function describeEffects(C, state, item) {
  const statLabels = {};
  C.attributes.concat(C.resources).forEach((m) => { statLabels[m.key] = m.name; });
  const gains = [];
  const risks = [];
  Object.keys(item.delta || {}).forEach((k) => {
    const amt = Number(item.delta[k] || 0);
    if (amt > 0) gains.push(statLabels[k] || k);
    if (amt < 0) risks.push(statLabels[k] || k);
  });
  if (item.economyDelta) {
    if ((item.economyDelta.cash || 0) > 0 || (item.economyDelta.grain || 0) > 0 || (item.economyDelta.goldOrFx || 0) > 0) addUnique(gains, '家计储备');
    if ((item.economyDelta.cash || 0) < 0) addUnique(risks, '手头现钞');
    if ((item.economyDelta.debt || 0) < 0) addUnique(gains, '减轻旧债');
  }
  const affectedPeople = [];
  const subEff = item.subjectDelta || item.subjectEffects || {};
  Object.keys(subEff).forEach((k) => {
    const s = state?.subjects?.[k];
    if (s) addUnique(affectedPeople, s.label);
  });
  Object.keys(item.contactEffects || {}).forEach((k) => {
    const c = state?.contacts?.[k];
    if (c) addUnique(affectedPeople, c.label);
  });
  return {
    gains,
    risks,
    affectedPeople,
    channels: (item.channels || []).map((k) => C.channelLabels?.[k] || k),
  };
}

export function describeActionEffects(C, state, action) {
  const res = describeEffects(C, state, action);
  const effSpirit = effectiveActionSpirit(state, action.spirit);
  res.spiritKind = effSpirit < 0 ? 'recover' : 'cost';
  res.spiritAmount = Math.abs(effSpirit);
  return res;
}

const PRIMARY_POST49_WORK_IDS = new Set([
  'mainland-rebuild-work', 'hongkong-find-work', 'taiwan-settle-work', 'overseas-adapt-trade',
  'motion-short-work', 'unsettled-test-shelter', 'macau-inner-harbour-work', 'singapore-port-work',
]);

const AFFLUENT_CHORE_FAMILIES = new Set([
  'shanghaigongshang', 'jiangnanshen', 'hankoucommerce', 'guangdongcoastal', 'sichuanmedicine',
]);

const BASIC_LITERACY_ACTION_IDS = new Set([
  'night-school', 'f05-night-school-literacy', 'f02-literacy-route-practice',
  'f03-literacy-price-work-ticket', 'f07-literacy-price-address',
  'f15-school-air-raid-first-aid', 'f16-study-hygiene',
  'f17-learn-market-scale', 'f18-learn-address-cargo',
]);

const CHILDHOOD_ERRAND_ACTION_IDS = new Set([
  'f08-receipt-address-practice', 'f12-order-receipt-practice',
  'f14-guesthouse-bed-ledger', 'f13-receipt-match',
]);

function hasDistantKinOrRoots(state) {
  if (!state) return false;
  if (state.post1949Choice && state.post1949Choice !== 'mainland') return true;
  if (isWorkingAwayFromHome(state)) return true;
  if (state.lived?.relationship?.status === 'living-apart') return true;
  if ((state.migrationHistory || []).length > 0) return true;
  if (['guangdongqiaoxiang', 'guangdongcoastal', 'northeastsettlers', 'southwestwarworkers'].includes(state.familyKey)) return true;
  return false;
}

export function classifyAction(action) {
  if (action.category) return action.category;
  if (action.urgentAction) return 'urgent';
  if (action.projectId || action.projectKind || action.publicEffect || action.id === 'start-project') return 'project';
  if (action.careerAction || action.livelihoodAction || action.post49GrowthAction || action.economyAction || action.transitionId) return 'livelihood';
  if (action.id === 'chores' || action.requiresSpouse || action.contactEffects || action.subjectDelta || /care|family|neighbor|correspondence|visit|talk/i.test(action.id)) return 'people';
  return 'growth';
}

export function decorateDynamicAction(C, state, action) {
  const copy = Object.assign({}, action);
  copy.category = classifyAction(copy);
  if (copy.id === 'seek-treatment') {
    copy.name = '抓两帖固本汤药调理';
    copy.note = '近来身子偏弱倦怠，去药铺抓两帖温补汤药缓一缓元气。';
    copy.category = 'growth';
  }
  if (copy.id === 'rest' && state.age <= 2) {
    copy.name = '安睡吃奶养足精神';
    copy.note = '襁褓幼童睡饱吃足，最是长身骨的时候。';
  }
  // 富贵商号与书香世家童年助务改为贴合门第的真实日常（告别“上海租界资本家 5 岁少爷挑水扫院照看灶火”的穿帮！）
  if (copy.id === 'chores' && AFFLUENT_CHORE_FAMILIES.has(state.familyKey)) {
    copy.name = state.familyKey === 'jiangnanshen' ? '随长辈理书案茶具与礼单' : '在堂前帮长辈递账册理杂务';
    copy.note = state.familyKey === 'jiangnanshen'
      ? '帮着整理书房笔墨、核清亲友年节礼单，耳濡目染长辈处世分寸。'
      : '替父母收拾厅堂茶案、旁听账房与客商往来规矩，自小懂些门户人情。';
  }
  // 仅改写 8 项主职业续岗动作，绝不覆写 act-p49-* 专项进修/加班按钮，彻底根除 1950+ 双重复工作按钮！
  if (copy.livelihoodAction && PRIMARY_POST49_WORK_IDS.has(copy.id) && state.year >= 1950 && state.post1949Choice) {
    const emp = ensureEmployment(state);
    if (emp.status === 'trial') {
      copy.name = `完成「${emp.role || '当前岗位'}」试工并等留用答复`;
      copy.note = `在${emp.workplace || '当前处所'}完成约定试工期，当面核清去留与工钱。`;
    } else if (emp.status === 'employed' || emp.status === 'reduced-hours') {
      copy.name = `在${emp.workplace || '所在处所'}继续做「${emp.role}」`;
      copy.note = `照常当值并结清月薪，留意行业与身体变化。`;
    } else if (emp.status === 'casual') {
      copy.name = `结清短工并争取「${emp.workplace || '当地'}」固定试工`;
      copy.note = `先领清按日工钱，再凭近来手脚勤快争取长期岗位。`;
    }
  }
  return copy;
}

// 动态生成当年情境专属动作（抗通胀换粮/换金、还债、推企划、申请跨领域转入）
export function buildDynamicTurnActions(C, state) {
  const dynamic = [];
  const ledger = ensureEconomyLedger(state);
  const h = ledger.holdings;

  // 0. 婴幼儿期（0–4 岁）符合生理常识的成长动作，彻底替代 0 岁婴儿做家务
  if (state.age <= 2) {
    dynamic.push({
      id: 'dyn-infant-grow',
      name: '在父母怀抱与屋檐烟火中平安长大',
      category: 'growth',
      spirit: 2,
      delta: { body: 2, health: 2, relation: 1 },
      note: '尚在襁褓与牙牙学语之年，吃饱穿暖、少生一场热病便是家中头等大事。',
      _handler: 'infant-grow',
    });
  }
  if (state.age >= 2 && state.age <= 4) {
    dynamic.push({
      id: 'dyn-toddler-explore',
      name: '在院落门廊学步认物、听长辈说话',
      category: 'people',
      spirit: 2,
      delta: { body: 1, mind: 2, relation: 2 },
      note: '跟着父母和街坊辨认柴米农具与邻里称呼，悄悄记下这个家的第一缕气息。',
      _handler: 'toddler-explore',
    });
  }

  // 1. 急务：生病求医（支持急性首诊与恢复期复诊两阶段，自动折算战时缺药或医界熟人折扣）
  const curIll = state.lived?.health?.current;
  if (curIll && (curIll.status === 'active' || curIll.status === 'recovering')) {
    const med = computeMedicalFee(state, curIll);
    const isRec = curIll.status === 'recovering';
    dynamic.push({
      id: 'dyn-urgent-treat',
      name: isRec ? `复诊调理「${curIll.condition}」彻底断根（${med.fee}钞）` : `请大夫诊治「${curIll.condition}」（${med.fee}钞）`,
      category: 'urgent',
      spirit: isRec ? 1 : 2,
      urgentAction: true,
      delta: { health: isRec ? 7 : 6, mind: 1 },
      note: isRec
        ? `当前处于恢复静养期，花 ${med.fee} 现钞复诊抓药可彻底断根${med.tag ? `（${med.tag}）` : ''}，切莫熬夜透支防复发。`
        : `${curIll.severity === 'severe' || curIll.severity === 'acute' ? '急重病势须分首诊稳势与下季复诊两步将养' : '趁病势未深及早抓药休养'}，本次诊费 ${med.fee} 现钞${med.tag ? `（${med.tag}）` : ''}。`,
      _handler: 'treat-active-illness',
    });
  }

  // 2. 急务/经营：通胀期换粮或换金银外币（核心时代策略！）
  if (state.age >= 16 && ledger.inflationIndex >= 1.2 && h.cash >= 3) {
    dynamic.push({
      id: 'dyn-hedge-grain',
      name: '趁物价未涨透，把闲钱换成存粮与日用货',
      category: 'urgent',
      spirit: 2,
      economyAction: true,
      delta: { mind: 1 },
      note: '法币与金圆券日渐发毛，手里多压两袋糙米布匹，荒年才稳得住一家口粮。',
      _handler: 'hedge-grain',
    });
    if (h.cash >= 6) {
      dynamic.push({
        id: 'dyn-hedge-gold',
        name: '托可靠熟人将余钞折成金银或外币',
        category: 'livelihood',
        spirit: 2,
        economyAction: true,
        delta: { mind: 2 },
        note: '折换虽有几分差价，却能替家底留住一份抵御剧贬的硬通货。',
        _handler: 'hedge-gold',
      });
    }
  }

  // 3. 急务：还清欠债止息
  if (state.age >= 15 && h.debt >= 2 && (h.cash >= 2.5 || h.goldOrFx >= 2.5)) {
    dynamic.push({
      id: 'dyn-repay-debt',
      name: '筹钱先还一笔旧债，少滚几分利钱',
      category: h.debt >= 10 ? 'urgent' : 'livelihood',
      spirit: 2,
      economyAction: true,
      delta: { mind: 2, relation: 2, position: 1 },
      note: `目前尚欠债 ${h.debt}，早些削掉本金，年底利息压力才轻些。`,
      _handler: 'repay-debt',
    });
  }

  // 4. 企划推进与新立项
  const actives = activeProjects(state);
  actives.forEach((p) => {
    dynamic.push({
      id: `dyn-proj-adv:${p.id}`,
      name: `推进企划「${p.title}」（${Math.round(p.progress)}%）`,
      category: 'project',
      spirit: 3,
      projectId: p.id,
      delta: { mind: 1, craft: 1 },
      economyDelta: p.kind === 'startup' || p.kind === 'concession' ? { cash: -0.8 } : null,
      note: `当前阶段：${p.stages[p.stageIndex] || '持续筹备中'}。`,
      _handler: 'advance-project',
    });
  });

  if (state.age >= 16 && actives.length < 2) {
    const nextTpls = availableProjectTemplates(C, state).slice(0, 2);
    nextTpls.forEach((tpl) => {
      dynamic.push({
        id: `dyn-proj-start:${tpl.id}`,
        name: `立项筹划「${tpl.title}」`,
        category: 'project',
        spirit: 2,
        delta: { mind: 2 },
        note: tpl.summary,
        _handler: 'start-project',
        _projectTemplateId: tpl.id,
      });
    });
  }

  // 5. 跨领域普通转入申请（数据驱动 48/48 领域双家庭可达！）
  if (state.age >= 16) {
    const trs = eligibleCareerTransitions(C, state).slice(0, 2);
    trs.forEach((tr) => {
      const domName = C.designRegistry?.domains?.[tr.targetDomainKey]?.name || '新行当';
      dynamic.push({
        id: `dyn-trans:${tr.id}`,
        name: `托${tr.introducerName || '熟人'}申请转入「${tr.title}」`,
        category: 'livelihood',
        spirit: 3,
        transitionId: tr.id,
        delta: { network: 1, mind: 1 },
        note: `前往${tr.workplace}递交试做投帖（${domName}），来年收签收与留用答复。`,
        _handler: 'apply-transition',
      });
    });
  }

  // 5.5 离乡进厂/在外埠谋生与在职行当专属进阶动作（进了工厂或步入行当后，能做与不能做的事发生真实变化！）
  const awayFromHome = isWorkingAwayFromHome(state);
  const motherDead = subjectIsDead(state.subjects?.mother) || Boolean(state.lived?.parents?.mother?.deathYear);
  const fatherDead = subjectIsDead(state.subjects?.father) || Boolean(state.lived?.parents?.father?.deathYear);
  if (awayFromHome && state.age >= 13 && (!motherDead || !fatherDead)) {
    dynamic.push({
      id: 'dyn-remit-home',
      name: '寄工钱与平安家书回老家',
      category: 'people',
      spirit: 1,
      delta: { relation: 3, mind: 1, fame: 1 },
      channels: ['correspondence'],
      note: h.cash >= 2.5
        ? '人在外埠做工回不去灶边，托同乡或邮局捎回 1 份现钞与报平安的家书，让家里老人宽心。'
        : '眼下手头现钞紧巴，先认真写一封报平安的家书托顺路同乡捎回老家。',
      _handler: 'remit-home',
    });
  }

  const dom = state.routeDomainKey;
  if (state.routeKey && effectiveWorkStatus(state) === 'full' && ensureEmployment(state).status !== 'retired') {
    if (['D07', 'D08', 'D09', 'D11', 'D12'].includes(dom) || state.routeKey === 'subei-millworker') {
      dynamic.push({
        id: 'dyn-job-master-craft',
        name: '向老领班偷师修车与看纱支',
        category: 'livelihood',
        spirit: 2,
        careerAction: true,
        allowPost1949: true,
        delta: { craft: 3, knowledge: 1, position: 1 },
        note: '趁换班间隙跟着机修老师傅摸清纺机与机台脾气，为日后升任领班或转做技术员攒底子。',
        _handler: 'job-master-craft',
      });
      dynamic.push({
        id: 'dyn-job-coworker-coop',
        name: '与工友核计件账、办互助存会',
        category: 'people',
        spirit: 2,
        delta: { network: 3, fame: 2, relation: 2 },
        economyDelta: { cash: 0.6 },
        channels: ['conversation'],
        note: '跟同班工友互相核清计件工牌、凑小额互助会应急，既防工头糊弄工钱也攒下厂里好人缘。',
        _handler: 'job-coworker-coop',
      });
    } else if (['D01', 'D02', 'D03', 'D04', 'D05', 'D06'].includes(dom)) {
      dynamic.push({
        id: 'dyn-job-master-craft',
        name: '打磨本行手艺与精记农时水土账',
        category: 'livelihood',
        spirit: 2,
        careerAction: true,
        allowPost1949: true,
        delta: { craft: 3, mind: 1 },
        economyDelta: { grain: 0.5 },
        note: '趁晴好把家伙什修整利索、把历年收成与手艺窍门记牢，稳稳攒下过冬余粮与口碑。',
        _handler: 'job-master-craft',
      });
    } else if (['D13', 'D14', 'D16', 'D17', 'D32', 'D35', 'D45', 'D46', 'D47', 'D48'].includes(dom)) {
      dynamic.push({
        id: 'dyn-job-master-craft',
        name: '核清往来细账与各埠商情牌价',
        category: 'livelihood',
        spirit: 2,
        careerAction: true,
        allowPost1949: true,
        delta: { mind: 2, knowledge: 2, network: 2 },
        channels: ['market'],
        note: '灯下把各埠行市、往来账期与老客信用摸个通透，为升二掌柜或自立字号练就铁算盘。',
        _handler: 'job-master-craft',
      });
    } else if (['D25', 'D26', 'D27', 'D28', 'D29', 'D30'].includes(dom)) {
      dynamic.push({
        id: 'dyn-job-master-craft',
        name: '灯下抄录验方脉案与炮制辨药',
        category: 'livelihood',
        spirit: 2,
        careerAction: true,
        allowPost1949: true,
        delta: { knowledge: 2, craft: 3, fame: 1 },
        note: '收诊后把疑难病案与地道药性逐条理清，练出一手让病家和同行皆信服的硬本事。',
        _handler: 'job-master-craft',
      });
    } else if (['D19', 'D20', 'D21', 'D22', 'D23', 'D24', 'D31', 'D33', 'D34', 'D36'].includes(dom)) {
      dynamic.push({
        id: 'dyn-job-master-craft',
        name: '灯下校稿备课与整理实用档案',
        category: 'livelihood',
        spirit: 2,
        careerAction: true,
        allowPost1949: true,
        delta: { knowledge: 3, fame: 2, mind: 1 },
        channels: ['newspaper'],
        note: '伏案打磨笔墨、译注与实用实务，让自己的专业名声在同道间渐渐传开。',
        _handler: 'job-master-craft',
      });
    }
  }

  // 6. 主动结交或照看当年已结识且在世的具名亲友（严守结识年龄门槛，杜绝 12 岁提前刷出夜校工友！）
  if (state.age >= 10) {
    const aliveContacts = Object.values(state.contacts || {}).filter((c) => isContactMet(state, c));
    if (aliveContacts.length) {
      const target = aliveContacts.slice().sort((a, b) => (a.lastInteractYear || 0) - (b.lastInteractYear || 0))[0];
      dynamic.push({
        id: `dyn-contact:${target.id}`,
        name: `抽空登门或致信联络「${target.label}」`,
        category: 'people',
        spirit: 2,
        contactEffects: { [target.id]: { relation: 5 } },
        delta: { network: 1, relation: 2 },
        channels: ['conversation'],
        note: `${target.label}（${target.role}）近来忙于「${target.agenda || '自家生计'}」，常通消息能续上人情与地方口风。`,
        _handler: 'visit-contact',
        _contactId: target.id,
      });
    }
  }

  // 6.5 婚后伴侣日常共度 & 亲子养育教导（让伴侣和孩子不再只是抽屉里的静态文字！）
  const relInfo = state.lived?.relationship;
  if (relInfo?.spouse && relInfo.spouse.status !== 'dead' && ['married', 'partnered-separate-homes'].includes(relInfo.status)) {
    const spName = relInfo.spouse.name;
    dynamic.push(
      {
        id: 'dyn-spouse-date',
        name: `同伴侣「${spName}」逛戏园茶楼叙旧`,
        category: 'people',
        spirit: 1,
        delta: { relation: 3, mind: 2 },
        note: `忙里偷闲同${spName}喝一壶清茶、看半折戏，把柴米烦忧暂搁一旁，增进彼此默契。`,
        _handler: 'spouse-date',
      },
      {
        id: 'dyn-spouse-ledger',
        name: `与「${spName}」灯下核账、商量家计与分工`,
        category: 'people',
        spirit: 1,
        delta: { mind: 2, relation: 2, position: 1 },
        note: `把双方工钱、家务与长远打算摊开商量妥帖，减少往后积怨与冷战。`,
        _handler: 'spouse-ledger',
      },
      {
        id: 'dyn-spouse-care',
        name: `替伴侣「${spName}」分担家务照料与奔波`,
        category: 'people',
        spirit: 1,
        delta: { relation: 3, health: 1, mind: 1 },
        note: `主动接过${spName}肩头的采买、灶火与照料琐事（忙季或照料压力重时格外暖心加分）。`,
        _handler: 'spouse-care',
      },
    );
  }
  const raisingChild = (state.lived?.children || []).find((c) => {
    const cAge = state.year - (c.born || state.year);
    return cAge >= 3 && cAge <= 18;
  });
  if (raisingChild) {
    ensureChildFields(raisingChild);
    dynamic.push(
      {
        id: 'dyn-child-teach',
        name: `灯下教「${raisingChild.name}」认字算账与道理`,
        category: 'people',
        spirit: 1,
        delta: { relation: 2, mind: 2, knowledge: 1 },
        note: `趁晚间教${raisingChild.name}读写算盘、讲世道人情（提升孩子书香资质与亲子情谊，影响日后成年去向）。`,
        _handler: 'child-teach',
      },
      {
        id: 'dyn-child-craft',
        name: `带「${raisingChild.name}」学手艺、逛集市见世面`,
        category: 'people',
        spirit: 1,
        delta: { relation: 2, craft: 1, network: 1 },
        note: `领着${raisingChild.name}认行情、学立身手艺（提升孩子手艺与处世资质，为少年分流打底）。`,
        _handler: 'child-craft',
      },
    );
  }

  // 7. 才艺、文艺、音乐、戏曲、武术、外文、厨艺、摄影与演剧社（满足年龄与属性条件即解锁，人生不止埋头苦干！）
  if (state.age >= 9) {
    dynamic.push(
      {
        id: 'act-passion-write',
        name: '灯下写诗文、向报刊副刊投稿',
        category: 'passion',
        minAge: 11,
        gate: { knowledge: 35 },
        spirit: 2,
        delta: { knowledge: 2, fame: 3, mind: 2 },
        channels: ['newspaper'],
        note: (state.attrs?.knowledge || 0) >= 60
          ? '你的文笔早已老练，写乡土见闻、车间实录或白话新诗投给报馆副刊，常能赚回实在稿费与名气。'
          : '趁灯下安静写几段世态随笔与白话小诗寄往报馆副刊，学识愈厚，越容易铅字见报赚稿费。',
        _handler: 'passion-write',
      },
      {
        id: 'act-passion-paint',
        name: '研墨临画、学书画或木刻版画',
        category: 'passion',
        minAge: 10,
        gate: { mind: 32 },
        spirit: 2,
        delta: { craft: 2, mind: 3, fame: 2 },
        note: '铺开宣纸练笔墨、描扇面小画或学刻木刻版画，画艺精进后还能替街坊写对联卖扇面换零钱。',
        _handler: 'passion-paint',
      },
      {
        id: 'act-passion-opera',
        name: '学唱京剧评弹 / 戏园票友吊嗓',
        category: 'passion',
        minAge: 10,
        gate: { relation: 30 },
        spirit: 1,
        delta: { network: 2, fame: 2, mind: 2 },
        channels: ['storytelling'],
        note: '清晨河边吊嗓、傍晚去茶楼戏园跟着老票友学青衣老生或地方评弹，既抒胸中郁气，唱出名堂还能登台客串。',
        _handler: 'passion-opera',
      },
      {
        id: 'act-passion-music',
        name: '习二胡笛子或弹练西洋风琴',
        category: 'passion',
        minAge: 10,
        gate: { mind: 35 },
        spirit: 1,
        delta: { mind: 3, relation: 2, health: 1 },
        note: '工余拉一段胡琴、吹一曲竹笛，或去学堂礼拜堂蹭弹风琴乐谱，养心静气、结交几名爱乐同好。',
        _handler: 'passion-music',
      },
      {
        id: 'act-passion-martial',
        name: '清晨练武术太极 / 参加田径球赛',
        category: 'passion',
        minAge: 9,
        gate: { body: 32 },
        spirit: 1,
        delta: { body: 3, health: 3, mind: 1 },
        note: '趁晨露在空地打套太极拳脚或去操场踢球长跑，强筋健骨少生病痛，乱世里也多一分护身底气。',
        _handler: 'passion-martial',
      },
      {
        id: 'act-passion-lang',
        name: '啃外文课本、练英文书信与速记',
        category: 'passion',
        minAge: 12,
        gate: { knowledge: 42 },
        spirit: 2,
        delta: { knowledge: 3, network: 2, position: 1 },
        channels: ['overseas', 'newspaper'],
        note: '背洋文词本、练外贸电报格式与双语速记，为将来进洋行、译书、考学或远赴海外铺下硬本事。',
        _handler: 'passion-lang',
      },
      {
        id: 'act-passion-cooking',
        name: '钻研拿手好菜、酿甜酒或品茗宴客',
        category: 'passion',
        minAge: 12,
        gate: { relation: 32 },
        spirit: 1,
        delta: { relation: 3, network: 2, craft: 1 },
        note: '把寻常食材做出拿手好味、泡一壶好茶邀街坊同好小聚，平淡岁月也能过出满屋热腾腾的烟火气。',
        _handler: 'passion-cooking',
      },
      {
        id: 'act-passion-craft-photo',
        name: '摆弄老相机暗房 / 精雕刺绣手工',
        category: 'passion',
        minAge: 13,
        gate: { craft: 36 },
        spirit: 2,
        delta: { craft: 3, fame: 2 },
        economyDelta: { cash: 0.9 },
        note: '趁闲暇钻研胶片暗房冲洗、精细苏绣或巧木雕件，既留住时代眉眼，佳作还能替人定制换实在酬金。',
        _handler: 'passion-craft-photo',
      },
      {
        id: 'act-passion-salon',
        name: '逛读书会、业余话剧社与讲演堂',
        category: 'passion',
        minAge: 14,
        gate: { knowledge: 45, network: 30 },
        spirit: 2,
        delta: { fame: 3, network: 3, knowledge: 2, mind: 1 },
        channels: ['newspaper', 'conversation'],
        note: '走进读书社、新剧团或名流讲演堂，畅论文艺时局、登台排戏，结交一众跨越出身界限的志同道合者。',
        _handler: 'passion-salon',
      },
    );
  }

  // 8. 花甲荣休与晚年充实生活（60 岁起或荣休后解锁，告别 65–85 岁空荡荡只剩晨练寄信！）
  const isRetired = Boolean(state.lived?.career?.retiredYear || ensureEmployment(state).status === 'retired');
  if (state.age >= 60 || isRetired) {
    dynamic.push(
      {
        id: 'dyn-senior-memoir',
        name: '灯下整理平生旧信与口述回忆录',
        category: 'growth',
        spirit: 2,
        delta: { mind: 3, fame: 3, knowledge: 1 },
        note: '趁耳目尚清，把半生经历的乱世风浪、故人姓名与自家来处一笔笔写下来留给后人。',
        _handler: 'senior-memoir',
      },
      {
        id: 'dyn-senior-mentor',
        name: '收徒传艺 / 指点年轻一辈手艺门道',
        category: 'livelihood',
        spirit: 2,
        delta: { fame: 3, network: 2, relation: 2 },
        economyDelta: { cash: 0.8 },
        note: '把半辈子攒下的看家手艺与处世规矩倾囊传给肯学的新人，桃李遍街坊。',
        _handler: 'senior-mentor',
      },
    );
    const hasDescendants = (state.lived?.children || []).length > 0;
    if (hasDescendants) {
      dynamic.push({
        id: 'dyn-senior-grandkids',
        name: '带晚辈孙儿逛集市、讲民国往事',
        category: 'people',
        spirit: 1,
        delta: { relation: 4, mind: 3, health: 1 },
        note: '牵着子辈或孙辈的小手买两包桂花糖，慢慢说起年轻时走过的码头、老厂与旧街巷。',
        _handler: 'senior-grandkids',
      });
    }
    if (!state.estatePlanDone && state.age >= 64) {
      dynamic.push({
        id: 'dyn-senior-estate',
        name: '清点田宅存折、立妥家产分润遗嘱',
        category: 'project',
        spirit: 2,
        delta: { mind: 4, position: 2, relation: 2 },
        note: '趁精神清爽把家里现钞、物业、旧物件归属写明交代，免得身后亲人伤了和气。',
        _handler: 'senior-estate',
      });
    }
    const livingOldFriends = Object.values(state.contacts || {}).filter((c) => isContactMet(state, c));
    if (livingOldFriends.length) {
      dynamic.push({
        id: 'dyn-senior-reunion',
        name: `约老友「${livingOldFriends[0].label}」茶楼叙旧话当年`,
        category: 'people',
        spirit: 1,
        contactEffects: { [livingOldFriends[0].id]: { relation: 6 } },
        delta: { relation: 3, mind: 3 },
        note: '故交日渐零落，趁彼此腿脚还利索，泡一壶清茶细数当年并肩熬过的岁月。',
        _handler: 'senior-reunion',
      });
    }
    if ((h.cash || 0) >= 10) {
      dynamic.push({
        id: 'dyn-senior-charity',
        name: '捐资修桥助学或资助街坊义诊（现钞 -3.0）',
        category: 'people',
        spirit: 1,
        delta: { fame: 5, relation: 4, position: 2, mind: 2 },
        economyDelta: { cash: -3.0 },
        note: '省出 3.0 现钞添补乡里小学书本或街坊义诊药柜，财散人聚、留下一世清誉。',
        _handler: 'senior-charity',
      });
    }
  }

  return dynamic;
}

export function actionAvailability(C, state, action) {
  if (action.families && !has(action.families, state.familyKey)) return { ok: false, hidden: true, reason: '属于其他家庭环境' };
  if (action.routes && !has(action.routes, state.routeKey)) return { ok: false, hidden: true, reason: '需先进入相应职业路径' };
  if (action.domains && !has(action.domains, state.routeDomainKey)) return { ok: false, hidden: true, reason: '需先处于相应人生领域' };
  if (action.post1949Choices && !has(action.post1949Choices, state.post1949Choice)) return { ok: false, hidden: true, reason: '属于另一种 1949 后去向' };

  // 1950+ 屏蔽旧民国专属岗位动作
  if (state.year >= 1950 && action.careerAction && !action.post1949Choices && !action.allowPost1949) {
    return { ok: false, hidden: true, reason: '民国时期旧岗已止，请安排当前落脚地的谋生行动。' };
  }
  // 停工/休养/待批/已离岗时屏蔽不相容的常规全班动作
  const wStatus = effectiveWorkStatus(state);
  if (action.careerAction && !action.post1949Choices && wStatus !== 'full') {
    if (wStatus === 'ended' || wStatus === 'on-leave' || wStatus === 'awaiting-shift') {
      return { ok: false, hidden: false, reason: '当前处于休养、待批或已离岗状态，暂不出全班。' };
    }
    if (wStatus === 'reduced-hours' && action.spirit >= 4) {
      return { ok: false, hidden: false, reason: '当前为半日轻班，暂不承接重负荷全班活计。' };
    }
  }
  if ((action.livelihoodAction || action.post49GrowthAction) && (ensureEmployment(state).status === 'retired' || Boolean(state.lived?.career?.retiredYear))) {
    return { ok: false, hidden: true, reason: '已办妥晚年荣休交接，不再重返固定全职。' };
  }
  // 启蒙识字/夜校认工牌行动在学识达标或成年久工后自动毕业，杜绝 35 岁老工人仍学工牌识字！
  if (BASIC_LITERACY_ACTION_IDS.has(action.id) && (state.age > 24 || (state.attrs?.knowledge || 0) >= 62)) {
    return { ok: false, hidden: true, reason: '早已通晓读写算账，无需再上基础启蒙班' };
  }
  if ((action.id === 'worker-night-school' || action.id === 'workers-night-school') && (state.age > 32 || (state.attrs?.knowledge || 0) >= 74)) {
    return { ok: false, hidden: true, reason: '学识已深，可转向自修读书、外文或专业深造' };
  }
  // 幼年帮父母核单跑腿类动作在成年或离家后退场
  if (CHILDHOOD_ERRAND_ACTION_IDS.has(action.id) && (state.age > 18 || isWorkingAwayFromHome(state))) {
    return { ok: false, hidden: true, reason: '已步入成年独立谋生阶段' };
  }
  // 寄远方家书仅对确有异地亲友/迁徙/侨乡背景者展示，杜绝一辈子留乡者莫名寄远方家书
  if ((action.id === 'act-p49-cross-letters' || action.id === 'mainland-keep-letters') && !hasDistantKinOrRoots(state)) {
    return { ok: false, hidden: true, reason: '家人故旧皆在本地，无需托远途转信' };
  }
  if (action.id === 'seek-treatment') {
    if (state.lived?.health?.current?.status === 'active') return { ok: false, hidden: true, reason: '已有对应病症急诊安排' };
    if (state.res.health >= 58) return { ok: false, hidden: true, reason: '眼下身子骨尚康健，无须破费抓药' };
  }
  if (action.id === 'learn-characters' && (state.age > 14 || Boolean(state.routeKey) || (state.attrs?.knowledge || 0) >= 45)) {
    return { ok: false, hidden: true, reason: '已识得常用字并步入读书或做工阶段' };
  }
  const awayFromHome = isWorkingAwayFromHome(state);
  if (awayFromHome) {
    // 离乡进城/进厂住工房后，收起老家农村灶边扫院与乡下赶集行动，由「寄钱家书回家」与厂区行动接替
    if (['chores', 'market-trade', 'care-mother', 'help-father'].includes(action.id)) {
      return { ok: false, hidden: true, reason: '已离乡在外谋生，改为寄钱写信照应老家' };
    }
    if (action.id === 'chat-neighbors' && state.familyKey === 'subeipoor') {
      return { ok: false, hidden: true, reason: '身在城埠工房，改与工友同乡往来' };
    }
  }
  const effectiveMinAge = (action.id === 'workers-night-school' && state.routeKey === 'subei-millworker')
    ? 13
    : action.minAge;
  if (action.minYear != null && state.year < action.minYear) return { ok: false, hidden: true, reason: `需到 ${action.minYear} 年后方出现。` };
  if (action.maxYear != null && state.year > action.maxYear) return { ok: false, hidden: true, reason: `仅适用于 ${action.maxYear} 年前。` };
  if (effectiveMinAge != null && state.age < effectiveMinAge) return { ok: false, hidden: effectiveMinAge - state.age > 3, reason: `需年满 ${effectiveMinAge} 岁（当前 ${state.age} 岁）。` };
  if (action.maxAge != null && state.age > action.maxAge) return { ok: false, hidden: true, reason: `仅适用于 ${action.maxAge} 岁以前。` };
  const motherDead = subjectIsDead(state.subjects?.mother) || Boolean(state.lived?.parents?.mother?.deathYear);
  const fatherDead = subjectIsDead(state.subjects?.father) || Boolean(state.lived?.parents?.father?.deathYear);
  const mentionsMother = action.id === 'care-mother' || Boolean(action.subjectDelta?.mother) || /母亲/.test(String(action.name || ''));
  const mentionsFather = action.id === 'help-father' || Boolean(action.subjectDelta?.father) || /父亲/.test(String(action.name || ''));
  if (mentionsMother && motherDead) return { ok: false, hidden: true, reason: '母亲已辞世' };
  if (mentionsFather && fatherDead) return { ok: false, hidden: true, reason: '父亲已辞世' };
  if ((mentionsMother || mentionsFather) && state.year >= 1950 && state.post1949Choice && state.post1949Choice !== 'mainland') {
    return { ok: false, hidden: true, reason: '已远赴异地，无法每日在家乡双亲身边帮工理账' };
  }
  if (action.requiresSpouse) {
    const rel = state.lived?.relationship;
    if (!rel?.spouse || rel.spouse.status === 'dead' || rel.status === 'divorced') return { ok: false, hidden: true, reason: '当前无在世同住配偶' };
  }
  const pubRes = publicConditionResult(C, state, action);
  if (!pubRes.ok) return { ok: false, hidden: true, reason: pubRes.reason };
  return gateResult(C, state, action.gate);
}

export function allAvailableActions(C, state, options = {}) {
  const pool = [...buildDynamicTurnActions(C, state), ...(C.actions || [])];
  const seen = new Set();
  const out = [];
  pool.forEach((raw) => {
    if (seen.has(raw.id)) return;
    seen.add(raw.id);
    const av = actionAvailability(C, state, raw);
    if (av.hidden && !options.includeHidden) return;
    if (!av.ok && !options.includeDisabled) return;
    const decorated = decorateDynamicAction(C, state, raw);
    decorated.enabled = av.ok;
    decorated.disabledReason = av.reason || '';
    decorated.hidden = Boolean(av.hidden);
    out.push(decorated);
  });
  return out;
}

// 核心算法：严格按 5 分类动态精选 8–14 个最相关行动（彻底根除 34 按钮弹窗墙！）
export function selectTurnActions(C, state, options = {}) {
  const all = allAvailableActions(C, state, { includeDisabled: true });
  const enabled = all.filter((a) => a.enabled);
  const disabled = all.filter((a) => !a.enabled);

  const recentIds = new Set((state.actionHistory || []).slice(-2).flatMap((h) => h.actionIds || []));
  const scoreAction = (a) => {
    let s = 10;
    if (a.category === 'urgent') s += 60;
    if (a.projectId) s += 45;
    if (a.transitionId) s += 38;
    if (a.post1949Choices && has(a.post1949Choices, state.post1949Choice)) s += 35;
    if (a.routes && has(a.routes, state.routeKey)) s += 30;
    if (a.families && has(a.families, state.familyKey)) s += 22;
    if (a.id === 'rest') s += state.spirit <= 4 || state.res.health < 50 ? 40 : 18;
    if ((a.channels || []).some((ch) => !has(state.information.channels, ch))) s += 16;
    if (a._handler) s += 14;
    if (String(a.id || '').startsWith('dyn-senior-')) s += 32;
    if (recentIds.has(a.id)) s -= 4;
    return s;
  };

  const quotas = { urgent: 2, livelihood: 3, people: 3, growth: 2, passion: 3, project: 2 };
  const buckets = { urgent: [], livelihood: [], people: [], growth: [], passion: [], project: [] };
  const seenNames = new Set();
  const dedupedEnabled = [];
  enabled.sort((a, b) => scoreAction(b) - scoreAction(a)).forEach((a) => {
    const keyName = String(a.name || '').trim();
    if (keyName && seenNames.has(keyName)) return;
    if (keyName) seenNames.add(keyName);
    dedupedEnabled.push(a);
    const cat = buckets[a.category] ? a.category : 'growth';
    if (buckets[cat].length < quotas[cat]) buckets[cat].push(a);
  });

  const picked = [
    ...buckets.urgent,
    ...buckets.livelihood,
    ...buckets.people,
    ...buckets.growth,
    ...buckets.passion,
    ...buckets.project,
  ];
  const pickedIds = new Set(picked.map((a) => a.id));

  // 保底包含“休息”动作且总数维持在 8–14 区间内
  const restAction = dedupedEnabled.find((a) => a.id === 'rest');
  if (restAction && !pickedIds.has(restAction.id)) {
    picked.push(restAction);
    pickedIds.add(restAction.id);
  }
  for (const a of dedupedEnabled) {
    if (picked.length >= 12) break;
    if (!pickedIds.has(a.id)) {
      picked.push(a);
      pickedIds.add(a.id);
    }
  }

  const trimmed = picked.slice(0, 14);
  if (options.includeLockedPreview) {
    const trimmedIds = new Set(trimmed.map((a) => a.id));
    const extraPassions = dedupedEnabled.filter((a) => a.category === 'passion' && !trimmedIds.has(a.id));
    return {
      actions: trimmed,
      extraPassions,
      locked: disabled.slice(0, 4),
      totalEnabled: dedupedEnabled.length,
    };
  }
  return trimmed;
}

export function recommendedActions(C, state, strategy = 'steady') {
  const candidates = selectTurnActions(C, state);
  const retainedCount = (state.careerApplications || []).filter((a) => a.status === 'retained').length;
  const completedProjCount = (state.projects || []).filter((p) => p.status === 'completed').length;
  const isUnemployed = effectiveWorkStatus(state) === 'ended' || !state.lived?.career?.role;
  const scored = candidates.slice().sort((a, b) => {
    const s = (act) => {
      let v = 0;
      if (act.category === 'urgent') v += 50;
      if (strategy === 'project' && act.projectId) v += 45;
      if (strategy === 'project' && act._handler === 'start-project') v += completedProjCount < 4 ? 38 : -35;
      if (strategy === 'care' && act.category === 'people') v += 40;
      if (strategy === 'recover' && (act.id === 'rest' || Number(act.delta?.health || 0) > 0)) v += 55;
      if (strategy === 'steady' && act.category === 'livelihood') v += 30;
      // 防止自动策略连年盲目跳槽：仅在失业待业或企划型且跨行次数 < 2 时自动申请转行
      if (act.transitionId) {
        v += isUnemployed ? 40 : (strategy === 'project' && retainedCount < 2 ? 12 : -45);
      }
      if (act.id === 'rest') v += (state.res.health < 45 || state.spirit <= 4) ? 50 : -15;
      if (state.res.health < 45 && Number(act.delta?.health || 0) < 0) v -= 40;
      return v;
    };
    return s(b) - s(a);
  });

  // 纯精力预算制下的智能配班：稳健留出余神缓冲（默认保留 3 点不盲目透支），最多 1 次休养，无硬性 2/3 槽死锁
  const targetReserve = strategy === 'recover' ? 5 : (state.timeMode === 'seasonal' ? 4 : 3);
  const maxSpend = Math.max(0, state.spirit - targetReserve);
  const softCount = state.timeMode === 'seasonal' ? 3 : 4;
  let spent = 0;
  let usedRecovery = Boolean(ensureTownState(state).recoveryUsedThisTurn);
  const chosen = [];
  scored.forEach((act) => {
    if (chosen.length >= softCount) return;
    const cost = effectiveActionSpirit(state, act.spirit);
    if (cost < 0) {
      if (usedRecovery) return;
      if (state.spirit >= 7 && state.res.health >= 55 && strategy !== 'recover') return;
      usedRecovery = true;
      chosen.push(act.id);
      return;
    }
    const allowOverReserve = act.category === 'urgent' && spent + cost <= state.spirit;
    if (spent + cost > maxSpend && !allowOverReserve) return;
    chosen.push(act.id);
    spent += cost;
  });
  return chosen;
}

export function processActions(C, state, actionIds) {
  const isSeasonal = state.timeMode === 'seasonal';
  const chosenIds = Array.isArray(actionIds) ? actionIds.slice() : [];
  const pool = allAvailableActions(C, state, { includeDisabled: true, includeHidden: true });
  const ts = ensureTownState(state);
  const counts = {};
  let positiveSpent = 0;
  let recoveryGain = 0;
  let recoveryUsed = Boolean(ts.recoveryUsedThisTurn);
  const performed = [];
  const effects = { gains: [], risks: [], affectedPeople: [], channels: [] };
  const outcomes = [];
  const seasonalDeltaFactor = isSeasonal ? 0.44 : 1.0;

  chosenIds.forEach((actionId) => {
    const action = pool.find((item) => item.id === actionId);
    if (!action) throw new Error(`Unknown action: ${actionId}`);
    if (!action.enabled) throw new Error(`Action ${actionId} is unavailable: ${action.disabledReason}`);

    const times = counts[actionId] || 0;
    const spiritCost = effectiveActionSpirit(state, action.spirit);
    let scale = (1 / (1 + times * 0.35)) * seasonalDeltaFactor;

    if (spiritCost < 0) {
      // 纯精力预算核心防刷规则：每回合最多 1 次休养回神动作，超出静默忽略或阻断，杜绝永动机！
      if (recoveryUsed) {
        scale = 0;
      } else {
        recoveryUsed = true;
        recoveryGain += Math.abs(spiritCost);
      }
    } else {
      if (positiveSpent + spiritCost > state.spirit) throw new Error('Action plan exceeds available spirit');
      positiveSpent += spiritCost;
    }

    if (scale > 0) {
      if (isSeasonal && action.delta && action.delta.money != null) {
        const nonMoneyDelta = {};
        Object.keys(action.delta).forEach((k) => {
          if (k !== 'money') nonMoneyDelta[k] = action.delta[k];
        });
        applyDelta(C, state, nonMoneyDelta, scale, { realisticCurve: true });
        // 四季模式下金钱收益严格按 1/4 季度比例缩放，防止 52 个四季年把行动零钱放大成无上限现金洪流
        applyDelta(C, state, { money: action.delta.money }, (1 / (1 + times * 0.35)) * 0.25);
      } else {
        applyDelta(C, state, action.delta, scale, { realisticCurve: true });
      }
      if (action.economyDelta) {
        const econScale = (isSeasonal ? 0.35 : 1.0) * (1 / (1 + times * 0.35));
        const scaledEcon = {};
        Object.keys(action.economyDelta).forEach((k) => {
          const val = Number(action.economyDelta[k] || 0);
          scaledEcon[k] = val > 0 ? round1(val * econScale) : val;
        });
        applyEconomyDelta(state, scaledEcon, { kind: 'action', title: action.name });
      }
      applySubjectEffects(state, action.subjectDelta);
      applyContactEffects(state, action.contactEffects);
      addChannels(state, action.channels);
    }

    const preview = describeEffects(C, state, action);
    preview.gains.forEach((g) => addUnique(effects.gains, g));
    preview.risks.forEach((r) => addUnique(effects.risks, r));
    preview.affectedPeople.forEach((p) => addUnique(effects.affectedPeople, p));
    preview.channels.forEach((ch) => addUnique(effects.channels, ch));

    counts[actionId] = times + 1;
    if (scale > 0) performed.push(action.name);

    if (times > 0 && scale > 0) {
      // 同回合重复专攻同一行动（如连做两次企划或连读两次书）仍给予递减的企划推进
      const repeatProjOuts = advanceMatchingProjects(C, state, action, { scale: scale * 0.55 });
      repeatProjOuts.forEach((p) => outcomes.push(p));
    }

    if (times === 0 && scale > 0) {
      // 处理动态专项动作
      if (action._handler === 'treat-active-illness' && state.lived.health.current) {
        const res = applyMedicalTreatment(C, state, '医馆药铺');
        outcomes.push(res.message);
      } else if (action._handler === 'spouse-date') {
        const rel = state.lived?.relationship;
        if (rel?.spouse) {
          rel.lastInteractionYear = state.year;
          rel.lastInteraction = `${state.year} 年同${rel.spouse.name}偷闲逛了茶楼戏园，彼此心头暖融融的。`;
          if ((rel.conflictCount || 0) > 0) rel.conflictCount -= 1;
          outcomes.push(`趁闲暇拉着${rel.spouse.name}在茶楼听了一折好戏、沿街买了两包糖炒栗子，连日劳累与小隔阂一扫而空。`);
        }
      } else if (action._handler === 'spouse-ledger') {
        const rel = state.lived?.relationship;
        if (rel?.spouse) {
          rel.lastInteractionYear = state.year;
          rel.lastInteraction = `${state.year} 年同${rel.spouse.name}摊开家计账本商定分工与储蓄，日子越过越有章法。`;
          outcomes.push(`灯下同${rel.spouse.name}把柴米账、旧债与往后打算一一对齐，夫妻同心家计愈稳。`);
        }
      } else if (action._handler === 'spouse-care') {
        const rel = state.lived?.relationship;
        if (rel?.spouse) {
          const heavy = state.genderContext?.careLoad?.level === 'heavy' || (state.year - (rel.spouse.born || state.identity.born)) >= 45;
          if (heavy) {
            state.res.relation = clamp(round1((state.res.relation || 40) + 2), 0, 100);
            if ((rel.conflictCount || 0) > 0) rel.conflictCount -= 1;
          }
          rel.lastInteractionYear = state.year;
          rel.lastInteraction = `${state.year} 年你主动替${rel.spouse.name}分担了不少家务照料与跑腿奔波，对方念在心里。`;
          outcomes.push(heavy
            ? `正值家务照料吃紧之际，你二话不说替${rel.spouse.name}扛下大半采买与灶火，对方紧皱的眉头终于舒展开来（额外增进默契）。`
            : `替${rel.spouse.name}忙前忙后搭把手，彼此照应着把寻常日子过得熨帖安稳。`);
        }
      } else if (action._handler === 'child-teach') {
        const ch = (state.lived?.children || []).find((c) => { const a = state.year - (c.born || state.year); return a >= 3 && a <= 18; });
        if (ch) {
          ensureChildFields(ch);
          ch.aptitude.book = clamp(ch.aptitude.book + 8, 0, 100);
          ch.relationship = clamp(ch.relationship + 5, 0, 100);
          ch.lastUpdate = `${state.year} 年灯下跟你习字算账，书香资质大长（书香 ${ch.aptitude.book}）。`;
          outcomes.push(`煤油灯下耐着性子教${ch.name}写字拨算盘，孩子记性极好，书香资质长进明显（书香 ${ch.aptitude.book}）。`);
        }
      } else if (action._handler === 'child-craft') {
        const ch = (state.lived?.children || []).find((c) => { const a = state.year - (c.born || state.year); return a >= 3 && a <= 18; });
        if (ch) {
          ensureChildFields(ch);
          ch.aptitude.craft = clamp(ch.aptitude.craft + 8, 0, 100);
          ch.aptitude.social = clamp(ch.aptitude.social + 6, 0, 100);
          ch.relationship = clamp(ch.relationship + 5, 0, 100);
          ch.lastUpdate = `${state.year} 年随你逛集市学手艺，手脚越发利落（手艺 ${ch.aptitude.craft} · 处世 ${ch.aptitude.social}）。`;
          outcomes.push(`带${ch.name}在集市与工坊间认货色、学规矩，孩子眼界开阔不少（手艺 ${ch.aptitude.craft} · 处世 ${ch.aptitude.social}）。`);
        }
      } else if (action._handler === 'hedge-grain') {
        const res = convertHolding(state, 'cash', 'grain', Math.min(4, state.economyLedger.holdings.cash * 0.5));
        if (res.ok) outcomes.push(`赶在粮价再跳前，用 ${res.moved} 单位现钞换回一批糙米与日用棉布入仓。`);
      } else if (action._handler === 'hedge-gold') {
        const res = convertHolding(state, 'cash', 'goldOrFx', Math.min(5, state.economyLedger.holdings.cash * 0.45));
        if (res.ok) outcomes.push(`托熟人换回一份硬通货压箱底，减去了几分纸币贬值之忧。`);
      } else if (action._handler === 'repay-debt') {
        const useCash = state.economyLedger.holdings.cash >= 2.5 ? 'cash' : 'goldOrFx';
        const res = convertHolding(state, useCash, 'debt', Math.min(4, state.economyLedger.holdings.debt));
        if (res.ok) outcomes.push(`偿清了一笔 ${res.moved} 单位的旧债，年底利钱负担轻了不少。`);
      } else if (action._handler === 'start-project') {
        const res = startProject(C, state, action._projectTemplateId);
        if (res.ok) outcomes.push(`正式立项「${res.project.title}」，往后岁月有了明确奔头。`);
      } else if (action._handler === 'apply-transition') {
        const res = submitCareerApplication(C, state, action.transitionId);
        if (res.ok) outcomes.push(`已递交「${res.application.title}」试做申请，静候来年答复。`);
      } else if (action._handler === 'infant-grow') {
        outcomes.push('屋檐下烟火安稳，你在父母照看中又长实了一岁。');
      } else if (action._handler === 'toddler-explore') {
        outcomes.push('在院里跌跌撞撞认全了家里器物和街坊面孔，嘴里开始冒出整句乡音。');
      } else if (action._handler === 'remit-home') {
        state.remittedHomeCount = (state.remittedHomeCount || 0) + 1;
        if ((state.economyLedger?.holdings?.cash || 0) >= 2.5) {
          const curDebt = state.economyLedger?.holdings?.debt || 0;
          const debtCut = curDebt > 0 ? Math.min(curDebt, 0.8) : 0;
          applyEconomyDelta(state, debtCut > 0 ? { cash: -1.0, debt: -debtCut } : { cash: -1.0 }, { kind: 'family', title: '寄工钱回老家' });
          outcomes.push(debtCut > 0
            ? `你省下 1.0 现钞连同平安家书托同乡捎回老家，父母凑上手边余钱顺势消掉 ${debtCut} 旧债，一家人心里踏实不少。`
            : '你省下 1.0 现钞连同平安家书托顺路同乡捎回老家，父母收到后心里踏实了不少。');
        } else {
          outcomes.push('虽暂时手头紧巴没能寄钱，你仍仔仔细细写了一封平安家书托人带回老家报安康。');
        }
      } else if (action._handler === 'job-master-craft') {
        outcomes.push('你趁工余沉下心把本行核心手艺与门道琢磨透了几分，同行老师傅见你肯钻研，也多指点了几句真诀窍。');
      } else if (action._handler === 'job-coworker-coop') {
        outcomes.push('下工后你同姐妹工友围在工房灯下核清计件单、商定小额互助存会，既防了克扣又结下过硬情分。');
      } else if (action._handler && action._handler.startsWith('passion-')) {
        if (!state.passionCounts || typeof state.passionCounts !== 'object') state.passionCounts = {};
        const pk = action._handler.replace('passion-', '');
        state.passionCounts[pk] = (state.passionCounts[pk] || 0) + 1;
        if (pk === 'write') {
          if ((state.attrs?.knowledge || 0) >= 60) {
            const fee = isSeasonal ? 1.2 : 2.0;
            applyEconomyDelta(state, { cash: fee }, { kind: 'passion', title: '报刊副刊投稿稿费' });
            outcomes.push(`灯下写就的一篇世态杂文与小诗竟被报馆副刊选用见报！拿到实在稿费现钞 +${fee}，还有读者来信夸你笔锋真切。`);
          } else {
            outcomes.push('灯下写了半本诗文随笔寄去报馆副刊，虽暂未见报，胸中块垒却舒展不少，文笔也日渐凝练。');
          }
        } else if (pk === 'paint') {
          if ((state.attrs?.craft || 0) >= 45 || (state.attrs?.knowledge || 0) >= 55) {
            applyEconomyDelta(state, { cash: 1.0 }, { kind: 'passion', title: '书画木刻润笔酬金' });
            outcomes.push('你画就的几柄水墨折扇与木刻小品极受街坊喜爱，有人出钱润笔请去挂在厅堂（现钞 +1.0），艺名渐开。');
          } else {
            outcomes.push('铺纸研墨静静临完一幅山水小品与木刻草图，浮躁心气随之沉定下来。');
          }
        } else if (pk === 'opera') {
          if ((state.passionCounts.opera || 0) >= 2 && (state.attrs?.network || 0) >= 40) {
            applyEconomyDelta(state, { cash: 0.8 }, { kind: 'passion', title: '戏园票友客串赏银' });
            outcomes.push('在戏园票友雅集上登台唱了一折拿手选段，满堂叫好声里收了茶坊客串赏银（现钞 +0.8），结识了不少梨园同好。');
          } else {
            outcomes.push('清晨吊嗓、傍晚跟着茶楼老票友学了一段地道唱腔身段，唱完一身舒畅，连街坊都夸你嗓子亮。');
          }
        } else if (pk === 'music') {
          outcomes.push('工余拉了一曲婉转胡琴、又顺着乐谱练熟半首新调，琴声引来几位邻院同好驻足拍手，满身疲惫消了一半。');
        } else if (pk === 'martial') {
          outcomes.push('趁晨风练完两趟拳脚舒筋活血，浑身热汗透体，连夜里睡眠都比往常沉实了许多。');
        } else if (pk === 'lang') {
          outcomes.push('一笔一划背熟了几页洋文商信与电报缩语，再看洋行告示和英文报眉时已不再像看天书。');
        } else if (pk === 'cooking') {
          outcomes.push('细火慢炖出一桌香气扑鼻的家常好菜邀三五熟人小聚，酒酣耳热间平淡日子也显得分外滚烫。');
        } else if (pk === 'craft-photo') {
          outcomes.push('在暗房灯下冲出几张眉眼清晰的老街照片（连同精巧手作小件），有人爱不释手出钱收走，雅趣亦能生财。');
        } else if (pk === 'salon') {
          outcomes.push('走进读书会与业余演剧社，同各行各业的年轻同道激辩文艺、排演新剧，眼界与格局豁然开朗。');
        }
      } else if (action._handler === 'senior-memoir') {
        state.seniorMemoirCount = (state.seniorMemoirCount || 0) + 1;
        outcomes.push(`灯下把旧相片、旧汇票与半生亲历整理成第 ${state.seniorMemoirCount} 册口述笔记，字里行间俱是一代人的烟火悲欢。`);
      } else if (action._handler === 'senior-mentor') {
        outcomes.push('几位年轻后生登门请教手艺与账目诀窍，你倾囊相授，收了一点薄礼更收了一片敬重。');
      } else if (action._handler === 'senior-grandkids') {
        outcomes.push('领着家里小辈逛集市买糖点，边走边讲起年轻时跑码头、进厂房、熬乱世的旧事，院里满是笑声。');
      } else if (action._handler === 'senior-estate') {
        state.estatePlanDone = true;
        outcomes.push('把存折、契据与几件压箱底旧物分门别类写明去处，亲人之间明明白白，心头一块大石落了地。');
      } else if (action._handler === 'senior-reunion') {
        outcomes.push('与健在老友在茶楼临窗对坐半日，各自白发苍苍却仍记着当年最难那几年的相扶之情。');
      } else if (action._handler === 'senior-charity') {
        state.seniorCharityCount = (state.seniorCharityCount || 0) + 1;
        outcomes.push('你慷慨拿出 3.0 现钞捐助乡里学堂与街坊义诊，街坊交口称誉，平生清望更厚一分。');
      } else if (action._handler === 'visit-contact') {
        const c = state.contacts[action._contactId];
        if (c) {
          const resp = computeSubjectResponse(state, c, { alignment: 12 });
          c.lastInteractYear = state.year;
          if (resp.decision === 'accept') {
            c.relation = clamp(round1((c.relation || 20) + 4), 0, 100);
            addChannels(state, ['conversation', 'correspondence']);
            outcomes.push(`${c.label}热情留茶长谈，不仅分享了近来街面行情，还答应遇有合适门路一定先捎信告诉你。`);
          } else if (resp.decision === 'conditional') {
            c.relation = clamp(round1((c.relation || 20) + 2), 0, 100);
            outcomes.push(`${c.label}忙于「${c.agenda || '自家生计'}」，客气聊了片刻近况，也坦率点明「${c.boundary || '公私分明'}」，礼数周全而不越界。`);
          } else {
            outcomes.push(`${c.label}眼下自顾不暇，婉拒了你的进一步托付，重申「${c.boundary || '不替旁人担未知风险'}」，你识趣告辞。`);
          }
        }
      }

      // 常规动作挂载子系统
      const outLenBefore = outcomes.length;
      if (action.livelihoodAction) {
        const empOut = resolveEmployment(C, state, action.id, 'action');
        if (empOut) outcomes.push(empOut);
      }
      if (action.careerAction) {
        const workRec = recordAnnualCareerWork(C, state, action.id);
        if (workRec) outcomes.push(workRec.text);
      }
      if (action.publicEffect) {
        const pubOut = applyPublicEffect(C, state, action.publicEffect, `action:${action.id}`);
        if (pubOut) outcomes.push(pubOut);
      }
      // 关联推进个人企划进度
      const projOuts = advanceMatchingProjects(C, state, action);
      projOuts.forEach((p) => outcomes.push(p));

      // 保底为每一项常规静态行动生成清晰回响（避免选了一堆常规项过完季后不知道干了啥）
      if (!action._handler && outcomes.length === outLenBefore) {
        const gainStr = preview.gains.length ? `，${preview.gains.join('、')}有所长进` : '';
        const riskStr = preview.risks.length ? `（消耗些许${preview.risks.join('、')}）` : '';
        const noteSnippet = action.note ? `：${String(action.note).replace(/[。；]$/, '')}` : '';
        outcomes.push(`【${action.name}】${noteSnippet ? noteSnippet.slice(1) : '照计划踏实办妥'}${gainStr}${riskStr}。`);
      }

      // v4.0 行动灵感暴击 / 意外之喜（受天生禀赋加成，消除“点按钮一成不变”的枯燥感！）
      if (state.age >= 12 && spiritCost > 0 && !action._critChecked) {
        let critChance = 0.14;
        let matchedTalentName = '';
        const actText = `${action.id || ''} ${action.name || ''} ${action._handler || ''}`;
        (state.talents || []).forEach((tid) => {
          const t = TALENTS_BY_ID[tid];
          if (!t) return;
          const tags = t.actionTags || [];
          const hit = tags.includes('all')
            || (tags.includes('write') && /write|报|文|诗|字|稿/.test(actText))
            || (tags.includes('read') && /read|书|报|校|学|字/.test(actText))
            || (tags.includes('art') && /paint|opera|music|画|戏|艺|曲/.test(actText))
            || (tags.includes('craft') && /craft|工|艺|匠|修|机/.test(actText))
            || (tags.includes('trade') && /trade|market|商|市|集|卖|账/.test(actText))
            || (tags.includes('martial') && /martial|武|练|军|兵/.test(actText))
            || (tags.includes('social') && /social|friend|邻|友|访|聚/.test(actText))
            || (tags.includes('medical') && /med|药|医|诊/.test(actText));
          if (hit) {
            critChance += Number(t.critChanceBonus || 0.10);
            if (!matchedTalentName) matchedTalentName = t.name;
          }
        });
        if (random(state) < Math.min(0.36, critChance)) {
          const adultScale = state.age >= 15 ? 1 : 0;
          const talentPrefix = matchedTalentName ? `「${matchedTalentName}」灵感迸发！` : '✨ 意外之喜！';
          if (/write|报|文|诗|稿/.test(actText)) {
            applyDelta(C, state, { fame: 2, knowledge: adultScale ? 1 : 0 }, 1, { realisticCurve: true });
            applyEconomyDelta(state, { cash: 1.2 }, { kind: 'crit', title: '佳作获赏额外润笔' });
            outcomes.push(`${talentPrefix}这回落笔如有神助，文句被行家传抄称绝，额外赚得润笔 +1.2、声望 +2！`);
          } else if (/paint|opera|music|画|戏|曲/.test(actText)) {
            applyDelta(C, state, { fame: 2, craft: adultScale ? 1 : 0 }, 1, { realisticCurve: true });
            applyEconomyDelta(state, { cash: 1.4 }, { kind: 'crit', title: '艺韵满堂彩赏银' });
            outcomes.push(`${talentPrefix}一出手便惊艳满座，行家连声叫好当场掏出赏金 +1.4、声望 +2！`);
          } else if (/trade|market|商|集|卖|账|工|厂|活/.test(actText) || action.careerAction) {
            applyEconomyDelta(state, { cash: 1.5 }, { kind: 'crit', title: '手脚利落额外奖赏' });
            applyDelta(C, state, { fame: 1, position: adultScale ? 1 : 0 }, 1, { realisticCurve: true });
            outcomes.push(`${talentPrefix}这趟活计干得又快又漂亮，管事与主顾大赞破格多给赏钱 +1.5！`);
          } else if (/read|书|校|学|字/.test(actText)) {
            applyDelta(C, state, { mind: 1, fame: 1, knowledge: adultScale ? 1 : 0 }, 1, { realisticCurve: true });
            outcomes.push(`${talentPrefix}掩卷沉思间忽然豁然开朗，多年滞涩之处一朝贯通！`);
          } else {
            applyDelta(C, state, { relation: 2, fame: 1 }, 1, { realisticCurve: true });
            outcomes.push(`${talentPrefix}举止得体、遇事热肠，意外赢得旁人高看一眼，人情与口碑双双看涨！`);
          }
        }
      }
    }
  });

  // 合并同名重复行动标签（如：买报与读报 ×3），方便顶部清单一眼看清
  const tagMap = new Map();
  const tagOrder = [];
  const townVisited = (state.townState?.visitedThisSeason || []).map((v) => v.label);
  const allPerformed = [...townVisited, ...performed];
  allPerformed.forEach((name) => {
    if (!tagMap.has(name)) tagOrder.push(name);
    tagMap.set(name, (tagMap.get(name) || 0) + 1);
  });
  const actionTags = tagOrder.map((name) => (tagMap.get(name) > 1 ? `${name} ×${tagMap.get(name)}` : name));

  // 纯精力预算结算：直接扣减正耗神、叠加至多 1 次休养回神；余神 <= 2 真实透支伤身
  ts.recoveryUsedThisTurn = recoveryUsed;
  state.spirit = clamp(state.spirit - positiveSpent + recoveryGain, 0, state.spiritMax);
  if (!isSeasonal && state.spirit <= 2) {
    applyDelta(C, state, { health: -2 });
    addLog(state, '这一年日程排得太满，精神见底透支过甚，身子骨受了暗损。', 'bad', 'action');
  } else if (isSeasonal && state.spirit <= 2) {
    applyDelta(C, state, { health: -1 });
    addLog(state, '这一季连日奔忙精神透支见底，身子骨隐隐吃紧。', 'bad', 'action');
  }

  const periodWord = isSeasonal ? '本季' : '本年';
  if (performed.length) addLog(state, `${periodWord}安排：${actionTags.join('、')}。`, '', 'action');
  else if (!townVisited.length) addLog(state, `${periodWord}未额外折腾，留出充沛精神安稳度日。`, '', 'action');

  state.actionHistory.push({ year: state.year, season: state.season || 0, actionIds: chosenIds });
  const prevTownOutcomes = (state.lastActionFeedback?.year === state.year && state.lastActionFeedback?.season === state.season)
    ? (state.lastActionFeedback.outcomes || [])
    : [];
  state.lastActionFeedback = {
    year: state.year,
    season: state.season || 0,
    timeMode: state.timeMode || 'annual',
    actions: allPerformed,
    actionTags,
    gains: effects.gains,
    risks: effects.risks,
    affectedPeople: effects.affectedPeople,
    channels: effects.channels,
    spirit: positiveSpent,
    outcomes: [...prevTownOutcomes, ...outcomes],
    changes: [],
  };
}
