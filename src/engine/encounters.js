// 突发波澜（twist）、熟人主动叩门（knock）、罕见写实奇迹（miracle）与跨年延迟因果回响引擎
import { clamp, round1, has, addUnique, random, stableIndex, applyDelta, applyContactEffects, addChannels, addFact, addLog, syncMoneyFromLedger, isContactMet } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';
import { describeEffects } from './actions.js';

export const ENCOUNTER_TIER_META = {
  twist: { badge: '突发 · 市井波澜', css: 'twist' },
  knock: { badge: '叩门 · 故人来访', css: 'knock' },
  miracle: { badge: '奇遇 · 难逢之机', css: 'miracle' },
};

export function ensureEncounterFields(state) {
  if (state.activeEncounter === undefined) state.activeEncounter = null;
  if (!Array.isArray(state.firedEncounters)) state.firedEncounters = [];
  if (!Number.isFinite(state.miraclesCount)) state.miraclesCount = 0;
  if (!Number.isFinite(state.encounterStepCounter)) state.encounterStepCounter = 0;
  if (!Number.isFinite(state.lastEncounterStep)) state.lastEncounterStep = -99;
  if (!Number.isFinite(state.lastMiracleStep)) state.lastMiracleStep = -99;
  if (!Array.isArray(state.delayedPayoffs)) state.delayedPayoffs = [];
  if (state.lastEncounterOutcome === undefined) state.lastEncounterOutcome = null;
}

export function processDelayedPayoffs(C, state) {
  ensureEncounterFields(state);
  if (!state.delayedPayoffs.length) return null;
  const idx = state.delayedPayoffs.findIndex((p) => state.year >= p.dueYear);
  if (idx < 0) return null;

  const [payoff] = state.delayedPayoffs.splice(idx, 1);
  if (payoff.delta) applyDelta(C, state, payoff.delta);
  if (payoff.economyDelta) applyEconomyDelta(state, payoff.economyDelta);
  if (payoff.contactId && state.contacts?.[payoff.contactId]) {
    const c = state.contacts[payoff.contactId];
    if (c.status !== 'deceased') {
      c.relation = clamp(round1((c.relation || 25) + Number(payoff.contactRelationDelta || 6)), 0, 100);
      c.lastInteractYear = state.year;
    }
  }
  if (payoff.channels) addChannels(state, payoff.channels);
  if (payoff.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, payoff.credentialGrant);
  }
  if (payoff.fact) {
    addFact(state, {
      id: `payoff:${payoff.id}:${state.year}`,
      kind: 'life',
      text: payoff.fact,
      source: 'delayed-payoff',
      ending: Boolean(payoff.endingFact),
    });
  }

  state.lastEncounterOutcome = {
    tier: 'payoff',
    badge: '旧日因果 · 多年回响',
    title: payoff.title,
    choiceLabel: payoff.fromTitle ? `源自当年「${payoff.fromTitle}」` : '旧事回音',
    outcome: payoff.text,
    year: state.year,
    season: state.season || 0,
  };
  state._turnHighlight = { type: 'payoff', title: payoff.title };
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  addLog(state, `【旧日回响·${payoff.title}】${payoff.text}`, payoff.tone || 'good', 'encounter');
  return payoff;
}

function pickLivingContact(state, seedKey, preferredIds = null) {
  const living = Object.values(state.contacts || {}).filter((c) => isContactMet(state, c));
  if (!living.length) return null;
  if (Array.isArray(preferredIds) && preferredIds.length) {
    const preferred = living.filter((c) => preferredIds.includes(c.id));
    if (preferred.length) return preferred[stableIndex(`${state.seed}:${state.year}:${seedKey}:pref`, preferred.length)];
  }
  return living[stableIndex(`${state.seed}:${state.year}:${seedKey}`, living.length)];
}

function isTailoredEncounter(def) {
  return Boolean(
    (Array.isArray(def?.families) && def.families.length)
    || def?.gender
    || (Array.isArray(def?.domains) && def.domains.length)
    || (Array.isArray(def?.routes) && def.routes.length)
  );
}

