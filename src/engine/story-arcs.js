// 多幕连续羁绊剧情线引擎（6 大 4 幕剧目，支持跨数十年状态记忆、前情提要、动态卡司与终局传记织入）
import { clamp, round1, has, addUnique, random, stableIndex, applyDelta, addChannels, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';
import { describeEffects } from './actions.js';
import { ensureHistoryParticipation, recruitLegendContact } from './history-waves.js';
import { recordCreation } from './creations.js';

export function ensureStoryArcs(state) {
  if (!state.storyArcs || typeof state.storyArcs !== 'object') {
    state.storyArcs = {
      active: null, // 当前弹窗中的待决幕
      progress: {}, // { [arcId]: { id, title, category, actIndex, cast, flags, recaps, startedYear, lastActYear, completed } }
      completedIds: [],
      lastStepCounter: 0,
      lastFiredStep: -99,
      lastOutcome: null,
    };
  }
  const sa = state.storyArcs;
  if (!sa.progress || typeof sa.progress !== 'object') sa.progress = {};
  if (!Array.isArray(sa.completedIds)) sa.completedIds = [];
  if (!Number.isFinite(sa.lastStepCounter)) sa.lastStepCounter = 0;
  if (!Number.isFinite(sa.lastFiredStep)) sa.lastFiredStep = -99;
  if (sa.active === undefined) sa.active = null;
  if (sa.lastOutcome === undefined) sa.lastOutcome = null;
  return sa;
}

function evalOptionAvailability(state, opt) {
  const h = state.economyLedger?.holdings || {};
  if (opt.minCash != null && (h.cash || 0) < opt.minCash) {
    return { ok: false, reason: `需要现钞至少 ${opt.minCash}（当前 ${h.cash || 0}）。` };
  }
  if (opt.minGrain != null && (h.grain || 0) < opt.minGrain) {
    return { ok: false, reason: `需要存粮至少 ${opt.minGrain}（当前 ${h.grain || 0}）。` };
  }
  if (opt.minGold != null && (h.goldOrFx || 0) < opt.minGold) {
    return { ok: false, reason: `需要金银外币至少 ${opt.minGold}（当前 ${h.goldOrFx || 0}）。` };
  }
  return { ok: true, reason: '' };
}

function resolveField(val, state, prog) {
  return typeof val === 'function' ? val(state, prog) : val;
}

function presentStoryArcAct(C, state, def, prog, actDef, resumeFinishYear) {
  const rawOpts = Array.isArray(actDef.options) ? actDef.options : [];
  const options = rawOpts.map((opt) => {
    const av = evalOptionAvailability(state, opt);
    const econ = resolveField(opt.economyDelta, state, prog);
    const effSample = Object.assign({}, opt, { economyDelta: econ });
    return {
      id: opt.id,
      label: String(resolveField(opt.label, state, prog) || ''),
      hint: String(resolveField(opt.hint, state, prog) || ''),
      enabled: av.ok,
      disabledReason: av.reason,
      effects: describeEffects(C, state, effSample),
    };
  });
  // 保底确保绝不死锁
  if (options.length && !options.some((o) => o.enabled)) {
    options[options.length - 1].enabled = true;
    options[options.length - 1].disabledReason = '';
  }

  return {
    arcId: def.id,
    arcTitle: def.title,
    category: def.category,
    actId: actDef.id,
    actNumber: prog.actIndex + 1,
    totalActs: def.acts.length,
    actTitle: String(resolveField(actDef.title, state, prog) || ''),
    prompt: String(resolveField(actDef.prompt, state, prog) || ''),
    recaps: (prog.recaps || []).slice(-2),
    cast: prog.cast || {},
    year: state.year,
    season: state.season || 0,
    resumeFinishYear: Boolean(resumeFinishYear),
    options,
  };
}

function actReadyForState(state, prog, actDef) {
  if (!actDef) return false;
  if (actDef.minAge != null && state.age < actDef.minAge) return false;
  if (actDef.maxAge != null && state.age > actDef.maxAge) return false;
  if (actDef.minYear != null && state.year < actDef.minYear) return false;
  if (actDef.maxYear != null && state.year > actDef.maxYear) return false;
  if (typeof actDef.condition === 'function' && !actDef.condition(state, prog)) return false;
  const minGap = Number(actDef.minGapYears || 0);
  if (prog && prog.lastActYear != null && (state.year - prog.lastActYear) < minGap) return false;
  return true;
}

// 检查并触发一条连续剧情线（优先推进已开启的剧目下一幕；若当前出身具备专属 family-saga 则首格必开；随后搭配性别/时代长线与 1953+ 后半生剧目）
export function checkAndTriggerStoryArc(C, state, opts = {}) {
  const sa = ensureStoryArcs(state);
  if (state.over || state.activeCrisis || state.pendingDecision || state.activeEncounter || sa.active) return null;
  if (state.age < 14) return null;

  const pack = C.storyArcsPack || [];
  if (!pack.length) return null;

  sa.lastStepCounter += 1;

  // 强制触发指定剧目（用于单元测试/核验）
  if (opts.forceArcId) {
    const def = pack.find((a) => a.id === opts.forceArcId);
    if (!def) return null;
    let prog = sa.progress[def.id];
    if (!prog) {
      prog = {
        id: def.id,
        title: def.title,
        category: def.category,
        actIndex: 0,
        cast: typeof def.initCast === 'function' ? def.initCast(state) : {},
        flags: {},
        recaps: [],
        startedYear: state.year,
        lastActYear: null,
        completed: false,
      };
      sa.progress[def.id] = prog;
    }
    if (prog.completed || prog.actIndex >= def.acts.length) return null;
    const actDef = def.acts[prog.actIndex];
    const presented = presentStoryArcAct(C, state, def, prog, actDef, opts.resumeFinishYear);
    sa.active = presented;
    sa.lastFiredStep = sa.lastStepCounter;
    addLog(state, `【长线羁绊·${def.title}】${presented.actTitle}`, 'choice', 'story-arc');
    return presented;
  }

  // 节奏冷却：两幕之间至少间隔 3 个四季步（或按年模式 2 年），既紧凑又有呼吸感
  const cooldown = state.timeMode === 'seasonal' ? 3 : 2;
  if (!opts.force && (sa.lastStepCounter - sa.lastFiredStep) < cooldown) return null;

  // 1. 优先推进已经开启、未完结且已到下一幕时间窗的剧目
  const ongoing = Object.values(sa.progress).filter((p) => !p.completed);
  for (const prog of ongoing) {
    const def = pack.find((a) => a.id === prog.id);
    if (!def) continue;
    const actDef = def.acts[prog.actIndex];
    if (!actReadyForState(state, prog, actDef)) continue;
    // 到达窗口后有较高触发率（或距上限只剩 <= 2 年时必发，保证绝不烂尾）
    const nearDeadline = (actDef.maxAge != null && state.age >= actDef.maxAge - 2)
      || (actDef.maxYear != null && state.year >= actDef.maxYear - 2);
    const chance = opts.force || nearDeadline ? 1.0 : (state.timeMode === 'seasonal' ? 0.45 : 0.68);
    if (random(state) < chance) {
      const presented = presentStoryArcAct(C, state, def, prog, actDef, opts.resumeFinishYear);
      sa.active = presented;
      sa.lastFiredStep = sa.lastStepCounter;
      addLog(state, `【长线羁绊·${def.title}】${presented.actTitle}`, 'choice', 'story-arc');
      return presented;
    }
  }

  // 2. 开启新剧目：每局最多 2 条普通民国剧目（含必开本家列传） + 最多 2 条独立「传奇封神」5 幕史诗线 + 1 条 1950+ 新天地剧目
  const pre49Started = Object.values(sa.progress).filter((p) => p.category !== 'post1949' && p.category !== 'legend-saga').length;
  const legendStarted = Object.values(sa.progress).filter((p) => p.category === 'legend-saga').length;
  const unlockedLegends = state.historyParticipation?.unlockedLegends || [];
  const candidates = pack.filter((def) => {
    if (sa.progress[def.id]) return false;
    if (def.category === 'legend-saga' && legendStarted >= 2) return false;
    if (def.category !== 'post1949' && def.category !== 'legend-saga' && pre49Started >= 2) return false;
    if (Array.isArray(def.families) && def.families.length && !def.families.includes(state.familyKey)) return false;
    if (def.gender && def.gender !== state.identity?.gender) return false;
    if (typeof def.startCondition === 'function' && !def.startCondition(state)) return false;
    return actReadyForState(state, null, def.acts[0]);
  });

  if (!candidates.length) return null;

  // 优先级：1. 本家专属 family-saga（必开保底） -> 2. 玩家通过历史浪潮主动解锁的 legend-saga -> 3. 1953+ post1949 -> 4. 其余 legend-saga / 性别 / 经典线
  const familySagaCand = candidates.find((d) => d.category === 'family-saga');
  const unlockedLegendCand = candidates.find((d) => d.category === 'legend-saga' && unlockedLegends.includes(d.id));
  const anyLegendCand = candidates.find((d) => d.category === 'legend-saga');
  const post49Cand = candidates.find((d) => d.category === 'post1949');
  const genderSagaCand = candidates.find((d) => d.category === 'gender-saga');

  let chosenDef = null;
  let startChance = state.timeMode === 'seasonal' ? 0.30 : 0.52;
  if (familySagaCand) {
    chosenDef = familySagaCand;
    const act0 = familySagaCand.acts[0];
    const nearDeadline = (act0.maxAge != null && state.age >= act0.maxAge - 2)
      || (act0.maxYear != null && state.year >= act0.maxYear - 2);
    startChance = nearDeadline ? 1.0 : (state.timeMode === 'seasonal' ? 0.62 : 0.88);
  } else if (unlockedLegendCand) {
    chosenDef = unlockedLegendCand;
    startChance = state.timeMode === 'seasonal' ? 0.58 : 0.82;
  } else if (post49Cand) {
    chosenDef = post49Cand;
    startChance = 0.50;
  } else if (anyLegendCand && random(state) < 0.45) {
    chosenDef = anyLegendCand;
    startChance = state.timeMode === 'seasonal' ? 0.36 : 0.58;
  } else if (genderSagaCand && random(state) < 0.58) {
    chosenDef = genderSagaCand;
    startChance = state.timeMode === 'seasonal' ? 0.34 : 0.58;
  } else {
    chosenDef = candidates[stableIndex(`${state.seed}:arc:${state.year}:${pre49Started}:${legendStarted}`, candidates.length)];
  }
  if (opts.force) startChance = 1.0;
  if (random(state) >= startChance) return null;
  const prog = {
    id: chosenDef.id,
    title: chosenDef.title,
    category: chosenDef.category,
    actIndex: 0,
    cast: typeof chosenDef.initCast === 'function' ? chosenDef.initCast(state) : {},
    flags: {},
    recaps: [],
    startedYear: state.year,
    lastActYear: null,
    completed: false,
  };
  sa.progress[chosenDef.id] = prog;
  const presented = presentStoryArcAct(C, state, chosenDef, prog, chosenDef.acts[0], opts.resumeFinishYear);
  sa.active = presented;
  sa.lastFiredStep = sa.lastStepCounter;
  addLog(state, `【长线羁绊·${chosenDef.title}】${presented.actTitle}`, 'choice', 'story-arc');
  return presented;
}

export function resolveStoryArcStep(C, state, optionId, onCompleteYearCallback = null) {
  const sa = ensureStoryArcs(state);
  const active = sa.active;
  if (!active) throw new Error('当前没有待定夺的连续剧情幕');
  const def = (C.storyArcsPack || []).find((a) => a.id === active.arcId);
  const prog = sa.progress[active.arcId];
  if (!def || !prog) throw new Error(`Unknown story arc: ${active.arcId}`);

  const actDef = def.acts[prog.actIndex];
  const opt = (actDef?.options || []).find((o) => o.id === optionId);
  if (!opt) throw new Error(`Unknown story arc option ${optionId} for ${active.arcId}:${active.actId}`);

  const presentedOpt = active.options?.find((o) => o.id === optionId);
  if (presentedOpt && !presentedOpt.enabled) {
    throw new Error(`Story arc option ${optionId} unavailable: ${presentedOpt.disabledReason}`);
  }

  applyDelta(C, state, resolveField(opt.delta, state, prog));
  applyEconomyDelta(state, resolveField(opt.economyDelta, state, prog));
  addChannels(state, opt.channels);
  if (opt.setFlags) Object.assign(prog.flags, opt.setFlags);
  if (opt.recruitContactId) recruitLegendContact(state, opt.recruitContactId);
  if (opt.grantMilitaryRank) {
    const hp = ensureHistoryParticipation(state);
    hp.militaryRank = opt.grantMilitaryRank;
  }
  if (opt.grantTitle) {
    ensureHistoryParticipation(state);
    addUnique(state.legendTitles, opt.grantTitle);
  }
  if (opt.grantCreation) {
    recordCreation(state, opt.grantCreation);
  }

  let outcomeText = String(resolveField(opt.outcome, state, prog) || '');
  if (typeof opt.onResolve === 'function') {
    const extra = opt.onResolve(C, state, prog);
    if (extra) outcomeText = outcomeText ? `${outcomeText} ${extra}` : extra;
  }

  const recapLine = String(resolveField(opt.recap, state, prog) || '');
  if (recapLine) prog.recaps.push(`${state.year} 年：${recapLine}`);

  const factText = resolveField(opt.fact, state, prog);
  if (factText) {
    addFact(state, {
      id: `arc:${def.id}:${actDef.id}:${state.year}`,
      kind: 'story-arc',
      text: String(factText),
      source: `arc:${def.id}`,
      ending: Boolean(opt.endingFact),
    });
  }

  const choiceLabel = String(resolveField(opt.label, state, prog) || '');
  prog.lastActYear = state.year;
  prog.actIndex += 1;
  if (prog.actIndex >= def.acts.length) {
    prog.completed = true;
    prog.completedYear = state.year;
    addUnique(sa.completedIds, def.id);
    state._turnHighlight = { type: 'story-arc-complete', title: def.title };
  }

  const badgePrefix = def.category === 'legend-saga'
    ? '传奇史诗'
    : (def.category === 'family-saga' ? '家族列传' : (def.category === 'gender-saga' ? '身世行路' : '长线羁绊'));
  sa.lastOutcome = {
    tier: 'arc',
    badge: prog.completed ? `${badgePrefix}终章 · ${def.title}` : `${badgePrefix} · ${def.title}（第 ${active.actNumber}/${active.totalActs} 幕）`,
    title: active.actTitle,
    choiceLabel,
    outcome: outcomeText,
    year: state.year,
    season: state.season || 0,
  };
  // 复用顶部结果横幅展示本幕回响，让玩家立即可见反馈
  state.lastEncounterOutcome = sa.lastOutcome;

  addLog(state, `【${def.title}·${active.actTitle}】${choiceLabel}——${outcomeText}`, prog.completed ? 'good' : 'choice', 'story-arc');

  const resumeYear = active.resumeFinishYear;
  sa.active = null;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);

  if (resumeYear && typeof onCompleteYearCallback === 'function' && !state.pendingDecision && !state.activeCrisis && !state.activeEncounter && !state.over) {
    onCompleteYearCallback();
  }
  return { outcome: outcomeText, completed: prog.completed, state };
}
