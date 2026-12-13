// 防饥饿分层事件调度器、严格时空边界过滤、动态性别/岗位文本解析与时代锚点触发
import { has, addUnique, random, stableIndex, applyDelta, applySubjectEffects, applyContactEffects, addChannels, addFact, addLog } from './utils.js';
import { applyEconomyDelta } from './economy.js';
import { ensureEmployment, routeCareerProfileFor, effectiveWorkStatus } from './career.js';
import { publicConditionResult } from './public-life.js';

export function matchesScope(C, state, item) {
  if (!item) return false;
  if (item.year != null && state.year !== item.year) return false;
  if (item.minYear != null && state.year < item.minYear) return false;
  if (item.maxYear != null && state.year > item.maxYear) return false;
  if (item.yearByAge != null && state.age !== item.yearByAge) return false;
  if (item.minAge != null && state.age < item.minAge) return false;
  if (item.maxAge != null && state.age > item.maxAge) return false;

  // 严格时空隔离：1950 年以后绝不抽取任何未显式兼容后半生或非晚年年龄触发的民国旧乡场景
  if (state.year >= 1950 && !item.post1949Choices && !item.allowPost1949) {
    const isLateLifeAge = Number(item.yearByAge || 0) >= 50 || Number(item.minAge || 0) >= 50;
    const isExactPost50Year = Number(item.year || 0) >= 1950 || Number(item.minYear || 0) >= 1950;
    if (!isLateLifeAge && !isExactPost50Year) return false;
  }

  if (item.afterRouteYears != null) {
    const routeMoment = (state.routeHistory || []).slice().reverse().find((e) => e.to === state.routeKey);
    if (!routeMoment || state.year !== routeMoment.year + Number(item.afterRouteYears)) return false;
  }
  if (item.families && !has(item.families, state.familyKey)) return false;
  if (item.routes && !has(item.routes, state.routeKey)) return false;
  if (item.domains && !has(item.domains, state.routeDomainKey)) return false;
  if (item.post1949Choices && !has(item.post1949Choices, state.post1949Choice)) return false;
  if (item.familyOriginOnly && state.post1949Choice && state.post1949Choice !== 'mainland') return false;
  if (item.employmentStatuses && !has(item.employmentStatuses, ensureEmployment(state).status)) return false;
  if (item.genders && !has(item.genders, state.identity.gender)) return false;
  if (item.requiresActiveWork && effectiveWorkStatus(state) === 'ended') return false;
  if (!publicConditionResult(C, state, item).ok) return false;

  if (item.requiresEchoes && !item.requiresEchoes.every((e) => has(state.echoes, e))) return false;
  if (item.requiresAnyEchoes && !item.requiresAnyEchoes.some((e) => has(state.echoes, e))) return false;
  if (item.excludesEchoes && item.excludesEchoes.some((e) => has(state.echoes, e))) return false;

  if (item.requiresSubjectStatus) {
    for (const [key, expected] of Object.entries(item.requiresSubjectStatus)) {
      if (!state.subjects[key] || state.subjects[key].status !== expected) return false;
    }
  }
  if (item.requiresSubjectNotStatus) {
    for (const [key, forbidden] of Object.entries(item.requiresSubjectNotStatus)) {
      if (state.subjects[key] && state.subjects[key].status === forbidden) return false;
    }
  }
  if (item.minDebt != null && (state.economyLedger?.holdings?.debt || 0) < item.minDebt) return false;
  if (item.requiresEnterprise && !(state.economicLife?.enterprises || []).some((e) => e.status === 'operating')) return false;
  return true;
}

