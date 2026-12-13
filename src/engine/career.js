// 通用职业履历、停工/短班/离岗状态机、跨领域申请转入引擎与 1949 后谋生链
import { clone, clamp, round1, has, addUnique, stableIndex, addFact, addLog, upsertEntity } from './utils.js';
import { ensureEconomicLife, applyEconomyDelta } from './economy.js';

export function routeDomainKey(C, routeKey) {
  return (routeKey && C.legacyRouteDomainMap && C.legacyRouteDomainMap[routeKey]) || null;
}

export function routeCareerProfileFor(C, state, routeKey) {
  const key = routeKey || state.routeKey;
  if (!key) return null;
  if (state.activeTransitionProfile && state.activeTransitionProfile.routeKey === key) {
    return state.activeTransitionProfile.profile;
  }
  const byGender = C.routeCareerProfilesByGender && C.routeCareerProfilesByGender[key];
  const gender = state?.identity?.gender || '男';
  return (byGender && byGender[gender]) || (C.routeCareerProfiles && C.routeCareerProfiles[key]) || null;
}

export function routeLabelFor(C, state, routeKey) {
  const key = routeKey || state.routeKey;
  if (!key) return null;
  if (state.activeTransitionProfile && state.activeTransitionProfile.routeKey === key) {
    return state.activeTransitionProfile.roleLabel || state.activeTransitionProfile.profile?.role;
  }
  const genderProfile = C.routeCareerProfilesByGender?.[key]?.[state?.identity?.gender];
  if (genderProfile && genderProfile.routeLabel) return genderProfile.routeLabel;
  return C.routes?.[key]?.name || key;
}

export function ensureWorkArrangement(state) {
  if (!state.workArrangement) {
    state.workArrangement = {
      routeKey: null,
      domainKey: null,
      status: 'full',
      effectiveYear: null,
      confirmedStatus: null,
      unpaidWages: 0,
      settledWages: 0,
      handoverPending: false,
      handoverNote: null,
      symptom: null,
      response: null,
      supervisor: null,
    };
  }
  return state.workArrangement;
}

export function effectiveWorkStatus(state) {
  const arr = state.workArrangement;
  if (!arr || !arr.routeKey || arr.routeKey !== state.routeKey) return 'full';
  if (arr.effectiveYear && state.year >= arr.effectiveYear && arr.confirmedStatus) {
    return arr.confirmedStatus;
  }
  return arr.status || 'full';
}

export function makeCareerEpisode(C, state, routeKey, startYear, endYear, source, status) {
  const profile = routeCareerProfileFor(C, state, routeKey);
  const domainKey = state.activeTransitionProfile?.routeKey === routeKey
    ? state.activeTransitionProfile.domainKey
    : routeDomainKey(C, routeKey);
  return {
    id: `career:${routeKey}:${startYear}`,
    domainKey,
    routeKey,
    routeLabel: routeLabelFor(C, state, routeKey),
    kind: profile?.kind || 'employment',
    role: profile?.role || null,
    workplace: profile?.workplace || null,
    employer: profile?.employer || null,
    supervisor: profile?.supervisor || null,
    colleague: profile?.colleague || null,
    publicPerson: profile?.publicPerson || null,
    terms: profile?.terms || null,
    duties: profile?.duties || null,
    startedYear: startYear,
    endedYear: endYear == null ? null : endYear,
    status: status || (endYear == null ? 'active' : 'ended'),
    source: source || 'decision',
  };
}

export function syncEconomicRouteEpisode(C, state, episode) {
  const econ = ensureEconomicLife(state);
  const profile = routeCareerProfileFor(C, state, episode.routeKey);
  if (!profile) return;
  const positionId = `position:${episode.routeKey}:${episode.startedYear}`;
  upsertEntity(econ.positions, positionId, {
    personId: state.identity.id,
    domainKey: episode.domainKey,
    routeKey: episode.routeKey,
    role: profile.role,
    workplace: profile.workplace,
    supervisor: profile.supervisor || null,
    colleague: profile.colleague || null,
    startedYear: episode.startedYear,
    endedYear: episode.endedYear,
    status: episode.status,
    source: episode.source,
  });
  if (profile.business) {
    const enterpriseId = `enterprise:${episode.routeKey}:${episode.startedYear}`;
    upsertEntity(econ.enterprises, enterpriseId, {
      name: profile.business.name,
      domainKey: episode.domainKey,
      kind: profile.kind,
      scaleTier: profile.business.scaleTier || 'B2',
      workplace: profile.workplace,
      supplier: profile.business.supplier || null,
      product: profile.business.product || null,
      employees: Number(profile.business.employees || 2),
      openedYear: episode.startedYear,
      closedYear: episode.endedYear,
      status: episode.status === 'active' ? 'operating' : 'ended-or-transferred',
      source: episode.source,
    });
  } else {
    upsertEntity(econ.employments, `employment:${episode.routeKey}:${episode.startedYear}`, {
      personId: state.identity.id,
      domainKey: episode.domainKey,
      routeKey: episode.routeKey,
      role: profile.role,
      workplace: profile.workplace,
      employer: profile.employer,
      supervisor: profile.supervisor || null,
      colleague: profile.colleague || null,
      publicPerson: profile.publicPerson || null,
      terms: profile.terms,
      duties: profile.duties || null,
      startedYear: episode.startedYear,
      endedYear: episode.endedYear,
      status: episode.status,
      source: episode.source,
    });
  }
}

