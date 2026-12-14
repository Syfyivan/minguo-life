// 开局选家页：9 大生活圈标签筛选、天生禀赋 2 选 6 命格挑选、开局家计账本预览、继续上次存档与众生图鉴入口
import { esc, REGION_GROUPS } from './shared.js';
import { FAMILY_ECONOMY_PRESETS } from '../../engine/economy.js';
import { TALENTS_PACK, TALENTS_BY_ID } from '../../content/talents-pack.js';

export function renderOpeningView({ C, activeRegion, autoSummary, atlasCount, selectedTalents = [], talentPool = null }) {
  const group = REGION_GROUPS.find((g) => g.key === activeRegion) || REGION_GROUPS[0];
  const allKeys = Object.keys(C.families || {});
  const visibleKeys = group.families ? group.families.filter((k) => C.families[k]) : allKeys;
  const shownTalents = Array.isArray(talentPool) && talentPool.length ? talentPool : TALENTS_PACK.slice(0, 8);
  const pickedSet = new Set(selectedTalents || []);
  const rarityLabels = { epic: '传奇', rare: '珍稀', common: '写实' };

  const talentPickerHtml = `
    <section class="talent-picker-box" aria-label="开局天生禀赋挑选">
      <div class="talent-picker-head">
        <div>
          <strong>✨ 挑选天生禀赋（已选 ${pickedSet.size} / 2 · 不选则按出身自动配给）</strong>
          <div class="meta-line">天生禀赋不仅影响开局底蕴与日常灵感暴击，更能在历史浪潮与名作工坊中解锁专属隐藏加成！</div>
        </div>
        <button type="button" class="btn btn-sm" data-action="reroll-talents">换一批禀赋 ↻</button>
      </div>
      <div class="talent-grid">
        ${shownTalents.map((t) => {
          const on = pickedSet.has(t.id);
          return `
            <button type="button" class="talent-card ${on ? 'selected' : ''} rarity-${esc(t.rarity || 'common')}" data-action="toggle-talent" data-talent-id="${esc(t.id)}">
              <div class="talent-card-top">
                <strong>${esc(t.name)}</strong>
                <span class="talent-rarity">${esc(t.category)} · ${esc(rarityLabels[t.rarity] || '写实')}</span>
              </div>
              <div class="talent-desc">${esc(t.desc)}</div>
              <div class="talent-eff">${esc(t.effectSummary)}</div>
            </button>
          `;
        }).join('')}
      </div>
    </section>
  `;

  const continueHtml = autoSummary
    ? `<div class="continue-card">
        <div>
          <strong>上次尚未走完的人生：</strong>
          ${esc(autoSummary.name)}（${esc(autoSummary.gender)} · ${esc(autoSummary.familyName)}）· 行至 ${autoSummary.year} 年（${autoSummary.age} 岁）
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-pine" data-action="continue-auto">继续这一生 ▸</button>
          <button class="btn btn-sm btn-ghost" data-action="discard-auto">清除自动档</button>
        </div>
      </div>`
    : '';

  const tabsHtml = REGION_GROUPS.map((g) => `
    <button type="button" class="region-tab ${g.key === activeRegion ? 'active' : ''}" data-region="${esc(g.key)}">
      ${esc(g.label)}
    </button>
  `).join('');

  const cardsHtml = visibleKeys.map((fk) => {
    const fam = C.families[fk];
    const preset = FAMILY_ECONOMY_PRESETS[fk] || { cash: 6, grain: 3, goldOrFx: 0, property: 1, debt: 2 };
    const parents = C.parentProfiles?.[fk] || {};
    const parentText = [parents.father, parents.mother]
      .filter(Boolean)
      .map((p) => `${p.name}（${p.occupation}）`)
      .join('；');
    const defaultMale = fam.defaultNames?.['男'] || `${fam.name.slice(0, 2)}安`;
    const defaultFemale = fam.defaultNames?.['女'] || `${fam.name.slice(0, 2)}兰`;
    const designId = C.runtimeFamilyDesignMap?.[fk] || '';

    return `
      <article class="family-card" data-family-card="${esc(fk)}">
        <div>
          <div class="family-head">
            <h3>${esc(fam.name)}</h3>
            <span class="family-born">${fam.born} 年生</span>
          </div>
          <div class="family-place">${esc(fam.place)}</div>
          <p class="family-motif">${esc(fam.motif || fam.summary || '')}</p>
          ${parentText ? `<div class="family-place">双亲：${esc(parentText)}</div>` : ''}
          <div class="family-ledger-preview" aria-label="开局家计摘要">
            <span class="ledger-pill">现钞 ${preset.cash}</span>
            <span class="ledger-pill">存粮 ${preset.grain}</span>
            ${preset.goldOrFx > 0 ? `<span class="ledger-pill">金银外币 ${preset.goldOrFx}</span>` : ''}
            ${preset.property > 0 ? `<span class="ledger-pill">田产房产 ${preset.property}</span>` : ''}
            ${preset.debt > 0 ? `<span class="ledger-pill debt">旧债 ${preset.debt}</span>` : ''}
          </div>
        </div>
        <div>
          <div class="start-form">
            <label>姓名
              <input type="text" data-field="name" data-fk="${esc(fk)}" value="${esc(defaultFemale)}" maxlength="12" data-male="${esc(defaultMale)}" data-female="${esc(defaultFemale)}">
            </label>
            <label>性别
              <select data-field="gender" data-fk="${esc(fk)}">
                <option value="女" selected>女</option>
                <option value="男">男</option>
              </select>
            </label>
            <label>随机编号
              <div class="seed-input-wrap">
                <input type="number" data-field="seed" data-fk="${esc(fk)}" min="1" max="99999999" value="${1910 + allKeys.indexOf(fk) * 17}">
                <button type="button" class="btn btn-sm" data-action="rand-seed" data-fk="${esc(fk)}" title="换一个随机编号">随机</button>
              </div>
            </label>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%" data-action="start-family" data-fk="${esc(fk)}">从此家出生，开启一生 ▸</button>
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="opening-banner">
      <div>
        <strong>大时代 · 真传奇：从出生走到青史终章（v4.0）</strong>
        <p>跨越清末民初、五四壬戌、红军长征与全民族抗战、1949 八方去向直至恢复高考与改革开放。挑选天生禀赋、亲身下场参与 23 处历史大潮、在名作工坊亲手写书立传，更可走完 7 大五幕传奇史诗成为一代文豪、营造宗师、抗战名将或实业泰斗！</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" data-action="open-atlas">民国众生图鉴（已录 ${atlasCount} 生）</button>
        <button type="button" class="btn btn-ghost" data-action="open-disclosure">史料与虚构声明</button>
      </div>
    </div>
    ${continueHtml}
    ${talentPickerHtml}
    <div class="region-tabs" role="tablist" aria-label="按区域生活圈筛选出生家庭">
      ${tabsHtml}
    </div>
    <div class="family-grid">
      ${cardsHtml}
    </div>
  `;
}