export function resolveSceneText(C, state, event) {
  const genderText = event.textByGender && event.textByGender[state.identity.gender];
  let text = String(genderText || event.text || '');
  const profile = routeCareerProfileFor(C, state, state.routeKey) || {};
  const replacements = {
    '{name}': state.identity.name,
    '{place}': state.post1949?.place || state.identity.place,
    '{role}': state.lived?.career?.role || profile.role || '手艺人',
    '{workplace}': state.lived?.career?.workplace || profile.workplace || state.identity.place,
    '{employer}': state.lived?.career?.employer || profile.employer || '东家',
    '{supervisor}': state.lived?.career?.supervisor || profile.supervisor || '管事',
    '{colleague}': state.lived?.career?.colleague || profile.colleague || '同行',
    '{publicPerson}': state.lived?.career?.publicPerson || profile.publicPerson || '老主顾',
    '{mother}': state.lived?.parents?.mother?.name || '母亲',
    '{father}': state.lived?.parents?.father?.name || '父亲',
    '{spouse}': state.lived?.relationship?.spouse?.name || '伴侣',
  };
  Object.keys(replacements).forEach((token) => {
    if (text.includes(token)) text = text.split(token).join(replacements[token]);
  });
  return text;
}

function classifyBucket(event) {
  if (event.bucket) return event.bucket;
  if (event.requiresEchoes || event.requiresAnyEchoes) return 'echo';
  if (event.post1949Choices) return 'post1949';
  if (event.densityPack === 'family-life-v1') return 'family';
  if (event.densityPack === 'route-work-v1') return 'livelihood';
  if (event.routes && event.routes.length) return 'livelihood';
  if (event.families && event.families.length) return 'family';
  return 'general';
}

// 防饥饿分层冷却调度：绝不让单一高优先级池饿死手写家庭/职业/后半生场景！
export function processOrdinaryLife(C, state) {
  const firedMap = state.firedOrdinaryYearMap || (state.firedOrdinaryYearMap = {});
  const recentBuckets = (state.recentSceneBuckets || (state.recentSceneBuckets = []));
  const lastBucket = recentBuckets[recentBuckets.length - 1] || null;

  const candidates = (C.ordinaryEvents || []).filter((ev) => {
    // 一次性回响或已触发事件：非重复事件永不重复，可重复动态事件遵守 5 年冷却
    const lastFiredYear = firedMap[ev.id];
    if (lastFiredYear != null) {
      if (!ev.repeatable) return false;
      if (state.year - lastFiredYear < 5) return false;
    } else if (has(state.firedOrdinaryEvents, ev.id)) {
      return false;
    }
    return matchesScope(C, state, ev);
  });

  let picked = null;
  if (candidates.length) {
    // 1. 强制当年精确触发的高优回响（如指定 year === state.year 的选择后果）
    const exactEchoes = candidates.filter((ev) => (ev.requiresEchoes || ev.requiresAnyEchoes) && ev.year === state.year);
    if (exactEchoes.length) {
      picked = exactEchoes[Math.floor(random(state) * exactEchoes.length)];
    } else {
      // 2. 分层打分加权（避免旧版 priority===max 绝对饿死低 1 分的手写场景）
      const scored = candidates.map((ev) => {
        const bucket = classifyBucket(ev);
        let weight = Number(ev.priority || 18);
        // 刚刚上一年才出过回响，适当给手写家庭/职业/经济/后半生让路
        if (bucket === 'echo' && lastBucket === 'echo') weight -= 16;
        // 近 2 年用过同桶轻微衰减，鼓励九大内容桶轮换呼吸
        const recentCount = recentBuckets.slice(-2).filter((b) => b === bucket).length;
        weight -= recentCount * 5;
        // 1950+ 强烈优先后半生分代场景
        if (state.year >= 1950 && bucket === 'post1949') weight += 18;
        // 优先让精写家庭/职业/经济/企划场景露脸
        if (['family', 'livelihood', 'enterprise', 'relation', 'health'].includes(bucket)) weight += 4;
        return { ev, bucket, weight };
      });
      scored.sort((a, b) => b.weight - a.weight);
      const topScore = scored[0].weight;
      // 从最高分差 6 分以内的优质候选池里确定性随机抽取，彻底消灭优先级饿死！
      const topBand = scored.filter((item) => item.weight >= topScore - 6);
      picked = topBand[Math.floor(random(state) * topBand.length)].ev;
    }
  }

  if (picked) {
    const bucket = classifyBucket(picked);
    addUnique(state.firedOrdinaryEvents, picked.id);
    firedMap[picked.id] = state.year;
    recentBuckets.push(bucket);
    if (recentBuckets.length > 6) recentBuckets.shift();

    const text = resolveSceneText(C, state, picked);
    applyDelta(C, state, picked.delta);
    applyEconomyDelta(state, picked.economyDelta);
    applySubjectEffects(state, picked.subjectEffects);
    applyContactEffects(state, picked.contactEffects);
    addChannels(state, picked.channels);

    const record = {
      year: state.year,
      id: picked.id,
      title: picked.title || '流年记事',
      bucket,
      kind: 'scene',
      text,
      effects: { gains: [], risks: [], affectedPeople: [], channels: [] },
    };
    state.lastOrdinaryEvent = record;
    state.annualNarratives.push(record);
    addLog(state, `【${record.title}】${text}`, '', 'ordinary');
    return record;
  }

  // 兜底年度节律（目标：后半生触发率 ≤ 15%）
  const rhythmKey = state.year >= 1950 && state.post1949Choice ? `post-${state.post1949Choice}` : (state.routeKey || state.familyKey);
  const rhythms = C.annualRhythms?.[rhythmKey] || C.annualRhythms?.[state.familyKey] || [
    '这一年四时更替，柴米油盐和人情账目照旧一件件落在眼前。',
  ];
  const raw = rhythms[stableIndex(`${state.seed}:rhythm:${state.year}:${rhythmKey}`, rhythms.length)];
  const text = resolveSceneText(C, state, { text: raw });
  const fallback = {
    year: state.year,
    id: `rhythm:${rhythmKey}:${state.year}`,
    title: state.year >= 1950 ? '此后常年' : '岁时常日',
    bucket: 'rhythm',
    kind: 'rhythm',
    text,
    effects: { gains: [], risks: [], affectedPeople: [], channels: [] },
  };
  state.lastOrdinaryEvent = fallback;
  state.annualNarratives.push(fallback);
  addLog(state, `【${fallback.title}】${text}`, '', 'ordinary');
  return fallback;
}

