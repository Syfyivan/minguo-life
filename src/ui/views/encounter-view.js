// 突发波澜（靛青）、熟人叩门（松绿）与罕见写实奇迹（流金朱印）专场卡片 + 结果与延迟因果回响横幅
import { esc, renderEffectChips } from './shared.js';

export function renderEncounterView({ state }) {
  const enc = state.activeEncounter;
  if (!enc) return '';
  const tier = enc.tier || 'twist';
  const seasonName = ['春', '夏', '秋', '冬'][enc.season || 0] || '春';
  const timeTag = state.timeMode === 'seasonal' ? `${enc.year} 年 · ${seasonName}` : `${enc.year} 年`;

  return `
    <section class="encounter-card ${esc(tier)}" id="encounterFocus" tabindex="-1" aria-live="polite">
      <div class="encounter-head">
        <span class="encounter-badge ${esc(tier)}">${esc(enc.badge || '突发 · 市井波澜')}</span>
        <span class="story-year-tag">${esc(timeTag)}</span>
      </div>
      <h2 class="encounter-title">${esc(enc.title)}</h2>
      ${enc.contactLabel
        ? `<div class="encounter-contact-pill">来访故人：<strong>${esc(enc.contactLabel)}</strong>${enc.contactRole ? `（${esc(enc.contactRole)}）` : ''}</div>`
        : ''}
      <p class="encounter-prompt">${esc(enc.prompt)}</p>
      <div class="encounter-options">
        ${(enc.options || []).map((opt) => `
          <button type="button" class="choice-btn encounter-choice-btn ${esc(tier)}"
            data-action="encounter-choose" data-option-id="${esc(opt.id)}"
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

export function renderEncounterOutcomeBanner({ state }) {
  const out = state.lastEncounterOutcome;
  if (!out) return '';
  const tier = out.tier || 'twist';
  return `
    <section class="encounter-outcome-banner ${esc(tier)}" aria-live="polite">
      <div class="encounter-outcome-top">
        <span class="encounter-badge ${esc(tier)}">${esc(out.badge || '突发回响')}</span>
        <strong>${esc(out.title)}</strong>
      </div>
      ${out.choiceLabel ? `<div class="encounter-outcome-choice">${esc(out.choiceLabel)}</div>` : ''}
      <p>${esc(out.outcome)}</p>
    </section>
  `;
}
