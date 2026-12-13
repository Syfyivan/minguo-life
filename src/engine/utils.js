// 核心纯工具函数：确定性随机、哈希校验、安全拷贝与数值截断

export function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function round1(value) {
  return Math.round(Number(value || 0) * 10) / 10;
}

export function has(list, value) {
  return Array.isArray(list) && list.indexOf(value) >= 0;
}

export function addUnique(list, value) {
  if (value != null && list.indexOf(value) < 0) list.push(value);
}

export function stableIndex(textValue, size) {
  let hash = 0;
  const text = String(textValue || '');
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash * 31) + text.charCodeAt(i)) >>> 0;
  }
  return size ? hash % size : 0;
}

export function random(state) {
  // Numerical Recipes LCG：同种子、同选择序列 100% 确定性复现
  state.randomState = (Math.imul(1664525, state.randomState >>> 0) + 1013904223) >>> 0;
  return state.randomState / 4294967296;
}

export function fnv1aChecksum(input) {
  let hash = 0x811c9dc5;
  const text = String(input || '');
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function addFact(state, fact) {
  if (!fact || !fact.id || state.facts.some((item) => item.id === fact.id)) return;
  state.facts.push({
    id: fact.id,
    year: fact.year == null ? state.year : fact.year,
    kind: fact.kind || 'life',
    text: fact.text || '',
    source: fact.source || 'runtime',
    ending: Boolean(fact.ending),
  });
}

export function addLog(state, text, tone = '', kind = '') {
  state.log.push({ year: state.year, text, tone, kind });
}

export function addChannels(state, channels) {
  (channels || []).forEach((ch) => addUnique(state.information.channels, ch));
}

export function subjectIsDead(subject) {
  return Boolean(subject && (subject.status === 'dead-unconfirmed' || subject.status === 'dead-confirmed'));
}

// 校验联系人是否已在世且达到结识年纪（杜绝 12 岁孩童提前在通讯录里看见“夜校工友/成年同事”）
export function isContactMet(state, contact) {
  if (!contact) return false;
  if (contact.status === 'deceased' || contact.status === 'missing') return false;
  if (contact.minAge != null && Number(state?.age || 0) < Number(contact.minAge)) return false;
  return true;
}

export function upsertEntity(list, id, record) {
  const existing = list.find((item) => item.id === id);
  if (existing) {
    Object.assign(existing, record);
    return existing;
  }
  const created = Object.assign({ id }, record);
  list.push(created);
  return created;
}

function realisticGrowthFactor(age, currentVal) {
  const cur = Number(currentVal || 0);
  if (age < 13) {
    if (cur < 38) return 0.65;
    if (cur < 52) return 0.35;
    return 0.12;
  }
  if (age < 22) {
    if (cur < 55) return 0.72;
    if (cur < 72) return 0.42;
    return 0.18;
  }
  if (cur < 68) return 0.85;
  if (cur < 82) return 0.48;
  return 0.24;
}

export function applyDelta(C, state, delta, scale = 1, opts = {}) {
  if (!delta) return [];
  const attrKeys = C.attributes.map((item) => item.key);
  const resourceKeys = C.resources.map((item) => item.key);
  const useCurve = Boolean(opts && opts.realisticCurve);
  const age = Number(state?.age || 0);
  const changed = [];
  Object.keys(delta).forEach((key) => {
    const rawAmt = Number(delta[key] || 0) * scale;
    if (!rawAmt) return;
    if (has(attrKeys, key)) {
      const cur = Number(state.attrs[key] || 0);
      const curved = (useCurve && rawAmt > 0) ? rawAmt * realisticGrowthFactor(age, cur) : rawAmt;
      const amount = round1(curved);
      if (!amount) return;
      state.attrs[key] = clamp(round1(cur + amount), 0, 100);
      changed.push({ key, amount });
    } else if (has(resourceKeys, key)) {
      if (key === 'money' && state.economyLedger) {
        // 旧内容包的 money 变动双向同步至家计账本现金流
        const amount = round1(rawAmt);
        const cashDelta = round1(amount * 0.45);
        state.economyLedger.holdings.cash = Math.max(0, round1(state.economyLedger.holdings.cash + cashDelta));
        if (cashDelta < 0 && state.economyLedger.holdings.cash === 0) {
          const spill = Math.abs(cashDelta) * 0.3;
          state.economyLedger.holdings.debt = round1(state.economyLedger.holdings.debt + spill);
        }
        syncMoneyFromLedger(state);
        changed.push({ key, amount });
      } else {
        const cur = Number(state.res[key] || 0);
        const curved = (useCurve && rawAmt > 0 && (key === 'relation' || key === 'position'))
          ? rawAmt * realisticGrowthFactor(age, cur)
          : rawAmt;
        const amount = round1(curved);
        if (!amount) return;
        state.res[key] = clamp(round1(cur + amount), 0, 100);
        changed.push({ key, amount });
      }
    }
  });
  return changed;
}

export function syncMoneyFromLedger(state) {
  const ledger = state.economyLedger;
  if (!ledger || !ledger.holdings) return;
  const h = ledger.holdings;
  const effectiveLiquidity = (h.cash || 0) + 0.8 * (h.grain || 0) + 2.2 * (h.goldOrFx || 0)
    + 0.5 * (h.toolsAndStock || 0) + 0.6 * (h.property || 0) - 0.5 * (h.debt || 0);
  state.res.money = clamp(Math.round(effectiveLiquidity * 2.0), 0, 100);
  const monthlyNeed = Math.max(0.25, (ledger.annualFixedExpense || 2.4) / 12);
  ledger.cashRunwayMonths = Math.max(0, Math.round(((h.cash || 0) + (h.grain || 0)) / monthlyNeed));
}

export function applySubjectEffects(state, effects) {
  if (!effects) return;
  Object.keys(effects).forEach((subjectKey) => {
    const subject = state.subjects && state.subjects[subjectKey];
    if (!subject) return;
    const patch = effects[subjectKey];
    Object.keys(patch).forEach((key) => {
      if (typeof patch[key] === 'number') {
        subject[key] = round1((Number(subject[key]) || 0) + patch[key]);
      } else {
        subject[key] = patch[key];
      }
    });
  });
}

export function applyContactEffects(state, effects) {
  if (!effects) return;
  Object.keys(effects).forEach((contactKey) => {
    const contact = state.contacts && state.contacts[contactKey];
    if (!contact) return;
    const patch = effects[contactKey];
    Object.keys(patch).forEach((key) => {
      if (typeof patch[key] === 'number') {
        contact[key] = clamp(round1((Number(contact[key]) || 0) + patch[key]), 0, 100);
      } else {
        contact[key] = patch[key];
      }
    });
    contact.lastInteractYear = state.year;
    contact.lastUpdateYear = state.year;
    state.contactHistory.push({ year: state.year, contactKey, effect: clone(patch) });
  });
}
