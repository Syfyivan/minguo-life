// 弹性四季轻结算 + 冬末年度 11 步标准总账 + 危机时间缩放衔接 + 带《数载纪略》智能快进引擎
import { clone, clamp, has, addUnique, applyDelta, applySubjectEffects, applyContactEffects, addChannels, addFact, addLog } from './utils.js';
import { settleSeasonalEconomy, settleAnnualEconomy, applyEconomyDelta, startDecisionEnterprise, SEASON_NAMES } from './economy.js';
import { buildGenderContext, tickHealthAndBody, shouldDieThisYear } from './health-gender.js';
import { setRoute, beginWorkArrangement, processWorkArrangement, processCareerApplications, submitCareerApplication, resolveEmployment, resolveLaterLifeEmployment, recordAnnualCareerWork, routeCareerProfileFor, syncCareerSeniorityAndRetirement, retireFromWork } from './career.js';
import { tickParentsLifecycle, tickSpouseAndMarriage, tickChildrenLifecycle, tickAutonomousPeople, applyRelationshipEntry, applyRelationshipResolution, resolvePost1949Relationship, applyFamilyFuture, buildChildMilestoneDecisions, applyChildMilestoneChoice } from './relationships.js';
import { applyPublicEffect, tickPublicLifeDynamics, publicConditionResult } from './public-life.js';
import { startProject, buildProjectCrossroadDecisions, applyProjectCrossroadChoice } from './projects.js';
import { matchesScope, processOrdinaryLife, processEraEvents, resolveSceneText, composeSeasonalStory } from './events.js';
import { gateResult, describeEffects, processActions, recommendedActions } from './actions.js';
import { composeInnerThought } from './inner-voice.js';
import { finalizeDeath } from './ending.js';
import { chapterOf, computeTimeMode } from './state.js';
import { resetTownSeasonCounters, getTownProfile } from './town.js';
import { checkAndTriggerCrisis, resolveCrisisStep as resolveCrisisStepCore } from './crisis.js';
import { checkAndTriggerEncounter, resolveEncounter as resolveEncounterCore } from './encounters.js';
import { checkAndTriggerStoryArc, resolveStoryArcStep as resolveStoryArcStepCore } from './story-arcs.js';
import { checkAndTriggerEraWave, resolveEraWave as resolveEraWaveCore } from './history-waves.js';
import { settleAnnualCreationRoyalties } from './creations.js';
import { evaluateMilestones } from './milestones.js';

const MAJOR_TURNING_YEARS = new Set([1937, 1945, 1948, 1949]);

export function optionAvailability(C, state, option) {
  if (option.families && !has(option.families, state.familyKey)) return { ok: false, hidden: true, reason: '属于其他家庭' };
  if (option.routes && !has(option.routes, state.routeKey)) return { ok: false, hidden: true, reason: '属于其他路径' };
  if (option.genders && !has(option.genders, state.identity.gender)) return { ok: false, hidden: true, reason: '不适用于当前性别处境' };
  if (option.post1949Choices && !has(option.post1949Choices, state.post1949Choice)) return { ok: false, hidden: true, reason: '属于另一种 1949 后去向' };
  if (option.requiresEchoes && !option.requiresEchoes.every((e) => has(state.echoes, e))) return { ok: false, hidden: true, reason: '缺少前置经历' };
  if (option.excludesEchoes && option.excludesEchoes.some((e) => has(state.echoes, e))) return { ok: false, hidden: true, reason: '与既有选择冲突' };
  if (option.requiresCredential && !has(state.credentials || [], option.requiresCredential)) {
    return { ok: false, hidden: false, reason: '需先取得相应的凭据或试做证明。' };
  }
  const pubRes = publicConditionResult(C, state, option);
  if (!pubRes.ok) return { ok: false, hidden: true, reason: pubRes.reason };

  if (option.requiresSubjectStatus) {
    for (const [key, expected] of Object.entries(option.requiresSubjectStatus)) {
      const sub = state.subjects?.[key];
      if (!sub || sub.status !== expected) return { ok: false, hidden: false, reason: `${sub?.label || key}当前状态不满足此选项。` };
    }
  }
  // 1949 春离岸前夕已花硬通货购妥船票凭证（passage-ticket-1949），在 1949 最终去向抉择中直接豁免海路现金与消息门槛！
  const has1949Ticket = has(state.credentials || [], 'passage-ticket-1949')
    && ['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas'].includes(option.post1949Choice);
  if (!has1949Ticket) {
    const g = gateResult(C, state, option.gate);
    if (!g.ok) return g;
    if (option.requiredChannels && !option.requiredChannels.some((ch) => has(state.information.channels, ch))) {
      return {
        ok: false,
        hidden: false,
        reason: `需先具备「${option.requiredChannels.map((c) => C.channelLabels?.[c] || c).join('或')}」消息门路。`,
      };
    }
  }
  return { ok: true, hidden: false, reason: '' };
}