function evaluateEncounterOption(state, opt) {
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
  if (opt.minAttr) {
    for (const [k, v] of Object.entries(opt.minAttr)) {
      if ((state.attrs?.[k] || 0) < v) {
        const names = { body: '体魄', knowledge: '学识', craft: '手艺', mind: '心智', network: '人脉', fame: '声望' };
        return { ok: false, reason: `需要${names[k] || k}达到 ${v}（当前 ${Math.round(state.attrs?.[k] || 0)}）。` };
      }
    }
  }
  return { ok: true, reason: '' };
}

function presentEncounter(C, state, def, contact) {
  const ctx = { contact, place: state.post1949?.place || state.identity.place };
  const title = typeof def.title === 'function' ? def.title(state, ctx) : def.title;
  const prompt = typeof def.prompt === 'function' ? def.prompt(state, ctx) : def.prompt;
  const rawOpts = typeof def.options === 'function' ? def.options(state, ctx) : (def.options || []);
  const options = rawOpts.map((opt) => {
    const av = evaluateEncounterOption(state, opt);
    return {
      id: opt.id,
      label: typeof opt.label === 'function' ? opt.label(state, ctx) : opt.label,
      hint: typeof opt.hint === 'function' ? opt.hint(state, ctx) : (opt.hint || ''),
      enabled: av.ok,
      disabledReason: av.reason,
      effects: describeEffects(C, state, opt),
    };
  });
  // 保底确保任何遭遇至少有 1 个可选方案，绝不死锁
  if (options.length && !options.some((o) => o.enabled)) {
    options[options.length - 1].enabled = true;
    options[options.length - 1].disabledReason = '';
  }

  const meta = ENCOUNTER_TIER_META[def.tier] || ENCOUNTER_TIER_META.twist;
  return {
    id: def.id,
    tier: def.tier,
    badge: def.badge || meta.badge,
    title,
    prompt,
    year: state.year,
    season: state.season || 0,
    contactId: contact?.id || null,
    contactLabel: contact?.label || null,
    contactRole: contact?.role || null,
    options,
  };
}

function matchesEncounterDef(state, def) {
  if (!def || !def.id) return false;
  if (!def.repeatable && has(state.firedEncounters, def.id)) return false;
  if (def.minAge != null && state.age < def.minAge) return false;
  if (def.maxAge != null && state.age > def.maxAge) return false;
  if (def.minYear != null && state.year < def.minYear) return false;
  if (def.maxYear != null && state.year > def.maxYear) return false;
  if (def.post1949Only && state.year < 1950) return false;
  if (def.pre1949Only && state.year >= 1950) return false;
  if (def.excludeMainlandPlanned && state.year >= 1956 && state.year <= 1979 && (!state.post1949Choice || state.post1949Choice === 'mainland')) return false;
  if (Array.isArray(def.families) && def.families.length && !def.families.includes(state.familyKey)) return false;
  if (def.gender && def.gender !== state.identity?.gender) return false;
  if (Array.isArray(def.domains) && def.domains.length && !def.domains.includes(state.routeDomainKey)) return false;
  if (Array.isArray(def.routes) && def.routes.length && !def.routes.includes(state.routeKey)) return false;
  if (def.tier === 'knock') {
    const living = Object.values(state.contacts || {}).filter((c) => isContactMet(state, c));
    if (!living.length) return false;
    if (def.requirePreferredContact && Array.isArray(def.preferredContactIds) && def.preferredContactIds.length) {
      if (!living.some((c) => def.preferredContactIds.includes(c.id))) return false;
    }
  }
  if (typeof def.condition === 'function' && !def.condition(state)) return false;
  return true;
}

