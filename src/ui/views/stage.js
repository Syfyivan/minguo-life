// 左栏「身世与家计账本」+ 中栏「时令叙事、城埠沙盒与危机微距舞台」渲染视图（v2.0.0）
import { esc, CHAPTER_LABELS, WORK_STATUS_LABELS, SCALE_TIER_LABELS } from './shared.js';
import { renderActionOrDecisionPanel } from './actions-panel.js';
import { renderTownView } from './town-view.js';
import { renderCrisisView } from './crisis-view.js';
import { renderEncounterView, renderEncounterOutcomeBanner } from './encounter-view.js';
import { renderStoryArcView } from './story-arc-view.js';

export function renderLeftLedger({ Game, C, state, showExactNumbers, attrsOpen = true, milestonesDoneOpen = false }) {
  const ledger = state.economyLedger || { holdings: {}, currencyRegime: 'silver' };
  const h = ledger.holdings || {};
  const regimeLabel = Game.CURRENCY_REGIME_LABELS?.[ledger.currencyRegime] || '银元期';
  const place = state.post1949?.place || state.identity.place;
  const role = state.lived?.career?.role || (state.age < 15 ? '尚在成长' : '寻觅营生中');
  const workStatus = Game.effectiveWorkStatus(state);
  const operatingBiz = (state.economicLife?.enterprises || []).filter((e) => e.status === 'operating');
  const activeProjs = (state.projects || []).filter((p) => p.status === 'active');
  const seasonName = Game.SEASON_NAMES?.[state.season || 0] || '春';
  const prices = Game.computeSeasonalPrices(state);
  const yearBadgeText = state.timeMode === 'seasonal'
    ? `${state.year} 年 · ${seasonName} · ${state.age} 岁 · ${CHAPTER_LABELS[state.chapter] || state.chapter}`
    : `${state.year} 年 · ${state.age} 岁 · ${CHAPTER_LABELS[state.chapter] || state.chapter}`;

  const statRow = (label, val, isRes = false) => {
    const pct = Math.max(0, Math.min(100, Math.round(Number(val || 0))));
    const danger = isRes && label === '健康' && pct <= 35;
    return `
      <div class="stat-row">
        <span>${esc(label)}</span>
        <div class="stat-track"><span class="stat-fill ${isRes ? 'res' : ''} ${danger ? 'danger' : ''}" style="width:${pct}%"></span></div>
        <span class="stat-num">${showExactNumbers ? pct : (pct >= 75 ? '厚' : pct >= 45 ? '稳' : pct >= 22 ? '弱' : '危')}</span>
      </div>
    `;
  };

  const holdingsHtml = `
    <div class="holdings-grid">
      <div class="holding-cell"><span>现钞</span><b>${h.cash ?? 0}</b></div>
      <div class="holding-cell"><span>存粮</span><b>${h.grain ?? 0}</b></div>
      <div class="holding-cell"><span>金银外币</span><b>${h.goldOrFx ?? 0}</b></div>
      <div class="holding-cell"><span>工具存货</span><b>${h.toolsAndStock ?? 0}</b></div>
      <div class="holding-cell"><span>田产房产</span><b>${h.property ?? 0}</b></div>
      <div class="holding-cell ${(h.debt || 0) >= 8 ? 'warn' : ''}"><span>旧债</span><b>${h.debt ?? 0}</b></div>
    </div>
  `;

  const projectsHtml = activeProjs.length
    ? activeProjs.map((p) => `
        <div class="project-mini">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <strong>${esc(p.title)}</strong>
            <span style="display:flex;align-items:center;gap:5px">
              <span>${Math.round(p.progress)}%</span>
              <button type="button" class="btn btn-sm btn-ghost" style="min-height:22px;padding:0 5px;font-size:11px" data-action="abandon-project" data-project-id="${esc(p.id)}" title="暂缓或放下此企划，腾出企划名额" ${state.activeCrisis || state.storyArcs?.active || state.activeEncounter || state.pendingDecision ? 'disabled' : ''}>放下</button>
            </span>
          </div>
          <div class="meta-line">${esc(p.stages[p.stageIndex] || '')}</div>
          <div class="project-mini-bar"><span style="width:${Math.round(p.progress)}%"></span></div>
        </div>
      `).join('')
    : `<div class="meta-line">当前无在办长线企划，可在城埠家宅或右侧「履历企业」抽屉立项。</div>`;

  const pref = state.pacePreference || 'adaptive';

  return `
    <div class="drawer-mobile-head left-only">
      <strong>身世与家计账本</strong>
      <button type="button" class="btn btn-sm btn-ghost drawer-close-btn" data-action="close-drawers" aria-label="关闭账本抽屉">关闭 ✕</button>
    </div>
    <div class="ledger-box">
      <div class="id-name">${esc(state.identity.name)} <span style="font-size:13px;font-weight:400;color:var(--muted)">${esc(state.identity.gender)} · ${esc(state.identity.familyName)}</span></div>
      <div class="year-badge">${esc(yearBadgeText)}</div>
      <div class="meta-line">所在：${esc(place)}</div>
      <div class="meta-line">营生：${esc(role)}${state.lived?.career?.role ? `（${esc(WORK_STATUS_LABELS[workStatus] || '正常')}）` : ''}</div>
      ${operatingBiz.length ? `<div class="meta-line" style="color:var(--pine)">在营字号：${operatingBiz.map((e) => `${esc(e.name)}（${esc(SCALE_TIER_LABELS[e.scaleTier] || '小铺')}）`).join('、')}</div>` : ''}
      ${state.lived?.health?.current?.status === 'active' ? `<div class="meta-line" style="color:var(--seal);font-weight:700">⚠ 眼下病痛：${esc(state.lived.health.current.condition)}</div>` : ''}
      <div class="pace-row">
        <label for="pacePreferenceSelect">时序节奏</label>
        <select id="pacePreferenceSelect" class="ff-select" style="min-height:28px;font-size:12px;padding:2px 6px" ${state.activeCrisis || state.storyArcs?.active || state.activeEncounter || state.pendingDecision ? 'disabled' : ''}>
          <option value="adaptive" ${pref === 'adaptive' ? 'selected' : ''}>弹性四季（推荐）</option>
          <option value="seasonal-always" ${pref === 'seasonal-always' ? 'selected' : ''}>慢品四季（全程）</option>
          <option value="annual-fast" ${pref === 'annual-fast' ? 'selected' : ''}>畅快按年</option>
        </select>
      </div>
    </div>

    <div class="ledger-box">
      <h3>家计账本 <span style="font-weight:400;font-size:11.5px;color:var(--muted)">${esc(regimeLabel)}</span></h3>
      ${holdingsHtml}
      ${(() => {
        const workingParents = Object.values(state.lived?.parents || {}).filter((p) => p && !p.deathYear && (state.year - (p.born || 1878)) <= 62);
        const rel = state.lived?.relationship;
        const marriedWorking = rel?.spouse && rel.spouse.status !== 'dead' && rel.status === 'married' && (state.year - (rel.spouse.born || state.identity.born)) <= 62;
        if (state.age < 18 && workingParents.length) {
          return `<div class="meta-line" style="color:var(--pine)">全家共用账本：父母仍在做工，每年会一同分担家用与旧债。</div>`;
        }
        if (marriedWorking) {
          return `<div class="meta-line" style="color:var(--pine)">与伴侣${esc(rel.spouse.name)}共同持家，双方营生同入家用、共扛旧债。</div>`;
        }
        if ((h.debt || 0) > 0 && workingParents.length) {
          return `<div class="meta-line">家中旧债由在世父母与你共同分担清偿。</div>`;
        }
        return '';
      })()}
      <div class="meta-line">${state.timeMode === 'seasonal' ? '本季市价' : '当年市价'}：粮 <b>${prices.grainBuy}</b> · 金汇 <b>${prices.goldBuy}</b>${ledger.inflationIndex >= 1.25 ? ` · <span style="color:var(--seal)">物价 ×${ledger.inflationIndex}</span>` : ''}</div>
      ${ledger.lastShockNote ? `<div class="meta-line" style="color:var(--seal)">${esc(ledger.lastShockNote)}</div>` : ''}
    </div>

    <div class="ledger-box">
      <h3>身心与六维 <button type="button" class="btn btn-sm btn-ghost" style="min-height:24px;padding:1px 6px;font-size:11px" data-action="toggle-exact">${showExactNumbers ? '改用定性' : '看精确值'}</button></h3>
      ${statRow('健康', state.res.health, true)}
      ${statRow('精神', Math.round((state.spirit / Math.max(1, state.spiritMax)) * 100), true)}
      ${statRow('处境', state.res.position, true)}
      ${statRow('人情', state.res.relation, true)}
      <details id="attrsDetails" style="margin-top:6px" ${attrsOpen ? 'open' : ''}>
        <summary style="cursor:pointer;font-size:12px;color:var(--muted)">${attrsOpen ? '收起六维能力' : '展开六维能力'}</summary>
        ${C.attributes.map((a) => statRow(a.name, state.attrs[a.key], false)).join('')}
      </details>
    </div>

    ${(() => {
      const activeMs = Game.getActiveMilestones ? Game.getActiveMilestones(state, 3) : [];
      const doneMs = Array.isArray(state.achievedMilestones) ? state.achievedMilestones : [];
      const recentMs = state.lastMilestoneNotice;
      return `
      <div class="ledger-box">
        <h3>阶段志向 <span style="font-weight:400;font-size:11px;color:var(--muted)">可选·无惩罚·有奖（已成 ${doneMs.length}）</span></h3>
        ${recentMs && recentMs.year === state.year
          ? `<div class="meta-line" style="color:var(--pine);font-weight:700;margin-bottom:6px">★ 新达成《${esc(recentMs.title)}》（${esc(recentMs.rewardText)}）</div>`
          : ''}
        ${activeMs.length
          ? activeMs.map((m) => `
              <div class="project-mini" style="margin-top:6px">
                <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px">
                  <strong>${esc(m.title)}</strong>
                  <span style="font-size:11px;color:var(--seal)">${esc(m.stage)}</span>
                </div>
                <div class="meta-line">${esc(m.progress)}</div>
                <div class="meta-line" style="color:var(--pine)">奖：${esc(m.rewardText)}</div>
              </div>
            `).join('')
          : '<div class="meta-line">当前阶段可选志向皆已圆满达成！</div>'}
        ${doneMs.length ? `
          <details id="milestonesDoneDetails" style="margin-top:6px" ${milestonesDoneOpen ? 'open' : ''}>
            <summary style="cursor:pointer;font-size:11.5px;color:var(--muted)">已达成成就（${doneMs.length}）</summary>
            ${doneMs.slice().reverse().map((d) => `<div class="meta-line">✓ ${d.year}年 · 《${esc(d.title)}》</div>`).join('')}
          </details>
        ` : ''}
      </div>
      `;
    })()}

    <div class="ledger-box">
      <h3>个人企划（${activeProjs.length} / 2）</h3>
      ${projectsHtml}
    </div>

    <div class="ledger-box">
      <h3>存档与重开</h3>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn btn-sm" data-action="save-manual">保存</button>
        <button type="button" class="btn btn-sm" data-action="load-manual">读取</button>
        <button type="button" class="btn btn-sm" data-action="export-save">导出</button>
        <button type="button" class="btn btn-sm" data-action="import-save">导入</button>
        <button type="button" class="btn btn-sm btn-ghost" data-action="restart">重开</button>
      </div>
      <div id="saveNotice" class="meta-line" style="color:var(--pine)"></div>
    </div>
  `;
}