export function presentDecision(C, state, decision) {
  // 动态子女择校/分流/婚嫁抉择与企划 50% 中盘风波已自带完整 options 与可用性
  if (String(decision.id || '').startsWith('child-') || String(decision.id || '').startsWith('project-crossroad:')) {
    return Object.assign({ year: state.year }, decision);
  }
  const promptByGender = decision.promptByGender?.[state.identity.gender];
  let rawPrompt = String(promptByGender || decision.prompt || '');
  // 动态按真实年龄生成 1949 与 1982 时代转折文案，彻底杜绝 19 岁被叫“三十九至四十一岁”、52 岁被叫“垂暮之年”的年龄穿帮！
  if (decision.id === 'final-1949') {
    const place = state.identity.place || '现居地';
    if (state.age <= 24) {
      rawPrompt = `1949 年山河骤变，码头与车站人声鼎沸。你才刚满 ${state.age} 岁，满腔少年心气与往后半个世纪的长路才刚刚在眼前展开——留守${place}迎接新天地、随人潮赴港台澳南洋闯荡，还是暂作观望，由你亲自迈出这一步。`;
    } else if (state.age <= 35) {
      rawPrompt = `1949 年风云激荡，旧日制度与许多往来一夜改换。正值 ${state.age} 岁盛年的你站在历史分水岭上：身后是刚攒下的微薄家底与牵挂，眼前是截然不同的八条后半生去路，家人与旧识也各自掂量着去留。`;
    } else {
      rawPrompt = `1949 年改写了整代人的山河与边界。今年你已 ${state.age} 岁，半生在${place}攒下的营生、家口与人情都摆在眼前——接下来几十年的后半生从何处落脚，全看你此刻落笔。`;
    }
  } else if (decision.id === 'post80s-reform-and-reunion') {
    const stagePhrase = state.age >= 66 ? '步入古稀晚景，迎上这股阔别已久的和煦春风' : '人到知天命之年，眼见这股久违的改革春风吹遍南北';
    rawPrompt = `步入八十年代，内地城乡市面重新活泛，港台与海外亲人也陆续踏上返乡探亲之路。${stagePhrase}，你最想亲自办成哪一桩心事？`;
  }
  return {
    id: decision.id,
    title: decision.title,
    prompt: resolveSceneText(C, state, { text: rawPrompt }),
    year: state.year,
    urgency: decision.urgency || (decision.id === 'final-1949' || decision.year === 1937 || decision.year === 1949 ? 'critical' : 'normal'),
    options: (decision.options || []).map((opt) => {
      const av = optionAvailability(C, state, opt);
      const copy = clone(opt);
      if (opt.factByGender?.[state.identity.gender]) copy.fact = opt.factByGender[state.identity.gender];
      if (opt.labelByGender?.[state.identity.gender]) copy.label = opt.labelByGender[state.identity.gender];
      copy.label = resolveSceneText(C, state, { text: String(copy.label || '') });
      copy.enabled = av.ok;
      copy.disabledReason = av.reason || '';
      copy.hidden = Boolean(av.hidden);
      copy.effects = describeEffects(C, state, opt);
      return copy;
    }),
  };
}

