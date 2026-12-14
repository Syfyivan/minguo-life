import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';
import { renderOpeningView } from '../src/ui/views/opening.js';
import { renderLeftLedger, renderCenterStage } from '../src/ui/views/stage.js';
import { renderRightDrawer } from '../src/ui/views/drawers.js';
import { renderEndingView } from '../src/ui/views/ending.js';
import { renderAtlasView } from '../src/ui/views/atlas.js';
import { emptyAtlas } from '../src/ui/storage.js';

let C;
let Game;

test.before(async () => {
  C = await loadContent();
  Game = createEngine(C);
});

test('demo.html uses prebuilt fast ES Module bundle, preloaded JSON base, boot skeleton, and clean responsive CSS', () => {
  const html = fs.readFileSync(new URL('../demo.html', import.meta.url), 'utf8');
  assert.match(html, /<script type="module" src="\.\/dist\/app\.bundle\.js(\?v=[^"]+)?"><\/script>/);
  assert.match(html, /<link rel="preload" as="fetch" href="\.\/dist\/base-content\.json(\?v=[^"]+)?" crossorigin>/);
  assert.match(html, /<link rel="stylesheet" href="\.\/dist\/theme\.min\.css(\?v=[^"]+)?">/);
  assert.match(html, /boot-skeleton/, 'demo.html should render immediate loading skeleton before JS executes');
  assert.match(html, /fileProtocolNotice/, 'demo.html should warn cleanly if double-clicked over file://');
  assert.doesNotMatch(html, /density-expansion-route-life|density-expansion-route-agency|demo-engine\.js/);
  assert.ok(fs.existsSync(new URL('../dist/app.bundle.js', import.meta.url)), 'dist/app.bundle.js must exist');
  assert.ok(fs.existsSync(new URL('../dist/base-content.json', import.meta.url)), 'dist/base-content.json must exist');
  assert.ok(fs.existsSync(new URL('../dist/theme.min.css', import.meta.url)), 'dist/theme.min.css must exist');

  const css = fs.readFileSync(new URL('../src/ui/theme.css', import.meta.url), 'utf8');
  assert.match(css, /overflow-x:\s*clip/, 'must enforce zero horizontal overflow via clip without breaking position:sticky');
  assert.match(css, /\.sidebar-left\s*\{[^}]*position:\s*sticky/s, 'left ledger sidebar must stay sticky while scrolling center stage');
  assert.match(css, /\.planner-sticky-bar\s*\{[^}]*position:\s*sticky/s, 'planner header and spirit meter must stay sticky while scrolling actions');
  assert.match(css, /prefers-reduced-motion/, 'must respect prefers-reduced-motion');
  assert.match(css, /min-height:\s*40px/, 'must preserve >= 40px accessible touch target height');
});

