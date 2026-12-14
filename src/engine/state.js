// schema 10 状态创建、确定性导出/校验和、以及 schema 4 / 5 / 6 / 7 / 8 / 9 -> 10 向下兼容迁移
import { clone, clamp, addUnique, stableIndex, fnv1aChecksum, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { createInitialEconomyLedger, emptyEconomicLife, ensureEconomicLife, ensureEconomyLedger, ensureLivingAssets, computeClassPosition, SEASON_NAMES } from './economy.js';
import { buildGenderContext, ensureBodyLife, computeNaturalDeathAge } from './health-gender.js';
import { ensureWorkArrangement, ensureCareerApplications, ensureEmployment, routeDomainKey, routeLabelFor, enterRouteCareer, recordCanonicalRoute } from './career.js';
import { ensurePublicLife } from './public-life.js';
import { ensureProjects } from './projects.js';
import { ensureTownState } from './town.js';
import { ensureCrisisFields, markPastHistoricalCrises } from './crisis.js';
import { ensureEncounterFields } from './encounters.js';
import { ensureStoryArcs } from './story-arcs.js';
import { ensureMilestonesState, evaluateMilestones } from './milestones.js';
import { ensureHistoryParticipation, applyOpeningTalents } from './history-waves.js';
import { ensureCreations } from './creations.js';
import { buildEndingFacts, buildEndingNarrative } from './ending.js';

export const SAVE_SCHEMA_VERSION = 10;
export const ENGINE_VERSION = '4.0.0';
export const REGISTRY_VERSION = 'design-v6.0.0';

export function computeTimeMode(age, pacePreference = 'adaptive') {
  if (pacePreference === 'annual-fast') return 'annual';
  if (pacePreference === 'seasonal-always') return age >= 13 ? 'seasonal' : 'annual';
  return (age >= 13 && age <= 64) ? 'seasonal' : 'annual';
}

export function setPacePreference(state, pref = 'adaptive') {
  const valid = ['adaptive', 'seasonal-always', 'annual-fast'];
  const next = valid.includes(pref) ? pref : 'adaptive';
  state.pacePreference = next;
  state.timeMode = computeTimeMode(state.age, next);
  if (state.timeMode === 'annual') state.season = 0;
  return state;
}

export function chapterOf(state) {
  if (state.life?.status === 'dead') return 'death';
  if (state.age < 18) return 'childhood';
  if (state.year < 1937) return 'livelihood';
  if (state.year <= 1945) return 'war';
  if (state.year <= 1949) return 'postwar';
  if (state.age < 60) return 'post1949';
  return 'late-life';
}

export function ensureLivedLife(C, state) {
  const parentProfiles = C.parentProfiles?.[state.familyKey] || {};
  const defaults = {
    parents: {},
    relationship: {
      status: 'single', spouse: null, startedYear: null, livingArrangement: null,
      lastInteraction: '尚未形成伴侣关系。', lastInteractionYear: null, conflictCount: 0, history: [],
    },
    children: [],
    career: {
      routeKey: null, phase: 'not-started', kind: null, role: null, workplace: null, employer: null,
      supervisor: null, colleague: null, publicPerson: null, duties: null, terms: null,
      active: false, startedYear: null, retiredYear: null, lastWork: null, nextStep: null, history: [], transitions: [], business: null,
    },
    health: { current: null, lastEpisode: null, history: [], treatedCount: 0 },
    social: { lastUpdate: null, history: [] },
    inner: { current: '初来人世，眼前先是屋檐下的烟火与家人的低语。', history: [] },
    yearHistory: [],
    lastYear: null,
  };
  state.lived = Object.assign(defaults, state.lived || {});
  state.lived.relationship = Object.assign(defaults.relationship, state.lived.relationship || {});
  state.lived.career = Object.assign(defaults.career, state.lived.career || {});
  state.lived.health = Object.assign(defaults.health, state.lived.health || {});
  state.lived.social = Object.assign(defaults.social, state.lived.social || {});
  state.lived.inner = Object.assign(defaults.inner, state.lived.inner || {});

  Object.keys(parentProfiles).forEach((key) => {
    const profile = parentProfiles[key];
    const subject = state.subjects?.[key];
    const deathAge = clamp(Number(profile.deathAgeBase || 72) + stableIndex(`${state.seed}:${key}:parent-age`, 9) - 4, 50, 88);
    const existing = state.lived.parents[key] || {};
    state.lived.parents[key] = Object.assign({
      key,
      name: profile.name,
      born: profile.born,
      occupation: profile.occupation,
      targetDeathYear: profile.born + deathAge,
      status: subject ? subject.status : 'alive',
      health: subject?.health != null ? subject.health : 55,
      place: state.identity.place,
      lastActivity: profile.activities?.[0] || profile.occupation,
      lastWords: profile.words?.[0] || '把眼前的日子过稳当。',
      lastUpdateYear: state.identity.born,
      deathYear: null,
      confirmationYear: null,
      history: [],
    }, existing);
    if (subject) {
      subject.name = state.lived.parents[key].name;
      subject.occupation = state.lived.parents[key].occupation;
    }
  });
  return state.lived;
}

export function createGame(C, options = {}) {
  const family = C.families[options.familyKey];
  if (!family) throw new Error(`Unknown family: ${options.familyKey}`);
  const gender = options.gender === '女' ? '女' : '男';
  const name = String(options.name || family.defaultNames?.[gender] || `${family.name}之子`).trim();
  const seed = Number.isFinite(Number(options.seed)) ? Math.max(1, Math.floor(Number(options.seed))) : 1;
  const canonicalFamilyKey = C.runtimeFamilyDesignMap?.[options.familyKey] || options.familyKey;

  const contacts = {};
  Object.keys(family.contacts || {}).forEach((id) => {
    const src = family.contacts[id];
    contacts[id] = Object.assign({
      id,
      status: 'nearby',
      relation: 28,
      agency: 72,
      born: family.born - 12 + stableIndex(`${seed}:${id}:b`, 16),
      location: family.place,
      agenda: src.agenda || '安顿当下营生与家口',
      boundary: src.boundary || '公私分明，不轻易替人作保',
      currentActivity: src.role,
      lastWords: '刚知人事，家里长辈各忙各的活计。',
      lastInteractYear: family.born,
      lastUpdateYear: family.born,
      history: [],
    }, clone(src));
  });

  const state = {
    version: ENGINE_VERSION,
    schemaVersion: SAVE_SCHEMA_VERSION,
    registryVersion: REGISTRY_VERSION,
    canonicalFamilyKey,
    identity: {
      id: `${options.familyKey}-${seed}`,
      name,
      gender,
      sex: gender === '女' ? 'female' : 'male',
      familyKey: options.familyKey,
      canonicalFamilyKey,
      familyName: family.name,
      born: family.born,
      place: family.place,
    },
    familyKey: options.familyKey,
    routeKey: null,
    routeDomainKey: null,
    routeLabel: null,
    routeHistory: [],
    domainHistory: [],
    careerHistory: [],
    activeTransitionProfile: null,
    workArrangement: null,
    careerApplications: [],
    credentials: [],
    projects: [],
    economyLedger: createInitialEconomyLedger(options.familyKey, family.born),
    economicLife: emptyEconomicLife(),
    classPosition: null,
    genderContext: null,
    bodyLife: null,
    migrationHistory: [],
    year: family.born,
    age: 0,
    season: 0,
    pacePreference: options.pacePreference || 'adaptive',
    timeMode: computeTimeMode(0, options.pacePreference || 'adaptive'),
    townState: null,
    seasonSnapshot: null,
    activeCrisis: null,
    completedCrises: [],
    activeEncounter: null,
    firedEncounters: [],
    miraclesCount: 0,
    encounterStepCounter: 0,
    lastEncounterStep: -99,
    lastMiracleStep: -99,
    delayedPayoffs: [],
    lastEncounterOutcome: null,
    attrs: clone(family.start),
    res: clone(family.startRes),
    subjects: clone(family.subjects),
    contacts,
    spirit: C.spiritMax || 12,
    spiritMax: C.spiritMax || 12,
    information: { channels: [], lastLearnedYear: null },
    knownEvents: [],
    unknownImpacts: [],
    echoes: [],
    facts: [],
    log: [],
    curve: [],
    actionHistory: [],
    annualNarratives: [],
    firedOrdinaryEvents: [],
    firedOrdinaryYearMap: {},
    recentSceneBuckets: [],
    lastOrdinaryEvent: null,
    eraHistory: [],
    currentEraUpdates: [],
    contactHistory: [],
    firedEvents: [],
    firedDecisions: [],
    deferredDecisions: [],
    decisionHistory: [],
    pendingDecision: null,
    pendingDecisionQueue: [],
    randomState: seed >>> 0,
    seed,
    livelihoodKey: null,
    warTurnKey: null,
    postwarSettlementKey: null,
    publicLife: null,
    post1949Choice: null,
    post1949: {
      choice: null, region: null, arrival: null, place: null, livelihood: null,
      livelihoodLater: null, companions: null, leftBehind: null, correspondence: null, care: null, legacy: null,
      employment: null,
    },
    life: {
      status: 'alive',
      dangerSince: null,
      naturalDeathAge: computeNaturalDeathAge(seed),
      deathOccurredYear: null,
      deathConfirmedYear: null,
      deathPlace: null,
      cause: null,
    },
    chapter: 'childhood',
    lastActionFeedback: null,
    lastFastForwardSummary: null,
    milestones: [],
    finalChoice: null,
    endYear: null,
    over: false,
    endingFacts: [],
    endingNarrative: '',
  };

  ensureLivedLife(C, state);
  ensurePublicLife(C, state);
  ensureEmployment(state);
  ensureWorkArrangement(state);
  ensureCareerApplications(state);
  ensureProjects(state);
  ensureBodyLife(state);
  ensureTownState(state);
  ensureCrisisFields(state);
  ensureEncounterFields(state);
  ensureStoryArcs(state);
  ensureMilestonesState(state);
  ensureLivingAssets(state);
  ensureCreations(state);
  state.marketRumor = null;
  applyOpeningTalents(C, state, options.talentIds || null);
  buildGenderContext(C, state);
  syncMoneyFromLedger(state);
  state.classPosition = computeClassPosition(state);

  addFact(state, {
    id: 'birth',
    year: family.born,
    kind: 'identity',
    text: `${name}于 ${family.born} 年出生在${family.place}的${family.name}。`,
    source: 'opening',
  });
  addLog(state, `出生于${family.name}（${family.place}）。此后一生尚未落笔。`, 'good', 'birth');
  return state;
}

export function exportGame(state, compact = true) {
  const cleanState = clone(state);
  delete cleanState._turnHighlight;
  const serializedState = JSON.stringify(cleanState);
  const envelope = {
    format: 'minguo-life-save',
    schemaVersion: SAVE_SCHEMA_VERSION,
    gameVersion: ENGINE_VERSION,
    registryVersion: REGISTRY_VERSION,
    exportedAt: new Date().toISOString(),
    checksum: fnv1aChecksum(serializedState),
    state: cleanState,
  };
  return compact ? JSON.stringify(envelope) : JSON.stringify(envelope, null, 2);
}

export function importGame(C, payload) {
  const raw = typeof payload === 'string' ? JSON.parse(payload) : clone(payload);
  const isEnvelope = Boolean(raw && raw.format === 'minguo-life-save');
  const source = isEnvelope ? raw.state : raw;
  if (!source || !source.identity || !source.familyKey || !C.families[source.familyKey]) {
    throw new Error('存档缺少有效的角色身份或出生家庭记录');
  }
  if (isEnvelope && raw.checksum && typeof payload === 'string') {
    const computed = fnv1aChecksum(JSON.stringify(source));
    if (computed !== raw.checksum) {
      // 允许手动修改 JSON 测试时带警告但不阻断兼容旧档；仅在显式损毁时报错
      if (raw.strictChecksum) throw new Error('存档校验和不匹配');
    }
  }

  const sourceSchema = Number(isEnvelope && raw.schemaVersion != null ? raw.schemaVersion : (source.schemaVersion || 4));
  const base = createGame(C, {
    familyKey: source.familyKey,
    gender: source.identity.gender || (source.identity.sex === 'female' ? '女' : '男'),
    name: source.identity.name,
    seed: source.seed,
  });

  const state = clone(source);
  Object.keys(base).forEach((k) => {
    if (state[k] == null) state[k] = clone(base[k]);
  });

  // 合并缺失嵌套结构，绝不伪造历史事实；同时向下同步新版联系人结识门槛、清洗后身份与跨年代 lifeBeats
  state.subjects = Object.assign(clone(base.subjects), state.subjects || {});
  state.contacts = Object.assign(clone(base.contacts), state.contacts || {});
  Object.keys(base.contacts || {}).forEach((cid) => {
    const saved = state.contacts[cid];
    const fresh = base.contacts[cid];
    if (!saved || !fresh) return;
    if (fresh.minAge != null && saved.minAge == null) saved.minAge = fresh.minAge;
    if ((!Array.isArray(saved.lifeBeats) || !saved.lifeBeats.length) && Array.isArray(fresh.lifeBeats) && fresh.lifeBeats.length) {
      saved.lifeBeats = clone(fresh.lifeBeats);
    }
    if (fresh.role && /后来|婚或不婚|长大后自己选择|核进货|核设备|核货单|核件数|为自己的判断|说明护理/.test(saved.role || '')) {
      saved.role = fresh.role;
    }
  });
  state.post1949 = Object.assign(clone(base.post1949), state.post1949 || {});
  state.life = Object.assign(clone(base.life), state.life || {});

  if (!state.identity.sex) {
    state.identity.sex = state.identity.gender === '女' ? 'female' : state.identity.gender === '男' ? 'male' : 'unknown';
  }
  state.canonicalFamilyKey = C.runtimeFamilyDesignMap?.[state.familyKey] || state.familyKey;
  state.identity.canonicalFamilyKey = state.canonicalFamilyKey;

  ensureLivedLife(C, state);
  ensurePublicLife(C, state);
  ensureEconomicLife(state);
  ensureEconomyLedger(state);
  ensureEmployment(state);
  ensureWorkArrangement(state);
  ensureCareerApplications(state);
  ensureProjects(state);
  ensureBodyLife(state);
  ensureTownState(state);
  ensureCrisisFields(state);
  ensureEncounterFields(state);
  ensureStoryArcs(state);
  ensureMilestonesState(state);
  ensureLivingAssets(state);
  ensureHistoryParticipation(state);
  ensureCreations(state);
  if (state.marketRumor === undefined) state.marketRumor = null;

  // 向下兼容正在进行中的纱厂女工旧档：若已入职 subei-millworker 但所在地仍停在苏北乡村，自动同步迁入城埠纱厂工房
  if (state.year < 1950 && state.routeKey === 'subei-millworker') {
    if (state.identity.place === '苏北乡村') state.identity.place = '城埠纱厂工房';
    if (state.townState && !state.townState.customRegionKey) state.townState.customRegionKey = 'shanghai';
    if (state.townState?.lastTownNote && /清河/.test(state.townState.lastTownNote)) state.townState.lastTownNote = null;
    if (state.contacts?.chen_fusheng) state.contacts.chen_fusheng.minAge = 0;
  }
  if (!state.over) evaluateMilestones(C, state);

  // 兼容旧版 v0.4 在 1949 年即结束的存档，无缝续接到 1950 年后半生
  if (!state.life.deathOccurredYear && state.over && state.year <= 1949) {
    const map = { mainland: 'mainland', hktw: 'hong-kong', overseas: 'overseas', 'in-motion': 'in-motion' };
    state.post1949Choice = state.post1949Choice || map[state.finalChoice] || 'mainland';
    state.post1949.choice = state.post1949Choice;
    state.post1949.region = C.post1949Paths?.[state.post1949Choice]?.name || state.post1949Choice;
    state.post1949.place = C.post1949Paths?.[state.post1949Choice]?.place || state.identity.place;
    state.over = false;
    state.endYear = null;
    state.endingFacts = [];
    state.endingNarrative = '';
    state.year = 1950;
    state.age = 1950 - state.identity.born;
    state.chapter = 'post1949';
    state.pendingDecision = null;
    state.pendingDecisionQueue = [];
    addUnique(state.firedDecisions, 'final-1949');
  }

  // schema 4 / 5 / 6 / 7 / 8 -> 9 迁移登记
  if (sourceSchema < SAVE_SCHEMA_VERSION) {
    if (!Array.isArray(state.migrationHistory)) state.migrationHistory = [];
    state.migrationHistory.push({
      migration: `schema-${sourceSchema}-to-${SAVE_SCHEMA_VERSION}`,
      fromSchema: sourceSchema,
      toSchema: SAVE_SCHEMA_VERSION,
      note: '按当前年份保守补齐弹性四季时钟、城埠市价、居所雅物、逐笔账单流水与晚年荣休字段，未伪造过往经历或历史事实。',
    });
    if (state.routeKey && (!state.domainHistory || !state.domainHistory.length)) {
      recordCanonicalRoute(C, state, state.routeKey, 'legacy-migration');
    }
    if (state.routeKey && !state.lived.career.role) {
      enterRouteCareer(C, state, state.routeKey, null, null, true);
    }
    if (sourceSchema < 8) {
      state.season = clamp(Number(state.season || 0), 0, 3);
      state.pacePreference = state.pacePreference || 'adaptive';
      state.activeCrisis = null;
      markPastHistoricalCrises(C, state);
    }
    if (sourceSchema < 9) {
      ensureLivingAssets(state);
      (state.economicLife?.enterprises || []).forEach((e) => {
        if (!e.strategy) e.strategy = 'steady';
      });
      (state.lived?.children || []).forEach((ch) => {
        if (!ch.aptitude) ch.aptitude = { book: 20, craft: 20, social: 20 };
        if (!Array.isArray(ch.grandchildren)) ch.grandchildren = [];
        if (!ch.milestonesTriggered) ch.milestonesTriggered = {};
      });
    }
    if (sourceSchema < 10) {
      ensureHistoryParticipation(state);
      ensureCreations(state);
      (C.eraWavesPack || []).forEach((w) => {
        if ((w.endYear || w.year) < state.year) addUnique(state.historyParticipation.completedIds, w.id);
      });
    }
  }

  state.schemaVersion = SAVE_SCHEMA_VERSION;
  state.version = ENGINE_VERSION;
  state.registryVersion = REGISTRY_VERSION;
  state.year = clamp(Number(state.year) || base.year, base.year, base.year + (C.maximumAge || 105));
  state.age = state.year - state.identity.born;
  state.timeMode = computeTimeMode(state.age, state.pacePreference || 'adaptive');
  if (state.timeMode === 'annual') state.season = 0;
  ensureTownState(state);
  state.randomState = Number(state.randomState) >>> 0;

  buildGenderContext(C, state);
  syncMoneyFromLedger(state);
  state.classPosition = computeClassPosition(state);

  if (state.over && state.life?.deathOccurredYear) {
    state.endingFacts = buildEndingFacts(C, state);
    state.endingNarrative = buildEndingNarrative(C, state);
  }
  return state;
}

export function saveSummary(C, state) {
  if (!state || !state.identity) return null;
  return {
    name: state.identity.name,
    gender: state.identity.gender,
    familyName: state.identity.familyName,
    year: state.year,
    season: state.season || 0,
    seasonName: SEASON_NAMES[state.season || 0] || '春',
    timeMode: state.timeMode || 'annual',
    age: state.age,
    place: state.post1949?.place || state.identity.place,
    routeName: routeLabelFor(C, state, state.routeKey) || '路径尚未定型',
    chapter: state.chapter,
    post1949Name: state.post1949Choice && C.post1949Paths?.[state.post1949Choice] ? C.post1949Paths[state.post1949Choice].name : null,
    over: Boolean(state.over),
    seed: state.seed,
  };
}