// 抉择收集与防堆叠节流：常规年最多 2 组，重大转折年最多 3 组，其余自动顺延至次年！
export function collectDecisions(C, state) {
  const deferredIds = state.deferredDecisions || (state.deferredDecisions = []);
  const matched = (C.decisions || []).filter((dec) => {
    if (has(state.firedDecisions, dec.id)) return false;
    // 若已触发或结案 1948 金圆券百日危机微距，则不再重复弹出旧版单卡金圆券抉择
    if (dec.id === 'crisis-gold-yuan-1948' && (has(state.completedCrises || [], 'crisis-zoom-1948-gold-yuan') || state.activeCrisis?.id === 'crisis-zoom-1948-gold-yuan')) {
      return false;
    }
    if (has(deferredIds, dec.id)) return true;
    return matchesScope(C, state, dec);
  });

  const childDecs = buildChildMilestoneDecisions(state);
  const projectDecs = buildProjectCrossroadDecisions(state);
  const allMatched = [...matched, ...childDecs, ...projectDecs];

  const priorityOf = (dec) => {
    if (dec.id === 'final-1949' || dec.id === 'post49-arrival') return 100;
    if (dec.urgency === 'critical' || dec.year === 1937 || dec.year === 1948) return 85;
    if (has(deferredIds, dec.id)) return 75;
    if (String(dec.id || '').startsWith('child-')) return 70;
    if (String(dec.id || '').startsWith('project-crossroad:')) return 68;
    if (dec.families && dec.families.length) return 65;
    return 50;
  };
  allMatched.sort((a, b) => priorityOf(b) - priorityOf(a));

  const cap = MAJOR_TURNING_YEARS.has(state.year) ? 3 : 2;
  const thisYear = allMatched.slice(0, cap);
  const overflow = allMatched.slice(cap);

  state.deferredDecisions = overflow
    .filter((d) => !String(d.id || '').startsWith('child-') && !String(d.id || '').startsWith('project-crossroad:'))
    .map((d) => d.id);
  thisYear.forEach((d) => {
    const idx = state.deferredDecisions.indexOf(d.id);
    if (idx >= 0) state.deferredDecisions.splice(idx, 1);
  });

  state.pendingDecisionQueue = thisYear
    .map((d) => presentDecision(C, state, d))
    .filter((d) => d.options.some((o) => !o.hidden && o.enabled));
  state.pendingDecision = state.pendingDecisionQueue.shift() || null;
}

function addCurvePoint(C, state) {
  const total = C.attributes.reduce((sum, a) => sum + Number(state.attrs[a.key] || 0), 0);
  state.curve.push({ year: state.year, value: Math.round(total) });
}

export function finishYear(C, state) {
  addCurvePoint(C, state);
  if (shouldDieThisYear(C, state)) {
    finalizeDeath(C, state);
    return;
  }
  const wasSeasonal = state.timeMode === 'seasonal';
  state.year += 1;
  state.age = state.year - state.identity.born;
  state.timeMode = computeTimeMode(state.age, state.pacePreference || 'adaptive');
  state.season = 0;
  state.chapter = chapterOf(state);
  const resBonus = (state.residenceTier || 0) >= 2 ? 1 : 0;
  const recovery = (wasSeasonal ? 5 : (C.yearlySpiritRecovery || 6)) + resBonus;
  state.spirit = clamp(state.spirit + recovery, 0, state.spiritMax);
  syncCareerSeniorityAndRetirement(C, state);
  resetTownSeasonCounters(state);

  // 跨入新一年（如 1949 春）时立即检查是否有春季/年度危机微距
  checkAndTriggerCrisis(C, state, { resumeFinishYear: false });
}

function captureTurnSnapshot(state) {
  const h = state.economyLedger?.holdings || {};
  return {
    cash: Number(h.cash || 0),
    grain: Number(h.grain || 0),
    goldOrFx: Number(h.goldOrFx || 0),
    toolsAndStock: Number(h.toolsAndStock || 0),
    property: Number(h.property || 0),
    debt: Number(h.debt || 0),
    health: Number(state.res?.health || 0),
    position: Number(state.res?.position || 0),
    relation: Number(state.res?.relation || 0),
    body: Number(state.attrs?.body || 0),
    knowledge: Number(state.attrs?.knowledge || 0),
    craft: Number(state.attrs?.craft || 0),
    mind: Number(state.attrs?.mind || 0),
    network: Number(state.attrs?.network || 0),
    fame: Number(state.attrs?.fame || 0),
    milestonesCount: (state.achievedMilestones || []).length,
  };
}

