// 朱砂号外「危机时间缩放（Crisis Zoom）」4 步微距专场视图
import { esc, renderEffectChips } from './shared.js';

export function renderCrisisView({ state }) {
  const crisis = state.activeCrisis;
  if (!crisis || !crisis.currentStep) return '';
  const step = crisis.currentStep;

  const dotsHtml = Array.from({ length: crisis.totalSteps }, (_, idx) => {
    const cls = idx < crisis.stepIndex ? 'done' : idx === crisis.stepIndex ? 'active' : '';
    return `<span class="crisis-step-dot ${cls}">第 ${idx + 1} 幕</span>`;
  }).join('');

  const logHtml = (crisis.log || []).length
    ? `<div class="crisis-log">
        <div class="crisis-log-title">危局前情实录</div>
        ${crisis.log.map((item) => `
          <div class="crisis-log-entry">
            <strong>${esc(item.timeLabel)} · ${esc(item.choiceLabel)}</strong>
            <p>${esc(item.outcome)}</p>
          </div>
        `).join('')}
      </div>`
    : '';

  return `
    <section class="crisis-card" id="crisisFocus" tabindex="-1" aria-live="polite">
      <div class="crisis-masthead">
        <span class="crisis-badge">${esc(crisis.eraBadge || '号外 · 时间拉近')}</span>
        <span class="crisis-counter">进度 ${step.stepNumber} / ${step.totalSteps}</span>
      </div>
      <h2 class="crisis-title">${esc(crisis.title)}</h2>
      <p class="crisis-sub">${esc(crisis.subtitle)}</p>
      <div class="crisis-progress">${dotsHtml}</div>
      ${logHtml}
      <div class="crisis-stage-box">
        <div class="crisis-time-label">${esc(step.timeLabel)}</div>
        <h3 class="crisis-headline">${esc(step.headline)}</h3>
        <p class="crisis-prompt">${esc(step.prompt)}</p>
        <div class="crisis-options">
          ${(step.options || []).map((opt) => `
            <button type="button" class="choice-btn crisis-choice-btn"
              data-action="crisis-choose" data-option-id="${esc(opt.id)}"
              ${opt.enabled ? '' : 'disabled'}>
              <b>${esc(opt.label)}</b>
              ${opt.hint ? `<div class="crisis-opt-hint">${esc(opt.hint)}</div>` : ''}
              ${renderEffectChips(opt.effects, false)}
              ${opt.enabled ? '' : `<span class="locked-msg">暂不可行：${esc(opt.disabledReason)}</span>`}
            </button>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}
