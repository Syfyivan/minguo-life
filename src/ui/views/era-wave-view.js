// 「时代浪潮 · 亲身历史抉择」专题主舞台视图
import { esc } from './shared.js';

export function renderEraWaveView({ state }) {
  const wave = state.historyParticipation?.activeWave;
  if (!wave) return '';

  const optionsHtml = (wave.options || []).map((opt) => {
    const gains = (opt.effects?.gains || []).map((g) => `<span class="chip gain">↑ ${esc(g)}</span>`).join('');
    const risks = (opt.effects?.risks || []).map((r) => `<span class="chip risk">↓ ${esc(r)}</span>`).join('');
    const talentPill = opt.talentMatched
      ? `<span class="chip talent-match">✨ 契合天生禀赋「${esc(opt.talentMatched)}」（额外声望/减负加成）</span>`
      : '';
    return `
      <button type="button" class="decision-option era-wave-option ${opt.talentMatched ? 'talent-boosted' : ''}" data-action="choose-era-wave" data-opt="${esc(opt.id)}" ${opt.enabled ? '' : 'disabled'}>
        <div class="opt-title">${esc(opt.label)}</div>
        ${opt.hint ? `<div class="opt-hint">${esc(opt.hint)}</div>` : ''}
        <div class="effect-chips">${talentPill}${gains}${risks}</div>
        ${!opt.enabled && opt.disabledReason ? `<div class="opt-disabled-reason">${esc(opt.disabledReason)}</div>` : ''}
      </button>
    `;
  }).join('');

  return `
    <section class="era-wave-stage" id="eraWaveFocus" tabindex="-1" aria-live="polite">
      <div class="era-wave-banner">
        <span class="era-wave-badge">⚡ ${esc(wave.badge)}</span>
        <span class="era-wave-year">${wave.year} 年 · 亲身入局</span>
      </div>
      <h2 class="era-wave-title">${esc(wave.title)}</h2>
      <p class="era-wave-prompt">${esc(wave.prompt)}</p>
      <div class="era-wave-sub">历史不再只从报纸里飘过——此刻你的抉择将刻入个人传记、牵动时代传奇与相逢之人：</div>
      <div class="decision-options">
        ${optionsHtml}
      </div>
    </section>
  `;
}