function recordTurnChangesOnFeedback(state, before) {
  if (!state.lastActionFeedback || !before) return;
  const after = captureTurnSnapshot(state);
  const specs = [
    ['cash', '现钞', 1],
    ['grain', '存粮', 1],
    ['goldOrFx', '金银外币', 1],
    ['toolsAndStock', '工具存货', 1],
    ['property', '田产房产', 1],
    ['debt', '旧债', 1],
    ['health', '健康', 0],
    ['position', '处境', 0],
    ['relation', '人情', 0],
    ['body', '体魄', 0],
    ['knowledge', '学识', 0],
    ['craft', '手艺', 0],
    ['mind', '心智', 0],
    ['network', '人脉', 0],
    ['fame', '声望', 0],
  ];
  const changes = [];
  specs.forEach(([key, label, dec]) => {
    const diff = dec ? Math.round((after[key] - before[key]) * 10) / 10 : Math.round(after[key] - before[key]);
    if (!diff) return;
    const positive = key === 'debt' ? diff < 0 : diff > 0;
    changes.push({
      label,
      text: `${label} ${diff > 0 ? '+' : ''}${diff}`,
      positive,
    });
  });
  const newMs = (state.achievedMilestones || []).slice(before.milestonesCount);
  newMs.forEach((m) => {
    changes.push({ label: '成就', text: `新成志向《${m.title}》`, positive: true });
  });
  state.lastActionFeedback.changes = changes;
}

function executeFullAnnualRollover(C, state, actionIds, quarterOnlyForWage) {
  state._turnHighlight = null;
  state.currentEraUpdates = [];
  const turnBefore = captureTurnSnapshot(state);

  // Step 1: 重算动态 8 维性别处境
  buildGenderContext(C, state);

  // Step 2–3: 执行本季/本年安排的行动
  processActions(C, state, actionIds);

  // Step 4: 家计现金流、历史币制通胀与 B0–B6 企业年度经营 + 名作版税分红
  const econSummary = settleAnnualEconomy(C, state, { quarterOnlyForWage });
  const royaltyRes = settleAnnualCreationRoyalties(state);
  if (econSummary.shock) addLog(state, `【币制物价】${econSummary.shock}`, 'bad', 'economy');
  if (econSummary.sharedNote && state.lastActionFeedback) {
    state.lastActionFeedback.outcomes.push(`${econSummary.sharedNote}。`);
  }
  if (royaltyRes && state.lastActionFeedback) {
    state.lastActionFeedback.outcomes.push(`传世名作《${royaltyRes.topWork?.title || '代表作'}》等今年汇来版税/商誉红利 +${royaltyRes.totalCash} 现钞！`);
  }

  // Step 5: 通用岗位安排答复与跨领域试做队列
  processWorkArrangement(C, state);
  processCareerApplications(C, state);

  // Step 6: 防饥饿分层事件调度（当年唯一主生活叙事）
  processOrdinaryLife(C, state);

  // Step 7: 时代锚点按实际地域/年份/知情渠道触发
  processEraEvents(C, state);

  // Step 8: 推进父母、配偶、子女、持续人物自主生活、公共生活动态与身体/健康/衰老
  const parentNote = tickParentsLifecycle(C, state);
  const spouseNote = tickSpouseAndMarriage(C, state);
  const childNote = tickChildrenLifecycle(state);
  const socialNote = tickAutonomousPeople(C, state);
  tickPublicLifeDynamics(C, state);
  tickHealthAndBody(C, state);
  evaluateMilestones(C, state);
  recordTurnChangesOnFeedback(state, turnBefore);

  const hadWorkThisYear = state.lived.career?.lastWork?.year === state.year;
  const workRecord = hadWorkThisYear ? state.lived.career.lastWork : recordAnnualCareerWork(C, state, 'routine');

  // Step 9: 先检查本年危机时间缩放与常规关键抉择；若均无，依次检查时代浪潮亲历、连续羁绊/传奇史诗、突发波澜/叩门/奇迹！
  const crisisTriggered = checkAndTriggerCrisis(C, state, { resumeFinishYear: true });
  collectDecisions(C, state);
  const waveTriggered = (!crisisTriggered && !state.pendingDecision)
    ? checkAndTriggerEraWave(C, state, { resumeFinishYear: true })
    : null;
  const arcTriggered = (!crisisTriggered && !state.pendingDecision && !waveTriggered)
    ? checkAndTriggerStoryArc(C, state, { resumeFinishYear: true })
    : null;
  const encounterTriggered = (!crisisTriggered && !state.pendingDecision && !waveTriggered && !arcTriggered)
    ? checkAndTriggerEncounter(C, state, { resumeFinishYear: true })
    : null;

  // Step 10: 生成情境化第一人称内心独白并归档年度具体生活记录
  const thought = composeInnerThought(state, { highlight: state._turnHighlight });
  const yearRecord = {
    year: state.year,
    location: state.post1949?.place || state.identity.place,
    work: workRecord,
    family: parentNote || childNote || null,
    relationship: spouseNote || null,
    health: state.lived.health?.current?.text || null,
    social: socialNote || null,
    thought,
    decision: null,
  };
  state.lived.lastYear = yearRecord;
  state.lived.yearHistory.push(yearRecord);

  // Step 11: 若无危机微距、时代浪潮、长线羁绊、突发奇遇与待决抉择，则进入下一年或结算死亡
  if (!crisisTriggered && !state.pendingDecision && !waveTriggered && !arcTriggered && !encounterTriggered) finishYear(C, state);
  return state;
}

