// 左栏「身世与家计账本」+ 中栏「年度叙事舞台」渲染视图
import { esc, CHAPTER_LABELS } from './shared.js';
import { renderActionOrDecisionPanel } from './actions-panel.js';

export function renderLeftLedger({ Game, C, state, showExactNumbers }) {
  const ledger = state.economyLedger || { holdings: {}, currencyRegime: 'silver' };
  const h = ledger.holdings || {};
  const regimeLabel = Game.CURRENCY_REGIME_LABELS?.[ledger.currencyRegime] || '银元期';
  const place = state.post1949?.place || state.identity.place;
  const role = state.lived?.career?.role || (state.age < 15 ? '尚在成长' : '寻觅营生中');
  const workStatus = Game.effectiveWorkStatus(state);
  const workStatusMap = { full: '正常当值', 'reduced-hours': '半日轻班', 'on-leave': '告假休养中', 'awaiting-shift': '调班候复中', ended: '已离岗待新路' };
  const operatingBiz = (state.economicLife?.enterprises || []).filter((e) => e.status === 'operating');
  const activeProjs = (state.projects || []).filter((p) => p.status === 'active');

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
              <button type="button" class="btn btn-sm btn-ghost" style="min-height:22px;padding:0 5px;font-size:11px" data-action="abandon-project" data-project-id="${esc(p.id)}" title="暂缓或放下此企划，腾出企划槽位">放下</button>
            </span>
          </div>
          <div class="meta-line">${esc(p.stages[p.stageIndex] || '')}</div>
          <div class="project-mini-bar"><span style="width:${Math.round(p.progress)}%"></span></div>
        </div>
      `).join('')
    : `<div class="meta-line">当前无在办长线企划，可在行动栏或右侧「履历企业」抽屉立项。</div>`;

  return `
    <div class="ledger-box">
      <div class="id-name">${esc(state.identity.name)} <span style="font-size:13px;font-weight:400;color:var(--muted)">${esc(state.identity.gender)} · ${esc(state.identity.familyName)}</span></div>
      <div class="year-badge">${state.year} 年 · ${state.age} 岁 · ${esc(CHAPTER_LABELS[state.chapter] || state.chapter)}</div>
      <div class="meta-line">所在：${esc(place)}</div>
      <div class="meta-line">营生：${esc(role)}${state.lived?.career?.role ? `（${esc(workStatusMap[workStatus] || '正常')}）` : ''}</div>
      ${operatingBiz.length ? `<div class="meta-line" style="color:var(--pine)">在营字号：${operatingBiz.map((e) => `${esc(e.name)}(${esc(e.scaleTier)})`).join('、')}</div>` : ''}
      ${state.lived?.health?.current?.status === 'active' ? `<div class="meta-line" style="color:var(--seal);font-weight:700">⚠ 眼下病痛：${esc(state.lived.health.current.condition)}</div>` : ''}
    </div>

    <div class="ledger-box">
      <h3>家计账本 <span style="font-weight:400;font-size:11.5px;color:var(--muted)">${esc(regimeLabel)}</span></h3>
      ${holdingsHtml}
      <div class="meta-line">余粮现钞约可撑 <b>${ledger.cashRunwayMonths ?? 6}</b> 个月${ledger.inflationIndex >= 1.25 ? ` · <span style="color:var(--seal)">物价指数 ×${ledger.inflationIndex}</span>` : ''}</div>
      ${ledger.lastShockNote ? `<div class="meta-line" style="color:var(--seal)">${esc(ledger.lastShockNote)}</div>` : ''}
    </div>

    <div class="ledger-box">
      <h3>身心与六维 <button type="button" class="btn btn-sm btn-ghost" style="min-height:24px;padding:1px 6px;font-size:11px" data-action="toggle-exact">${showExactNumbers ? '改用定性' : '看精确值'}</button></h3>
      ${statRow('健康', state.res.health, true)}
      ${statRow('精神', Math.round((state.spirit / Math.max(1, state.spiritMax)) * 100), true)}
      ${statRow('处境', state.res.position, true)}
      ${statRow('人情', state.res.relation, true)}
      <details style="margin-top:6px">
        <summary style="cursor:pointer;font-size:12px;color:var(--muted)">展开六维能力</summary>
        ${C.attributes.map((a) => statRow(a.name, state.attrs[a.key], false)).join('')}
      </details>
    </div>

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

export function renderCenterStage({ Game, state, plan, ffStrategy, freshTurn }) {
  // 1. 数载纪略摘要卡（智能快进跳过多年时置顶显示）
  const ff = state.lastFastForwardSummary;
  const ffHtml = ff
    ? `<section class="fast-summary-card" aria-live="polite">
        <h4>数载纪略 · ${ff.fromYear}—${ff.toYear} 年（跨越 ${ff.yearsSkipped} 载）</h4>
        <div>停下缘由：<strong>${esc(ff.stopReason)}</strong></div>
        ${ff.highlights?.length ? `<ul>${ff.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      </section>`
    : '';

  // 2. 本年主生活故事卡（翻年后第一视觉焦点！）
  const lastEv = state.lastOrdinaryEvent;
  const storyTitle = lastEv ? lastEv.title : `初抵人世 · ${state.identity.place}`;
  const storyText = lastEv
    ? lastEv.text
    : `${state.identity.born} 年，${state.identity.name}出生在${state.identity.place}的${state.identity.familyName}。往后数十年风云起落、生计冷暖，都将从这一页落笔。`;
  const storyYear = lastEv ? lastEv.year : state.year;

  const storyHtml = `
    <article class="story-card ${freshTurn ? 'fresh' : ''}" id="turnNarrativeFocus" tabindex="-1" aria-live="polite">
      <div class="story-header">
        <h2 class="story-title">${esc(storyTitle)}</h2>
        <span class="story-year-tag">${storyYear} 年 · ${esc(state.post1949?.place || state.identity.place)}</span>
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
  const outcomesHtml = fb && fb.outcomes?.length
    ? `<div class="outcome-strip">
        <strong>${fb.year} 年所作回响：</strong>
        ${fb.outcomes.slice(0, 4).map((o) => `<p>• ${esc(o)}</p>`).join('')}
      </div>`
    : '';

  const thought = state.lived?.inner?.current;
  const voiceHtml = thought
    ? `<blockquote class="voice-card" style="margin:0">“${esc(thought)}”</blockquote>`
    : '';

  // 5. 关键抉择卡 或 5 分类内联行动排班区
  const interactiveHtml = renderActionOrDecisionPanel({ Game, state, plan, ffStrategy });

  return `${ffHtml}${storyHtml}${eraHtml}${outcomesHtml}${voiceHtml}${interactiveHtml}`;
}
