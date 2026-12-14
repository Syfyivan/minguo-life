// 《民国人生》v4.0「时代浪潮亲身参与」与「天生禀赋 / 时代风流人物 / 主动风口」引擎
import { clamp, round1, addUnique, applyDelta, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';
import { describeEffects } from './actions.js';
import { TALENTS_BY_ID, pickDefaultTalents } from '../content/talents-pack.js';
import { LEGEND_CONTACTS_BY_ID } from '../content/legend-arcs-pack.js';

export function ensureHistoryParticipation(state) {
  if (!Array.isArray(state.talents)) {
    state.talents = pickDefaultTalents(state.familyKey || 'subeipoor', state.seed || 1);
  }
  if (!Array.isArray(state.legendTitles)) state.legendTitles = [];
  if (!state.historyParticipation || typeof state.historyParticipation !== 'object') {
    state.historyParticipation = {
      activeWave: null,
      completedIds: [],
      entries: [],
      badges: [],
      unlockedLegends: [],
      militaryRank: null,
      lastWaveOutcome: null,
    };
  }
  const hp = state.historyParticipation;
  if (hp.activeWave === undefined) hp.activeWave = null;
  if (!Array.isArray(hp.completedIds)) hp.completedIds = [];
  if (!Array.isArray(hp.entries)) hp.entries = [];
  if (!Array.isArray(hp.badges)) hp.badges = [];
  if (!Array.isArray(hp.unlockedLegends)) hp.unlockedLegends = [];
  if (hp.militaryRank === undefined) hp.militaryRank = null;
  if (hp.lastWaveOutcome === undefined) hp.lastWaveOutcome = null;
  return hp;
}

export function applyOpeningTalents(C, state, requestedIds = null) {
  ensureHistoryParticipation(state);
  const validIds = Array.isArray(requestedIds)
    ? requestedIds.filter((id) => Boolean(TALENTS_BY_ID[id])).slice(0, 2)
    : [];
  state.talents = validIds.length ? validIds : pickDefaultTalents(state.familyKey, state.seed || 1);
  if (state._talentsApplied) return state.talents;
  state._talentsApplied = true;

  state.talents.forEach((tid) => {
    const t = TALENTS_BY_ID[tid];
    if (!t) return;
    if (t.initDelta) {
      const scaled = {};
      Object.entries(t.initDelta).forEach(([k, v]) => {
        scaled[k] = v > 0 ? Math.max(2, Math.round(v * 0.6)) : v;
      });
      applyDelta(C, state, scaled);
    }
    if (t.initEconomy) applyEconomyDelta(state, t.initEconomy, { kind: 'talent', title: `天生禀赋「${t.name}」` });
  });
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);
  return state.talents;
}

export function recruitLegendContact(state, contactId) {
  if (!contactId || !state) return null;
  const spec = LEGEND_CONTACTS_BY_ID[contactId];
  if (!spec) return null;
  if (!state.contacts) state.contacts = {};
  if (state.contacts[contactId]) {
    const ex = state.contacts[contactId];
    if (ex.status !== 'deceased') {
      ex.relation = clamp(round1((ex.relation || 40) + 8), 0, 100);
      ex.lastInteractYear = state.year;
    }
    return ex;
  }
  const created = {
    id: spec.id,
    label: spec.label,
    name: spec.label,
    gender: spec.gender,
    role: spec.role,
    status: 'nearby',
    relation: 46,
    agency: 65,
    born: (state.identity?.born || 1910) + Number(spec.bornOffset || 0),
    location: spec.location || state.post1949?.place || state.identity?.place || '所在城埠',
    agenda: spec.agenda,
    boundary: spec.boundary,
    currentActivity: spec.role,
    lastWords: `${state.year} 年在时代风云中与你相识相知，彼此引为同道。`,
    lastInteractYear: state.year,
    lastUpdateYear: state.year,
    romanceEligible: Boolean(spec.romanceEligible),
    isLegendContact: true,
    lifeBeats: Array.isArray(spec.lifeBeats)
      ? spec.lifeBeats.map((b) => Object.assign({}, b, { minYear: b.minYear != null ? b.minYear : b.year }))
      : [],
    history: [{ year: state.year, text: `于 ${state.year} 年结识时代风云人物${spec.label}（${spec.role}）。` }],
  };
  state.contacts[contactId] = created;
  addLog(state, `【风云际会 · 结识名家】结识了「${spec.label}」（${spec.role}），已收入亲友录并可随时登门深交！`, 'good', 'social');
  return created;
}

export function getAvailableEraWaves(C, state) {
  const hp = ensureHistoryParticipation(state);
  const pack = C?.eraWavesPack || [];
  return pack.filter((w) => {
    if (!w || !w.id) return false;
    if (hp.completedIds.includes(w.id)) return false;
    if (state.year < w.year || state.year > (w.endYear || w.year)) return false;
    if (w.minAge != null && state.age < w.minAge) return false;
    if (w.maxAge != null && state.age > w.maxAge) return false;
    return true;
  });
}