// 弹性四季主推进入口：
// - annual 模式或 seasonal 冬季（season === 3）：执行权威年终 11 步总账
// - seasonal 春/夏/秋（season = 0/1/2）：执行季度轻结算、刷新时令市价、检查危机时间缩放与突发奇遇并推入下一季！
export function advanceSeason(C, state, actionIds = []) {
  if (state.over) throw new Error('此生已经结束');
  if (state.activeCrisis) throw new Error('请先定夺当前号外危机微距再继续推进');
  if (state.historyParticipation?.activeWave) throw new Error('请先定夺当前时代浪潮历史抉择再继续推进');
  if (state.storyArcs?.active) throw new Error('请先定夺眼前这幕长线羁绊剧情再继续推进');
  if (state.activeEncounter) throw new Error('请先应对眼前的突发奇遇再继续推进');
  if (state.pendingDecision) throw new Error('请先作出当前关键抉择再推进');

  state.timeMode = computeTimeMode(state.age, state.pacePreference || 'adaptive');
  state.lastEncounterOutcome = null;
  buildGenderContext(C, state);

  // 按年模式，或四季模式的冬季年末 -> 执行权威年终总账
  if (state.timeMode === 'annual' || (state.season || 0) >= 3) {
    return executeFullAnnualRollover(C, state, actionIds, state.timeMode === 'seasonal');
  }

  // 春 / 夏 / 秋三季轻结算
  state._turnHighlight = null;
  const turnBefore = captureTurnSnapshot(state);
  const curSeason = clamp(Number(state.season || 0), 0, 2);
  const seasonName = SEASON_NAMES[curSeason];

  processActions(C, state, actionIds);
  const seasonEcon = settleSeasonalEconomy(C, state);
  evaluateMilestones(C, state);
  recordTurnChangesOnFeedback(state, turnBefore);
  if (seasonEcon.seasonalNote) {
    addLog(state, `【时令·${seasonName}】${seasonEcon.seasonalNote}`, 'info', 'season');
  }

  // 推进至下一季节并恢复季度精神 +4（宽敞独院及以上居所额外 +1，不超过上限）
  state.season = curSeason + 1;
  state.spirit = clamp(state.spirit + 4 + ((state.residenceTier || 0) >= 2 ? 1 : 0), 0, state.spiritMax);
  resetTownSeasonCounters(state);

  // 为新进入的季节（夏/秋/冬）生成当季具体生活场景与新内心独白，告别 50 年复读同一句！
  const nextTownProf = getTownProfile(C, state);
  const seasonalStory = composeSeasonalStory(C, state, nextTownProf);
  state.seasonSnapshot = {
    year: state.year,
    season: state.season,
    seasonName: SEASON_NAMES[state.season] || '夏',
    place: nextTownProf.placeName,
    title: seasonalStory.title,
    text: seasonalStory.text,
    vignette: nextTownProf.seasonVignette,
    netCash: seasonEcon.netCash,
    seasonalNote: seasonEcon.seasonalNote,
  };
  composeInnerThought(state, { highlight: state._turnHighlight });

  // 先检查进入新季节是否触发危机时间缩放；若无，依次检查连续羁绊/传奇史诗、市井突发/叩门/奇迹！（时代浪潮在春/夏/秋于时代近况卡内高亮可随时主动点入，年终未点再温和弹出）
  const crisisHit = checkAndTriggerCrisis(C, state, { resumeFinishYear: false });
  if (!crisisHit) {
    const arcHit = checkAndTriggerStoryArc(C, state, { resumeFinishYear: false });
    if (!arcHit) {
      checkAndTriggerEncounter(C, state, { resumeFinishYear: false });
    }
  }
  return state;
}