export function checkAndTriggerEncounter(C, state, opts = {}) {
  ensureEncounterFields(state);
  if (state.over || state.activeCrisis || state.pendingDecision || state.activeEncounter || state.storyArcs?.active || state.historyParticipation?.activeWave) return null;
  if (state.age < 6) return null;

  state.encounterStepCounter += 1;

  // 优先结算到期的跨年延迟因果回响（不与新随机遭遇撞在同一回合）
  const payoff = processDelayedPayoffs(C, state);
  if (payoff) return null;

  const pack = C.encountersPack || [];
  if (!pack.length) return null;

  const cooldown = state.timeMode === 'seasonal' ? 2 : 1;
  const stepsSinceLast = state.encounterStepCounter - state.lastEncounterStep;
  if (!opts.force && stepsSinceLast < cooldown) return null;

  // 1. 先检查罕见写实奇迹（每局硬上限 3 次，且两场奇迹间隔至少 16 步；高危重病/1980s跨海寻亲等特定条件加权）
  if (opts.forceId) {
    const forcedDef = pack.find((d) => d.id === opts.forceId);
    if (forcedDef) {
      const contact = (forcedDef.tier === 'knock' || forcedDef.usesContact) ? pickLivingContact(state, forcedDef.id, forcedDef.preferredContactIds) : null;
      const enc = presentEncounter(C, state, forcedDef, contact);
      enc.resumeFinishYear = Boolean(opts.resumeFinishYear);
      state.activeEncounter = enc;
      state.lastEncounterStep = state.encounterStepCounter;
      if (forcedDef.tier === 'miracle') {
        state.miraclesCount += 1;
        state.lastMiracleStep = state.encounterStepCounter;
      }
      addLog(state, `【${enc.badge}】${enc.title}`, forcedDef.tier === 'miracle' ? 'good' : 'choice', 'encounter');
      return enc;
    }
  }

  const miracleSpacingOk = opts.force || (state.encounterStepCounter - state.lastMiracleStep) >= 16;
  if ((!opts.forceTier || opts.forceTier === 'miracle') && miracleSpacingOk && state.miraclesCount < 3 && state.age >= 9) {
    const miracles = pack.filter((d) => d.tier === 'miracle' && matchesEncounterDef(state, d));
    if (miracles.length) {
      const hasHighUrgencyMiracle = miracles.some((m) => m.highPriority && m.highPriority(state));
      const pityBoost = (state.age >= 64 && state.miraclesCount === 0)
        ? 0.10
        : ((state.age >= 46 && state.miraclesCount === 0) ? 0.032 : 0.011);
      const miracleChance = opts.forceTier === 'miracle' ? 1.0 : (hasHighUrgencyMiracle ? 0.16 : pityBoost);
      if (random(state) < miracleChance) {
        let prioritized = hasHighUrgencyMiracle ? miracles.filter((m) => m.highPriority && m.highPriority(state)) : miracles;
        if (!hasHighUrgencyMiracle) {
          const tailoredMiracles = prioritized.filter(isTailoredEncounter);
          if (tailoredMiracles.length && random(state) < 0.72) prioritized = tailoredMiracles;
        }
        const chosenDef = prioritized[Math.floor(random(state) * prioritized.length)];
        const contact = chosenDef.usesContact ? pickLivingContact(state, chosenDef.id, chosenDef.preferredContactIds) : null;
        const enc = presentEncounter(C, state, chosenDef, contact);
        enc.resumeFinishYear = Boolean(opts.resumeFinishYear);
        state.activeEncounter = enc;
        state.lastEncounterStep = state.encounterStepCounter;
        state.lastMiracleStep = state.encounterStepCounter;
        state.miraclesCount += 1;
        addLog(state, `【${enc.badge}】${enc.title}`, 'good', 'encounter');
        return enc;
      }
    }
  }

  // 2. 再检查市井突发波澜（twist）与熟人主动叩门（knock），加密节奏告别长草期！
  let rollChance = state.timeMode === 'seasonal' ? 0.44 : 0.56;
  if (state.timeMode === 'seasonal') {
    if (stepsSinceLast >= 4) rollChance = 0.94;
    else if (stepsSinceLast >= 3) rollChance = 0.72;
  } else {
    if (stepsSinceLast >= 3) rollChance = 0.94;
    else if (stepsSinceLast >= 2) rollChance = 0.72;
  }
  if (opts.force) rollChance = 1.0;
  if (random(state) >= rollChance) return null;

  const normalPool = pack.filter((d) => {
    if (opts.forceTier && d.tier !== opts.forceTier) return false;
    return (d.tier === 'twist' || d.tier === 'knock') && matchesEncounterDef(state, d);
  });
  if (!normalPool.length) return null;

  // 优先提升本家/性别/行业专属突发与具名叩门的出场权重（68% 优先专属池），让不同出身与性别体感鲜明分叉
  const tailoredNormal = normalPool.filter(isTailoredEncounter);
  const activePool = (tailoredNormal.length && random(state) < 0.68) ? tailoredNormal : normalPool;
  const wantKnock = random(state) < 0.38;
  const subPool = activePool.filter((d) => d.tier === (wantKnock ? 'knock' : 'twist'));
  const pickFrom = subPool.length ? subPool : activePool;
  const chosenDef = pickFrom[Math.floor(random(state) * pickFrom.length)];
  const contact = (chosenDef.tier === 'knock' || chosenDef.usesContact) ? pickLivingContact(state, chosenDef.id, chosenDef.preferredContactIds) : null;
  const enc = presentEncounter(C, state, chosenDef, contact);
  enc.resumeFinishYear = Boolean(opts.resumeFinishYear);
  state.activeEncounter = enc;
  state.lastEncounterStep = state.encounterStepCounter;
  addLog(state, `【${enc.badge}】${enc.title}`, 'choice', 'encounter');
  return enc;
}