export function processEraEvents(C, state) {
  const fired = [];
  (C.events || []).forEach((ev) => {
    if (has(state.firedEvents, ev.id)) return;
    if (!matchesScope(C, state, ev)) return;

    addUnique(state.firedEvents, ev.id);
    applyDelta(C, state, ev.delta);
    applyEconomyDelta(state, ev.economyDelta);
    applySubjectEffects(state, ev.subjectEffects);
    applyContactEffects(state, ev.contactEffects);

    const known = !ev.knownThrough || ev.knownThrough.some((ch) => has(state.information.channels, ch));
    const displayTitle = known ? ev.title : (ev.unknownTitle || '街面风声先至，来由尚不真切');
    const displayText = known ? (ev.knownText || ev.text || '') : (ev.unknownText || ev.knownText || ev.text || '');

    if (ev.eraBrief) {
      const update = {
        id: ev.id,
        year: state.year,
        scope: ev.eraScope || (state.year >= 1950 ? (state.post1949?.region || '此后人生') : '时局近况'),
        title: displayTitle,
        eventTitle: ev.title,
        text: displayText,
        known,
        source: known && ev.historySource ? ev.historySource : null,
      };
      state.currentEraUpdates.push(update);
      state.eraHistory.push(update);
    }

    if (known) {
      addUnique(state.knownEvents, ev.id);
    } else {
      addUnique(state.unknownImpacts, ev.id);
    }

    if (ev.fact) {
      addFact(state, { id: `era:${ev.id}`, kind: 'era', text: ev.fact, source: ev.id });
    }
    addLog(state, `【时代近况·${displayTitle}】${displayText}`, 'info', 'era');
    fired.push(ev);
  });
  return fired;
}