// 完整向后兼容的年度推进封装：
export function advanceYear(C, state, actionIds = []) {
  if (state.over) throw new Error('此生已经结束');
  if (state.activeCrisis) throw new Error('请先定夺当前号外危机微距再推进下一年');
  if (state.historyParticipation?.activeWave) throw new Error('请先定夺当前时代浪潮历史抉择再推进下一年');
  if (state.storyArcs?.active) throw new Error('请先定夺眼前这幕长线羁绊剧情再推进下一年');
  if (state.activeEncounter) throw new Error('请先应对眼前的突发奇遇再推进下一年');
  if (state.pendingDecision) throw new Error('请先作出当前关键抉择再推进下一年');

  state.timeMode = computeTimeMode(state.age, state.pacePreference || 'adaptive');
  if (state.timeMode === 'annual') {
    return advanceSeason(C, state, actionIds);
  }

  const startYear = state.year;
  advanceSeason(C, state, actionIds);
  let guard = 0;
  while (!state.over && !state.pendingDecision && !state.activeCrisis && !state.historyParticipation?.activeWave && !state.storyArcs?.active && !state.activeEncounter && state.year === startYear && guard < 4) {
    const plan = recommendedActions(C, state, 'steady');
    advanceSeason(C, state, plan);
    guard += 1;
  }
  return state;
}

export function resolveCrisisStep(C, state, optionId) {
  return resolveCrisisStepCore(C, state, optionId, () => {
    if (!state.pendingDecision && !state.historyParticipation?.activeWave && !state.storyArcs?.active && !state.activeEncounter && !state.over) finishYear(C, state);
  });
}

export function resolveEraWave(C, state, optionId) {
  return resolveEraWaveCore(C, state, optionId, () => {
    if (!state.pendingDecision && !state.activeCrisis && !state.storyArcs?.active && !state.activeEncounter && !state.over) finishYear(C, state);
  });
}

export function resolveStoryArcStep(C, state, optionId) {
  return resolveStoryArcStepCore(C, state, optionId, () => {
    if (!state.pendingDecision && !state.activeCrisis && !state.historyParticipation?.activeWave && !state.activeEncounter && !state.over) finishYear(C, state);
  });
}

export function resolveEncounter(C, state, optionId) {
  return resolveEncounterCore(C, state, optionId, () => {
    if (!state.pendingDecision && !state.activeCrisis && !state.historyParticipation?.activeWave && !state.storyArcs?.active && !state.over) finishYear(C, state);
  });
}