export function installRouteContacts(C, state, routeKey, customContacts) {
  const list = customContacts || (C.routeContactProfiles && C.routeContactProfiles[routeKey]) || [];
  list.forEach((contact) => {
    if (!contact || !contact.id || state.contacts[contact.id]) return;
    const ageOffset = stableIndex(`${state.seed}:${contact.id}:life`, 16);
    state.contacts[contact.id] = Object.assign({
      status: 'coworker',
      relation: 22,
      agency: 70,
      born: state.identity.born - 6 + (ageOffset % 10),
      targetDeathAge: 68 + ageOffset,
      location: state.post1949?.place || state.identity.place,
      agenda: contact.agenda || '守住当下营生与家里几口人的着落',
      boundary: contact.boundary || '公私分明，不替人担未知的保',
      currentActivity: contact.currentActivity || contact.role,
      lastWords: contact.lastWords || '刚共事不久，还只谈份内事务。',
      lastInteractYear: state.year,
      lastUpdateYear: state.year,
      history: [],
    }, clone(contact));
  });
}

export function ageAdjustedRoleTitle(rawRole, age) {
  if (!rawRole) return rawRole;
  const text = String(rawRole);
  const a = Number(age ?? 25);
  if (a < 18) {
    if (/经理/.test(text)) return text.replace(/经理/g, '少东见习');
    if (/副厂长|厂长/.test(text)) return text.replace(/副厂长|厂长/g, '厂务见习');
    if (/大掌柜|掌柜/.test(text)) return text.replace(/大掌柜|掌柜/g, '少东学徒');
    if (/主笔|主编/.test(text)) return text.replace(/主笔|主编/g, '报馆见习校对');
    if (/主任|校长|行长/.test(text)) return text.replace(/主任|校长|行长/g, '见习助理');
    if (/临床大夫|坐堂大夫|医师/.test(text)) return text.replace(/临床大夫|坐堂大夫|医师/g, '药房医徒');
  } else if (a < 24) {
    if (/经理/.test(text)) return text.replace(/经理/g, '副理兼协理');
    if (/厂长/.test(text) && !/副厂长/.test(text)) return text.replace(/厂长/g, '厂务协理');
    if (/大掌柜|掌柜/.test(text)) return text.replace(/大掌柜|掌柜/g, '二掌柜');
    if (/主笔|主编/.test(text)) return text.replace(/主笔|主编/g, '助理编辑');
  }
  return text;
}

export function enterRouteCareer(C, state, routeKey, customProfile = null, customContacts = null, silent = false) {
  const profile = customProfile || routeCareerProfileFor(C, state, routeKey);
  if (!profile) return;
  const career = state.lived.career;
  const adjustedRole = ageAdjustedRoleTitle(profile.role, state.age);
  if (career.routeKey === routeKey && career.phase === 'route' && career.role === adjustedRole) return;

  if (career.role && !silent) {
    career.transitions.push({
      year: state.year,
      fromRole: career.role,
      fromWorkplace: career.workplace,
      toRole: adjustedRole,
      toWorkplace: profile.workplace,
    });
  }
  career.routeKey = routeKey;
  career.phase = 'route';
  career.active = true;
  career.retiredYear = null;
  career.kind = profile.kind || 'employment';
  career.baseRole = profile.role;
  career.role = adjustedRole;
  career.workplace = profile.workplace;
  career.employer = profile.employer;
  career.supervisor = profile.supervisor;
  career.colleague = profile.colleague;
  career.publicPerson = profile.publicPerson;
  career.duties = profile.duties;
  career.terms = profile.terms;
  career.startedYear = state.year;
  career.nextStep = '在日常当值中稳住手艺、工钱与同行往来。';
  career.business = profile.business
    ? Object.assign({ active: true, openedYear: state.year, lastActiveYear: null, ordersHandled: 0, lastCustomer: profile.publicPerson, lastProblem: null }, clone(profile.business))
    : null;

  // 切入新岗时重置岗位安排为正常全班
  const arr = ensureWorkArrangement(state);
  arr.routeKey = routeKey;
  arr.domainKey = state.activeTransitionProfile?.domainKey || routeDomainKey(C, routeKey);
  arr.status = 'full';
  arr.confirmedStatus = null;
  arr.effectiveYear = null;
  arr.handoverPending = false;
  arr.supervisor = profile.supervisor || null;

  installRouteContacts(C, state, routeKey, customContacts);

  // 离乡进城进厂或远行路线同步切换所在地点、城埠地域与厂内同事结识状态
  if (state.year < 1950) {
    if (routeKey === 'subei-millworker') {
      state.identity.place = '城埠纱厂工房';
      if (state.townState && !state.townState.customRegionKey) state.townState.customRegionKey = 'shanghai';
      if (state.contacts?.chen_fusheng) state.contacts.chen_fusheng.minAge = 0;
    } else if (routeKey === 'subei-soldier') {
      state.identity.place = '军营与驻防行途';
    } else if (routeKey === 'subei-refugee' || routeKey === 'shen-refugee') {
      state.identity.place = '流离异乡客埠';
    }
  }

  if (!silent) {
    addFact(state, {
      id: `career-start:${routeKey}:${state.year}`,
      kind: 'livelihood',
      text: `${state.year} 年起在${profile.workplace}担任${adjustedRole}，负责${profile.duties}。`,
      source: 'career-state',
    });
    addLog(state, `【新启营生】入职${profile.workplace}担任${adjustedRole}，同往来者有${[profile.supervisor, profile.colleague, profile.publicPerson].filter(Boolean).join('、')}。`, 'turn', 'livelihood');
  }
}

