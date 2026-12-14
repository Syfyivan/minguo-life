// 统一引擎工厂与标准导出 API（浏览器 ES Modules 与 Node.js 回归共用同一套代码，schema 10 / v4.0.0）
import { createGame, exportGame, importGame, saveSummary, setPacePreference, computeTimeMode, SAVE_SCHEMA_VERSION, ENGINE_VERSION } from './state.js';
import { stageOf, selectTurnActions, allAvailableActions, recommendedActions, describeActionEffects, describeEffects, ACTION_CATEGORY_LABELS, effectiveActionSpirit, evaluatePlanSpirit, nextSpiritRecoveryOf, isSingleUseAction } from './actions.js';
import { advanceSeason, advanceYear, choose, resolveCrisisStep, resolveEraWave, resolveStoryArcStep, resolveEncounter, fastForwardToNextEvent } from './loop.js';
import { checkAndTriggerEncounter, processDelayedPayoffs, ENCOUNTER_TIER_META } from './encounters.js';
import { checkAndTriggerStoryArc } from './story-arcs.js';
import { getAvailableEraWaves, findMatchingWaveForEraUpdate, openEraWave, checkAndTriggerEraWave, getTownOpportunityHooks, recruitLegendContact } from './history-waves.js';
import { CREATION_CATALOG, QUALITY_META, createMasterwork, suggestCreationTitle } from './creations.js';
import { TALENTS_PACK, TALENTS_BY_ID, pickOpeningTalentPool, pickDefaultTalents } from '../content/talents-pack.js';
import { getActiveMilestones, evaluateMilestones } from './milestones.js';
import { attemptRemarriage, isContactRomanceEligible, courtContact, renameChild } from './relationships.js';
import { computeMedicalFee } from './health-gender.js';
import { buildLifeChapters, buildLifePortrait, buildEndingFacts, buildEndingNarrative, buildAtlasRecord } from './ending.js';
import { startProject, pauseOrAbandonProject, availableProjectTemplates } from './projects.js';
import { beginWorkArrangement, submitCareerApplication, eligibleCareerTransitions, routeCareerProfileFor, routeLabelFor, effectiveWorkStatus, retireFromWork } from './career.js';
import { CURRENCY_REGIME_LABELS, SEASON_NAMES, ENTERPRISE_STRATEGIES, ENTERPRISE_TIER_UPGRADES, RESIDENCE_TIERS, HEIRLOOM_CATALOG, computeSeasonalPrices, computeClassPosition, getExpenseBreakdown, manageEnterprise, upgradeResidence, buyHeirloom } from './economy.js';
import { TOWN_DISTRICTS, PRE1949_RELOCATE_CITIES, computePropertyPrice, getTownProfile, executeFreeTownOp, performDistrictVisit, remainingSeasonSlots, seasonSlotCap } from './town.js';
import { checkAndTriggerCrisis } from './crisis.js';
import { exposureSummaryText } from './public-life.js';