export function choose(C, state, optionId) {
  if (!state.pendingDecision) throw new Error('当前没有待处理的关键抉择');
  const decision = state.pendingDecision;
  const option = decision.options.find((item) => item.id === optionId);
  if (!option) throw new Error(`Unknown option ${optionId} for decision ${decision.id}`);
  if (!option.enabled) throw new Error(`Option ${optionId} is unavailable: ${option.disabledReason}`);

  applyDelta(C, state, option.delta);
  applyEconomyDelta(state, option.economyDelta);
  applySubjectEffects(state, option.subjectEffects);
  applyContactEffects(state, option.contactEffects);
  addChannels(state, option.channels);
  applyPublicEffect(C, state, option.publicEffect, `decision:${decision.id}:${option.id}`);

  if (option.echo) addUnique(state.echoes, option.echo);
  if (option.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, option.credentialGrant);
  }
  if (option.route) setRoute(C, state, option.route, `${decision.id}:${option.id}`);
  if (option.workArrangementAction) {
    const arrFact = beginWorkArrangement(C, state, option.workArrangementAction, option.workArrangementOpts || {});
    option.fact = option.fact || arrFact;
  }
  if (option.careerApplication) {
    submitCareerApplication(C, state, option.careerApplication.transitionId || option.careerApplication);
  }
  if (option.projectStart) {
    startProject(C, state, option.projectStart);
  }

  const familyKeys = C.familyDecisionKeys?.[state.familyKey] || {};
  if (decision.id === familyKeys.path) state.livelihoodKey = option.route || state.routeKey;
  if (decision.id === familyKeys.war) state.warTurnKey = option.warTurn || option.id;
  if (decision.id === 'postwar-settlement') state.postwarSettlementKey = option.id;

  if (option.post1949Choice) {
    state.post1949Choice = option.post1949Choice;
    state.finalChoice = option.post1949Choice;
    state.post1949.choice = option.post1949Choice;
    state.post1949.region = C.post1949Paths?.[option.post1949Choice]?.name || option.post1949Choice;
    if (option.post1949Choice === 'mainland') {
      const cleanHome = String(state.identity.place || '家乡城关')
        .replace(/上海租界/g, '上海市区')
        .replace(/.*迁入([^）)]+)[）)]?/, '$1');
      state.post1949.place = cleanHome;
    } else {
      state.post1949.place = C.post1949Paths?.[option.post1949Choice]?.place || state.identity.place;
    }
    state.milestones.push({ year: state.year, id: 'milestone-1949', text: '民国阶段落幕，人生在新的天地里继续。' });
  }
  if (option.postProfile) {
    Object.keys(option.postProfile).forEach((k) => {
      if (k === 'place' && option.postProfile[k] === '中国大陆的现有落脚处') return;
      state.post1949[k] = option.postProfile[k];
    });
  }
  if (decision.id === 'post49-arrival') resolvePost1949Relationship(state, option);
  if (option.employmentEntry) resolveEmployment(C, state, `${decision.id}:${option.id}`, option.employmentEntry);
  if (decision.id === 'later-life-livelihood') resolveLaterLifeEmployment(C, state, option.id);
  if (option.relationshipEntry) applyRelationshipEntry(C, state, option.relationshipEntry);
  if (option.relationshipResolution) applyRelationshipResolution(state, option.relationshipResolution);
  if (decision.id === 'family-future') applyFamilyFuture(C, state, option.id);
  if (String(decision.id || '').startsWith('child-')) applyChildMilestoneChoice(C, state, decision.id, option.id);
  if (String(decision.id || '').startsWith('project-crossroad:')) applyProjectCrossroadChoice(C, state, decision.id, option.id);
  if (option.enterpriseStart) startDecisionEnterprise(C, state, option.enterpriseStart, `decision:${decision.id}:${option.id}`);
  if (option.spouseStatus && state.subjects?.spouse) state.subjects.spouse.status = option.spouseStatus;

  if (option.fact) {
    addFact(state, {
      id: decision.id === 'final-1949' ? 'final-1949' : `${decision.id}:${option.id}`,
      kind: decision.id === 'final-1949' ? 'milestone' : 'decision',
      text: option.fact,
      source: decision.id,
      ending: decision.id === 'final-1949' ? false : Boolean(option.endingFact),
    });
  }

  addLog(state, `【抉择·${decision.title}】${option.label}。`, 'choice', 'choice');
  state.decisionHistory.push({ year: state.year, decisionId: decision.id, optionId: option.id });
  if (state.lived?.lastYear) state.lived.lastYear.decision = `${decision.title}：${option.label}`;
  addUnique(state.firedDecisions, decision.id);
  evaluateMilestones(C, state);

  state.pendingDecision = state.pendingDecisionQueue.shift() || null;
  if (!state.pendingDecision && !state.activeCrisis && !state.historyParticipation?.activeWave && !state.storyArcs?.active && !state.activeEncounter) finishYear(C, state);
  return state;
}

