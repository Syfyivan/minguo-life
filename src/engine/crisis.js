// 重大危机时间缩放引擎（Crisis Zoom Micro-Play）：暂停宏观时钟，进入 4 步连环号外微距博弈
import { clone, clamp, round1, has, addUnique, applyDelta, applySubjectEffects, applyContactEffects, addChannels, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';
import { describeEffects } from './actions.js';
import { computeSubjectResponse } from './relationships.js';

export function ensureCrisisFields(state) {
  if (!Array.isArray(state.completedCrises)) state.completedCrises = [];
  if (state.activeCrisis === undefined) state.activeCrisis = null;
}

export function markPastHistoricalCrises(C, state) {
  ensureCrisisFields(state);
  (C.crisisScenarios || []).forEach((sc) => {
    if (sc.year && state.year > sc.year) {
      addUnique(state.completedCrises, sc.id);
    }
  });
}

function evaluateOptionAvailability(C, state, crisis, opt) {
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
  if (opt.requiresFlag && !crisis.flags?.[opt.requiresFlag]) {
    return { ok: false, reason: '前几步尚未作此铺垫。' };
  }
  return { ok: true, reason: '' };
}

export function presentCrisisStep(C, state, scenario, crisis) {
  const stepDef = scenario.steps[crisis.stepIndex];
  if (!stepDef) return null;
  const promptText = typeof stepDef.prompt === 'function'
    ? stepDef.prompt(state, crisis)
    : String(stepDef.prompt || '');
  const options = (typeof stepDef.options === 'function' ? stepDef.options(state, crisis) : (stepDef.options || []))
    .map((opt) => {
      const av = evaluateOptionAvailability(C, state, crisis, opt);
      return {
        id: opt.id,
        label: opt.label,
        hint: opt.hint || '',
        enabled: av.ok,
        disabledReason: av.reason,
        effects: describeEffects(C, state, opt),
      };
    });
  // 确保任何一步至少有 1 个可选兜底方案，绝不死锁
  if (options.length && !options.some((o) => o.enabled)) {
    options[options.length - 1].enabled = true;
    options[options.length - 1].disabledReason = '';
  }
  return {
    stepNumber: crisis.stepIndex + 1,
    totalSteps: scenario.steps.length,
    timeLabel: stepDef.timeLabel || `第 ${crisis.stepIndex + 1} 幕`,
    headline: stepDef.headline || scenario.title,
    prompt: promptText,
    options,
  };
}

export function checkAndTriggerCrisis(C, state, opts = {}) {
  ensureCrisisFields(state);
  if (state.over || state.activeCrisis || state.pendingDecision) return null;
  const scenarios = C.crisisScenarios || [];
  for (const sc of scenarios) {
    if (has(state.completedCrises, sc.id)) continue;
    if (sc.minAge != null && state.age < sc.minAge) continue;
    if (sc.year != null && state.year !== sc.year) continue;
    if (sc.season != null && state.timeMode === 'seasonal' && state.season !== sc.season) continue;
    if (typeof sc.condition === 'function' && !sc.condition(state)) continue;

    const crisis = {
      id: sc.id,
      title: sc.title,
      subtitle: sc.subtitle,
      eraBadge: sc.eraBadge || '号外 · 时间拉近',
      year: state.year,
      season: state.season || 0,
      stepIndex: 0,
      totalSteps: sc.steps.length,
      flags: {},
      log: [],
      resumeFinishYear: Boolean(opts.resumeFinishYear),
      currentStep: null,
    };
    crisis.currentStep = presentCrisisStep(C, state, sc, crisis);
    state.activeCrisis = crisis;
    addLog(state, `【号外·危机缩放】${sc.title}——${sc.subtitle}`, 'choice', 'crisis');
    return crisis;
  }
  return null;
}

export function resolveCrisisStep(C, state, optionId, onCompleteYearCallback = null) {
  ensureCrisisFields(state);
  const crisis = state.activeCrisis;
  if (!crisis) throw new Error('当前没有进行中的危机微距');
  const scenario = (C.crisisScenarios || []).find((s) => s.id === crisis.id);
  if (!scenario) throw new Error(`Unknown crisis scenario: ${crisis.id}`);
  const stepDef = scenario.steps[crisis.stepIndex];
  if (!stepDef) throw new Error(`Invalid crisis step index: ${crisis.stepIndex}`);

  const rawOptions = typeof stepDef.options === 'function' ? stepDef.options(state, crisis) : (stepDef.options || []);
  const opt = rawOptions.find((o) => o.id === optionId);
  if (!opt) throw new Error(`Unknown crisis option ${optionId} for ${crisis.id}`);

  const presentedOpt = crisis.currentStep?.options?.find((o) => o.id === optionId);
  if (presentedOpt && !presentedOpt.enabled) {
    throw new Error(`Crisis option ${optionId} unavailable: ${presentedOpt.disabledReason}`);
  }

  applyDelta(C, state, opt.delta);
  applyEconomyDelta(state, opt.economyDelta);
  applySubjectEffects(state, opt.subjectEffects);
  applyContactEffects(state, opt.contactEffects);
  addChannels(state, opt.channels);
  if (opt.echo) addUnique(state.echoes, opt.echo);
  if (opt.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, opt.credentialGrant);
  }
  if (opt.setFlag) crisis.flags[opt.setFlag] = opt.flagValue !== undefined ? opt.flagValue : true;

  let outcomeText = typeof opt.outcome === 'function' ? opt.outcome(state, crisis) : String(opt.outcome || `${opt.label}。`);

  // 可选：直连独立主体三态回应（例如 1937 亲友去留 / 1949 离岸前夕家口摊牌）
  if (opt.negotiateWith) {
    const targetPerson = opt.negotiateWith === 'spouse-or-parent'
      ? (state.lived?.relationship?.spouse && state.lived.relationship.status === 'married'
        ? { label: state.lived.relationship.spouse.name, relation: 58, agency: 76, boundary: '既念家人也顾自身安稳' }
        : Object.values(state.contacts || {}).find((c) => c.status !== 'deceased'))
      : Object.values(state.contacts || {}).find((c) => c.status !== 'deceased');
    if (targetPerson) {
      const resp = computeSubjectResponse(state, targetPerson, {
        alignment: opt.negotiateAlign ?? 6,
        personBurden: Boolean(opt.negotiateBurden),
      });
      crisis.flags[`neg_${crisis.stepIndex}`] = resp.decision;
      if (resp.decision === 'accept') {
        outcomeText += ` ${targetPerson.label}沉思片刻后点头应允，愿与你照此并肩应对。`;
      } else if (resp.decision === 'conditional') {
        outcomeText += ` ${targetPerson.label}未一口应死，提出先保住各自退路、走一步看一步的折中条件。`;
      } else {
        outcomeText += ` ${targetPerson.label}却坚持己见，婉拒了你的盘算——乱世之中，人人各有难舍的担子。`;
      }
    }
  }

  if (typeof opt.onResolve === 'function') {
    const extra = opt.onResolve(C, state, crisis);
    if (extra) outcomeText += ` ${extra}`;
  }

  const entry = {
    stepNumber: crisis.stepIndex + 1,
    timeLabel: stepDef.timeLabel || `第 ${crisis.stepIndex + 1} 幕`,
    choiceLabel: opt.label,
    outcome: outcomeText,
  };
  crisis.log.push(entry);
  addLog(state, `【${crisis.title}·${entry.timeLabel}】${opt.label}——${outcomeText}`, 'choice', 'crisis');

  if (opt.fact) {
    addFact(state, {
      id: `${crisis.id}:s${crisis.stepIndex + 1}:${opt.id}`,
      kind: 'decision',
      text: opt.fact,
      source: crisis.id,
      ending: Boolean(opt.endingFact),
    });
  }

  crisis.stepIndex += 1;
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);

  if (crisis.stepIndex < scenario.steps.length) {
    crisis.currentStep = presentCrisisStep(C, state, scenario, crisis);
    return { finished: false, crisis, state };
  }

  // 危机结案！
  const summaryFact = typeof scenario.closingFact === 'function'
    ? scenario.closingFact(state, crisis)
    : (scenario.closingFact || `${crisis.year} 年历过「${crisis.title}」，在连环抉择中稳住了往后的脚步。`);
  addFact(state, {
    id: `crisis-done:${crisis.id}`,
    kind: 'era',
    text: summaryFact,
    source: crisis.id,
    ending: true,
  });
  addUnique(state.completedCrises, crisis.id);
  // 1948 金圆券百日危机结案后，自动抑制旧版单卡金圆券抉择，避免重复弹窗
  if (crisis.id === 'crisis-zoom-1948-gold-yuan') {
    addUnique(state.firedDecisions, 'crisis-gold-yuan-1948');
    if (state.economyLedger) state.economyLedger.goldYuanHit = true;
  }
  const resumeYear = crisis.resumeFinishYear;
  const closedTitle = crisis.title;
  state.activeCrisis = null;
  state._turnHighlight = { type: 'crisis-complete', title: closedTitle };
  if (state.townState) state.townState.lastTownNote = `「${closedTitle}」已告一段落：${summaryFact}`;
  addLog(state, `【危机落幕·${closedTitle}】${summaryFact}`, 'info', 'crisis');

  if (resumeYear && typeof onCompleteYearCallback === 'function' && !state.pendingDecision && !state.over) {
    onCompleteYearCallback();
  }
  return { finished: true, summary: summaryFact, state };
}
