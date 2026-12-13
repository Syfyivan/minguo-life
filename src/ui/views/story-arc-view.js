// 长线羁绊多幕连续剧目焦点视图（4 幕进度点 + 前情提要 + 抉择按钮）
import { esc, renderEffectChips } from './shared.js';

export function renderStoryArcView({ state }) {
  const act = state.storyArcs?.active;
  if (!act) return '';
  const seasonName = ['春', '夏', '秋', '冬'][act.season || 0] || '春';
  const timeTag = state.timeMode === 'seasonal' ? `${act.year} 年 · ${seasonName}` : `${act.year} 年`;
  const dots = Array.from({ length: act.totalActs || 4 }, (_, i) => {
    const cls = i + 1 < act.actNumber ? 'done' : (i + 1 === act.actNumber ? 'now' : '');
    return `<span class="arc-dot ${cls}" aria-hidden="true"></span>`;
  }).join('');

  const arcTagPrefix = act.category === 'family-saga'
    ? '家族列传'
    : (act.category === 'gender-saga' ? '身世行路' : '长线羁绊');

  return `
    <section class="story-arc-card" id="storyArcFocus" tabindex="-1" aria-live="polite">
      <div class="encounter-head">
        <span class="encounter-badge arc">${arcTagPrefix} · 《${esc(act.arcTitle)}》</span>
        <span class="story-year-tag">${esc(timeTag)} · 第 ${act.actNumber} / ${act.totalActs} 幕</span>
      </div>
      <div class="arc-progress-row" aria-label="剧情进度第 ${act.actNumber} 幕共 ${act.totalActs} 幕">
        <div class="arc-progress-dots">${dots}</div>
        <span class="arc-progress-label">前尘续章</span>
      </div>
      ${act.recaps && act.recaps.length
        ? `<div class="arc-recap-box">
            <strong>前情提要：</strong>
            ${act.recaps.map((line) => `<div>• ${esc(line)}</div>`).join('')}
          </div>`
        : ''}
      <h2 class="encounter-title">${esc(act.actTitle)}</h2>
      <p class="encounter-prompt">${esc(act.prompt)}</p>
      <div class="encounter-options">
        ${(act.options || []).map((opt) => `
          <button type="button" class="choice-btn encounter-choice-btn arc"
            data-action="story-arc-choose" data-option-id="${esc(opt.id)}"
            ${opt.enabled ? '' : 'disabled'}>
            <b>${esc(opt.label)}</b>
            ${opt.hint ? `<div class="crisis-opt-hint">${esc(opt.hint)}</div>` : ''}
            ${renderEffectChips(opt.effects, false)}
            ${opt.enabled ? '' : `<span class="locked-msg">暂不可行：${esc(opt.disabledReason)}</span>`}
          </button>
        `).join('')}
      </div>
    </section>
  `;
}
