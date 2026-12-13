// 公共生活与政治参与双层引擎：史实层严格隔离，trust/exposure/coercion 真实驱动动态风声与支持
import { clamp, round1, has, addLog, addFact } from './utils.js';

export function ensurePublicLife(C, state) {
  const defaults = {
    status: 'unaffiliated',
    organizationKey: null,
    organizationName: '未参加公共社团',
    pendingOrganizationKey: null,
    publicRole: '尚未承担公共事务',
    secrecy: 'open',
    trust: 0,
    exposure: 0,
    coercion: 0,
    familyKnowledge: 'none',
    coverRole: null,
    contactKey: null,
    lastUpdate: '暂未介入公共社团或联络事务，专心经营当下日子。',
    history: [],
  };
  state.publicLife = Object.assign(defaults, state.publicLife || {});
  if (!Array.isArray(state.publicLife.history)) state.publicLife.history = [];

  // 旧版 v0.7 存档真实组织键保守迁移为未对齐历史记录，永不生成真实党派玩法
  ['organizationKey', 'pendingOrganizationKey'].forEach((field) => {
    if (['ccp', 'kmt'].includes(state.publicLife[field])) {
      state.publicLife[field] = field === 'organizationKey' ? 'legacy-unaligned' : null;
      state.publicLife.organizationName = '旧档未对齐组织记录';
      state.publicLife.status = 'inactive';
      state.publicLife.lastUpdate = '旧存档含一段早期未对齐记录，现已封存为历史备注。';
    }
  });
  state.publicLife.history.forEach((entry) => {
    if (['ccp', 'kmt'].includes(entry.organizationKey) || ['ccp', 'kmt'].includes(entry.pendingOrganizationKey)) {
      entry.organizationKey = 'legacy-unaligned';
      entry.organizationName = '旧档未对齐组织记录';
      entry.pendingOrganizationKey = null;
      entry.status = 'inactive';
    }
  });
  return state.publicLife;
}

export function publicOrgName(C, key) {
  if (!key) return '未参加公共社团';
  return C.publicOrganizations?.[key]?.name || '地方互助社团';
}

export function applyPublicEffect(C, state, effect, sourceId) {
  if (!effect) return null;
  const pub = ensurePublicLife(C, state);
  const routeProfile = C.publicRouteProfiles?.[state.routeKey] || {};
  const pending = pub.pendingOrganizationKey;

  if (Object.prototype.hasOwnProperty.call(effect, 'status')) pub.status = effect.status;
  if (Object.prototype.hasOwnProperty.call(effect, 'organizationKey')) pub.organizationKey = effect.organizationKey;
  if (effect.organizationFromPending) pub.organizationKey = pending;
  if (Object.prototype.hasOwnProperty.call(effect, 'pendingOrganizationKey')) pub.pendingOrganizationKey = effect.pendingOrganizationKey;
  if (Object.prototype.hasOwnProperty.call(effect, 'secrecy')) pub.secrecy = effect.secrecy;
  if (Object.prototype.hasOwnProperty.call(effect, 'familyKnowledge')) pub.familyKnowledge = effect.familyKnowledge;
  if (effect.roleFromRoute && routeProfile[effect.roleFromRoute]) pub.publicRole = routeProfile[effect.roleFromRoute];
  if (effect.coverFromCareer) {
    const career = state.lived?.career;
    pub.coverRole = career?.role && career?.workplace ? `${career.role} · ${career.workplace}` : '原有公开职业';
  }

  pub.trust = clamp(round1((pub.trust || 0) + Number(effect.trustDelta || 0)), 0, 100);
  pub.exposure = clamp(round1((pub.exposure || 0) + Number(effect.exposureDelta || 0)), 0, 100);
  pub.coercion = clamp(round1((pub.coercion || 0) + Number(effect.coercionDelta || 0)), 0, 100);

  if (effect.addRouteContact && routeProfile.contact) {
    const c = routeProfile.contact;
    if (!state.contacts[c.id]) {
      state.contacts[c.id] = Object.assign({
        status: 'colleague', relation: 24, agency: 75,
        location: state.post1949?.place || state.identity.place,
        agenda: '维系公开互助事务与熟人安危', boundary: '不强拉无意参与的旁人涉险',
        currentActivity: c.role, lastWords: '“有空就搭把手，做不了就直说。”',
        lastInteractYear: state.year, lastUpdateYear: state.year, history: [],
      }, c);
    } else {
      state.contacts[c.id].relation = clamp((state.contacts[c.id].relation || 0) + 4, 0, 100);
      state.contacts[c.id].lastInteractYear = state.year;
    }
    pub.contactKey = c.id;
  }

  pub.organizationName = publicOrgName(C, pub.organizationKey);
  pub.lastUpdate = effect.historyText || '公共生活状态有所变动。';
  pub.history.push({
    year: state.year,
    source: sourceId || 'public-life',
    status: pub.status,
    organizationKey: pub.organizationKey,
    organizationName: pub.organizationName,
    role: pub.publicRole,
    secrecy: pub.secrecy,
    familyKnowledge: pub.familyKnowledge,
    exposure: pub.exposure,
    coercion: pub.coercion,
    text: pub.lastUpdate,
  });
  addLog(state, `【公共生活】${pub.lastUpdate}`, pub.secrecy === 'secret' ? 'turn' : '', 'public-life');
  return pub.lastUpdate;
}

