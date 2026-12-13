// 决策与 5 分类内联行动面板（支持弹性四季统一槽位与城埠走访联动，单回合精选 8–14 项行动）
import { esc, renderEffectChips } from './shared.js';

export function renderActionOrDecisionPanel({ Game, state, plan, ffStrategy }) {
  // 若有待决关键抉择：焦点朱红卡，必须先决断
  if (state.pendingDecision) {
    const dec = state.pendingDecision;
    const queueExtra = (state.pendingDecisionQueue || []).length;
    const visibleOpts = (dec.options || []).filter((o) => !o.hidden);

    return `
      <section class="decision-card" id="decisionFocus" aria-live="polite">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap">
          <h3>${esc(dec.title)}</h3>
          ${queueExtra > 0 ? `<span class="story-year-tag">本年另有 ${queueExtra} 桩待决事</span>` : ''}
        </div>
        <p class="decision-prompt">${esc(dec.prompt)}</p>
        <div>
          ${visibleOpts.map((opt) => `
            <button type="button" class="choice-btn" data-action="choose" data-option-id="${esc(opt.id)}" ${opt.enabled ? '' : 'disabled'}>
              <b>${esc(opt.label)}</b>
              ${renderEffectChips(opt.effects, false)}
              ${opt.enabled ? '' : `<span class="locked-msg">暂不可选：${esc(opt.disabledReason)}</span>`}
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }

  const stage = Game.stageOf(state.age);
  const isSeasonal = state.timeMode === 'seasonal';
  const seasonName = Game.SEASON_NAMES?.[state.season || 0] || '春';
  const totalSlots = Game.seasonSlotCap(state);
  const townVisited = state.townState?.visitedThisSeason || [];
  const availSlots = Game.remainingSeasonSlots(state);
  const pack = Game.selectTurnActions(state, { includeLockedPreview: true });
  const curated = pack.actions || [];
  const locked = pack.locked || [];

  const actionMap = new Map(curated.map((a) => [a.id, a]));
  const counts = {};
  let plannedSpirit = 0;
  plan.slice(0, availSlots).forEach((id) => {
    const act = actionMap.get(id);
    if (!act) return;
    const t = counts[id] || 0;
    let cost = Game.effectiveActionSpirit(state, act.spirit);
    if (cost < 0) cost = t >= 2 ? 0 : t === 1 ? Math.ceil(cost * 0.5) : cost;
    plannedSpirit += cost;
    counts[id] = t + 1;
  });
  const remainingSpirit = state.spirit - plannedSpirit;

  // 行动槽行（先显示本季已在城埠消耗的实地走访槽，再显示本季要务槽）
  const slotPills = [];
  townVisited.forEach((v, idx) => {
    slotPills.push(`<div class="slot-pill town-used"><span>${idx + 1}. [城埠] ${esc(v.label)}</span></div>`);
  });
  for (let i = 0; i < availSlots; i += 1) {
    const slotNum = townVisited.length + i + 1;
    const id = plan[i];
    const act = id ? actionMap.get(id) : null;
    if (act) {
      slotPills.push(`
        <div class="slot-pill filled">
          <span>${slotNum}. ${esc(act.name)}</span>
          <button type="button" class="slot-clear" data-action="remove-slot" data-slot-idx="${i}" aria-label="撤下此项安排">×</button>
        </div>
      `);
    } else {
      slotPills.push(`<div class="slot-pill"><span>${slotNum}. 留空喘息（+1 精神）</span></div>`);
    }
  }
  const slotsHtml = slotPills.join('');

  const catOrder = ['urgent', 'livelihood', 'people', 'growth', 'project'];
  const catLabels = Game.ACTION_CATEGORY_LABELS || {};
  const groupedHtml = catOrder.map((cat) => {
    const items = curated.filter((a) => (a.category || 'growth') === cat);
    if (!items.length) return '';
    return `
      <div class="cat-group">
        <div class="cat-title">${esc(catLabels[cat] || cat)}</div>
        <div class="action-grid">
          ${items.map((act) => {
            const pickedTimes = plan.filter((id) => id === act.id).length;
            const cost = Game.effectiveActionSpirit(state, act.spirit);
            const effCost = cost < 0 ? (pickedTimes >= 2 ? 0 : pickedTimes === 1 ? Math.ceil(cost * 0.5) : cost) : cost;
            const cantAdd = plan.length >= availSlots || (effCost > 0 && effCost > remainingSpirit);
            const preview = Game.describeActionEffects(state, act);
            return `
              <button type="button"
                class="action-tile ${pickedTimes > 0 ? 'selected' : ''} ${cat === 'urgent' ? 'urgent' : ''}"
                data-action="toggle-plan" data-action-id="${esc(act.id)}"
                ${cantAdd && pickedTimes === 0 ? 'disabled' : ''}>
                <div>
                  <div class="action-tile-top">
                    <b>${esc(act.name)}${pickedTimes > 1 ? ` ×${pickedTimes}` : ''}</b>
                    <span class="action-cost ${cost < 0 ? 'recover' : ''}">${cost < 0 ? `休养 +${Math.abs(cost)}` : `精神 -${cost}`}</span>
                  </div>
                  <div class="action-note">${esc(act.note || '')}</div>
                </div>
                ${renderEffectChips(preview, false)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  const lockedHint = locked.length
    ? `<div class="meta-line" style="margin-top:8px">暂未满足条件：${locked.map((l) => `${esc(l.name)}（${esc(l.disabledReason)}）`).join('；')}</div>`
    : '';

  const heading = isSeasonal
    ? `${state.year} 年 · ${seasonName}季安排（${state.age} 岁 · 共 ${totalSlots} 槽，余 ${availSlots} 槽）`
    : `${state.year} 年安排（${state.age} 岁 · ${esc(stage.name)}，可选 ${totalSlots} 项）`;

  const primaryAdvanceText = isSeasonal
    ? `过完 ${state.year} 年${seasonName} ▸`
    : `过完 ${state.year} 年 ▸`;

  return `
    <section class="planner-card" id="turnPlanner">
      <div class="planner-head">
        <h3>${esc(heading)}</h3>
        <span class="spirit-pill">剩余精神 ${remainingSpirit} / ${state.spiritMax}</span>
      </div>
      <div class="slots-row">${slotsHtml}</div>
      ${groupedHtml}
      ${lockedHint}
      <div class="turn-controls">
        <div class="ff-group">
          <button type="button" class="btn btn-sm" data-action="auto-plan">智能配班</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="clear-plan">清空</button>
          <select class="ff-select" id="ffStrategySelect" aria-label="快进策略">
            <option value="steady" ${ffStrategy === 'steady' ? 'selected' : ''}>稳健谋生</option>
            <option value="project" ${ffStrategy === 'project' ? 'selected' : ''}>专攻企划</option>
            <option value="care" ${ffStrategy === 'care' ? 'selected' : ''}>顾家维系</option>
            <option value="recover" ${ffStrategy === 'recover' ? 'selected' : ''}>休养保命</option>
          </select>
          <button type="button" class="btn btn-pine btn-sm" data-action="fast-forward">推进至下桩要事 ▸▸</button>
        </div>
        <button type="button" class="btn btn-primary" data-action="advance-season">${esc(primaryAdvanceText)}</button>
      </div>
    </section>
  `;
}