// 正式荣休状态机（满 60 岁自主办理或满 65 岁自动交接，彻底消灭 70 岁仍显示“正常当值”的穿帮！）
export function retireFromWork(C, state, reason = '年届花甲，体面办理晚年荣休交接') {
  const career = state.lived?.career;
  const emp = ensureEmployment(state);
  if (!career) return { ok: false, message: '尚无在职履历。' };
  if (career.retiredYear || emp.status === 'retired') {
    return { ok: false, message: '早已办理荣休，无需重复交接。' };
  }
  const prevRole = career.role || emp.role || '旧职';
  const prevPlace = career.workplace || emp.workplace || state.post1949?.place || state.identity.place;
  career.retiredYear = state.year;
  career.active = false;
  career.nextStep = '卸下全班劳作，安享晚年、整理回忆录或照看孙辈。';
  emp.status = 'retired';
  const arr = ensureWorkArrangement(state);
  arr.status = 'ended';
  arr.confirmedStatus = 'ended';

  const lastCareer = (state.careerHistory || [])[state.careerHistory.length - 1];
  if (lastCareer && lastCareer.endedYear == null) {
    lastCareer.endedYear = state.year;
    lastCareer.status = 'retired';
  }
  const lastDom = (state.domainHistory || [])[state.domainHistory.length - 1];
  if (lastDom && lastDom.endYear == null) {
    lastDom.endYear = state.year;
  }

  addFact(state, {
    id: `career-retired:${state.year}`,
    kind: 'livelihood',
    text: `${state.year} 年（${state.age} 岁）正式卸下${prevPlace}「${prevRole}」一职办理荣休（${reason}），按季领取晚年养老积蓄与退休贴补。`,
    source: 'career-retire',
    ending: true,
  });
  addLog(state, `【办妥荣休】${state.year} 年（${state.age} 岁）正式告别${prevPlace}「${prevRole}」岗位，卸下半生劳碌步入清闲晚景。`, 'good', 'livelihood');
  state._turnHighlight = { type: 'retired', title: `告别「${prevRole}」正式荣休` };
  return { ok: true, message: `已体面办妥荣休交接，从此告别「${prevRole}」全班辛劳，开启晚年清闲岁月。` };
}

export function syncCareerSeniorityAndRetirement(C, state) {
  const career = state.lived?.career;
  if (!career) return;
  // 1. 青少年见习/副理头衔随年龄自然转正
  if (career.active && !career.retiredYear && career.baseRole && state.year < 1950) {
    const nextRole = ageAdjustedRoleTitle(career.baseRole, state.age);
    if (nextRole && nextRole !== career.role) {
      const oldRole = career.role;
      career.role = nextRole;
      addLog(state, `【履历进阶】年满 ${state.age} 岁，你由「${oldRole}」正式升任「${nextRole}」，在行内渐能独当一面。`, 'good', 'livelihood');
    }
  }
  // 2. 年满 65 岁若仍在全职在岗，自动办理体面荣休交接
  const emp = ensureEmployment(state);
  if (state.age >= 65 && !career.retiredYear && emp.status !== 'retired' && (career.role || emp.role || state.routeKey)) {
    retireFromWork(C, state, '年满六十五岁，顺理办理晚年荣休交接');
  }
}

export function recordCanonicalRoute(C, state, routeKey, source, overrideDomainKey = null) {
  if (!routeKey) return;
  if (!Array.isArray(state.domainHistory)) state.domainHistory = [];
  if (!Array.isArray(state.careerHistory)) state.careerHistory = [];
  const domainKey = overrideDomainKey || routeDomainKey(C, routeKey);
  const label = routeLabelFor(C, state, routeKey);
  state.routeDomainKey = domainKey;
  state.routeLabel = label;

  const prevDom = state.domainHistory[state.domainHistory.length - 1];
  if (prevDom && prevDom.endYear == null && (prevDom.domainKey !== domainKey || prevDom.legacyRouteKey !== routeKey)) {
    prevDom.endYear = Math.max(prevDom.startYear, state.year);
  }
  if (!prevDom || prevDom.domainKey !== domainKey || prevDom.endYear != null) {
    state.domainHistory.push({
      id: `domain:${domainKey || routeKey}:${state.year}`,
      domainKey,
      startYear: state.year,
      endYear: null,
      source: source || 'decision',
      legacyRouteKey: routeKey,
    });
  }

  const prevCareer = state.careerHistory[state.careerHistory.length - 1];
  if (prevCareer && prevCareer.endedYear == null && prevCareer.routeKey !== routeKey) {
    prevCareer.endedYear = Math.max(prevCareer.startedYear, state.year);
    prevCareer.status = 'ended';
    syncEconomicRouteEpisode(C, state, prevCareer);
  }
  if (!prevCareer || prevCareer.routeKey !== routeKey || prevCareer.endedYear != null) {
    const ep = makeCareerEpisode(C, state, routeKey, state.year, null, source, 'active');
    state.careerHistory.push(ep);
    syncEconomicRouteEpisode(C, state, ep);
  }
}

