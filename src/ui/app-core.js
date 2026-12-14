// 《民国人生》v2.3.1 统一主界面控制器核心（支持生产预烘焙极速装载与开发源码装载）
import { createEngine } from '../engine/index.js';
import {
  scheduleAutoSave, saveManual, loadRawAutoSave, loadRawManualSave,
  clearAutoSave, hasSeenDisclosure, markDisclosureSeen, loadAtlas, recordAtlasLife,
} from './storage.js';
import { DISCLOSURE_HTML, esc } from './views/shared.js';
import { renderOpeningView } from './views/opening.js';
import { renderLeftLedger, renderCenterStage } from './views/stage.js';
import { renderRightDrawer } from './views/drawers.js';
import { renderEndingView } from './views/ending.js';
import { renderAtlasView } from './views/atlas.js';

const ACTIVE_SESSION_KEY = 'minguo_life_active_session_v1';

function setSessionActive(active) {
  try {
    if (active) sessionStorage.setItem(ACTIVE_SESSION_KEY, '1');
    else sessionStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch (_) {}
}

function wasSessionActive() {
  try {
    return sessionStorage.getItem(ACTIVE_SESSION_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export async function bootAppWithLoader(loadContentFn) {
  const C = await loadContentFn();
  const Game = createEngine(C);

  const ui = {
    screen: 'pick', // 'pick' | 'play' | 'end' | 'atlas'
    activeRegion: 'all',
    selectedTalents: [],
    talentRollSeed: 1,
    centerTab: 'tasks', // 'tasks' | 'town'
    activeDistrict: 'market',
    selectedContactId: null,
    relocateCityKey: null,
    drawerTab: 'people',
    logPage: 0,
    showExactNumbers: false,
    attrsOpen: true,
    milestonesDoneOpen: false,
    morePassionsOpen: false,
    ffStrategy: 'steady',
    plan: [],
    planYear: null,
    planSeason: null,
    state: null,
    freshTurn: false,
    leftDrawerOpen: false,
    rightDrawerOpen: false,
  };

  const els = {
    screenPick: document.getElementById('screen-pick'),
    screenPlay: document.getElementById('screen-play'),
    screenEnd: document.getElementById('screen-end'),
    screenAtlas: document.getElementById('screen-atlas'),
    mobileBar: document.getElementById('mobileBar'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    leftSidebar: document.getElementById('leftSidebar'),
    centerStage: document.getElementById('centerStage'),
    rightSidebar: document.getElementById('rightSidebar'),
    disclosureMask: document.getElementById('disclosureMask'),
    disclosureBody: document.getElementById('disclosureBody'),
    importFile: document.getElementById('importFile'),
  };

  if (els.disclosureBody) els.disclosureBody.innerHTML = DISCLOSURE_HTML;

  function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function syncMobileBarHeight() {
    if (!els.mobileBar || typeof document === 'undefined') return;
    const h = els.mobileBar.offsetHeight || 0;
    if (h > 0) {
      document.documentElement.style.setProperty('--mobile-bar-h', `${h}px`);
    }
  }

  function showScreen(name) {
    ui.screen = name;
    ui.leftDrawerOpen = false;
    ui.rightDrawerOpen = false;
    setSessionActive(name === 'play');
    ['pick', 'play', 'end', 'atlas'].forEach((k) => {
      const node = document.getElementById(`screen-${k}`);
      if (node) node.classList.toggle('on', k === name);
    });
    render();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function scrollToNarrativeTop() {
    const target = document.getElementById('crisisFocus') || document.getElementById('eraWaveFocus') || document.getElementById('storyArcFocus') || document.getElementById('encounterFocus') || document.getElementById('decisionFocus') || document.getElementById('turnNarrativeFocus');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  function syncPlanForTurn() {
    if (!ui.state) return;
    if (ui.planYear !== ui.state.year || ui.planSeason !== (ui.state.season || 0)) {
      ui.plan = [];
      ui.planYear = ui.state.year;
      ui.planSeason = ui.state.season || 0;
    }
    // 若在城埠走访消耗了精神或用掉了休养次，自动裁剪末尾超支项以保持日程合法
    while (ui.plan.length > 0 && !Game.evaluatePlanSpirit(ui.state, ui.plan).valid) {
      ui.plan.pop();
    }
  }

  function render() {
    const atlas = loadAtlas();

    if (ui.screen === 'pick') {
      let autoSummary = null;
      const rawAuto = loadRawAutoSave();
      if (rawAuto) {
        try {
          const parsed = Game.importGame(rawAuto);
          if (!parsed.over) autoSummary = Game.saveSummary(parsed);
        } catch (_) {}
      }
      if (els.screenPick) {
        const allT = Game.TALENTS_PACK || [];
        const pool = [];
        for (let i = 0; i < Math.min(8, allT.length); i += 1) {
          pool.push(allT[(ui.talentRollSeed * 5 + i * 3) % allT.length]);
        }
        const uniquePool = [...new Map(pool.map((x) => [x.id, x])).values()];
        els.screenPick.innerHTML = renderOpeningView({
          C,
          activeRegion: ui.activeRegion,
          autoSummary,
          atlasCount: atlas.totalLives || 0,
          selectedTalents: ui.selectedTalents,
          talentPool: uniquePool,
        });
      }
      return;
    }

    if (ui.screen === 'atlas') {
      if (els.screenAtlas) {
        els.screenAtlas.innerHTML = renderAtlasView({
          C,
          atlas,
          canReturnToGame: Boolean(ui.state && !ui.state.over),
        });
      }
      return;
    }

    if (ui.screen === 'end' && ui.state) {
      if (els.screenEnd) {
        els.screenEnd.innerHTML = renderEndingView({ Game, state: ui.state });
      }
      return;
    }

    if (ui.screen === 'play' && ui.state) {
      syncPlanForTurn();
      const s = ui.state;
      const seasonTag = s.timeMode === 'seasonal' ? (Game.SEASON_NAMES?.[s.season || 0] || '春') : '';
      if (els.mobileBar) {
        els.mobileBar.innerHTML = `
          <div style="min-width:0">
            <strong>${esc(s.identity.name)}</strong> · <span style="color:var(--seal);font-weight:700">${s.year}年${seasonTag}(${s.age}岁)</span>
            <div style="font-size:11.5px;color:var(--muted)">健 ${Math.round(s.res.health)} · 神 ${s.spirit}/${s.spiritMax} · 钞 ${s.economyLedger?.holdings?.cash ?? 0}</div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            <button type="button" class="btn btn-sm mobile-left-btn ${ui.leftDrawerOpen ? 'btn-pine' : ''}" data-action="toggle-left">账本</button>
            <button type="button" class="btn btn-sm ${ui.rightDrawerOpen && ui.drawerTab === 'bills' ? 'btn-pine' : ''}" data-action="open-bills">账单</button>
            <button type="button" class="btn btn-sm ${ui.rightDrawerOpen && ui.drawerTab !== 'bills' ? 'btn-pine' : ''}" data-action="toggle-right">档案</button>
          </div>
        `;
      }
      if (els.drawerBackdrop) {
        const anyDrawer = Boolean(ui.leftDrawerOpen || ui.rightDrawerOpen);
        els.drawerBackdrop.classList.toggle('on', anyDrawer);
        els.drawerBackdrop.setAttribute('aria-hidden', anyDrawer ? 'false' : 'true');
      }
      if (els.leftSidebar) {
        els.leftSidebar.classList.toggle('open', ui.leftDrawerOpen);
        els.leftSidebar.innerHTML = renderLeftLedger({
          Game,
          C,
          state: s,
          showExactNumbers: ui.showExactNumbers,
          attrsOpen: ui.attrsOpen,
          milestonesDoneOpen: ui.milestonesDoneOpen,
        });
      }
      if (els.centerStage) {
        els.centerStage.innerHTML = renderCenterStage({
          Game,
          state: s,
          plan: ui.plan,
          ffStrategy: ui.ffStrategy,
          freshTurn: ui.freshTurn,
          centerTab: ui.centerTab,
          activeDistrict: ui.activeDistrict,
          selectedContactId: ui.selectedContactId,
          relocateCityKey: ui.relocateCityKey,
          morePassionsOpen: ui.morePassionsOpen,
        });
      }
      if (els.rightSidebar) {
        els.rightSidebar.classList.toggle('open', ui.rightDrawerOpen);
        els.rightSidebar.innerHTML = renderRightDrawer({
          Game,
          C,
          state: s,
          activeTab: ui.drawerTab,
          logPage: ui.logPage,
        });
      }
      ui.freshTurn = false;
      syncMobileBarHeight();
    }
  }

  function afterStateStep() {
    if (!ui.state) return;
    if (ui.state.over) {
      recordAtlasLife(Game, ui.state);
      clearAutoSave();
      showScreen('end');
      return;
    }
    scheduleAutoSave(Game, ui.state);
    ui.plan = [];
    ui.planYear = ui.state.year;
    ui.planSeason = ui.state.season || 0;
    ui.freshTurn = true;
    ui.logPage = 0;
    render();
    requestAnimationFrame(scrollToNarrativeTop);
  }

  function startFamily(fk) {
    const nameInput = document.querySelector(`input[data-field="name"][data-fk="${fk}"]`);
    const genderSelect = document.querySelector(`select[data-field="gender"][data-fk="${fk}"]`);
    const seedInput = document.querySelector(`input[data-field="seed"][data-fk="${fk}"]`);
    const gender = genderSelect ? genderSelect.value : '女';
    const name = nameInput ? nameInput.value.trim() : '';
    const seed = seedInput ? Math.max(1, Number(seedInput.value) || 1) : 1;

    ui.state = Game.createGame({ familyKey: fk, gender, name, seed, talentIds: ui.selectedTalents.length ? ui.selectedTalents.slice(0, 2) : null });
    ui.plan = [];
    ui.planYear = ui.state.year;
    ui.planSeason = ui.state.season || 0;
    ui.centerTab = 'tasks';
    ui.activeDistrict = 'market';
    ui.selectedContactId = null;
    ui.freshTurn = true;
    scheduleAutoSave(Game, ui.state);
    showScreen('play');
  }

  function isModalLocked() {
    return Boolean(!ui.state || ui.state.pendingDecision || ui.state.activeCrisis || ui.state.historyParticipation?.activeWave || ui.state.storyArcs?.active || ui.state.activeEncounter);
  }

  function togglePlanAction(actionId) {
    if (isModalLocked()) return;
    const allEnabled = Game.allAvailableActions(ui.state, { includeDisabled: false });
    const act = allEnabled.find((a) => a.id === actionId);
    if (!act) return;
    const singleUse = Game.isSingleUseAction(act);
    const existingIdx = ui.plan.lastIndexOf(actionId);

    if (singleUse && existingIdx >= 0) {
      ui.plan.splice(existingIdx, 1);
    } else {
      const candidate = [...ui.plan, actionId];
      if (Game.evaluatePlanSpirit(ui.state, candidate).valid) {
        ui.plan = candidate;
      } else if (existingIdx >= 0) {
        ui.plan.splice(existingIdx, 1);
      }
    }
    render();
  }

  function decrementPlanAction(actionId) {
    if (isModalLocked()) return;
    const idx = ui.plan.lastIndexOf(actionId);
    if (idx >= 0) ui.plan.splice(idx, 1);
    render();
  }

  function downloadSave() {
    if (!ui.state) return;
    const json = Game.exportGame(ui.state, false);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minguo-life-${ui.state.identity.name}-${ui.state.year}-seed-${ui.state.seed}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const note = document.getElementById('saveNotice') || document.getElementById('endingNotice');
    if (note) note.textContent = '已导出 JSON 存档文件。';
  }

  // 全局点击事件委托
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action], [data-region], [data-drawer-tab]');
    if (!target) return;

    if (target.dataset.region) {
      ui.activeRegion = target.dataset.region;
      render();
      return;
    }

    if (target.dataset.drawerTab) {
      ui.drawerTab = target.dataset.drawerTab;
      render();
      return;
    }

    const act = target.dataset.action;
    if (act === 'open-disclosure') {
      els.disclosureMask?.classList.add('on');
    } else if (act === 'close-disclosure') {
      markDisclosureSeen();
      els.disclosureMask?.classList.remove('on');
    } else if (act === 'open-atlas') {
      showScreen('atlas');
    } else if (act === 'close-atlas-play' && ui.state && !ui.state.over) {
      showScreen('play');
    } else if (act === 'close-atlas-pick') {
      showScreen('pick');
    } else if (act === 'rand-seed') {
      const fk = target.dataset.fk;
      const inp = document.querySelector(`input[data-field="seed"][data-fk="${fk}"]`);
      if (inp) inp.value = String(Math.floor(1 + Math.random() * 999999));
    } else if (act === 'toggle-talent') {
      const tid = target.dataset.talentId;
      if (tid) {
        const idx = ui.selectedTalents.indexOf(tid);
        if (idx >= 0) ui.selectedTalents.splice(idx, 1);
        else if (ui.selectedTalents.length < 2) ui.selectedTalents.push(tid);
        else {
          ui.selectedTalents.shift();
          ui.selectedTalents.push(tid);
        }
        render();
      }
    } else if (act === 'reroll-talents') {
      ui.talentRollSeed += 1;
      ui.selectedTalents = [];
      render();
    } else if (act === 'start-family') {
      startFamily(target.dataset.fk);
    } else if (act === 'continue-auto') {
      const raw = loadRawAutoSave();
      if (raw) {
        ui.state = Game.importGame(raw);
        ui.plan = [];
        ui.planYear = ui.state.year;
        ui.planSeason = ui.state.season || 0;
        ui.centerTab = 'tasks';
        ui.selectedContactId = null;
        ui.logPage = 0;
        showScreen(ui.state.over ? 'end' : 'play');
      }
    } else if (act === 'discard-auto') {
      clearAutoSave();
      render();
    } else if (act === 'toggle-plan') {
      togglePlanAction(target.dataset.actionId);
    } else if (act === 'dec-plan') {
      decrementPlanAction(target.dataset.actionId);
    } else if (act === 'remove-slot') {
      const idx = Number(target.dataset.slotIdx);
      if (Number.isInteger(idx)) ui.plan.splice(idx, 1);
      render();
    } else if (act === 'auto-plan' && ui.state) {
      ui.plan = Game.recommendedActions(ui.state, ui.ffStrategy);
      render();
    } else if (act === 'clear-plan') {
      ui.plan = [];
      render();
    } else if (act === 'advance-season' && !isModalLocked()) {
      ui.state.lastFastForwardSummary = null;
      Game.advanceSeason(ui.state, ui.plan);
      afterStateStep();
    } else if (act === 'advance-year' && !isModalLocked()) {
      ui.state.lastFastForwardSummary = null;
      Game.advanceYear(ui.state, ui.plan);
      afterStateStep();
    } else if (act === 'fast-forward' && !isModalLocked()) {
      Game.fastForward(ui.state, ui.ffStrategy, 5);
      afterStateStep();
    } else if (act === 'choose' && ui.state && ui.state.pendingDecision) {
      Game.choose(ui.state, target.dataset.optionId);
      afterStateStep();
    } else if (act === 'crisis-choose' && ui.state && ui.state.activeCrisis) {
      Game.resolveCrisisStep(ui.state, target.dataset.optionId);
      afterStateStep();
    } else if (act === 'open-era-wave' && ui.state && !isModalLocked()) {
      const res = Game.openEraWave(ui.state, target.dataset.waveId, { resumeFinishYear: false });
      if (res.ok) {
        scheduleAutoSave(Game, ui.state);
        render();
        requestAnimationFrame(scrollToNarrativeTop);
      }
    } else if (act === 'choose-era-wave' && ui.state && ui.state.historyParticipation?.activeWave) {
      Game.resolveEraWave(ui.state, target.dataset.opt);
      afterStateStep();
    } else if (act === 'story-arc-choose' && ui.state && ui.state.storyArcs?.active) {
      Game.resolveStoryArcStep(ui.state, target.dataset.optionId);
      afterStateStep();
    } else if (act === 'encounter-choose' && ui.state && ui.state.activeEncounter) {
      Game.resolveEncounter(ui.state, target.dataset.optionId);
      afterStateStep();
    } else if (act === 'switch-center-tab') {
      ui.centerTab = target.dataset.tab === 'town' ? 'town' : 'tasks';
      render();
    } else if (act === 'select-district') {
      ui.activeDistrict = target.dataset.districtId || 'market';
      render();
    } else if (act === 'town-free-op' && !isModalLocked()) {
      const op = {
        type: target.dataset.opType,
        amount: target.dataset.amount ? Number(target.dataset.amount) : undefined,
        mode: target.dataset.mode,
        transitionId: target.dataset.transitionId,
        templateId: target.dataset.templateId,
        enterpriseId: target.dataset.enterpriseId,
        strategy: target.dataset.strategy,
        heirloomId: target.dataset.heirloomId,
        arcId: target.dataset.arcId,
        waveId: target.dataset.waveId,
      };
      const res = Game.executeFreeTownOp(ui.state, op);
      if (res.ok) {
        scheduleAutoSave(Game, ui.state);
        if (op.type === 'start-legend-arc' || op.type === 'open-era-wave') {
          render();
          requestAnimationFrame(scrollToNarrativeTop);
          return;
        }
      } else if (ui.state.townState) {
        ui.state.townState.lastTownNote = res.message;
      }
      render();
    } else if (act === 'suggest-creation-title' && ui.state) {
      const sel = document.getElementById('creationTypeSelect');
      const inp = document.getElementById('creationTitleInput');
      if (inp) inp.value = Game.suggestCreationTitle(ui.state, sel ? sel.value : 'book');
    } else if (act === 'create-masterwork' && ui.state && !isModalLocked()) {
      const sel = document.getElementById('creationTypeSelect');
      const inp = document.getElementById('creationTitleInput');
      const res = Game.executeFreeTownOp(ui.state, {
        type: 'create-masterwork',
        creationType: sel ? sel.value : 'book',
        title: inp ? inp.value.trim() : '',
      });
      if (res.ok) {
        scheduleAutoSave(Game, ui.state);
        if (ui.state.townState) ui.state.townState.lastTownNote = res.message;
      } else if (ui.state.townState) {
        ui.state.townState.lastTownNote = res.message;
      }
      render();
    } else if (act === 'goto-workshop' && ui.state) {
      ui.centerTab = 'town';
      ui.activeDistrict = 'teahouse';
      render();
    } else if (act === 'town-visit' && !isModalLocked()) {
      const res = Game.performDistrictVisit(ui.state, target.dataset.districtId);
      if (res.ok) scheduleAutoSave(Game, ui.state);
      else if (ui.state.townState) ui.state.townState.lastTownNote = res.message;
      render();
    } else if (act === 'town-relocate' && !isModalLocked()) {
      const res = Game.performDistrictVisit(ui.state, 'port', { relocateCityKey: target.dataset.cityKey });
      if (res.ok) {
        ui.relocateCityKey = null;
        scheduleAutoSave(Game, ui.state);
      } else if (ui.state.townState) {
        ui.state.townState.lastTownNote = res.message;
      }
      render();
    } else if (act === 'town-contact-visit' && !isModalLocked()) {
      const res = Game.performDistrictVisit(ui.state, 'contacts', {
        contactId: target.dataset.contactId,
        intent: target.dataset.intent || 'chat',
      });
      if (res.ok) scheduleAutoSave(Game, ui.state);
      else if (ui.state.townState) ui.state.townState.lastTownNote = res.message;
      render();
    } else if (act === 'toggle-exact') {
      ui.showExactNumbers = !ui.showExactNumbers;
      render();
    } else if (act === 'abandon-project' && !isModalLocked() && !ui.state.over) {
      Game.pauseOrAbandonProject(ui.state, target.dataset.projectId, 'abandoned');
      scheduleAutoSave(Game, ui.state);
      render();
    } else if (act === 'start-project-direct' && !isModalLocked() && !ui.state.over) {
      const res = Game.startProject(ui.state, target.dataset.projectId);
      if (res.ok) scheduleAutoSave(Game, ui.state);
      render();
    } else if (act === 'log-page') {
      ui.logPage = Math.max(0, Number(target.dataset.page) || 0);
      render();
    } else if (act === 'toggle-left') {
      ui.leftDrawerOpen = !ui.leftDrawerOpen;
      ui.rightDrawerOpen = false;
      render();
      if (ui.leftDrawerOpen && els.leftSidebar && typeof window !== 'undefined' && window.innerWidth > 760) {
        els.leftSidebar.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
    } else if (act === 'toggle-right') {
      ui.rightDrawerOpen = !ui.rightDrawerOpen;
      ui.leftDrawerOpen = false;
      render();
    } else if (act === 'open-bills') {
      ui.drawerTab = 'bills';
      ui.rightDrawerOpen = true;
      ui.leftDrawerOpen = false;
      render();
      if (els.rightSidebar && typeof window !== 'undefined' && window.innerWidth > 1060) {
        els.rightSidebar.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
      }
    } else if (act === 'goto-town-projects' && ui.state) {
      ui.centerTab = 'town';
      ui.activeDistrict = 'home';
      render();
    } else if (act === 'rename-child-prompt' && !isModalLocked()) {
      const idx = Number(target.dataset.childIdx || 0);
      const curName = target.dataset.childName || '';
      const next = typeof window !== 'undefined' ? window.prompt(`替孩子「${curName}」定一个新名字（1–8字）：`, curName) : null;
      if (next && next.trim() && next.trim() !== curName) {
        const res = Game.executeFreeTownOp(ui.state, { type: 'rename-child', childIndex: idx, newName: next.trim() });
        if (res.ok) scheduleAutoSave(Game, ui.state);
        else if (ui.state.townState) ui.state.townState.lastTownNote = res.message;
        render();
      }
    } else if (act === 'close-drawers') {
      ui.leftDrawerOpen = false;
      ui.rightDrawerOpen = false;
      render();
    } else if (act === 'save-manual' && ui.state) {
      const res = saveManual(Game, ui.state);
      const note = document.getElementById('saveNotice');
      if (note) note.textContent = res.message;
    } else if (act === 'load-manual') {
      const raw = loadRawManualSave();
      const note = document.getElementById('saveNotice');
      if (!raw) {
        if (note) note.textContent = '尚无本地手动存档。';
        return;
      }
      ui.state = Game.importGame(raw);
      ui.plan = [];
      ui.planYear = ui.state.year;
      ui.planSeason = ui.state.season || 0;
      ui.centerTab = 'tasks';
      ui.selectedContactId = null;
      ui.logPage = 0;
      showScreen(ui.state.over ? 'end' : 'play');
    } else if (act === 'export-save') {
      downloadSave();
    } else if (act === 'import-save') {
      els.importFile?.click();
    } else if (act === 'restart') {
      if (window.confirm('放下眼前这一生，回到选家首页？')) {
        ui.state = null;
        showScreen('pick');
      }
    } else if (act === 'restart-direct') {
      ui.state = null;
      showScreen('pick');
    } else if (act === 'copy-ending' && ui.state) {
      const chapters = Game.buildLifeChapters(ui.state);
      const portrait = Game.buildLifePortrait(ui.state);
      const portraitLabels = {
        career: '一生谋生与跨行', parents: '父母与家门', relationship: '伴侣与婚家',
        children: '子辈与传承', friends: '往来故交', health: '身体与病痛',
        publicLife: '公共与社团边界', inner: '临终心声',
      };
      const endYear = ui.state.life?.deathOccurredYear || ui.state.year;
      const md = [
        `# ${ui.state.identity.name}的一生（${ui.state.identity.born}—${endYear}）`,
        '',
        `> 享年 ${endYear - ui.state.identity.born} 岁 · ${ui.state.identity.gender} · ${ui.state.identity.familyName} · 种子 #${ui.state.seed}`,
        '',
        '## 七章个人传记',
        ...chapters.flatMap((c) => ['', `### ${c.title}`, c.text]),
        '',
        '## 八面具体生活画像',
        ...Object.entries(portraitLabels).map(([k, label]) => `- **${label}**：${portrait[k] || ''}`),
        '',
        '## 完整事实账本',
        ...(ui.state.facts || []).map((f) => `- **${f.year}** · ${f.text}`),
      ].join('\n');
      const n = document.getElementById('endingNotice');
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(md).then(() => {
          if (n) n.textContent = '已复制完整 Markdown 个人传记（含七章、八面画像与事实账本）到剪贴板。';
        }).catch(() => {
          if (n) n.textContent = '浏览器剪贴板受限，可改用右侧「导出终局 JSON 档案」保存。';
        });
      } else if (n) {
        n.textContent = '当前浏览器不支持一键剪贴板，请使用「导出终局 JSON 档案」保存。';
      }
    }
  });

  // 性别下拉联动默认姓名 & 快进策略下拉
  document.addEventListener('change', (event) => {
    const el = event.target;
    if (el.matches('select[data-field="gender"]')) {
      const fk = el.dataset.fk;
      const nameInp = document.querySelector(`input[data-field="name"][data-fk="${fk}"]`);
      if (nameInp && (nameInp.value === nameInp.dataset.male || nameInp.value === nameInp.dataset.female)) {
        nameInp.value = el.value === '男' ? nameInp.dataset.male : nameInp.dataset.female;
      }
    } else if (el.id === 'ffStrategySelect') {
      ui.ffStrategy = el.value;
    } else if (el.id === 'pacePreferenceSelect' && !isModalLocked()) {
      Game.setPacePreference(ui.state, el.value);
      ui.plan = [];
      ui.planSeason = ui.state.season || 0;
      scheduleAutoSave(Game, ui.state);
      render();
    } else if (el.id === 'townContactSelect') {
      ui.selectedContactId = el.value;
      render();
    } else if (el.id === 'townRelocateSelect') {
      ui.relocateCityKey = el.value;
      render();
    }
  });

  if (els.importFile) {
    els.importFile.addEventListener('change', () => {
      const file = els.importFile.files && els.importFile.files[0];
      els.importFile.value = '';
      if (!file || file.size > 2 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          ui.state = Game.importGame(String(reader.result));
          ui.plan = [];
          ui.planYear = ui.state.year;
          ui.planSeason = ui.state.season || 0;
          ui.centerTab = 'tasks';
          ui.selectedContactId = null;
          ui.logPage = 0;
          showScreen(ui.state.over ? 'end' : 'play');
        } catch (err) {
          const note = document.getElementById('saveNotice');
          if (note) note.textContent = `导入失败：${err.message}`;
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  // 持久记住左栏「六维能力」与「已达成成就」折叠状态，避免点击行动重渲染时自动折上
  document.addEventListener('toggle', (event) => {
    const el = event.target;
    if (!el || el.tagName !== 'DETAILS') return;
    if (el.id === 'attrsDetails') {
      ui.attrsOpen = Boolean(el.open);
      const sum = el.querySelector('summary');
      if (sum) sum.textContent = ui.attrsOpen ? '收起六维能力' : '展开六维能力';
    } else if (el.id === 'milestonesDoneDetails') {
      ui.milestonesDoneOpen = Boolean(el.open);
    } else if (el.id === 'morePassionsDetails') {
      ui.morePassionsOpen = Boolean(el.open);
    }
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (els.disclosureMask?.classList.contains('on')) {
        markDisclosureSeen();
        els.disclosureMask.classList.remove('on');
      }
      if (ui.leftDrawerOpen || ui.rightDrawerOpen) {
        ui.leftDrawerOpen = false;
        ui.rightDrawerOpen = false;
        render();
      }
    }
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => { syncMobileBarHeight(); });
  }

  // 暴露程序化检查接口
  window.__DEMO = {
    Game,
    C,
    get state() { return ui.state; },
    startFamily,
    openAtlas: () => showScreen('atlas'),
  };

  // 局内刷新自动无缝续接当前回合（避免每次按 F5 被踢回选家首页重选）
  let autoResumed = false;
  if (wasSessionActive()) {
    const rawAuto = loadRawAutoSave();
    if (rawAuto) {
      try {
        const parsed = Game.importGame(rawAuto);
        if (parsed && !parsed.over) {
          ui.state = parsed;
          ui.plan = [];
          ui.planYear = parsed.year;
          ui.planSeason = parsed.season || 0;
          ui.centerTab = 'tasks';
          autoResumed = true;
          showScreen('play');
        }
      } catch (_) {}
    }
  }
  if (!autoResumed) {
    render();
  }
  if (!hasSeenDisclosure() && els.disclosureMask) {
    els.disclosureMask.classList.add('on');
  }
}