export function findMatchingWaveForEraUpdate(C, state, eraUpdate) {
  const available = getAvailableEraWaves(C, state);
  if (!available.length) return null;
  const hay = `${eraUpdate?.title || ''} ${eraUpdate?.text || ''} ${eraUpdate?.scope || ''}`;
  for (const w of available) {
    if (w.eraMatchPattern) {
      try {
        if (new RegExp(w.eraMatchPattern).test(hay)) return w;
      } catch (_e) {
        // ignore bad regex
      }
    }
  }
  return available.find((w) => w.year === state.year) || null;
}

function presentEraWave(C, state, def, resumeFinishYear = false) {
  const h = state.economyLedger?.holdings || {};
  const talents = state.talents || [];
  const options = (def.options || []).map((opt) => {
    let enabled = true;
    let disabledReason = '';
    const hasTalent = Boolean(opt.talentHint && talents.includes(opt.talentHint));
    const effMinCash = (opt.minCash != null && hasTalent) ? round1(opt.minCash * 0.5) : opt.minCash;
    if (effMinCash != null && (h.cash || 0) < effMinCash) {
      enabled = false;
      disabledReason = `需要现钞至少 ${effMinCash}（当前 ${h.cash || 0}）。`;
    }
    const talentObj = hasTalent ? TALENTS_BY_ID[opt.talentHint] : null;
    return {
      id: opt.id,
      label: opt.label,
      hint: opt.hint || '',
      talentMatched: talentObj ? talentObj.name : null,
      enabled,
      disabledReason,
      effects: describeEffects(C, state, opt),
    };
  });
  if (options.length && !options.some((o) => o.enabled)) {
    options[options.length - 1].enabled = true;
    options[options.length - 1].disabledReason = '';
  }

  return {
    id: def.id,
    badge: def.badge || `时代浪潮 · ${def.year}`,
    eraTag: def.eraTag || '历史大潮',
    title: def.title,
    prompt: typeof def.prompt === 'function' ? def.prompt(state) : def.prompt,
    year: state.year,
    season: state.season || 0,
    resumeFinishYear: Boolean(resumeFinishYear),
    options,
  };
}

export function openEraWave(C, state, waveId, opts = {}) {
  const hp = ensureHistoryParticipation(state);
  if (state.over) return { ok: false, message: '此生已经落幕。' };
  if (state.activeCrisis || state.storyArcs?.active || state.activeEncounter || state.pendingDecision || hp.activeWave) {
    return { ok: false, message: '请先定夺眼前正在进行的剧情或抉择。' };
  }
  const def = (C?.eraWavesPack || []).find((w) => w.id === waveId);
  if (!def) return { ok: false, message: '未找到对应时代浪潮。' };
  if (hp.completedIds.includes(def.id)) return { ok: false, message: '你已经亲身回应过这场时代浪潮。' };
  if (!opts.force && (state.year < def.year || state.year > (def.endYear || def.year))) {
    return { ok: false, message: '尚未到达或已过该历史浪潮年份。' };
  }
  const presented = presentEraWave(C, state, def, Boolean(opts.resumeFinishYear));
  hp.activeWave = presented;
  addLog(state, `【${presented.badge}】${presented.title}`, 'choice', 'history');
  return { ok: true, wave: presented };
}

export function checkAndTriggerEraWave(C, state, opts = {}) {
  const hp = ensureHistoryParticipation(state);
  if (state.over || state.activeCrisis || state.pendingDecision || state.storyArcs?.active || state.activeEncounter || hp.activeWave) {
    return null;
  }
  const available = getAvailableEraWaves(C, state);
  if (!available.length) return null;
  // 精准在历史浪潮起始年（或末年保底）自动弹出，确保重大历史节点绝不被错过！
  const picked = opts.forceId
    ? available.find((w) => w.id === opts.forceId)
    : (available.find((w) => w.year === state.year) || available.find((w) => (w.endYear || w.year) === state.year));
  if (!picked) return null;
  const res = openEraWave(C, state, picked.id, { resumeFinishYear: Boolean(opts.resumeFinishYear), force: Boolean(opts.forceId) });
  return res.ok ? res.wave : null;
}

