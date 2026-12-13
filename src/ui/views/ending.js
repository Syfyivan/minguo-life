// 终局传记页：7 章生平传记 + 8 张具体生活画像 + 事实账本 + 导出与众生图鉴
import { esc } from './shared.js';

const PORTRAIT_TITLES = {
  career: '一生谋生与跨行',
  parents: '父母与家门',
  relationship: '伴侣与婚家',
  children: '子辈与传承',
  friends: '往来故交',
  health: '身体与病痛',
  publicLife: '公共与社团边界',
  inner: '临终心声',
};

export function renderEndingView({ Game, state }) {
  const chapters = Game.buildLifeChapters(state);
  const portrait = Game.buildLifePortrait(state);
  const death = state.life || {};
  const ageAtDeath = (death.deathOccurredYear || state.year) - state.identity.born;

  return `
    <article class="ending-shell">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:12px">
        <h2 style="margin:0;color:var(--seal);font-size:24px">${esc(state.identity.name)}的一生（${state.identity.born}—${death.deathOccurredYear || state.year}）</h2>
        <span class="meta-line">享年 ${ageAtDeath} 岁 · ${esc(state.identity.gender)} · ${esc(state.identity.familyName)} · 种子 #${state.seed}</span>
      </div>

      <div class="death-banner">
        <strong>终章实录：</strong>
        ${death.deathOccurredYear || state.year} 年辞世于${esc(death.deathPlace || state.identity.place)}（${esc(death.cause || '自然衰老')}）。
        ${death.deathConfirmedYear && death.deathConfirmedYear !== death.deathOccurredYear
          ? `消息直至 ${death.deathConfirmedYear} 年始经转信交叉确认。`
          : '当年由身边亲友确认并料理身后事。'}
      </div>

      <h3 style="color:var(--pine);margin:14px 0 8px">七章个人传记</h3>
      <div class="chapter-grid">
        ${chapters.map((ch) => `
          <section class="chapter-card">
            <h4>${esc(ch.title)}</h4>
            <p style="margin:0;line-height:1.7">${esc(ch.text)}</p>
          </section>
        `).join('')}
      </div>

      <h3 style="color:var(--pine);margin:18px 0 8px">八面具体生活画像</h3>
      <div class="portrait-grid">
        ${Object.entries(PORTRAIT_TITLES).map(([key, label]) => `
          <section class="portrait-card">
            <h4>${esc(label)}</h4>
            <p style="margin:0;line-height:1.65">${esc(portrait[key] || '')}</p>
          </section>
        `).join('')}
      </div>

      <details style="margin:16px 0;padding:12px 14px;background:var(--paper);border:1px solid var(--rule);border-radius:7px">
        <summary style="cursor:pointer;font-weight:700;color:var(--indigo)">展开完整事实账本（${(state.facts || []).length} 条）</summary>
        <ul style="margin:10px 0 0 18px;padding:0;font-size:13px;line-height:1.7">
          ${(state.facts || []).map((f) => `<li><strong>${f.year}</strong> · ${esc(f.text)}</li>`).join('')}
        </ul>
      </details>

      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:20px">
        <button type="button" class="btn btn-primary" data-action="restart-direct">再择一门，重开新一生</button>
        <button type="button" class="btn btn-pine" data-action="open-atlas">查看民国众生图鉴</button>
        <button type="button" class="btn" data-action="copy-ending">复制 Markdown 传记</button>
        <button type="button" class="btn" data-action="export-save">导出终局 JSON 档案</button>
      </div>
      <div id="endingNotice" style="text-align:center;margin-top:8px;font-size:13px;color:var(--pine)"></div>
    </article>
  `;
}
