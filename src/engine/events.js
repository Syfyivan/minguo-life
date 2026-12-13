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
  if (item.requiresSingle) {
    const relStatus = state.lived?.relationship?.status;
    if (relStatus && !['single', 'delayed', 'single-by-choice'].includes(relStatus)) return false;
  }
  if (item.excludeMainlandPlannedEra) {
    if (state.year >= 1956 && state.year <= 1978 && (!state.post1949Choice || state.post1949Choice === 'mainland')) return false;
  }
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
    // 一次性回响或已触发事件：非重复事件永不重复，可重复动态事件遵守冷却（默认 5 年，企业/专项可自定义更长冷却）
    const lastFiredYear = firedMap[ev.id];
    if (lastFiredYear != null) {
      if (!ev.repeatable) return false;
      const cd = Number(ev.repeatCooldown || 5);
      if (state.year - lastFiredYear < cd) return false;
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

// 四季中段（夏/秋/冬）动态具体生活场景生成器：结合当下工作、企划、家口、人脉、字号、战乱通胀与地域时令，彻底告别 50 年复读同一句！
export function composeSeasonalStory(C, state, townProf) {
  const seasonIdx = Math.max(0, Math.min(3, Number(state.season || 0)));
  const seasonName = ['春', '夏', '秋', '冬'][seasonIdx];
  const place = townProf?.placeName || state.post1949?.place || state.identity.place;
  const recent = state.recentSeasonalKeys || (state.recentSeasonalKeys = []);
  const h = state.economyLedger?.holdings || {};
  const candidates = [];

  const activeProj = (state.projects || []).find((p) => p.status === 'active');
  if (activeProj) {
    candidates.push({
      key: `proj:${activeProj.id}:${seasonIdx}`,
      title: `${seasonName}日筹划 · ${activeProj.title}`,
      text: `${seasonName}风掠过${place}，你在灯下摊开「${activeProj.title}」的细账（已进至 ${Math.round(activeProj.progress)}%），眼下正卡在「${activeProj.stages?.[activeProj.stageIndex] || '稳步推进'}」这一关，每一分精力与银钱都得算在刀刃上。`,
    });
  }

  const opBiz = (state.economicLife?.enterprises || []).find((e) => e.status === 'operating');
  if (opBiz) {
    const bizSeasonal = [
      `开春新客询价渐多，你在${opBiz.name}点验料头与雇员工票，盼着头一季开张顺当。`,
      `伏天里${opBiz.name}闷热难当，你吩咐灶上备足凉茶，一边盯紧交货期一边防着原料受潮。`,
      `秋市正旺，${opBiz.name}迎来全年最紧的几笔大单，账房算盘一直拨到二更才停。`,
      `岁末将近，你在${opBiz.name}逐笔催收旧货款，心里惦记着月底雇员工钱与年关花红。`,
    ][seasonIdx];
    candidates.push({
      key: `biz:${opBiz.id}:${seasonIdx}`,
      title: `${opBiz.name} · ${seasonName}季账务`,
      text: bizSeasonal,
    });
  }

  if (state.lived?.health?.current?.status === 'active') {
    const cond = state.lived.health.current.condition;
    candidates.push({
      key: `ill:${cond}:${seasonIdx}`,
      title: `${seasonName}令抱恙 · ${cond}`,
      text: `「${cond}」缠身未愈，遇上${place}的${seasonName}日气候更觉倦怠。药锅里文火咕嘟作响，你一边盘算药费一边提醒自己切莫再硬撑透支。`,
    });
  }

  const spouse = state.lived?.relationship?.spouse;
  if (spouse && state.lived.relationship.status === 'married' && spouse.status !== 'dead') {
    const spouseScene = [
      `${seasonName}日菜价微起，${spouse.name}在灯下同你一道翻检米缸与旧衣，把家里往后数月的开销重新码了一遍。`,
      `暑热难眠的夜里，你与${spouse.name}在院里摇着蒲扇低声说话，从彼此当下的营生聊到往后几十年的安稳去处。`,
      `秋凉渐重，${spouse.name}趁着新谷上市晒妥被褥、补好冬衣，屋里灯火虽不奢华却让人心里踏实。`,
      `冬风紧敲窗棂，你与${spouse.name}围着炭盆核完这一季账目，彼此商量着来年谁主外、谁多照应家口。`,
    ][seasonIdx];
    candidates.push({
      key: `spouse:${seasonIdx}`,
      title: `灯下家常 · 与${spouse.name}`,
      text: spouseScene,
    });
  }

  const child = (state.lived?.children || []).find((c) => c && c.name);
  if (child) {
    const cAge = Math.max(0, state.year - (child.born || state.year));
    candidates.push({
      key: `child:${child.name}:${seasonIdx}:${Math.floor(cAge / 4)}`,
      title: `${seasonName}日牵挂 · ${child.name}`,
      text: cAge < 16
        ? `${child.name}转眼已 ${cAge} 岁，${seasonName}日里个头又窜高了一截。你看着灯下温书或帮衬家务的身影，盘算着怎么替孩子多留一点底气。`
        : `${child.name}（${cAge} 岁）近来各有奔忙，${seasonName}日里捎来近况消息，你在欣慰之余也明白一代人终要走一代人的路。`,
    });
  }

  const livingContacts = Object.values(state.contacts || {}).filter((c) => c.status !== 'deceased' && c.status !== 'missing');
  if (livingContacts.length) {
    const c = livingContacts[stableIndex(`${state.seed}:${state.year}:${seasonIdx}:sc`, livingContacts.length)];
    candidates.push({
      key: `contact:${c.id}:${seasonIdx}`,
      title: `${seasonName}街偶遇 · ${c.label}`,
      text: `在${place}街口撞见${c.label}（${c.role}）。寒暄几句便知对方这阵子正为「${c.agenda || '自家营生'}」奔波，临别互道珍重，各奔前程。`,
    });
  }

  if (state.year >= 1937 && state.year <= 1945) {
    const warScene = [
      `战火延宕，${place}街头隔三差五响起防空警报，春荒粮价高悬，家家户户把干粮与证件放在伸手可及之处。`,
      `战时酷暑里街面人心浮动，报纸边角印满各地战讯，躲过一轮警报后商铺又默默卸下门板继续谋生。`,
      `秋风卷着传单掠过巷口，法币购买力暗暗缩水，懂行的街坊趁秋收能换半袋糙米绝不把纸钞压过夜。`,
      `战时寒冬炭贵如银，街口粥棚排起长队，能在乱世里保住一家温饱与体面已属不易。`,
    ][seasonIdx];
    candidates.push({
      key: `war:${seasonIdx}:${state.year % 2}`,
      title: `战时${seasonName}景 · ${place}`,
      text: warScene,
    });
  } else if (state.year >= 1946 && state.year <= 1949) {
    candidates.push({
      key: `postwar-infl:${seasonIdx}`,
      title: `物价潮涌 · ${state.year} 年${seasonName}`,
      text: `发薪日刚到，街坊便揣着钞票小跑去粮行换米。${place}的米价与金汇一日数变（眼下粮价 ${townProf?.prices?.grainBuy ?? 2}、金汇 ${townProf?.prices?.goldBuy ?? 2}），手里有存粮或硬通货才睡得安稳。`,
    });
  }

  if ((h.debt || 0) >= 8) {
    candidates.push({
      key: `debt:${seasonIdx}`,
      title: `旧债压肩 · ${seasonName}季盘账`,
      text: `账本上那笔 ${h.debt} 单位的旧债像块石头压在心口。${seasonName}日里每次路过钱庄与债主门前，你都暗暗算计着怎么先削掉一截本金止住利钱。`,
    });
  }

  const role = state.lived?.career?.role;
  const wp = state.lived?.career?.workplace || place;
  if (role && state.age >= 15) {
    const workSeasonal = [
      `开春复工，你在${wp}照常当值「${role}」，盘点开年活计与班次，盼着今年工钱落袋稳当。`,
      `盛夏时节在${wp}做「${role}」格外熬人，汗湿衣背却不敢松懈半分，生怕出一点差池丢了饭碗。`,
      `秋爽正值旺季，${wp}里单子与事务骤增，你凭着「${role}」的熟练手脚稳稳顶了下来。`,
      `岁暮寒深，${wp}开始清核全年账目与考成，你把经手的「${role}」事务一件件理清归档。`,
    ][seasonIdx];
    candidates.push({
      key: `work:${role}:${seasonIdx}`,
      title: `${seasonName}季当值 · ${role}`,
      text: workSeasonal,
    });
  }

  candidates.push({
    key: `region:${townProf?.regionKey || 'base'}:${seasonIdx}`,
    title: `${state.year} 年${seasonName} · ${townProf?.regionTitle || place}`,
    text: townProf?.seasonVignette || `${seasonName}风拂过${place}，街头巷尾依旧为柴米油盐与明日出路奔忙。`,
  });

  const fresh = candidates.filter((c) => !recent.includes(c.key));
  const pool = fresh.length ? fresh : candidates;
  const chosen = pool[stableIndex(`${state.seed}:${state.year}:${seasonIdx}:pick`, pool.length)];

  recent.push(chosen.key);
  if (recent.length > 8) recent.shift();
  return chosen;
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