export function resolveEraWave(C, state, optionId, onCompleteYearCallback = null) {
  const hp = ensureHistoryParticipation(state);
  const active = hp.activeWave;
  if (!active) throw new Error('当前没有待定夺的时代浪潮抉择');

  const def = (C?.eraWavesPack || []).find((w) => w.id === active.id);
  const opt = (def?.options || []).find((o) => o.id === optionId);
  if (!def || !opt) throw new Error(`未知的时代浪潮选项：${optionId}`);

  const hasTalent = Boolean(opt.talentHint && (state.talents || []).includes(opt.talentHint));
  if (opt.delta) {
    const finalDelta = Object.assign({}, opt.delta);
    if (hasTalent) {
      // 天生禀赋契合此历史浪潮时额外增益
      finalDelta.fame = (finalDelta.fame || 0) + 3;
      finalDelta.mind = (finalDelta.mind || 0) + 2;
    }
    applyDelta(C, state, finalDelta, 1, { realisticCurve: state.age < 16 });
  }
  if (opt.economyDelta) {
    const econ = Object.assign({}, opt.economyDelta);
    if (hasTalent && (econ.cash || 0) < 0) econ.cash = round1(econ.cash * 0.5);
    applyEconomyDelta(state, econ, { kind: 'history', title: `${def.eraTag} · ${opt.label.slice(0, 14)}` });
  }
  if (opt.unlockLegendArc) addUnique(hp.unlockedLegends, opt.unlockLegendArc);
  if (opt.recruitContactId) recruitLegendContact(state, opt.recruitContactId);
  if (opt.grantMilitaryRank) hp.militaryRank = opt.grantMilitaryRank;
  if (opt.grantTitle) addUnique(state.legendTitles, opt.grantTitle);
  if (opt.historyBadge) addUnique(hp.badges, opt.historyBadge);
  if (opt.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, opt.credentialGrant);
  }

  addUnique(hp.completedIds, def.id);
  hp.entries.push({
    id: def.id,
    year: state.year,
    eraTag: def.eraTag,
    title: def.title,
    choiceId: opt.id,
    choiceLabel: opt.label,
    badge: opt.historyBadge || def.eraTag,
    fact: opt.fact || opt.outcome,
  });

  const talentNote = hasTalent ? `【禀赋「${TALENTS_BY_ID[opt.talentHint]?.name}」契合大潮，额外收获声望 +3、心智 +2！】` : '';
  const finalOutcome = `${opt.outcome}${talentNote ? ' ' + talentNote : ''}`;
  addFact(state, {
    id: `era-wave:${def.id}`,
    kind: 'history',
    text: `${state.year} 年（${def.eraTag}）：${opt.fact || opt.outcome}`,
    source: 'era-wave',
    ending: true,
  });
  addLog(state, `【亲历历史 · ${def.eraTag}】${finalOutcome}`, 'good', 'history');

  state.lastEncounterOutcome = {
    tier: 'history',
    badge: `亲历历史 · ${def.eraTag}`,
    title: def.title,
    choiceLabel: opt.label,
    outcome: finalOutcome,
    year: state.year,
    season: state.season || 0,
  };
  hp.lastWaveOutcome = state.lastEncounterOutcome;
  state._turnHighlight = { type: 'history', title: def.title };

  const shouldFinishYear = Boolean(active.resumeFinishYear);
  hp.activeWave = null;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);

  if (shouldFinishYear && typeof onCompleteYearCallback === 'function') {
    onCompleteYearCallback();
  }
  return state;
}

// 城埠「主动投身时代风口」：允许玩家不必苦等随机，主动开启当前年份契合的历史浪潮或传奇封神线！
export function getTownOpportunityHooks(C, state) {
  const hp = ensureHistoryParticipation(state);
  const hooks = [];

  // 1. 当年可直接参与的历史浪潮
  getAvailableEraWaves(C, state).forEach((w) => {
    hooks.push({
      kind: 'era-wave',
      id: w.id,
      badge: w.badge,
      title: `亲身投身：${w.title}`,
      desc: `当下正值「${w.eraTag}」历史窗口，可直接作出你的时代抉择！`,
    });
  });

  // 2. 满足条件、尚未开启的一代宗师 / 参军 / 红军延安 5 幕传奇线（最多开启 2 部传奇线）
  const activeLegendCount = Object.values(state.storyArcs?.progress || {}).filter((p) => p.category === 'legend-saga').length;
  if (state.age >= 15 && activeLegendCount < 2) {
    const legendArcs = (C?.storyArcsPack || []).filter((a) => a.category === 'legend-saga');
    legendArcs.forEach((arc) => {
      if (state.storyArcs?.progress?.[arc.id]) return;
      const act0 = arc.acts?.[0];
      if (!act0) return;
      if (act0.minAge != null && state.age < act0.minAge) return;
      if (act0.maxAge != null && state.age > act0.maxAge) return;
      if (act0.minYear != null && state.year < act0.minYear) return;
      if (act0.maxYear != null && state.year > act0.maxYear) return;
      const unlocked = hp.unlockedLegends.includes(arc.id)
        || (typeof arc.startCondition === 'function' && arc.startCondition(state));
      if (!unlocked) return;
      hooks.push({
        kind: 'legend-arc',
        id: arc.id,
        badge: '传奇之路 · 五幕史诗',
        title: `主动开启《${arc.title}》`,
        desc: `目标封号「${arc.legendTitle}」· 你的底蕴与际遇已足，此刻便可迈出第一步！`,
      });
    });
  }
  return hooks;
}
