// 统一引擎工厂与标准导出 API（浏览器 ES Modules 与 Node.js 回归共用同一套代码）
import { createGame, exportGame, importGame, saveSummary, SAVE_SCHEMA_VERSION, ENGINE_VERSION } from './state.js';
import { stageOf, selectTurnActions, allAvailableActions, recommendedActions, describeActionEffects, describeEffects, ACTION_CATEGORY_LABELS } from './actions.js';
import { advanceYear, choose, fastForwardToNextEvent } from './loop.js';
import { buildLifeChapters, buildLifePortrait, buildEndingFacts, buildEndingNarrative, buildAtlasRecord } from './ending.js';
import { startProject, pauseOrAbandonProject, availableProjectTemplates } from './projects.js';
import { beginWorkArrangement, submitCareerApplication, eligibleCareerTransitions, routeCareerProfileFor, routeLabelFor, effectiveWorkStatus } from './career.js';
import { CURRENCY_REGIME_LABELS, computeClassPosition } from './economy.js';
import { exposureSummaryText } from './public-life.js';

export function createEngine(C) {
  if (!C) throw new Error('Content registry is required to initialize engine');

  return {
    VERSION: ENGINE_VERSION,
    SCHEMA_VERSION: SAVE_SCHEMA_VERSION,
    content: C,
    ACTION_CATEGORY_LABELS,
    CURRENCY_REGIME_LABELS,

    createGame: (options) => createGame(C, options),
    stageOf: (age) => stageOf(C, age),
    availableActions: (state, options) => (options && (options.includeHidden || options.rawAll)
      ? allAvailableActions(C, state, options)
      : selectTurnActions(C, state, options)),
    selectTurnActions: (state, options) => selectTurnActions(C, state, options),
    allAvailableActions: (state, options) => allAvailableActions(C, state, options),
    describeActionEffects: (state, action) => describeActionEffects(C, state, action),
    describeEffects: (state, item) => describeEffects(C, item),
    recommendedActions: (state, strategy) => recommendedActions(C, state, strategy),

    advanceYear: (state, actionIds) => advanceYear(C, state, actionIds),
    choose: (state, optionId) => choose(C, state, optionId),
    fastForward: (state, strategy, maxYears) => fastForwardToNextEvent(C, state, strategy, maxYears),

    startProject: (state, projectId) => startProject(C, state, projectId),
    pauseOrAbandonProject: (state, projectId, status) => pauseOrAbandonProject(state, projectId, status),
    availableProjectTemplates: (state) => availableProjectTemplates(C, state),

    beginWorkArrangement: (state, mode, opts) => beginWorkArrangement(C, state, mode, opts),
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
