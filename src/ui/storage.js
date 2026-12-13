// 轻量化存档持久化（紧凑 JSON 节流自动保存 <= 250 KB、手动存档、跨端导入导出）与跨局无排名「民国众生图鉴」

const AUTO_SAVE_KEY = 'minguo-life-autosave-v2';
const LEGACY_AUTO_KEY = 'minguo-life-autosave-v1';
const MANUAL_SAVE_KEY = 'minguo-life-manual-save-v2';
const LEGACY_MANUAL_KEY = 'minguo-life-manual-save-v1';
const ATLAS_KEY = 'minguo-life-atlas-v1';
const DISCLOSURE_SEEN_KEY = 'minguo-life-disclosure-seen-v1';

let saveTimer = null;

function safeLocalStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch (_) {}
  return null;
}

export function scheduleAutoSave(Game, state) {
  const ls = safeLocalStorage();
  if (!ls || !state) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const compact = Game.exportGame(state, true);
      ls.setItem(AUTO_SAVE_KEY, compact);
    } catch (_) {
      // 忽略隐身模式或配额异常，不阻断游戏
    }
  }, 180);
}

export function saveManual(Game, state) {
  const ls = safeLocalStorage();
  if (!ls || !state) return { ok: false, message: '当前浏览器不支持本地存档。' };
  try {
    const compact = Game.exportGame(state, true);
    ls.setItem(MANUAL_SAVE_KEY, compact);
    return { ok: true, bytes: compact.length, message: `已保存当前进度（${Math.round(compact.length / 1024)} KB）。` };
  } catch (err) {
    return { ok: false, message: `保存失败：${err.message}` };
  }
}

export function loadRawAutoSave() {
  const ls = safeLocalStorage();
  if (!ls) return null;
  return ls.getItem(AUTO_SAVE_KEY) || ls.getItem(LEGACY_AUTO_KEY) || null;
}

export function loadRawManualSave() {
  const ls = safeLocalStorage();
  if (!ls) return null;
  return ls.getItem(MANUAL_SAVE_KEY) || ls.getItem(LEGACY_MANUAL_KEY) || null;
}

export function clearAutoSave() {
  const ls = safeLocalStorage();
  if (!ls) return;
  try { ls.removeItem(AUTO_SAVE_KEY); } catch (_) {}
}

export function hasSeenDisclosure() {
  const ls = safeLocalStorage();
  return Boolean(ls && ls.getItem(DISCLOSURE_SEEN_KEY) === '1');
}

export function markDisclosureSeen() {
  const ls = safeLocalStorage();
  if (!ls) return;
  try { ls.setItem(DISCLOSURE_SEEN_KEY, '1'); } catch (_) {}
}

// =========================================================================
// 跨局无排名「民国众生图鉴」（minguo-life-atlas-v1）
// =========================================================================
export function emptyAtlas() {
  return {
    version: 1,
    totalLives: 0,
    familiesSeen: {},
    domainsSeen: {},
    post1949Seen: {},
    erasSeen: {},
    recentLives: [],
  };
}

export function loadAtlas() {
  const ls = safeLocalStorage();
  if (!ls) return emptyAtlas();
  try {
    const raw = ls.getItem(ATLAS_KEY);
    if (!raw) return emptyAtlas();
    const parsed = JSON.parse(raw);
    return Object.assign(emptyAtlas(), parsed || {});
  } catch (_) {
    return emptyAtlas();
  }
}

export function recordAtlasLife(Game, state) {
  if (!state || !state.over) return loadAtlas();
  const atlas = loadAtlas();
  const rec = Game.buildAtlasRecord(state);

  // 避免同一局终局重复写入
  if (atlas.recentLives.some((item) => item.id === rec.id)) return atlas;

  atlas.totalLives += 1;
  if (!atlas.familiesSeen[rec.familyKey]) {
    atlas.familiesSeen[rec.familyKey] = { familyName: rec.familyName, names: [] };
  }
  if (!atlas.familiesSeen[rec.familyKey].names.includes(rec.name)) {
    atlas.familiesSeen[rec.familyKey].names.push(rec.name);
  }

  (rec.domainsVisited || []).forEach((d) => {
    if (!atlas.domainsSeen[d]) atlas.domainsSeen[d] = { families: [], firstYear: rec.born };
    if (!atlas.domainsSeen[d].families.includes(rec.familyKey)) {
      atlas.domainsSeen[d].families.push(rec.familyKey);
    }
  });

  if (rec.post1949Choice) {
    atlas.post1949Seen[rec.post1949Choice] = (atlas.post1949Seen[rec.post1949Choice] || 0) + 1;
  }

  (rec.eraIdsSeen || []).forEach((eid) => {
    atlas.erasSeen[eid] = true;
  });

  atlas.recentLives.unshift({
    id: rec.id,
    name: rec.name,
    gender: rec.gender,
    familyKey: rec.familyKey,
    familyName: rec.familyName,
    born: rec.born,
    endYear: rec.endYear,
    ageAtDeath: rec.ageAtDeath,
    domainsVisited: rec.domainsVisited,
    post1949Choice: rec.post1949Choice,
    deathPlace: rec.deathPlace,
    cause: rec.cause,
    completedProjects: rec.completedProjects,
  });
  if (atlas.recentLives.length > 20) atlas.recentLives = atlas.recentLives.slice(0, 20);

  const ls = safeLocalStorage();
  if (ls) {
    try { ls.setItem(ATLAS_KEY, JSON.stringify(atlas)); } catch (_) {}
  }
  return atlas;
}