export function setRoute(C, state, routeKey, source, opts = {}) {
  if (!routeKey) return;
  if (!C.routes[routeKey] && !opts.customProfile) throw new Error(`Unknown route: ${routeKey}`);
  if (state.routeKey === routeKey && !opts.forceProfile) return;
  const from = state.routeKey;
  if (opts.customProfile) {
    state.activeTransitionProfile = {
      routeKey,
      domainKey: opts.domainKey || routeDomainKey(C, routeKey),
      roleLabel: opts.roleLabel || opts.customProfile.role,
      profile: opts.customProfile,
    };
  } else {
    state.activeTransitionProfile = null;
  }
  state.routeKey = routeKey;
  state.routeHistory.push({
    year: state.year,
    from,
    to: routeKey,
    source: source || 'decision',
    domainKey: opts.domainKey || routeDomainKey(C, routeKey),
    routeLabel: routeLabelFor(C, state, routeKey),
  });
  addLog(state, `人生路径转入「${routeLabelFor(C, state, routeKey)}」。`, 'turn', 'route');
  enterRouteCareer(C, state, routeKey, opts.customProfile, opts.customContacts);
  recordCanonicalRoute(C, state, routeKey, source, opts.domainKey);
}

// =========================================================================
// 通用岗位安排状态机（抽象原 F15 硬编码，适用于全部 48 领域与 71 路线）
// mode: 'on-leave' (休养停薪保岗) | 'awaiting-shift' (申请短班待复核) | 'ended' (离岗交接结算)
// =========================================================================
export function beginWorkArrangement(C, state, mode, opts = {}) {
  const career = state.lived.career;
  const arr = ensureWorkArrangement(state);
  const supervisor = opts.supervisor || career.supervisor || '当班管事';
  const role = career.role || '当前岗位';
  const workplace = career.workplace || '所在处所';

  arr.routeKey = state.routeKey;
  arr.domainKey = state.routeDomainKey;
  arr.supervisor = supervisor;
  arr.symptom = opts.symptom || state.lived.health?.current?.condition || '连日劳损与体力不支';
  arr.unpaidWages = round1((arr.unpaidWages || 0) + (opts.unpaidWages ?? 1.5));
  arr.handoverPending = true;
  arr.effectiveYear = state.year + 1;
  arr.response = null;

  if (mode === 'on-leave') {
    arr.status = 'on-leave';
    arr.confirmedStatus = 'full';
    career.active = false;
    career.nextStep = `暂离当值休养，来年待${supervisor}核付尾薪并定返岗日期。`;
    addLog(state, `【停工休养】向${supervisor}告假暂离${workplace}的${role}，保留名额但停发休假工钱，已挣尾薪另册待结。`, 'turn', 'livelihood');
    return `${state.year} 年因${arr.symptom}向${supervisor}告假休养，暂留原岗名额并停发当值工钱。`;
  }

  if (mode === 'awaiting-shift') {
    arr.status = 'awaiting-shift';
    arr.confirmedStatus = 'reduced-hours';
    career.active = false;
    career.nextStep = `等待${supervisor}复核半日轻班工时与薪酬，答复前暂不排班。`;
    addLog(state, `【申请调班】请${supervisor}核准改做半日轻活，正式答复前暂不出全班，已挣工钱另记。`, 'turn', 'livelihood');
    return `${state.year} 年申请改做半日短班，待${supervisor}次年核复工时与薪资。`;
  }

  // mode === 'ended'：真实离岗！立即关闭当前履历、领域与雇佣记录，不再假退出
  arr.status = 'ended';
  arr.confirmedStatus = 'ended';
  career.active = false;
  career.nextStep = `已递交离岗交接，来年结清未发工钱与簿册，另寻新路。`;

  const lastCareer = state.careerHistory[state.careerHistory.length - 1];
  if (lastCareer && lastCareer.routeKey === state.routeKey && lastCareer.endedYear == null) {
    lastCareer.endedYear = state.year;
    lastCareer.status = 'ended';
    syncEconomicRouteEpisode(C, state, lastCareer);
  }
  const lastDom = state.domainHistory[state.domainHistory.length - 1];
  if (lastDom && lastDom.legacyRouteKey === state.routeKey && lastDom.endYear == null) {
    lastDom.endYear = state.year;
  }
  if (career.business && career.business.active) {
    career.business.active = false;
    career.business.lastActiveYear = state.year;
  }

  addFact(state, {
    id: `work-exit:${state.routeKey}:${state.year}`,
    kind: 'livelihood',
    text: `${state.year} 年正式辞去${workplace}的${role}，逐件点交账簿器具，未结工钱留待清算。`,
    source: 'work-arrangement',
    ending: true,
  });
  addLog(state, `【正式离岗】交回${workplace}的簿册器具，结束${role}一职；未结尾薪留待核付。`, 'choice', 'livelihood');
  return `${state.year} 年辞去${workplace}的${role}并办理交接。`;
}