export function publicConditionResult(C, state, item) {
  const pub = ensurePublicLife(C, state);
  if (item.publicStatuses && !has(item.publicStatuses, pub.status)) {
    return { ok: false, reason: `当前公共事务状态为「${C.publicStatusLabels?.[pub.status] || pub.status}」。` };
  }
  if (item.publicSecrecy && !has(item.publicSecrecy, pub.secrecy)) {
    return { ok: false, reason: '当前往来公开程度不适用此项安排。' };
  }
  if (item.publicOrganizations && !has(item.publicOrganizations, pub.organizationKey)) {
    return { ok: false, reason: '尚未与相应地方社团建立往来。' };
  }
  if (item.minPublicTrust != null && pub.trust < item.minPublicTrust) {
    return { ok: false, reason: '需先通过具体事务积累更多同行信任。' };
  }
  if (item.minPublicExposure != null && pub.exposure < item.minPublicExposure) {
    return { ok: false, reason: '当前风声尚未紧张到触发此事。' };
  }
  if (item.maxPublicExposure != null && pub.exposure > item.maxPublicExposure) {
    return { ok: false, reason: '眼下风声太紧，已难以照旧出面。' };
  }
  return { ok: true, reason: '' };
}

// 动态驱动机制：让 trust / exposure / coercion 真正改变玩法与日常后果
export function tickPublicLifeDynamics(C, state) {
  const pub = ensurePublicLife(C, state);
  if (pub.status === 'unaffiliated' || pub.status === 'withdrawn' || pub.status === 'inactive') return null;

  // 1950 年后旧民国期秘密联络自动收束，暴露度缓慢回落
  if (state.year >= 1950) {
    if (pub.exposure > 0) pub.exposure = Math.max(0, round1(pub.exposure - 4));
    return null;
  }

  // 高暴露触发真实风声警报与日常压力
  if (pub.exposure >= 55 && state.year - (pub.lastAlertYear || 0) >= 3) {
    pub.lastAlertYear = state.year;
    state.res.position = clamp(round1(state.res.position - 3), 0, 100);
    state.res.health = clamp(round1(state.res.health - 2), 0, 100);
    const note = `今年铺口与街坊里多了几个生面孔打听你的行踪，雇主也隐晦问起你晚间去处，你不得不放慢联络脚步。`;
    pub.lastUpdate = note;
    addLog(state, `【风声吃紧】${note}`, 'bad', 'public-life');
    addFact(state, { id: `public-pressure:${state.year}`, kind: 'life', text: `${state.year} 年因风声吃紧，公开工作与日常住处同时承压。`, source: 'public-dynamics' });
    return note;
  }

  // 高信任提供现实互助（危难年份替你托口信或稳住住处）
  if (pub.trust >= 25 && state.res.position < 35 && state.year - (pub.lastAidYear || 0) >= 4) {
    pub.lastAidYear = state.year;
    state.res.position = clamp(round1(state.res.position + 3), 0, 100);
    const note = `旧日社团里相熟的朋友听闻你眼下吃紧，替你捎来一份可靠消息并搭了一把住处门路。`;
    pub.lastUpdate = note;
    addLog(state, `【同道相助】${note}`, 'good', 'public-life');
    return note;
  }

  return null;
}

export function exposureSummaryText(exposure) {
  const v = Number(exposure || 0);
  if (v < 20) return '往来平静，未引旁人留意';
  if (v < 45) return '已有风声流转，行事须格外留神边界';
  return '街面风声极紧，随时可能波及工作与家口';
}
