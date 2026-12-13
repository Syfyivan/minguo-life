// 决策与 5 分类内联行动面板（v4.1.0 纯精力预算制：无死板 2/3 槽上限，凭剩余精神自由排程 + 休养限 1 次 + 透支预警）
import { esc, renderEffectChips } from './shared.js';

export function renderActionOrDecisionPanel({ Game, state, plan, ffStrategy, morePassionsOpen = false }) {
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
  const townVisited = state.townState?.visitedThisSeason || [];
  const pack = Game.selectTurnActions(state, { includeLockedPreview: true });
  const curated = pack.actions || [];
  const extraPassions = pack.extraPassions || [];
  const locked = pack.locked || [];

  const actionMap = new Map([...curated, ...extraPassions].map((a) => [a.id, a]));
  const evalRes = Game.evaluatePlanSpirit(state, plan, actionMap);

  // 可视化 12 格精力条（已留存 / 本回合将消耗 / 已耗空）
  const spiritPips = Array.from({ length: state.spiritMax }, (_, i) => {
    const idx = i + 1;
    let cls = 'empty';
    if (idx <= evalRes.projectedEndSpirit) cls = evalRes.willOverwork ? 'low' : 'remain';
    else if (idx <= state.spirit) cls = 'spending';
    return `<span class="spirit-pip ${cls}" aria-hidden="true"></span>`;
  }).join('');

  // 灵活日程胶囊行（彻底告别死板空槽位！）
  const schedulePills = [];
  townVisited.forEach((v) => {
    schedulePills.push(`<div class="slot-pill town-used"><span>[城埠] ${esc(v.label)}</span></div>`);
  });
  plan.forEach((id, idx) => {
    const act = actionMap.get(id);
    if (!act) return;
    const cost = Game.effectiveActionSpirit(state, act.spirit);
    const tag = cost < 0 ? `+${Math.abs(cost)}` : `-${cost}`;
    schedulePills.push(`
      <div class="slot-pill filled">
        <span>${idx + 1}. ${esc(act.name)}（${tag}）</span>
        <button type="button" class="slot-clear" data-action="remove-slot" data-slot-idx="${idx}" aria-label="撤下此项安排">×</button>
      </div>
    `);
  });

  const scheduleHtml = schedulePills.length
    ? `<div class="slots-row">${schedulePills.join('')}</div>`
    : `<div class="schedule-empty-hint">尚未安排要务：只要剩余精神足够，点击下方任意行动即可加入日程；常规行动可连续多次点击专攻（同回合重复收益递减），点上方 × 可撤下。</div>`;

  const overworkHtml = evalRes.willOverwork
    ? `<div class="overwork-warn" role="alert">⚠ 日程排得太满：本回合结束后仅余 <b>${evalRes.projectedEndSpirit} / ${state.spiritMax}</b> 精神，强撑会暗损健康（${isSeasonal ? '-1' : '-2'}），且下回合起手只剩 <b>${evalRes.nextTurnSpirit}</b> 点精神。</div>`
    : '';

  const renderTile = (act, cat) => {
    const pickedTimes = plan.filter((id) => id === act.id).length;
    const cost = Game.effectiveActionSpirit(state, act.spirit);
    const isRecovery = cost < 0;
    const singleUse = Game.isSingleUseAction(act);
    const cantAddMore = isRecovery
      ? evalRes.recoveryUsed
      : (singleUse && pickedTimes > 0) || (cost > evalRes.spendableRemaining);
    const preview = Game.describeActionEffects(state, act);
    const nextEfficiency = Math.round((1 / (1 + pickedTimes * 0.35)) * 100);
    const disabledReason = cantAddMore && pickedTimes === 0
      ? (isRecovery ? '本回合已排休养' : '剩余精神不足')
      : '';
    const repeatHint = !singleUse && pickedTimes > 0
      ? (cost <= evalRes.spendableRemaining
        ? `已排 ×${pickedTimes} · 再点可继续专攻（本次收益约 ${nextEfficiency}%）`
        : `已排 ×${pickedTimes} · 余神不足再加`)
      : (singleUse && pickedTimes > 0 ? '已排入日程（再点可撤下）' : '');
    return `
      <div class="action-tile-wrap">
        <button type="button"
          class="action-tile ${pickedTimes > 0 ? 'selected' : ''} ${cat === 'urgent' ? 'urgent' : ''}"
          data-action="toggle-plan" data-action-id="${esc(act.id)}"
          ${cantAddMore && (!singleUse || pickedTimes === 0) ? 'disabled' : ''}>
          <div>
            <div class="action-tile-top">
              <b>${esc(act.name)}${pickedTimes > 1 ? ` ×${pickedTimes}` : ''}</b>
              <span class="action-cost ${isRecovery ? 'recover' : ''}">${isRecovery ? `休养 +${Math.abs(cost)}` : `精神 -${cost}`}</span>
            </div>
            <div class="action-note">${esc(act.note || '')}</div>
            ${disabledReason ? `<div class="tile-limit-hint">${esc(disabledReason)}</div>` : ''}
            ${repeatHint ? `<div class="tile-repeat-hint">${esc(repeatHint)}</div>` : ''}
          </div>
          ${renderEffectChips(preview, false)}
        </button>
        ${!singleUse && pickedTimes > 0 ? `<button type="button" class="tile-dec-btn" data-action="dec-plan" data-action-id="${esc(act.id)}" title="撤下 1 次">−1</button>` : ''}
      </div>
    `;
  };

  const catOrder = ['urgent', 'livelihood', 'people', 'growth', 'passion', 'project'];
  const catLabels = Game.ACTION_CATEGORY_LABELS || {};
  const groupedHtml = catOrder.map((cat) => {
    const items = curated.filter((a) => (a.category || 'growth') === cat);
    if (!items.length && !(cat === 'passion' && extraPassions.length)) return '';
    return `
      <div class="cat-group">
        <div class="cat-title">${esc(catLabels[cat] || cat)}</div>
        <div class="action-grid">
          ${items.map((act) => renderTile(act, cat)).join('')}
        </div>
        ${cat === 'passion' && extraPassions.length ? `
          <details id="morePassionsDetails" style="margin-top:8px" ${morePassionsOpen ? 'open' : ''}>
            <summary style="cursor:pointer;font-size:12.5px;color:var(--pine);font-weight:600">
              展开更多已解锁才艺与志趣（写诗文 / 书画 / 唱戏 / 习乐 / 练武 / 外文 / 厨艺 / 摄影 / 演剧社 · 另 +${extraPassions.length} 项）
            </summary>
            <div class="action-grid" style="margin-top:8px">
              ${extraPassions.map((act) => renderTile(act, 'passion')).join('')}
            </div>
          </details>
        ` : ''}
      </div>
    `;
  }).join('');

  const lockedHint = locked.length
    ? `<div class="meta-line" style="margin-top:8px">暂未满足条件：${locked.map((l) => `${esc(l.name)}（${esc(l.disabledReason)}）`).join('；')}</div>`
    : '';

  const heading = isSeasonal
    ? `${state.year} 年 · ${seasonName}季日程（${state.age} 岁 · 凭精神自由安排）`
    : `${state.year} 年日程（${state.age} 岁 · ${esc(stage.name)} · 凭精神自由安排）`;

  const primaryAdvanceText = isSeasonal
    ? `过完 ${state.year} 年${seasonName} ▸`
    : `过完 ${state.year} 年 ▸`;

  return `
    <section class="planner-card" id="turnPlanner">
      <div class="planner-sticky-bar">
        <div class="planner-head">
          <h3>${esc(heading)}</h3>
          <span class="spirit-pill ${evalRes.willOverwork ? 'warn' : ''}">可耗精神 ${evalRes.spendableRemaining} / ${state.spirit}</span>
        </div>
        <div class="spirit-meter-box">
          <div class="spirit-pips">${spiritPips}</div>
          <div class="spirit-forecast">
            已排 <b>${plan.length}</b> 项（耗神 <b>${evalRes.positiveSpent}</b>${evalRes.recoveryGain > 0 ? `，休养回 <b>+${evalRes.recoveryGain}</b>` : ''}）· 结余 <b>${evalRes.projectedEndSpirit}/${state.spiritMax}</b> · 下回合自然回 +${evalRes.nextRecovery}（预计起手 <b>${evalRes.nextTurnSpirit}</b>）
          </div>
        </div>
        ${overworkHtml}
      </div>
      ${scheduleHtml}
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