export function processWorkArrangement(C, state) {
  const arr = state.workArrangement;
  if (!arr || !arr.routeKey || arr.status === 'full') return null;
  if (!arr.effectiveYear || state.year < arr.effectiveYear) return null;

  const supervisor = arr.supervisor || state.lived.career?.supervisor || '管事';
  const paid = arr.unpaidWages || 0;
  if (paid > 0) {
    applyEconomyDelta(state, { cash: paid });
    arr.settledWages = round1((arr.settledWages || 0) + paid);
    arr.unpaidWages = 0;
  }

  let message = '';
  if (arr.status === 'on-leave') {
    if (state.res.health < 30) {
      arr.effectiveYear = state.year + 1;
      message = `${supervisor}结清了先前欠发的工钱，见你气色仍弱，准你再多歇一年，来年再定返岗。`;
    } else {
      arr.status = 'full';
      arr.confirmedStatus = null;
      arr.handoverPending = false;
      state.lived.career.active = true;
      state.lived.career.nextStep = '已重返原班，按常规节奏当值领薪。';
      message = `${supervisor}结清了前番尾薪，核过身体已能撑住全班，准你重返原岗。`;
    }
  } else if (arr.status === 'awaiting-shift') {
    if (state.res.health < 28) {
      arr.effectiveYear = state.year + 1;
      message = `${supervisor}先把先前工钱发清，短班排期还要等病势稳住再作复核。`;
    } else {
      arr.status = 'reduced-hours';
      arr.handoverPending = false;
      state.lived.career.active = true;
      state.lived.career.nextStep = '按半日轻班出勤领半份工钱，量力而行。';
      message = `${supervisor}结清旧薪，批下每周半日轻班，工钱相应减半但免了熬夜久站。`;
    }
  } else if (arr.status === 'ended' && arr.handoverPending) {
    arr.handoverPending = false;
    arr.handoverNote = `${state.year} 年经${supervisor}验清簿册与工具，尾薪结清。`;
    message = `${supervisor}验清退还的簿册与器具，结清最后一份工钱；旧岗位自此两清。`;
    addFact(state, {
      id: `work-handover-done:${arr.routeKey}:${state.year}`,
      kind: 'livelihood',
      text: `${state.year} 年，${supervisor}验清旧岗交接并结清最后工钱。`,
      source: 'work-arrangement',
      ending: true,
    });
  }

  if (message) {
    arr.response = message;
    addLog(state, `【岗位答复】${message}`, 'info', 'livelihood');
  }
  return message || null;
}

// =========================================================================
// 通用跨领域申请与转入状态机（驱动全部 48/48 领域双家庭普通入口！）
// =========================================================================
export function ensureCareerApplications(state) {
  if (!Array.isArray(state.careerApplications)) state.careerApplications = [];
  return state.careerApplications;
}

export function eligibleCareerTransitions(C, state) {
  const transitions = C.careerTransitions || [];
  const currentDomain = state.routeDomainKey;
  const activeApps = ensureCareerApplications(state);
  // 同一时间最多保留 1 份在途转行申请，防止频繁跳槽失真
  if (activeApps.some((a) => ['applied', 'receipted', 'trial'].includes(a.status))) return [];
  // 在职步入新领域后需至少沉淀 3 年方可再次跨行申请（正式离岗/失业不受冷却约束）
  const lastDom = (state.domainHistory || []).slice().reverse().find((d) => d.endYear == null);
  const wStatus = effectiveWorkStatus(state);
  if (lastDom && wStatus !== 'ended' && (state.year - lastDom.startYear) < 3) return [];

  return transitions.filter((tr) => {
    if (tr.targetDomainKey === currentDomain) return false;
    if (activeApps.some((a) => a.transitionId === tr.id && ['applied', 'receipted', 'trial', 'retained'].includes(a.status))) return false;
    if (tr.fromFamilies && !has(tr.fromFamilies, state.familyKey)) return false;
    if (tr.fromDomains && currentDomain && !has(tr.fromDomains, currentDomain)) return false;
    if (tr.minAge != null && state.age < tr.minAge) return false;
    if (tr.maxAge != null && state.age > tr.maxAge) return false;
    if (tr.minYear != null && state.year < tr.minYear) return false;
    if (tr.maxYear != null && state.year > tr.maxYear) return false;
    if (tr.post1949Choices && !has(tr.post1949Choices, state.post1949Choice)) return false;
    if (tr.requiredCredential && !has(state.credentials || [], tr.requiredCredential)) return false;
    if (tr.gate) {
      for (const [k, minVal] of Object.entries(tr.gate)) {
        const cur = state.attrs[k] ?? state.res[k] ?? 0;
        if (cur < minVal) return false;
      }
    }
    return true;
  });
}

export function submitCareerApplication(C, state, transitionId) {
  const tr = (C.careerTransitions || []).find((item) => item.id === transitionId);
  if (!tr) return { ok: false, reason: '未找到这项跨行转入机会。' };
  const apps = ensureCareerApplications(state);
  const existing = apps.find((a) => a.transitionId === transitionId && ['applied', 'receipted', 'trial'].includes(a.status));
  if (existing) return { ok: false, reason: '这份转行申请已在候复中。' };

  const app = {
    id: `app:${transitionId}:${state.year}`,
    transitionId: tr.id,
    fromDomainKey: state.routeDomainKey,
    targetDomainKey: tr.targetDomainKey,
    targetRouteKey: tr.targetRouteKey,
    title: tr.title,
    introducer: tr.introducerName || '熟人引荐',
    workplace: tr.workplace,
    role: tr.roleByGender?.[state.identity.gender] || tr.role,
    status: 'applied',
    appliedYear: state.year,
    nextReviewYear: state.year + 1,
    note: tr.applyNote || `托${tr.introducerName || '熟人'}递交履历与试做申请，静候签收答复。`,
  };
  apps.push(app);
  addLog(state, `【转行申请】经${app.introducer}递呈「${tr.title}」申请，前往${tr.workplace}候试，来年等答复。`, 'info', 'livelihood');
  const domLabel = C.designRegistry?.domains?.[tr.targetDomainKey]?.name || '新行当';
  addFact(state, {
    id: `career-apply:${tr.id}:${state.year}`,
    kind: 'livelihood',
    text: `${state.year} 年经${app.introducer}引荐，申请转入「${tr.title}」（${domLabel}）试做。`,
    source: 'career-transition',
  });
  return { ok: true, application: app };
}