export function renderCenterStage({ Game, state, plan, ffStrategy, freshTurn, centerTab = 'tasks', activeDistrict = 'market', selectedContactId = null, relocateCityKey = null, morePassionsOpen = false }) {
  // 0. 若存在激活中的「危机时间缩放（4 步微距）」，红头号外置顶接管主舞台！
  if (state.activeCrisis) {
    return renderCrisisView({ state });
  }

  // 0.3 若存在激活中的「多幕长线羁绊剧目」，羁绊专题卡接管主舞台！
  if (state.storyArcs?.active) {
    return renderStoryArcView({ state });
  }

  // 0.5 若存在激活中的「突发波澜 / 熟人叩门 / 罕见奇迹」，专题遭遇卡接管主舞台！
  if (state.activeEncounter) {
    return renderEncounterView({ state });
  }

  // 1. 数载纪略摘要卡 & 刚结案的突发/奇迹/旧日因果回响横幅
  const ff = state.lastFastForwardSummary;
  const ffHtml = ff
    ? `<section class="fast-summary-card" aria-live="polite">
        <h4>数载纪略 · ${ff.fromYear}—${ff.toYear} 年（跨越 ${ff.yearsSkipped > 0 ? `${ff.yearsSkipped} 载` : `${ff.seasonsSkipped || 1} 季`}）</h4>
        <div>停下缘由：<strong>${esc(ff.stopReason)}</strong></div>
        ${ff.highlights?.length ? `<ul>${ff.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      </section>`
    : '';
  const encounterOutcomeHtml = renderEncounterOutcomeBanner({ state });

  // 2. 本季/本年主生活故事卡（第一视觉焦点！）
  const lastEv = state.lastOrdinaryEvent;
  const seasonName = Game.SEASON_NAMES?.[state.season || 0] || '春';
  const townProf = Game.getTownProfile(state);
  const isMidYearSeason = state.timeMode === 'seasonal' && (state.season || 0) > 0 && state.seasonSnapshot?.year === state.year;

  let storyTitle;
  let storyText;
  let storyTag;
  if (isMidYearSeason) {
    storyTitle = state.seasonSnapshot.title || `${state.year} 年${seasonName} · ${townProf.regionTitle}`;
    storyText = state.seasonSnapshot.text || townProf.seasonVignette;
    storyTag = `${state.year} 年 · ${seasonName} · ${townProf.placeName}`;
  } else {
    storyTitle = lastEv ? lastEv.title : `初抵人世 · ${state.identity.place}`;
    storyText = lastEv
      ? lastEv.text
      : `${state.identity.born} 年，${state.identity.name}出生在${state.identity.place}的${state.identity.familyName}。往后数十年风云起落、生计冷暖，都将从这一页落笔。`;
    const storyYear = lastEv ? lastEv.year : state.year;
    if (lastEv && lastEv.year < state.year) {
      storyTag = `${storyYear} 年岁末回望 · ${townProf.placeName}`;
    } else {
      storyTag = state.timeMode === 'seasonal'
        ? `${storyYear} 年 · ${seasonName} · ${townProf.placeName}`
        : `${storyYear} 年 · ${townProf.placeName}`;
    }
  }

  const storyHtml = `
    <article class="story-card ${freshTurn ? 'fresh' : ''}" id="turnNarrativeFocus" tabindex="-1" aria-live="polite">
      <div class="story-header">
        <h2 class="story-title">${esc(storyTitle)}</h2>
        <span class="story-year-tag">${esc(storyTag)}</span>
      </div>
      <p class="story-body">${esc(storyText)}</p>
    </article>
  `;

  // 3. 时代近况双卡（1950+ 自动转为「此后人生 · 时代近况」）
  const eraUpdates = state.currentEraUpdates || [];
  const eraHeading = state.year >= 1950 ? '此后人生 · 时代近况' : '时代近况';
  const eraHtml = eraUpdates.length
    ? `<section class="era-card" aria-live="polite">
        <h4>${eraHeading}</h4>
        ${eraUpdates.map((u) => `
          <div class="era-entry">
            <strong>【${esc(u.scope)}】${esc(u.title)}</strong>
            <div>${esc(u.text)}</div>
            ${u.known && u.source?.url
              ? `<div class="era-entry-source">史料出处：<a href="${esc(u.source.url)}" target="_blank" rel="noopener noreferrer">${esc(u.source.label)}</a></div>`
              : `<div class="era-entry-source">当前信息有限：仅从街坊口风与身边变化察觉余波，尚不知远处全貌。</div>`}
          </div>
        `).join('')}
      </section>`
    : '';

  // 4. 行动回响与第一人称内心独白（家书手记质感）
  const fb = state.lastActionFeedback;
  const fbTimeLabel = fb
    ? (fb.timeMode === 'seasonal' ? `${fb.year} 年${Game.SEASON_NAMES?.[fb.season || 0] || '春'}` : `${fb.year} 年`)
    : '';
  const fbTags = fb && (fb.actionTags?.length ? fb.actionTags : fb.actions || []);
  const fbChanges = fb?.changes || [];
  const fbOutcomes = fb?.outcomes || [];
  const outcomesHtml = fb && (fbTags.length || fbChanges.length || fbOutcomes.length)
    ? `<div class="outcome-strip">
        <strong>${esc(fbTimeLabel)}所作与结算回响：</strong>
        ${fbTags.length ? `<div class="meta-line" style="margin:4px 0 6px;color:var(--ink)"><b>已办事项（${fbTags.length}）：</b>${fbTags.map((t) => esc(t)).join(' · ')}</div>` : ''}
        ${fbChanges.length ? `<div class="effect-chips" style="margin-bottom:6px">${fbChanges.map((ch) => `<span class="chip ${ch.positive ? 'gain' : 'risk'}">${esc(ch.text)}</span>`).join('')}</div>` : ''}
        ${fbOutcomes.map((o) => `<p>• ${esc(o)}</p>`).join('')}
      </div>`
    : '';

  const thought = state.lived?.inner?.current;
  const voiceHtml = thought
    ? `<blockquote class="voice-card" style="margin:0">“${esc(thought)}”</blockquote>`
    : '';

  // 5. 若存在待决关键抉择，直接呈现朱红抉择卡；否则提供「本季要务 / 城埠漫步」双工作区切换！
  if (state.pendingDecision) {
    const decisionHtml = renderActionOrDecisionPanel({ Game, state, plan, ffStrategy });
    return `${ffHtml}${encounterOutcomeHtml}${storyHtml}${eraHtml}${outcomesHtml}${voiceHtml}${decisionHtml}`;
  }

  // 5 岁及以下婴幼儿不展示“城埠漫步”页签，避免幼童独自满城乱跑穿帮
  const canExploreTown = state.age >= 6;
  const effectiveTab = canExploreTown ? centerTab : 'tasks';

  const workspaceTabsHtml = canExploreTown
    ? `<nav class="workspace-tabs" aria-label="本回合行动工作区">
        <button type="button" class="workspace-tab ${effectiveTab === 'tasks' ? 'active' : ''}" data-action="switch-center-tab" data-tab="tasks">
          ${state.timeMode === 'seasonal' ? `本季要务（${seasonName}）` : '本年要务'}
        </button>
        <button type="button" class="workspace-tab ${effectiveTab === 'town' ? 'active' : ''}" data-action="switch-center-tab" data-tab="town">
          城埠漫步 · ${esc(townProf.placeName)}${state.age >= 13 ? '（买卖 / 告假 / 访友）' : '（集市 / 听书 / 随长辈走亲）'}
        </button>
      </nav>`
    : '';

  const interactiveHtml = effectiveTab === 'town'
    ? renderTownView({ Game, state, activeDistrict, selectedContactId, relocateCityKey })
    : renderActionOrDecisionPanel({ Game, state, plan, ffStrategy, morePassionsOpen });

  return `${ffHtml}${encounterOutcomeHtml}${storyHtml}${eraHtml}${outcomesHtml}${voiceHtml}${workspaceTabsHtml}${interactiveHtml}`;
}
