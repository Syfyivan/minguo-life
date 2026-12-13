// 跨局无排名「民国众生图鉴」视图（绝无分数、段位或胜率，仅记录已见证的家庭、领域、去向与史料）
import { esc, domainNameOf } from './shared.js';

const POST49_LABELS = {
  mainland: '留居大陆',
  'hong-kong': '南下香港',
  taiwan: '渡海赴台',
  macau: '落脚澳门',
  'southeast-asia': '下南洋（新加坡）',
  overseas: '远渡其他海外',
  'in-motion': '继续流动',
  unsettled: '落点未定',
};

export function renderAtlasView({ C, atlas, canReturnToGame }) {
  const famsLit = Object.keys(atlas.familiesSeen || {}).length;
  const domsLit = Object.keys(atlas.domainsSeen || {}).length;
  const destsLit = Object.keys(atlas.post1949Seen || {}).length;
  const erasLit = Object.keys(atlas.erasSeen || {}).length;
  const totalEras = C.contentRegistries?.stats?.eraAnchors || Object.keys(C.contentRegistries?.histories || {}).length || 260;

  const domainCells = Array.from({ length: 48 }, (_, i) => {
    const key = `D${String(i + 1).padStart(2, '0')}`;
    const fullName = domainNameOf(C, key);
    const shortName = fullName.split(/[、与]/)[0].slice(0, 4);
    const info = atlas.domainsSeen?.[key];
    return `<div class="domain-cell ${info ? 'lit' : ''}" title="${esc(fullName)}${info ? `（曾由 ${info.families.join('、')} 进入）` : '（尚未踏足）'}">${esc(shortName)}</div>`;
  }).join('');

  const destPills = Object.entries(POST49_LABELS).map(([k, label]) => {
    const count = atlas.post1949Seen?.[k] || 0;
    return `<span class="ledger-pill" style="${count ? 'background:var(--pine);color:#fff;border-color:var(--pine)' : ''}">${esc(label)}（${count}）</span>`;
  }).join('');

  const recentHtml = (atlas.recentLives || []).length
    ? atlas.recentLives.map((life) => `
        <div class="person-item">
          <b>${esc(life.name)}（${esc(life.gender)} · ${esc(life.familyName)}） · ${life.born}—${life.endYear}（${life.ageAtDeath} 岁）</b>
          <small>落脚与终局：${esc(POST49_LABELS[life.post1949Choice] || '未过 1949')} · 辞世于${esc(life.deathPlace)}（${esc(life.cause)}）</small>
          <small>历经行当：${(life.domainsVisited || []).map((dk) => domainNameOf(C, dk)).join(' → ') || '基础生活'}${life.completedProjects?.length ? ` · 落成企划：${life.completedProjects.join('、')}` : ''}</small>
        </div>
      `).join('')
    : '<div class="meta-line">尚未走完完整一生。每当你陪一位主人公走到真实辞世，其一生的真实轨迹都会收入此册。</div>';

  return `
    <section class="atlas-shell">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <h2 style="margin:0;color:var(--seal)">民国众生图鉴</h2>
          <div class="meta-line">不设分数、段位与胜负排行——仅忠实记录你亲手走过的普通人、行当与时代史料。</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${canReturnToGame ? '<button type="button" class="btn btn-pine" data-action="close-atlas-play">返回当前人生</button>' : ''}
          <button type="button" class="btn" data-action="close-atlas-pick">返回选家首页</button>
        </div>
      </div>

      <div class="atlas-stats">
        <div class="atlas-stat-box"><strong>${atlas.totalLives || 0}</strong><span>已录完整人生</span></div>
        <div class="atlas-stat-box"><strong>${famsLit} / 18</strong><span>十八家谱系</span></div>
        <div class="atlas-stat-box"><strong>${domsLit} / 48</strong><span>四十八行履历</span></div>
        <div class="atlas-stat-box"><strong>${erasLit} / ${totalEras}</strong><span>亲历史料锚点</span></div>
      </div>

      <h3 style="color:var(--pine);margin:14px 0 6px">八方落脚志（${destsLit} / 8）</h3>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px">${destPills}</div>

      <h3 style="color:var(--pine);margin:14px 0 6px">四十八行履历点亮图</h3>
      <div class="domain-matrix">${domainCells}</div>

      <h3 style="color:var(--pine);margin:18px 0 8px">往生对照录（近 20 局）</h3>
      ${recentHtml}
    </section>
  `;
}