export function processCareerApplications(C, state) {
  const apps = ensureCareerApplications(state);
  const outcomes = [];

  apps.forEach((app) => {
    if (!['applied', 'receipted', 'trial'].includes(app.status)) return;
    if (state.year < app.nextReviewYear) return;
    const tr = (C.careerTransitions || []).find((item) => item.id === app.transitionId);
    if (!tr) return;

    if (app.status === 'applied') {
      app.status = 'trial';
      app.nextReviewYear = state.year + 1;
      app.note = `${state.year} 年${tr.workplace}签收申请，准予限期试做三个月，按试做工钱另结。`;
      applyEconomyDelta(state, { cash: 0.9 });
      addLog(state, `【试做通知】${tr.workplace}已签收「${tr.title}」申请，安排你入场限期试做，来年定留用与否。`, 'info', 'livelihood');
      outcomes.push(app.note);
      state._turnHighlight = { type: 'career-trial', title: tr.title };
      return;
    }

    if (app.status === 'trial') {
      // 综合能力 + 门路 + 确定性校验决定留用或付酬落选
      const skillSum = (state.attrs.knowledge || 0) + (state.attrs.craft || 0) + (state.attrs.network || 0) + (state.attrs.mind || 0);
      const threshold = Number(tr.retentionThreshold ?? 110);
      const retained = skillSum >= threshold || has(state.credentials || [], tr.requiredCredential);

      if (retained) {
        const domLabel = C.designRegistry?.domains?.[tr.targetDomainKey]?.name || '新行当';
        app.status = 'retained';
        app.note = `${state.year} 年试做期满获${tr.workplace}正式留用，转任${app.role}（${domLabel}）。`;
        const customProfile = tr.profileByGender?.[state.identity.gender] || tr.profile || {
          kind: tr.kind || 'employment',
          role: app.role,
          workplace: tr.workplace,
          employer: tr.employer || tr.workplace,
          supervisor: tr.supervisor || app.introducer,
          colleague: tr.colleague || '同班同事',
          publicPerson: tr.publicPerson || '往来主顾',
          duties: tr.duties || `承担${tr.title}日常实务并留账交接`,
          terms: tr.terms || '按月结算工薪，休假与离岗另核交接',
        };
        setRoute(C, state, tr.targetRouteKey, `career-transition:${tr.id}`, {
          domainKey: tr.targetDomainKey,
          roleLabel: app.role,
          customProfile,
          customContacts: tr.contacts || null,
          forceProfile: true,
        });
        addFact(state, {
          id: `career-retained:${tr.id}:${state.year}`,
          kind: 'livelihood',
          text: `${state.year} 年试做期满获${tr.workplace}正式留用，跨入「${tr.title}」（${domLabel}）担任${app.role}。`,
          source: 'career-transition',
          ending: true,
        });
        addLog(state, `【转行留用】${app.note}`, 'good', 'livelihood');
        state._turnHighlight = { type: 'career-retained', title: app.role };
      } else {
        app.status = 'rejected';
        app.note = `${state.year} 年试做期满未获留用，${tr.workplace}结清试做工钱，仍保留原有生计与住处。`;
        applyEconomyDelta(state, { cash: 1.2 });
        state.attrs.craft = clamp(round1((state.attrs.craft || 0) + 2), 0, 100);
        addFact(state, {
          id: `career-rejected:${tr.id}:${state.year}`,
          kind: 'livelihood',
          text: `${state.year} 年在${tr.workplace}试做「${tr.title}」未获留用，领清试做工钱后维持原有营生。`,
          source: 'career-transition',
        });
        addLog(state, `【试做未留】${app.note}`, 'bad', 'livelihood');
      }
      outcomes.push(app.note);
    }
  });

  return outcomes;
}

// =========================================================================
// 1949 后谋生链（覆盖全部 48 领域后半生岗位承接）
// =========================================================================
export function ensureEmployment(state) {
  if (!state.post1949) state.post1949 = {};
  if (!state.post1949.employment) {
    state.post1949.employment = {
      status: 'not-started',
      track: null,
      role: null,
      workplace: null,
      duties: null,
      terms: null,
      startedYear: null,
      attempts: 0,
      yearsWorked: 0,
      lastResult: null,
      lastResultYear: null,
      nextStep: null,
      history: [],
    };
  }
  if (!Array.isArray(state.post1949.employment.history)) state.post1949.employment.history = [];
  return state.post1949.employment;
}

export function livelihoodTrack(C, state) {
  const dom = state.routeDomainKey;
  if (['D25', 'D26', 'D27', 'D28', 'D29', 'D30', 'D38'].includes(dom)) return 'care';
  if (['D19', 'D20', 'D21', 'D22', 'D23', 'D24', 'D31', 'D32', 'D34', 'D35', 'D36', 'D41', 'D42'].includes(dom)) return 'literate';
  if (['D04', 'D07', 'D09', 'D11', 'D12', 'D14', 'D15', 'D16', 'D17', 'D33', 'D43', 'D44', 'D45', 'D46', 'D47', 'D48'].includes(dom)) return 'skilled';
  return 'manual';
}