// 智能快进引擎（最多连跳 maxYears 年，兼容弹性四季，遇危机微距/时代浪潮/长线羁绊/突发奇遇/关键抉择/重病/亲人辞世/旧日回响立即停下！）
export function fastForwardToNextEvent(C, state, strategy = 'steady', maxYears = 5) {
  if (state.over || state.pendingDecision || state.activeCrisis || state.historyParticipation?.activeWave || state.storyArcs?.active || state.activeEncounter) {
    return { state, yearsSkipped: 0, seasonsSkipped: 0, summary: null };
  }

  const startYear = state.year;
  const highlights = [];
  let seasonsSkipped = 0;
  let stopReason = '已连续推进一段岁月，停下请你亲自把关';
  const maxSteps = maxYears * 4 + 2;

  while (!state.over && !state.pendingDecision && !state.activeCrisis && !state.historyParticipation?.activeWave && !state.storyArcs?.active && !state.activeEncounter && (state.year - startYear) < maxYears && seasonsSkipped < maxSteps) {
    const prevYear = state.year;
    const plan = recommendedActions(C, state, strategy);
    advanceSeason(C, state, plan);
    seasonsSkipped += 1;

    if (state.currentEraUpdates?.length && state.year !== prevYear) {
      highlights.push(`${prevYear} 年：${state.currentEraUpdates[0].title}`);
    }
    if (state.lastOrdinaryEvent?.kind === 'scene' && state.year !== prevYear && highlights.length < 4) {
      highlights.push(`${prevYear} 年：${state.lastOrdinaryEvent.title}`);
    }

    if (state.over) { stopReason = '此生已至终点'; break; }
    if (state.activeCrisis) { stopReason = `触发号外危机「${state.activeCrisis.title}」`; break; }
    if (state.historyParticipation?.activeWave) { stopReason = `时代浪潮呼唤：「${state.historyParticipation.activeWave.title}」`; break; }
    if (state.storyArcs?.active) { stopReason = `长线羁绊展开：「${state.storyArcs.active.arcTitle} · ${state.storyArcs.active.actTitle}」`; break; }
    if (state.activeEncounter) { stopReason = `${state.activeEncounter.badge}：「${state.activeEncounter.title}」`; break; }
    if (state.pendingDecision) { stopReason = `触发关键抉择「${state.pendingDecision.title}」`; break; }
    if (state._turnHighlight) {
      const map = {
        'parent-death': '家中至亲辞世',
        'spouse-death': '伴侣辞世',
        'project-complete': `企划「${state._turnHighlight.title}」落成`,
        'project-milestone': `企划「${state._turnHighlight.title}」迈入新阶段`,
        'career-trial': `收到「${state._turnHighlight.title}」试做通知`,
        'career-retained': `获正式留用转入「${state._turnHighlight.title}」`,
        'crisis-complete': `历过危机「${state._turnHighlight.title}」`,
        'story-arc-complete': `半生剧目「${state._turnHighlight.title}」落下帷幕`,
        retired: `${state._turnHighlight.title}`,
        payoff: `旧日因果回响：「${state._turnHighlight.title}」`,
      };
      stopReason = map[state._turnHighlight.type] || '迎来重要人生转折';
      break;
    }
    if (state.lived?.health?.current?.status === 'active' && state.res.health <= 38) {
      stopReason = `突发「${state.lived.health.current.condition}」，亟需决定是否求医休养`;
      break;
    }
    if (state.year === 1948 && state.season === 2) {
      stopReason = '行至 1948 年秋历史紧要关口';
      break;
    }
    if (state.year === 1949 && state.season === 0) {
      stopReason = '行至 1949 年历史分水岭';
      break;
    }
  }

  const endYear = state.over ? state.endYear : state.year;
  const yearsSkipped = Math.max(0, endYear - startYear);
  const summary = (yearsSkipped >= 1 || seasonsSkipped >= 2)
    ? {
        fromYear: startYear,
        toYear: endYear,
        yearsSkipped,
        seasonsSkipped,
        strategy,
        stopReason,
        highlights: highlights.slice(0, 4),
      }
    : null;
  state.lastFastForwardSummary = summary;
  return { state, yearsSkipped, seasonsSkipped, summary };
}