export function resolveEncounter(C, state, optionId, onCompleteYearCallback = null) {
  ensureEncounterFields(state);
  const enc = state.activeEncounter;
  if (!enc) throw new Error('当前没有待处理的突发事件或奇遇');
  const def = (C.encountersPack || []).find((d) => d.id === enc.id);
  if (!def) throw new Error(`Unknown encounter: ${enc.id}`);

  const contact = enc.contactId ? state.contacts?.[enc.contactId] : null;
  const ctx = { contact, place: state.post1949?.place || state.identity.place };
  const rawOpts = typeof def.options === 'function' ? def.options(state, ctx) : (def.options || []);
  const opt = rawOpts.find((o) => o.id === optionId);
  if (!opt) throw new Error(`Unknown encounter option ${optionId} for ${enc.id}`);

  const presentedOpt = enc.options?.find((o) => o.id === optionId);
  if (presentedOpt && !presentedOpt.enabled) {
    throw new Error(`Encounter option ${optionId} unavailable: ${presentedOpt.disabledReason}`);
  }

  applyDelta(C, state, opt.delta);
  applyEconomyDelta(state, opt.economyDelta);
  applyContactEffects(state, opt.contactEffects);
  if (contact && opt.contactRelationDelta) {
    contact.relation = clamp(round1((contact.relation || 25) + Number(opt.contactRelationDelta)), 0, 100);
    contact.lastInteractYear = state.year;
  }
  addChannels(state, opt.channels);
  if (opt.echo) addUnique(state.echoes, opt.echo);
  if (opt.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, opt.credentialGrant);
  }

  let outcomeText = typeof opt.outcome === 'function' ? opt.outcome(state, ctx) : String(opt.outcome || '');
  if (typeof opt.onResolve === 'function') {
    const extra = opt.onResolve(C, state, ctx);
    if (extra) outcomeText = outcomeText ? `${outcomeText} ${extra}` : extra;
  }

  if (opt.delayedPayoff) {
    const dp = typeof opt.delayedPayoff === 'function' ? opt.delayedPayoff(state, ctx) : opt.delayedPayoff;
    if (dp && dp.title) {
      state.delayedPayoffs.push(Object.assign({
        id: `${enc.id}:${opt.id}`,
        fromTitle: enc.title,
        dueYear: state.year + Number(dp.delayYears || 3),
        contactId: contact?.id || null,
      }, dp));
    }
  }

  const factText = typeof opt.fact === 'function' ? opt.fact(state, ctx) : opt.fact;
  if (factText) {
    addFact(state, {
      id: `enc:${enc.id}:${state.year}:${opt.id}`,
      kind: enc.tier === 'miracle' ? 'milestone' : 'life',
      text: factText,
      source: enc.id,
      ending: enc.tier === 'miracle' || Boolean(opt.endingFact),
    });
  }

  addUnique(state.firedEncounters, enc.id);
  const choiceLabel = typeof opt.label === 'function' ? opt.label(state, ctx) : opt.label;
  state.lastEncounterOutcome = {
    tier: enc.tier,
    badge: enc.badge,
    title: enc.title,
    choiceLabel,
    outcome: outcomeText,
    year: state.year,
    season: state.season || 0,
  };
  addLog(state, `【${enc.badge}·${enc.title}】${choiceLabel}——${outcomeText}`, enc.tier === 'miracle' ? 'good' : 'choice', 'encounter');

  const resumeYear = enc.resumeFinishYear;
  state.activeEncounter = null;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);

  if (resumeYear && typeof onCompleteYearCallback === 'function' && !state.pendingDecision && !state.activeCrisis && !state.over) {
    onCompleteYearCallback();
  }
  return { outcome: outcomeText, state };
}