export function post1949JobProfile(C, state) {
  const dest = state.post1949Choice || 'mainland';
  // 1. 优先查路线专属 1949 后岗位表
  if (C.post1949RouteJobs?.[state.routeKey]?.[dest]) {
    return C.post1949RouteJobs[state.routeKey][dest];
  }
  // 2. 其次查全 48 领域 1949 后岗位承接表（v1.0.0 新增）
  if (C.post1949DomainJobs?.[state.routeDomainKey]?.[dest]) {
    return C.post1949DomainJobs[state.routeDomainKey][dest];
  }
  // 3. 兜底查 8 去向 × 4 轨道岗位表
  const track = livelihoodTrack(C, state);
  return C.post1949Jobs?.[dest]?.[track] || C.post1949Jobs?.mainland?.[track] || {
    role: '地方帮工', casualRole: '临时短工', workplace: state.post1949?.place || '落脚街坊',
    duties: '处理日常杂务与账单交接', terms: '按月或按日结算',
  };
}

export function resolveEmployment(C, state, sourceId, entryMode = 'action') {
  if (!state.post1949Choice) return null;
  const emp = ensureEmployment(state);
  if (emp.status === 'retired') return '已办理晚年交接，不再重返固定全职岗位。';

  const profile = post1949JobProfile(C, state);
  const track = livelihoodTrack(C, state);
  emp.track = track;
  emp.workplace = emp.workplace || profile.workplace;
  emp.duties = emp.duties || profile.duties;
  emp.terms = emp.terms || profile.terms;
  emp.attempts = (emp.attempts || 0) + 1;

  let result = '';
  if (entryMode === 'seeking') {
    emp.status = 'seeking';
    emp.nextStep = '安顿好暂住处后，再凭过往手艺或熟人介绍前去面谈试工。';
    result = `${state.year} 年初到${state.post1949.place || '新地'}，先忙着核对住处与证件，暂未落定固定工作。`;
  } else if (emp.status === 'employed' || emp.status === 'reduced-hours') {
    emp.yearsWorked = (emp.yearsWorked || 0) + 1;
    emp.nextStep = '稳步当值并核清月薪，留心家计与身体能否接住。';
    result = `${state.year} 年继续在${emp.workplace}担任${emp.role}，年内账目工钱如期结清。`;
  } else if (emp.status === 'trial') {
    const score = (state.attrs.craft || 0) + (state.attrs.knowledge || 0) + (state.attrs.mind || 0);
    if (score >= 70 || emp.attempts >= 2) {
      emp.status = 'employed';
      emp.role = profile.role;
      emp.workplace = profile.workplace;
      emp.duties = profile.duties;
      emp.yearsWorked = (emp.yearsWorked || 0) + 1;
      emp.nextStep = '正式留用后按月核薪，日后视身体与时局再决定是否转行或减班。';
      result = `${state.year} 年完成试工，获${emp.workplace}正式留用为${emp.role}。`;
    } else {
      emp.status = 'casual';
      emp.role = profile.casualRole || profile.role;
      emp.nextStep = '领清试工工钱，继续在附近熟人处打听更稳当的岗位。';
      result = `${state.year} 年试工期满未留用，结清工钱后改接${emp.workplace}的零散短工。`;
    }
  } else {
    const score = (state.attrs.craft || 0) + (state.attrs.knowledge || 0) + (state.attrs.network || 0);
    if (entryMode === 'employed' || score >= 115) {
      emp.status = 'employed';
      emp.role = profile.role;
      emp.workplace = profile.workplace;
      emp.duties = profile.duties;
      emp.startedYear = emp.startedYear || state.year;
      emp.yearsWorked = (emp.yearsWorked || 0) + 1;
      emp.nextStep = '继续履行岗位职责并积累本地信用。';
      result = `${state.year} 年凭多年实历通过面谈，在${emp.workplace}受聘担任${emp.role}。`;
    } else if (entryMode === 'trial' || score >= 65) {
      emp.status = 'trial';
      emp.role = profile.role;
      emp.workplace = profile.workplace;
      emp.duties = profile.duties;
      emp.startedYear = emp.startedYear || state.year;
      emp.nextStep = '下一年完成试工考核，确认是否正式留用。';
      result = `${state.year} 年到${emp.workplace}面谈当场试手，获准进入${emp.role}限期试工。`;
    } else {
      emp.status = 'casual';
      emp.role = profile.casualRole || profile.role;
      emp.workplace = profile.workplace;
      emp.duties = profile.duties;
      emp.startedYear = emp.startedYear || state.year;
      emp.nextStep = '先做按日结清的短工稳住口粮，再争取长期试工机会。';
      result = `${state.year} 年先在${emp.workplace}接下${emp.role}按日结清的短工，勉强托住当下饭钱。`;
    }
  }

  emp.lastResult = result;
  emp.lastResultYear = state.year;
  emp.history.push({ year: state.year, source: sourceId, status: emp.status, role: emp.role, workplace: emp.workplace, result, nextStep: emp.nextStep });
  state.post1949.livelihood = `${emp.role || '谋生探索中'}（${emp.workplace || state.post1949.place || '现居地'}）：${result}`;

  // 同步到 lived.career
  if (emp.role) {
    const career = state.lived.career;
    career.phase = 'post1949';
    career.active = emp.status !== 'retired';
    career.role = emp.role;
    career.workplace = emp.workplace;
    career.duties = emp.duties;
    career.terms = emp.terms;
    career.nextStep = emp.nextStep;
  }

  addFact(state, { id: `employment:${state.year}:${emp.status}`, kind: 'livelihood', text: result, source: sourceId });
  addLog(state, `【谋生进展】${result}`, 'info', 'livelihood');
  return result;
}