export function createEngine(C) {
  if (!C) throw new Error('Content registry is required to initialize engine');

  return {
    VERSION: ENGINE_VERSION,
    SCHEMA_VERSION: SAVE_SCHEMA_VERSION,
    content: C,
    ACTION_CATEGORY_LABELS,
    CURRENCY_REGIME_LABELS,
    SEASON_NAMES,
    TOWN_DISTRICTS,
    PRE1949_RELOCATE_CITIES,
    ENCOUNTER_TIER_META,
    ENTERPRISE_STRATEGIES,
    ENTERPRISE_TIER_UPGRADES,
    RESIDENCE_TIERS,
    HEIRLOOM_CATALOG,
    TALENTS_PACK,
    TALENTS_BY_ID,
    CREATION_CATALOG,
    QUALITY_META,
    pickOpeningTalentPool,
    pickDefaultTalents,

    createGame: (options) => createGame(C, options),
    stageOf: (age) => stageOf(C, age),
    computeTimeMode,
    setPacePreference,
    seasonSlotCap: (state) => seasonSlotCap(C, state),
    remainingSeasonSlots: (state) => remainingSeasonSlots(C, state),
    effectiveActionSpirit,
    isSingleUseAction,
    evaluatePlanSpirit: (state, actionIds, lookup) => evaluatePlanSpirit(C, state, actionIds, lookup),
    nextSpiritRecoveryOf: (state) => nextSpiritRecoveryOf(C, state),

    availableActions: (state, options) => (options && (options.includeHidden || options.rawAll)
      ? allAvailableActions(C, state, options)
      : selectTurnActions(C, state, options)),
    selectTurnActions: (state, options) => selectTurnActions(C, state, options),
    allAvailableActions: (state, options) => allAvailableActions(C, state, options),
    describeActionEffects: (state, action) => describeActionEffects(C, state, action),
    describeEffects: (state, item) => describeEffects(C, item),
    recommendedActions: (state, strategy) => recommendedActions(C, state, strategy),

    advanceSeason: (state, actionIds) => advanceSeason(C, state, actionIds),
    advanceYear: (state, actionIds) => advanceYear(C, state, actionIds),
    choose: (state, optionId) => choose(C, state, optionId),
    resolveCrisisStep: (state, optionId) => resolveCrisisStep(C, state, optionId),
    checkAndTriggerCrisis: (state, opts) => checkAndTriggerCrisis(C, state, opts),
    getAvailableEraWaves: (state) => getAvailableEraWaves(C, state),
    findMatchingWaveForEraUpdate: (state, u) => findMatchingWaveForEraUpdate(C, state, u),
    openEraWave: (state, waveId, opts) => openEraWave(C, state, waveId, opts),
    checkAndTriggerEraWave: (state, opts) => checkAndTriggerEraWave(C, state, opts),
    resolveEraWave: (state, optionId) => resolveEraWave(C, state, optionId),
    getTownOpportunityHooks: (state) => getTownOpportunityHooks(C, state),
    recruitLegendContact,
    createMasterwork: (state, opts) => createMasterwork(C, state, opts),
    suggestCreationTitle,
    resolveStoryArcStep: (state, optionId) => resolveStoryArcStep(C, state, optionId),
    checkAndTriggerStoryArc: (state, opts) => checkAndTriggerStoryArc(C, state, opts),
    resolveEncounter: (state, optionId) => resolveEncounter(C, state, optionId),
    checkAndTriggerEncounter: (state, opts) => checkAndTriggerEncounter(C, state, opts),
    processDelayedPayoffs: (state) => processDelayedPayoffs(C, state),
    attemptRemarriage: (state, introducer) => attemptRemarriage(C, state, introducer),
    isContactRomanceEligible: (state, contact) => isContactRomanceEligible(state, contact),
    courtContact: (state, contactId, mode) => courtContact(C, state, contactId, mode),
    renameChild: (state, childIndex, newName) => renameChild(state, childIndex, newName),
    computeMedicalFee: (state, cond) => computeMedicalFee(state, cond),
    fastForward: (state, strategy, maxYears) => fastForwardToNextEvent(C, state, strategy, maxYears),

    getTownProfile: (state) => getTownProfile(C, state),
    computeSeasonalPrices,
    computePropertyPrice,
    getExpenseBreakdown: (state) => getExpenseBreakdown(C, state),
    manageEnterprise: (state, enterpriseId, action, opts) => manageEnterprise(C, state, enterpriseId, action, opts),
    upgradeResidence: (state) => upgradeResidence(C, state),
    buyHeirloom: (state, heirloomId) => buyHeirloom(C, state, heirloomId),
    executeFreeTownOp: (state, op) => executeFreeTownOp(C, state, op),
    performDistrictVisit: (state, districtId, opts) => performDistrictVisit(C, state, districtId, opts),

    startProject: (state, projectId) => startProject(C, state, projectId),
    pauseOrAbandonProject: (state, projectId, status) => pauseOrAbandonProject(C, state, projectId, status),
    availableProjectTemplates: (state) => availableProjectTemplates(C, state),
    getActiveMilestones: (state, limit) => getActiveMilestones(state, limit),
    evaluateMilestones: (state) => evaluateMilestones(C, state),

    beginWorkArrangement: (state, mode, opts) => beginWorkArrangement(C, state, mode, opts),
    retireFromWork: (state, reason) => retireFromWork(C, state, reason),
    submitCareerApplication: (state, transitionId) => submitCareerApplication(C, state, transitionId),
    eligibleCareerTransitions: (state) => eligibleCareerTransitions(C, state),
    routeCareerProfileFor: (state, routeKey) => routeCareerProfileFor(C, state, routeKey),
    routeLabelFor: (state, routeKey) => routeLabelFor(C, state, routeKey),
    effectiveWorkStatus: (state) => effectiveWorkStatus(state),
    computeClassPosition: (state) => computeClassPosition(state),
    exposureSummaryText: (exposure) => exposureSummaryText(exposure),

    buildLifeChapters: (state) => buildLifeChapters(C, state),
    buildLifePortrait: (state) => buildLifePortrait(C, state),
    buildEndingFacts: (state) => buildEndingFacts(C, state),
    buildEndingNarrative: (state) => buildEndingNarrative(C, state),
    buildAtlasRecord: (state) => buildAtlasRecord(C, state),

    exportGame: (state, compact) => exportGame(state, compact),
    importGame: (payload) => importGame(C, payload),
    saveSummary: (state) => saveSummary(C, state),
  };
}