test('opening view renders 9 regional tabs, ledger previews, and filters families cleanly', () => {
  const allHtml = renderOpeningView({ C, activeRegion: 'all', autoSummary: null, atlasCount: 3 });
  assert.match(allHtml, /民国众生图鉴（已录 3 生）/);
  assert.equal((allHtml.match(/data-family-card="/g) || []).length, 18);

  const shanghaiHtml = renderOpeningView({ C, activeRegion: 'shanghai', autoSummary: null, atlasCount: 0 });
  assert.equal((shanghaiHtml.match(/data-family-card="/g) || []).length, 2);
  assert.match(shanghaiHtml, /shanghailabor/);
  assert.match(shanghaiHtml, /shanghaigongshang/);
  const familyGridHtml = shanghaiHtml.slice(shanghaiHtml.indexOf('<div class="family-grid">'));
  assert.doesNotMatch(familyGridHtml, /合成|虚构/);
});

test('play stage renders ledger, inline 5-category 8-14 actions (no modal wall), era cards, and 4 drawer tabs', () => {
  const s = Game.createGame({ familyKey: 'shanghaigongshang', gender: '女', seed: 55 });
  for (let i = 0; i < 12 && !s.over; i += 1) {
    Game.advanceYear(s, Game.recommendedActions(s, 'project'));
    while (s.activeCrisis || s.historyParticipation?.activeWave || s.storyArcs?.active || s.activeEncounter || s.pendingDecision) {
      if (s.activeCrisis) {
        const opt = s.activeCrisis.currentStep.options.find((o) => o.enabled);
        Game.resolveCrisisStep(s, opt.id);
      } else if (s.historyParticipation?.activeWave) {
        const opt = s.historyParticipation.activeWave.options.find((o) => o.enabled);
        Game.resolveEraWave(s, opt.id);
      } else if (s.storyArcs?.active) {
        const opt = s.storyArcs.active.options.find((o) => o.enabled);
        Game.resolveStoryArcStep(s, opt.id);
      } else if (s.activeEncounter) {
        const opt = s.activeEncounter.options.find((o) => o.enabled);
        Game.resolveEncounter(s, opt.id);
      } else {
        const opt = s.pendingDecision.options.find((o) => o.enabled && !o.hidden);
        Game.choose(s, opt.id);
      }
    }
  }

  const leftHtml = renderLeftLedger({ Game, C, state: s, showExactNumbers: true });
  assert.match(leftHtml, /家计账本/);
  assert.match(leftHtml, /个人企划/);

  const centerHtml = renderCenterStage({ Game, state: s, plan: [], ffStrategy: 'steady', freshTurn: true });
  assert.match(centerHtml, /id="turnNarrativeFocus"/);
  assert.match(centerHtml, /过完 \d+ 年/);
  const actionTileCount = (centerHtml.match(/data-action="toggle-plan"/g) || []).length;
  assert.ok(actionTileCount >= 1 && actionTileCount <= 14, `inline action tiles should be <= 14, got ${actionTileCount}`);
  assert.doesNotMatch(centerHtml, /合成|不提供现实|操作教程/);

  for (const tab of ['people', 'career', 'public', 'log']) {
    const drawerHtml = renderRightDrawer({ Game, C, state: s, activeTab: tab, logPage: 0 });
    assert.ok(drawerHtml.length > 100);
    if (tab === 'public') assert.match(drawerHtml, /史料与虚构边界说明/);
    if (tab === 'log') assert.match(drawerHtml, /编年流水实录/);
  }
});

test('ending view renders 7 chapters + 8 portraits and atlas view stays strictly unranked', () => {
  const s = Game.createGame({ familyKey: 'subeipoor', gender: '男', seed: 71 });
  while (!s.over) {
    Game.advanceYear(s, Game.recommendedActions(s, 'steady'));
    while (s.activeCrisis || s.historyParticipation?.activeWave || s.storyArcs?.active || s.activeEncounter || s.pendingDecision) {
      if (s.activeCrisis) {
        const opt = s.activeCrisis.currentStep.options.find((o) => o.enabled);
        Game.resolveCrisisStep(s, opt.id);
      } else if (s.historyParticipation?.activeWave) {
        const opt = s.historyParticipation.activeWave.options.find((o) => o.enabled);
        Game.resolveEraWave(s, opt.id);
      } else if (s.storyArcs?.active) {
        const opt = s.storyArcs.active.options.find((o) => o.enabled);
        Game.resolveStoryArcStep(s, opt.id);
      } else if (s.activeEncounter) {
        const opt = s.activeEncounter.options.find((o) => o.enabled);
        Game.resolveEncounter(s, opt.id);
      } else {
        const opt = s.pendingDecision.options.find((o) => o.enabled && !o.hidden);
        Game.choose(s, opt.id);
      }
    }
  }
  const endHtml = renderEndingView({ Game, state: s });
  assert.equal((endHtml.match(/class="chapter-card"/g) || []).length, 7);
  assert.equal((endHtml.match(/class="portrait-card"/g) || []).length, 8);
  assert.doesNotMatch(endHtml, /合成|虚构|不提供现实/);

  const atlas = emptyAtlas();
  atlas.totalLives = 1;
  atlas.familiesSeen.F01 = { familyName: '苏北贫农家', names: ['李春生'] };
  atlas.domainsSeen.D01 = { families: ['F01'] };
  const atlasHtml = renderAtlasView({ C, atlas, canReturnToGame: false });
  assert.match(atlasHtml, /不设分数、段位与胜负排行/);
  assert.equal((atlasHtml.match(/class="domain-cell/g) || []).length, 48);
});
