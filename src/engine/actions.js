// 年度行动可用性、5 分类 8–14 项动态精选算法、定性预览与年度行动结算
import { clone, clamp, round1, has, addUnique, applyDelta, applySubjectEffects, applyContactEffects, addChannels, addLog, subjectIsDead } from './utils.js';
import { ensureEconomyLedger, convertHolding, applyEconomyDelta } from './economy.js';
import { ensureEmployment, effectiveWorkStatus, resolveEmployment, recordAnnualCareerWork, eligibleCareerTransitions, submitCareerApplication } from './career.js';
import { ensurePublicLife, applyPublicEffect, publicConditionResult } from './public-life.js';
import { activeProjects, advanceMatchingProjects, availableProjectTemplates, startProject } from './projects.js';
import { computeSubjectResponse } from './relationships.js';
import { ensureTownState } from './town.js';

export function effectiveActionSpirit(state, rawSpirit) {
  const n = Number(rawSpirit || 0);
  if (state?.timeMode !== 'seasonal') return n;
  if (n > 0) return Math.max(1, Math.round(n * 0.7));
  if (n < 0) return Math.min(-1, Math.round(n * 0.7));
  return 0;
}

export function nextSpiritRecoveryOf(C, state) {
  if (state?.timeMode === 'seasonal') {
    return (state.season || 0) >= 3 ? 5 : 4;
  }
  return C?.yearlySpiritRecovery || 6;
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

export function classifyAction(action) {
  if (action.category) return action.category;
  if (action.urgentAction) return 'urgent';
  if (action.projectId || action.projectKind || action.publicEffect || action.id === 'start-project') return 'project';
  if (action.careerAction || action.livelihoodAction || action.economyAction || action.transitionId) return 'livelihood';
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
  if (copy.livelihoodAction && state.year >= 1950 && state.post1949Choice) {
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

  // 1. 急务：生病求医
  if (state.lived?.health?.current?.status === 'active') {
    dynamic.push({
      id: 'dyn-urgent-treat',
      name: `请大夫诊治「${state.lived.health.current.condition}」`,
      category: 'urgent',
      spirit: 2,
      urgentAction: true,
      delta: { health: 8, mind: 2 },
      economyDelta: { cash: -1.4 },
      note: '趁病势未深及早抓药休养，花一笔药钱免得拖成常年旧疾。',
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

  // 6. 主动结交或照看当年在世具名亲友（修复旧三家硬编码 Bug，适用全部 18 家庭！）
  if (state.age >= 10) {
    const aliveContacts = Object.values(state.contacts || {}).filter((c) => c.status !== 'deceased');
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
  if (action.livelihoodAction && ensureEmployment(state).status === 'retired') {
    return { ok: false, hidden: true, reason: '已办妥晚年交接，不再重返固定全职。' };
  }
  if (action.id === 'seek-treatment') {
    if (state.lived?.health?.current?.status === 'active') return { ok: false, hidden: true, reason: '已有对应病症急诊安排' };
    if (state.res.health >= 58) return { ok: false, hidden: true, reason: '眼下身子骨尚康健，无须破费抓药' };
  }
  if (action.id === 'learn-characters' && state.age > 14) {
    return { ok: false, hidden: true, reason: '年长后已转入夜校读书与看报' };
  }
  if (action.minYear != null && state.year < action.minYear) return { ok: false, hidden: true, reason: `需到 ${action.minYear} 年后方出现。` };
  if (action.maxYear != null && state.year > action.maxYear) return { ok: false, hidden: true, reason: `仅适用于 ${action.maxYear} 年前。` };
  if (action.minAge != null && state.age < action.minAge) return { ok: false, hidden: action.minAge - state.age > 3, reason: `需年满 ${action.minAge} 岁（当前 ${state.age} 岁）。` };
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
    if (recentIds.has(a.id)) s -= 4;
    return s;
  };

  const quotas = { urgent: 3, livelihood: 4, people: 3, growth: 3, project: 2 };
  const buckets = { urgent: [], livelihood: [], people: [], growth: [], project: [] };
  enabled.sort((a, b) => scoreAction(b) - scoreAction(a)).forEach((a) => {
    const cat = buckets[a.category] ? a.category : 'growth';
    if (buckets[cat].length < quotas[cat]) buckets[cat].push(a);
  });

  const picked = [
    ...buckets.urgent,
    ...buckets.livelihood,
    ...buckets.people,
    ...buckets.growth,
    ...buckets.project,
  ];
  const pickedIds = new Set(picked.map((a) => a.id));

  // 保底包含“休息”动作且总数维持在 8–14 区间内
  const restAction = enabled.find((a) => a.id === 'rest');
  if (restAction && !pickedIds.has(restAction.id)) {
    picked.push(restAction);
    pickedIds.add(restAction.id);
  }
  for (const a of enabled) {
    if (picked.length >= 12) break;
    if (!pickedIds.has(a.id)) {
      picked.push(a);
      pickedIds.add(a.id);
    }
  }

  const trimmed = picked.slice(0, 14);
  if (options.includeLockedPreview) {
    return {
      actions: trimmed,
      locked: disabled.slice(0, 2),
      totalEnabled: enabled.length,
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
  const seasonalDeltaFactor = isSeasonal ? 0.46 : 1.0;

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
        applyDelta(C, state, nonMoneyDelta, scale);
        // 四季模式下金钱收益严格按 1/4 季度比例缩放，防止 52 个四季年把行动零钱放大成无上限现金洪流
        applyDelta(C, state, { money: action.delta.money }, (1 / (1 + times * 0.35)) * 0.25);
      } else {
        applyDelta(C, state, action.delta, scale);
      }
      if (action.economyDelta) {
        const econScale = (isSeasonal ? 0.35 : 1.0) * (1 / (1 + times * 0.35));
        const scaledEcon = {};
        Object.keys(action.economyDelta).forEach((k) => {
          const val = Number(action.economyDelta[k] || 0);
          scaledEcon[k] = val > 0 ? round1(val * econScale) : val;
        });
        applyEconomyDelta(state, scaledEcon);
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
        const cur = state.lived.health.current;
        cur.status = 'treated';
        cur.result = `${state.year} 年及时延医服药，${cur.condition}得以控制，但仍需几月避劳。`;
        state.lived.health.treatedCount = (state.lived.health.treatedCount || 0) + 1;
        state.lived.health.history.push({ type: 'treatment', year: state.year, condition: cur.condition, text: cur.result });
        state.lived.health.current = null;
        outcomes.push(cur.result);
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
    }
  });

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
  const townVisited = (state.townState?.visitedThisSeason || []).map((v) => v.label);
  const allPerformed = [...townVisited, ...performed];
  if (performed.length) addLog(state, `${periodWord}安排：${performed.join('、')}。`, '', 'action');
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
    gains: effects.gains,
    risks: effects.risks,
    affectedPeople: effects.affectedPeople,
    channels: effects.channels,
    spirit: positiveSpent,
    outcomes: [...prevTownOutcomes, ...outcomes],
  };
}