export function resolveLaterLifeEmployment(C, state, optionId) {
  if (!state.post1949Choice) return null;
  const emp = ensureEmployment(state);
  if (!emp.role) return resolveEmployment(C, state, `later-life:${optionId}`, 'trial');
  const prevRole = emp.role;
  if (optionId === 'change-work') {
    const lighter = { manual: '货栈看守与清点员', skilled: '修配带徒与验收师傅', literate: '校对兼资料整理员', care: '诊所复诊联络与登记员' };
    emp.status = 'employed';
    emp.role = lighter[emp.track] || '较轻职责的熟手';
    emp.terms = '改做较轻岗位，按新工时领薪';
    emp.lastResult = `五十岁后辞去重负荷的「${prevRole}」，在${emp.workplace}改任${emp.role}。`;
  } else if (optionId === 'reduce-for-household') {
    emp.status = 'reduced-hours';
    emp.terms = '减少固定班次，留出时间照料身体与家口';
    emp.lastResult = `五十岁后与${emp.workplace}谈妥减少班次，半工半休守住家计。`;
  } else {
    emp.status = 'employed';
    emp.lastResult = `五十岁后权衡身体与生计，继续在${emp.workplace}担任${prevRole}。`;
  }
  emp.lastResultYear = state.year;
  emp.history.push({ year: state.year, source: `later-life:${optionId}`, status: emp.status, role: emp.role, workplace: emp.workplace, result: emp.lastResult, nextStep: emp.nextStep });
  state.lived.career.role = emp.role;
  addLog(state, `【中年转折】${emp.lastResult}`, 'choice', 'livelihood');
  return emp.lastResult;
}

// 防连续两年重复句式的工作日志记录
const WORK_VARIATIONS = [
  (c, y) => `${y} 年在${c.workplace}照常当值，同${c.colleague || '同班同事'}核清几笔紧要账目与交货期，${c.supervisor || '管事'}按月结了工钱。`,
  (c, y) => `${y} 年${c.publicPerson || '老主顾'}找上门来商议改期与成色，你在${c.workplace}按份内职责逐项复核，留住了这份老交情。`,
  (c, y) => `${y} 年物价与料钱微动，你在${c.workplace}和${c.colleague || '同行'}重排班次与用料，少挣几分辛苦钱却没出纰漏。`,
  (c, y) => `${y} 年${c.supervisor || '掌柜'}盘问起一段旧差错，你翻出平时留底的簿册当面核对，总算把责权分清。`,
  (c, y) => `${y} 年忙过几阵旺季，${c.workplace}里新人换了面孔，你把「${c.duties || '日常手艺'}」的门道顺手带了带。`,
  (c, y) => `${y} 年天冷雨多，往来客货少了些，你在${c.workplace}借空档修整器具、清点余货，盘算着明年的开销。`,
];

export function recordAnnualCareerWork(C, state, trigger = 'routine') {
  const career = state.lived.career;
  if (!career || !career.role || !career.active) return null;
  if (effectiveWorkStatus(state) !== 'full' && effectiveWorkStatus(state) !== 'reduced-hours') return null;

  // 晚年交接（68 岁自动结清固定全职，不再把同一岗位机械写到 88 岁）
  if (state.age >= 68 && !career.retiredYear) {
    career.retiredYear = state.year;
    career.active = false;
    career.nextStep = '已办妥晚年工作交接，往后只凭积蓄、照料与零散往来度日。';
    if (state.post1949?.employment) state.post1949.employment.status = 'retired';
    const lastEp = state.careerHistory[state.careerHistory.length - 1];
    if (lastEp && lastEp.endedYear == null) {
      lastEp.endedYear = state.year;
      lastEp.status = 'retired';
    }
    const text = `${state.year} 年年满六十八岁，在${career.workplace}点清器具账册并领完最后一份工钱，正式卸下「${career.role}」的固定班次。`;
    career.lastWork = { year: state.year, text, trigger: 'retirement' };
    career.history.push(career.lastWork);
    addFact(state, { id: `career-retire:${state.year}`, kind: 'livelihood', text, source: 'career-state', ending: true });
    addLog(state, `【晚年交接】${text}`, 'turn', 'livelihood');
    return career.lastWork;
  }

  const profile = routeCareerProfileFor(C, state, state.routeKey);
  const authoredScenes = (profile && Array.isArray(profile.scenes) && state.year <= 1949) ? profile.scenes : [];
  const prevText = career.lastWork?.text || '';

  let text = '';
  const unusedAuthored = authoredScenes.find((s) => !career.history.some((h) => h.text === s));
  if (unusedAuthored) {
    text = unusedAuthored;
  } else {
    let idx = stableIndex(`${state.seed}:work:${state.year}:${trigger}`, WORK_VARIATIONS.length);
    text = WORK_VARIATIONS[idx](career, state.year);
    if (text === prevText) {
      text = WORK_VARIATIONS[(idx + 1) % WORK_VARIATIONS.length](career, state.year);
    }
  }

  const record = { year: state.year, text, trigger, wages: effectiveWorkStatus(state) === 'reduced-hours' ? 1 : 2 };
  career.lastWork = record;
  career.history.push(record);
  if (career.history.length > 90) career.history.shift();
  return record;
}
