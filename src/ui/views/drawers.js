// 右栏 4 活字标签档案抽屉：家口与往来 / 履历与企业 / 公共与史料（含独立虚构声明）/ 分页生平轨迹与曲线
import { esc, DISCLOSURE_HTML, WORK_STATUS_LABELS, SCALE_TIER_LABELS, domainNameOf } from './shared.js';
import { isContactMet } from '../../engine/utils.js';

function renderLifeCurveSvg(curve) {
  if (!curve || curve.length < 2) {
    return '<div class="meta-line">尚需数年经历方可绘出六维成长曲线。</div>';
  }
  const w = 264;
  const h = 112;
  const pad = 16;
  const vals = curve.map((p) => Number(p.value || 0));
  const minV = Math.min(...vals, 60);
  const maxV = Math.max(...vals, minV + 40);
  const pts = curve.map((p, idx) => {
    const x = pad + (idx / Math.max(1, curve.length - 1)) * (w - pad * 2);
    const y = h - pad - ((Number(p.value || 0) - minV) / Math.max(1, maxV - minV)) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const firstY = curve[0].year;
  const lastY = curve[curve.length - 1].year;
  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:112px;background:var(--paper);border:1px solid var(--rule-soft);border-radius:6px" role="img" aria-label="六维综合成长曲线">
      <polyline fill="none" stroke="#2f625a" stroke-width="2" points="${pts}" />
      <text x="${pad}" y="${h - 4}" font-size="10" fill="#766450">${firstY}</text>
      <text x="${w - pad - 24}" y="${h - 4}" font-size="10" fill="#766450">${lastY}</text>
    </svg>
  `;
}

export function renderRightDrawer({ Game, C, state, activeTab, logPage }) {
  const tabs = [
    { key: 'people', label: '家口往来' },
    { key: 'career', label: '履历企业' },
    { key: 'public', label: '公共史料' },
    { key: 'log', label: '生平轨迹' },
  ];

  let bodyHtml = '';

  if (activeTab === 'people') {
    const parents = Object.values(state.lived?.parents || {});
    const rel = state.lived?.relationship || {};
    const children = state.lived?.children || [];
    const contacts = Object.values(state.contacts || {});
    const metLivingContacts = contacts.filter((c) => isContactMet(state, c));
    const activeContacts = metLivingContacts.slice(0, 6);
    const moreContacts = metLivingContacts.slice(6);
    const deceasedContacts = contacts.filter((c) => c.status === 'deceased');
    const storyArcsList = Object.values(state.storyArcs?.progress || {});

    bodyHtml = `
      ${storyArcsList.length ? `
        <div class="drawer-section">
          <h4>半生剧目 · 长线羁绊（${storyArcsList.length}）</h4>
          ${storyArcsList.map((arc) => `
            <div class="person-item">
              <b>《${esc(arc.title)}》<span style="font-weight:400;color:var(--seal);font-size:11.5px;margin-left:4px">${arc.completed ? '已落幕' : `第 ${Math.min(4, (arc.actIndex || 0) + 1)}/4 幕`}</span></b>
              ${arc.recaps?.length ? `<small>${esc(arc.recaps[arc.recaps.length - 1])}</small>` : '<small>前尘已启，静待后文。</small>'}
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="drawer-section">
        <h4>父母与家门</h4>
        ${parents.length ? parents.map((p) => `
          <div class="person-item">
            <b>${esc(p.name)}（${esc(p.occupation)}）</b>
            <small>${p.deathYear ? `已于 ${p.deathYear} 年辞世` : `在世 · 居于 ${esc(p.place || state.identity.place)}`}</small>
            <div class="person-agenda">近语：“${esc(p.lastWords || '')}”</div>
          </div>
        `).join('') : '<div class="meta-line">暂无父母记录。</div>'}
      </div>

      <div class="drawer-section">
        <h4>伴侣与子辈</h4>
        <div class="person-item">
          <b>亲密关系：${esc(C.relationshipStatusLabels?.[rel.status] || rel.status || '未婚')}</b>
          ${rel.spouse ? `<small>${esc(rel.spouse.name)}（${esc(rel.spouse.occupation)}）</small>` : ''}
          <small>${esc(rel.lastInteraction || '')}</small>
        </div>
        ${children.length ? children.map((ch) => `
          <div class="person-item">
            <b>${esc(ch.name)}（${esc(ch.kind)}）</b>
            <small>${esc(ch.status)}</small>
            <small>${esc(ch.lastUpdate || '')}</small>
          </div>
        `).join('') : '<div class="meta-line">尚无子女或照料晚辈记录。</div>'}
      </div>

      <div class="drawer-section">
        <h4>近来活跃往来（${activeContacts.length} / ${metLivingContacts.length}）</h4>
        ${activeContacts.map((c) => {
          const latestBeat = Array.isArray(c.history) && c.history.length ? c.history[c.history.length - 1] : null;
          return `
          <div class="person-item">
            <b>${esc(c.label)}</b>
            <small>${esc(c.role)} · 情谊 ${Math.round(c.relation || 0)}${c.location ? ` · ${esc(c.location)}` : ''}</small>
            ${latestBeat ? `<div class="person-agenda">近况（${latestBeat.year} 年）：${esc(latestBeat.text)}</div>` : (c.agenda ? `<div class="person-agenda">所图：${esc(c.agenda)}</div>` : '')}
            ${c.lastWords && latestBeat ? `<small>原话：${esc(c.lastWords)}</small>` : (c.boundary ? `<small>底线：${esc(c.boundary)}</small>` : '')}
          </div>
        `;
        }).join('')}
        ${moreContacts.length ? `
          <details>
            <summary style="cursor:pointer;font-size:12px;color:var(--muted)">展开其余 ${moreContacts.length} 位相识故交</summary>
            ${moreContacts.map((c) => `
              <div class="person-item" style="margin-top:6px">
                <b>${esc(c.label)}</b>
                <small>${esc(c.role)} · 情谊 ${Math.round(c.relation || 0)}</small>
              </div>
            `).join('')}
          </details>
        ` : ''}
        ${deceasedContacts.length ? `<div class="meta-line" style="margin-top:6px">已故故交：${deceasedContacts.map((c) => esc(c.label)).join('、')}</div>` : ''}
      </div>
    `;
  } else if (activeTab === 'career') {
    const domHist = state.domainHistory || [];
    const apps = state.careerApplications || [];
    const arr = state.workArrangement || {};
    const enterprises = state.economicLife?.enterprises || [];
    const gc = state.genderContext || {};
    const cls = Game.computeClassPosition(state);
    const activeProjs = (state.projects || []).filter((p) => p.status === 'active');
    const availProjs = state.age >= 16 ? Game.availableProjectTemplates(state) : [];

    bodyHtml = `
      <div class="drawer-section">
        <h4>可立项个人企划（已启 ${activeProjs.length} / 2）</h4>
        ${availProjs.length ? `
          <details ${activeProjs.length < 2 ? 'open' : ''}>
            <summary style="cursor:pointer;font-size:12px;color:var(--muted)">查看全部 ${availProjs.length} 项当期可筹划企划</summary>
            ${availProjs.map((tpl) => `
              <div class="person-item" style="margin-top:6px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <b>${esc(tpl.title)}</b>
                  <button type="button" class="btn btn-sm" style="min-height:26px;padding:2px 8px;font-size:11.5px"
                    data-action="start-project-direct" data-project-id="${esc(tpl.id)}"
                    ${activeProjs.length >= 2 || state.pendingDecision || state.activeCrisis || state.storyArcs?.active || state.activeEncounter ? 'disabled' : ''}>立项</button>
                </div>
                <small>${esc(tpl.summary)}</small>
              </div>
            `).join('')}
          </details>
        ` : '<div class="meta-line">年满 16 岁起可按时代与地域条件立项长线企划。</div>'}
      </div>

      <div class="drawer-section">
        <h4>跨行当履历（${domHist.length} 段）</h4>
        ${domHist.length ? domHist.slice().reverse().map((d) => `
          <div class="person-item">
            <b>${esc(domainNameOf(C, d.domainKey))} · ${esc(Game.routeLabelFor(state, d.legacyRouteKey) || '')}</b>
            <small>${d.startYear} 年 — ${d.endYear ? `${d.endYear} 年` : '至今'}</small>
          </div>
        `).join('') : '<div class="meta-line">尚未步入成年固定谋生行当。</div>'}
      </div>

      ${apps.length ? `
        <div class="drawer-section">
          <h4>跨行试做与转入记录</h4>
          ${apps.slice().reverse().map((a) => `
            <div class="person-item">
              <b>${esc(a.title)}（${esc(domainNameOf(C, a.targetDomainKey))}）</b>
              <small>状态：${esc({ applied: '候复中', trial: '限期试做中', retained: '已正式留用', rejected: '试做结薪未留' }[a.status] || a.status)} · 引荐：${esc(a.introducer)}</small>
              <small>${esc(a.note || '')}</small>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${arr.routeKey && arr.status !== 'full' ? `
        <div class="drawer-section">
          <h4>岗位安排与尾薪交接</h4>
          <div class="person-item">
            <b>状态：${esc(WORK_STATUS_LABELS[arr.status] || arr.status)}</b>
            <small>待结尾薪：${arr.unpaidWages || 0} · 已结：${arr.settledWages || 0}</small>
            ${arr.response ? `<small>${esc(arr.response)}</small>` : ''}
          </div>
        </div>
      ` : ''}

      <div class="drawer-section">
        <h4>企业经营与阶层位置（${esc(SCALE_TIER_LABELS[cls.highestTier] || '个体谋生')}）</h4>
        ${enterprises.length ? enterprises.map((e) => `
          <div class="person-item">
            <b>${esc(e.name)}（${esc(SCALE_TIER_LABELS[e.scaleTier] || '小铺')} · ${e.status === 'operating' ? '在营' : e.status === 'liquidated' ? '已清算' : '已止'}）</b>
            <small>${e.openedYear} 年起${e.closedYear ? `至 ${e.closedYear} 年` : ''} · 雇员 ${e.employees || 1} 人</small>
            ${e.lastAnnualSummary ? `<small>${esc(e.lastAnnualSummary)}</small>` : ''}
          </div>
        `).join('') : '<div class="meta-line">当前以受薪或小本谋生为主，尚未挂牌经营字号。</div>'}
      </div>

      <div class="drawer-section">
        <h4>当世性别与社会处境</h4>
        <div class="person-item">
          <small><strong>就业门路：</strong>${esc(gc.workAccess?.reason || '')}</small>
          <small><strong>产权习惯：</strong>${esc(gc.propertyControl?.reason || '')}</small>
          <small><strong>出行与照料：</strong>${esc(gc.careLoad?.reason || '')}</small>
        </div>
      </div>
    `;
  } else if (activeTab === 'public') {
    const pub = state.publicLife || {};
    const channels = (state.information?.channels || []).map((k) => C.channelLabels?.[k] || k);
    const sourcesMap = new Map();
    (state.eraHistory || []).forEach((u) => {
      if (u.known && u.source?.url) sourcesMap.set(u.source.url, u.source.label);
    });
    const sources = [...sourcesMap.entries()];

    bodyHtml = `
      <div class="drawer-section">
        <h4>公共生活与社团边界</h4>
        <div class="person-item">
          <b>${esc(pub.organizationName || '未参加公共社团')}</b>
          <small>状态：${esc(C.publicStatusLabels?.[pub.status] || pub.status || '未入社团')}</small>
          <small>风声评估：${esc(Game.exposureSummaryText(pub.exposure))}</small>
          <small>${esc(pub.lastUpdate || '')}</small>
        </div>
      </div>

      <div class="drawer-section">
        <h4>已开通消息门路</h4>
        <div class="chips">
          ${channels.length ? channels.map((ch) => `<span class="chip ctx">${esc(ch)}</span>`).join('') : '<span class="meta-line">目前仅靠邻里耳闻。</span>'}
        </div>
      </div>

      <div class="drawer-section">
        <h4>本局亲历史料出处（${sources.length} 份）</h4>
        ${sources.length ? sources.map(([url, label]) => `
          <div style="margin:4px 0;font-size:12px">• <a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--indigo)">${esc(label)}</a></div>
        `).join('') : '<div class="meta-line">开拓报刊、书信等消息渠道后，知晓的时代史料将汇总于此。</div>'}
      </div>

      <div class="drawer-section">
        <h4>史料与虚构边界说明</h4>
        <div style="font-size:12px;color:var(--ink-soft);line-height:1.6">${DISCLOSURE_HTML}</div>
      </div>
    `;
  } else {
    // 分页生平轨迹（每页 30 条，避免 500+ DOM 节点卡顿）
    const allLogs = (state.log || []).slice().reverse();
    const PAGE_SIZE = 30;
    const totalPages = Math.max(1, Math.ceil(allLogs.length / PAGE_SIZE));
    const safePage = Math.max(0, Math.min(totalPages - 1, logPage || 0));
    const slice = allLogs.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

    bodyHtml = `
      <div class="drawer-section">
        <h4>六维生平曲线</h4>
        ${renderLifeCurveSvg(state.curve)}
      </div>
      <div class="drawer-section">
        <h4>编年流水实录（共 ${allLogs.length} 条）</h4>
        ${slice.map((row) => `
          <div class="log-item ${esc(row.tone || '')}">
            <span class="log-year-badge">${row.year}</span>
            <span>${esc(row.text)}</span>
          </div>
        `).join('')}
        <div class="pager">
          <button type="button" class="btn btn-sm" data-action="log-page" data-page="${safePage - 1}" ${safePage <= 0 ? 'disabled' : ''}>‹ 上页</button>
          <span>第 ${safePage + 1} / ${totalPages} 页</span>
          <button type="button" class="btn btn-sm" data-action="log-page" data-page="${safePage + 1}" ${safePage >= totalPages - 1 ? 'disabled' : ''}>下页 ›</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="drawer-mobile-head">
      <strong>生平档案与往来</strong>
      <button type="button" class="btn btn-sm btn-ghost drawer-close-btn" data-action="close-drawers" aria-label="关闭档案抽屉">关闭 ✕</button>
    </div>
    <div class="drawer-tabs" role="tablist" aria-label="生平档案抽屉">
      ${tabs.map((t) => `
        <button type="button" role="tab" aria-selected="${t.key === activeTab}"
          class="drawer-tab ${t.key === activeTab ? 'active' : ''}"
          data-drawer-tab="${esc(t.key)}">${esc(t.label)}</button>
      `).join('')}
    </div>
    <div class="drawer-body">${bodyHtml}</div>
  `;
}
