// 城埠八坊自由沙盒视图：不耗精神即时打理柜台 + 纯精力实地走动 + 任意健在联系人登门三态谈判
import { esc, domainNameOf } from './shared.js';
import { ADULT_ONLY_DISTRICTS } from '../../engine/town.js';
import { isContactMet } from '../../engine/utils.js';

export function renderTownView({ Game, state, activeDistrict, selectedContactId, relocateCityKey }) {
  const profile = Game.getTownProfile(state);
  const currentId = activeDistrict || state.townState?.currentDistrict || 'market';
  const dist = profile.districts.find((d) => d.id === currentId) || profile.districts[0];
  const h = state.economyLedger?.holdings || {};
  const prices = profile.prices;
  const recoveryUsed = Boolean(state.townState?.recoveryUsedThisTurn);
  const canFreeTrade = state.age >= 13 && profile.freeOpsThisSeason < profile.maxFreeOps;
  const isSeasonal = state.timeMode === 'seasonal';
  const periodWord = isSeasonal ? '本季' : '本年';
  const childTradeHint = state.age < 13 ? '<div class="meta-line" style="margin-bottom:6px">年满 13 岁起方可独自在粮行、钱庄与铺面柜台办理交易。</div>' : '';

  const districtCardsHtml = profile.districts.map((d) => `
    <button type="button"
      class="town-dist-card ${d.id === dist.id ? 'active' : ''} ${d.visited ? 'visited' : ''}"
      data-action="select-district" data-district-id="${esc(d.id)}">
      <div class="town-dist-top">
        <span class="town-dist-icon" aria-hidden="true">${esc(d.icon)}</span>
        <strong>${esc(d.name)}</strong>
        ${d.visited ? `<span class="town-visited-tag">${periodWord}已访</span>` : ''}
      </div>
      <div class="town-dist-sub">${esc(d.subtitle)}</div>
    </button>
  `).join('');

  // 生成当前选中坊区的「不耗精神即时打理柜台」或「联系人登门面板」
  let detailControlsHtml = '';

  if (dist.id === 'market') {
    const ownedHeirlooms = new Set((state.heirlooms || []).map((x) => x.id));
    const catalog = Game.HEIRLOOM_CATALOG || [];
    const rumor = profile.marketRumor;
    const rumorBannerHtml = rumor
      ? `<div class="rumor-banner">📣 <b>市井真风闻（${esc(rumor.targetLabel)}生效 · ${esc(rumor.label)}）：</b>${esc(rumor.text.replace(/^【市井真风闻】/, ''))}</div>`
      : '';
    detailControlsHtml = `
      ${rumorBannerHtml}
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>粮行实时挂牌（不耗精神 · 即时买卖，不翻回合）</strong>
          <span>卖价 <b>${prices.grainBuy}</b> 钞/份 · 回收 <b>${prices.grainSell}</b> 钞/份 · 当前存粮 <b>${h.grain ?? 0}</b></span>
        </div>
        ${childTradeHint}
        <div class="town-btn-row">
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="buy-grain" data-amount="1" ${canFreeTrade && (h.cash || 0) >= prices.grainBuy ? '' : 'disabled'}>买 1 份粮（-${prices.grainBuy}钞）</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="buy-grain" data-amount="3" ${canFreeTrade && (h.cash || 0) >= prices.grainBuy * 3 ? '' : 'disabled'}>买 3 份粮（-${Math.round(prices.grainBuy * 30) / 10}钞）</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="sell-grain" data-amount="1" ${canFreeTrade && (h.grain || 0) >= 1 ? '' : 'disabled'}>卖 1 份粮（+${prices.grainSell}钞）</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="sell-grain" data-amount="3" ${canFreeTrade && (h.grain || 0) >= 3 ? '' : 'disabled'}>卖 3 份粮（+${Math.round(prices.grainSell * 30) / 10}钞）</button>
        </div>
      </div>
      ${state.age >= 15 && catalog.length ? `
        <div class="town-counter" style="margin-top:8px">
          <div class="town-counter-head">
            <strong>传家雅物与耐用器物（不耗精神 · 已藏 ${ownedHeirlooms.size}/${catalog.length}）</strong>
          </div>
          <div class="town-list-rows">
            ${catalog.map((item) => {
              const owned = ownedHeirlooms.has(item.id);
              const canBuy = !owned && (h.cash || 0) >= item.cost;
              return `
                <div class="town-list-item">
                  <div>
                    <strong>${esc(item.name)}</strong>
                    <div class="meta-line">${esc(item.desc)}</div>
                  </div>
                  ${owned
                    ? '<span class="town-visited-tag">已珍藏</span>'
                    : `<button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="buy-heirloom" data-heirloom-id="${esc(item.id)}" ${canBuy ? '' : 'disabled'}>购置（-${item.cost}钞）</button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    `;
  } else if (dist.id === 'bank') {
    const pp = Game.computePropertyPrice(state);
    const isPost49Ml = state.year >= 1950 && (!state.post1949Choice || state.post1949Choice === 'mainland');
    const rumor = profile.marketRumor;
    const rumorBannerHtml = rumor && rumor.commodity === 'gold'
      ? `<div class="rumor-banner">📣 <b>汇兑真风闻（${esc(rumor.targetLabel)}生效 · ${esc(rumor.label)}）：</b>${esc(rumor.text.replace(/^【市井真风闻】/, ''))}</div>`
      : '';
    detailControlsHtml = `
      ${rumorBannerHtml}
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>${isPost49Ml ? '储蓄所与信用社柜台（不耗精神 · 即时办理）' : '钱庄银号与当铺柜台（不耗精神 · 即时办理）'}</strong>
          <span>金汇买入 <b>${prices.goldBuy}</b> · 卖出 <b>${prices.goldSell}</b> · 硬通货 <b>${h.goldOrFx ?? 0}</b> · 旧债 <b>${h.debt ?? 0}</b></span>
        </div>
        ${childTradeHint}
        <div class="town-btn-row">
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="buy-gold" data-amount="1" ${canFreeTrade && (h.cash || 0) >= prices.goldBuy ? '' : 'disabled'}>兑 1 份金银外币（-${prices.goldBuy}钞）</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="sell-gold" data-amount="1" ${canFreeTrade && (h.goldOrFx || 0) >= 1 ? '' : 'disabled'}>变现 1 份硬通货（+${prices.goldSell}钞）</button>
          <button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="repay-debt" data-amount="3" ${canFreeTrade && (h.debt || 0) > 0 && ((h.cash || 0) >= 0.5 || (h.goldOrFx || 0) >= 0.5) ? '' : 'disabled'}>偿还旧债（最多 3.0）</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="town-free-op" data-op-type="borrow-emergency" ${canFreeTrade && !state.townState?.emergencyBorrowedThisSeason && (h.debt || 0) < 24 ? '' : 'disabled'}>急难典当借 3 钞（记债 3.8）</button>
        </div>
      </div>
      <div class="town-counter" style="margin-top:8px">
        <div class="town-counter-head">
          <strong>房牙置产与变产（不耗精神 · 名下田宅 <b>${h.property ?? 0}</b>）</strong>
          <span>置办 ${pp.unitAmount} 份需 <b>${pp.buy}</b> 钞 · 变现回笼 <b>${pp.sell}</b> 钞</span>
        </div>
        ${!pp.canBuy ? `<div class="meta-line" style="margin-bottom:6px">${esc(pp.restrictReason)}</div>` : ''}
        <div class="town-btn-row">
          <button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="buy-property" ${canFreeTrade && pp.canBuy && (h.cash || 0) >= pp.buy ? '' : 'disabled'}>置办 ${pp.unitAmount} 份田产房产（-${pp.buy}钞）</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="sell-property" ${canFreeTrade && (h.property || 0) >= pp.unitAmount ? '' : 'disabled'}>变卖 ${pp.unitAmount} 份田产房产（+${pp.sell}钞）</button>
        </div>
      </div>
    `;
  } else if (dist.id === 'workplace') {
    const workStatus = Game.effectiveWorkStatus(state);
    const isRetired = Boolean(state.lived?.career?.retiredYear || state.post1949?.employment?.status === 'retired');
    const hasJob = Boolean(state.routeKey || state.lived?.career?.role) && !isRetired;
    const statusMap = { full: '正常当值', 'reduced-hours': '半日轻班', 'on-leave': '告假休养中', 'awaiting-shift': '调班候复中', ended: '已离岗待新路' };
    const operatingBiz = (state.economicLife?.enterprises || []).filter((e) => e.status === 'operating');
    const stratCatalog = Game.ENTERPRISE_STRATEGIES || {};
    const upgradeCatalog = Game.ENTERPRISE_TIER_UPGRADES || {};
    const bizHtml = operatingBiz.map((ent) => {
      const curStrat = ent.strategy || 'steady';
      const upSpec = upgradeCatalog[ent.scaleTier || 'B1'] || null;
      const canUpgrade = Boolean(upSpec && (h.cash || 0) >= upSpec.cashCost && !(state.year >= 1956 && state.year <= 1978 && (!state.post1949Choice || state.post1949Choice === 'mainland')));
      const canHandover = state.year > ent.openedYear || (ent.yearsOperating || 0) >= 1;
      return `
        <div class="town-counter" style="margin-top:8px">
          <div class="town-counter-head">
            <strong>字号经营台：${esc(ent.name)}（${esc(ent.scaleTier || 'B1')} · 雇员 ${ent.employees || 1} 人）</strong>
            <span>备付金 <b>${ent.cash ?? 0}</b> · 方略：<b>${esc(stratCatalog[curStrat]?.label || '稳健现结')}</b></span>
          </div>
          ${ent.lastAnnualSummary ? `<div class="meta-line" style="margin-bottom:6px">${esc(ent.lastAnnualSummary)}</div>` : ''}
          <div class="town-btn-row" style="margin-bottom:6px">
            ${Object.values(stratCatalog).map((st) => `
              <button type="button" class="btn btn-sm ${curStrat === st.key ? 'btn-pine' : ''}"
                data-action="town-free-op" data-op-type="biz-strategy" data-enterprise-id="${esc(ent.id)}" data-strategy="${esc(st.key)}"
                title="${esc(st.desc)}" ${curStrat === st.key ? 'disabled' : ''}>方略：${esc(st.label)}</button>
            `).join('')}
          </div>
          <div class="town-btn-row">
            ${upSpec ? `<button type="button" class="btn btn-sm btn-primary" data-action="town-free-op" data-op-type="biz-upgrade" data-enterprise-id="${esc(ent.id)}" ${canUpgrade ? '' : 'disabled'}>扩充至 ${upSpec.nextTier}（-${upSpec.cashCost}钞）</button>` : ''}
            <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="biz-inject" data-enterprise-id="${esc(ent.id)}" data-amount="3" ${(h.cash || 0) >= 1 ? '' : 'disabled'}>注资周转（最多 -3钞）</button>
            <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="biz-withdraw" data-enterprise-id="${esc(ent.id)}" ${(ent.cash || 0) >= 4 ? '' : 'disabled'}>提取盈余</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="town-free-op" data-op-type="biz-handover" data-enterprise-id="${esc(ent.id)}" ${canHandover ? '' : 'disabled'}>体面盘出交接</button>
          </div>
        </div>
      `;
    }).join('');
    detailControlsHtml = `
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>自主岗位安排（不耗精神 · 随时向东家/管事提出）</strong>
          <span>当前岗位：<b>${isRetired ? `已荣休（原：${esc(state.lived?.career?.role || '旧职')}）` : esc(state.lived?.career?.role || '尚无固定岗位')}</b>${!isRetired ? `（${esc(statusMap[workStatus] || '—')}）` : ''}</span>
        </div>
        <div class="town-btn-row">
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="work-arrangement" data-mode="on-leave" ${hasJob && state.age >= 15 && workStatus !== 'on-leave' && workStatus !== 'ended' ? '' : 'disabled'}>主动告假休养</button>
          <button type="button" class="btn btn-sm" data-action="town-free-op" data-op-type="work-arrangement" data-mode="awaiting-shift" ${hasJob && state.age >= 15 && workStatus !== 'awaiting-shift' && workStatus !== 'ended' ? '' : 'disabled'}>申请调轻省短班</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="town-free-op" data-op-type="work-arrangement" data-mode="ended" ${hasJob && state.age >= 15 && workStatus !== 'ended' ? '' : 'disabled'}>主动结清工钱离岗</button>
          ${hasJob && state.age >= 60 ? `<button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="retire-work">办理正式荣休交接</button>` : ''}
        </div>
      </div>
      ${bizHtml}
    `;
  } else if (dist.id === 'teahouse') {
    const transitions = Game.eligibleCareerTransitions(state);
    const hooks = Game.getTownOpportunityHooks ? Game.getTownOpportunityHooks(state) : [];
    const creationCatalog = Game.CREATION_CATALOG || [];
    const myCreations = state.creations || [];
    const sameYearCr = myCreations.filter((c) => c.year === state.year).length;
    const hooksHtml = hooks.length ? `
      <div class="town-counter opportunity-counter" style="margin-bottom:8px">
        <div class="town-counter-head">
          <strong>⚡ 主动投身时代风口与传奇之路（无需苦等随机！）</strong>
          <span>当前可响应：<b>${hooks.length}</b> 项</span>
        </div>
        <div class="town-list-rows">
          ${hooks.slice(0, 5).map((hk) => `
            <div class="town-list-item">
              <div>
                <span class="goal-stage-pill">${esc(hk.badge)}</span>
                <strong style="margin-left:4px">${esc(hk.title)}</strong>
                <div class="meta-line">${esc(hk.desc)}</div>
              </div>
              ${hk.kind === 'era-wave'
                ? `<button type="button" class="btn btn-sm era-wave-cta" data-action="open-era-wave" data-wave-id="${esc(hk.id)}">亲身参与 ▸</button>`
                : `<button type="button" class="btn btn-sm btn-primary" data-action="town-free-op" data-op-type="start-legend-arc" data-arc-id="${esc(hk.id)}">开启传奇 ▸</button>`}
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    const workshopHtml = state.age >= 13 && creationCatalog.length ? `
      <div class="town-counter workshop-card" style="margin-bottom:8px">
        <div class="town-counter-head">
          <strong>🖋 名作与建树工坊（耗精神 2 点 · 亲手起名发表，洛阳纸贵可享多年版税！）</strong>
          <span>本年已作 ${sameYearCr}/2 · 累计 <b>${myCreations.length}</b> 部</span>
        </div>
        <div class="workshop-form">
          <select id="creationTypeSelect" class="ff-select" style="min-width:190px">
            ${creationCatalog.map((c) => `<option value="${esc(c.id)}" ${state.age < c.minAge ? 'disabled' : ''}>${esc(c.icon)} ${esc(c.name)}（-${c.cashCost}钞）</option>`).join('')}
          </select>
          <input type="text" id="creationTitleInput" class="workshop-title-input" maxlength="20" placeholder="亲手拟定作品/刊物/招牌名（留空自动拟佳名）">
          <button type="button" class="btn btn-sm btn-ghost" data-action="suggest-creation-title">随手拟题</button>
          <button type="button" class="btn btn-sm btn-primary" data-action="create-masterwork" ${(state.spirit || 0) >= 2 && sameYearCr < 2 ? '' : 'disabled'}>正式发表（-2神）</button>
        </div>
        ${myCreations.length ? `
          <div class="meta-line" style="margin-top:6px">已发表代表成果：${myCreations.slice(-4).reverse().map((w) => `<b>《${esc(w.title)}》</b>[${esc(w.qualityLabel)}]`).join(' · ')}</div>
        ` : '<div class="meta-line" style="margin-top:6px">写一本轰动文坛的杂文小说、办一份同人杂志、测绘千年古建、创制济世验方或民族国货名牌，皆可青史留名！</div>'}
      </div>
    ` : '';

    detailControlsHtml = `
      ${hooksHtml}
      ${workshopHtml}
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>城中跨行试工榜（不耗精神 · 直接递投帖）</strong>
          <span>当前符合条件：<b>${transitions.length}</b> 项</span>
        </div>
        ${transitions.length
          ? `<div class="town-list-rows">
              ${transitions.slice(0, 6).map((tr) => `
                <div class="town-list-item">
                  <div>
                    <strong>${esc(tr.title)}</strong>
                    <div class="meta-line">目标行当：${esc(domainNameOf(Game.content, tr.targetDomainKey))} · 试工后次年覆信</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="apply-transition" data-transition-id="${esc(tr.id)}">递交投帖</button>
                </div>
              `).join('')}
            </div>`
          : `<div class="meta-line">眼下暂无新的跨行空缺符合当前年纪与履历，可先在茶馆读报积攒学识或人脉。</div>`}
      </div>
    `;
  } else if (dist.id === 'home') {
    const templates = Game.availableProjectTemplates(state);
    const activeCount = (state.projects || []).filter((p) => p.status === 'active').length;
    const kids = state.lived?.children || [];
    const resTiers = Game.RESIDENCE_TIERS || [];
    const curResTier = state.residenceTier || 0;
    const curRes = resTiers[curResTier] || { name: '简陋租屋 / 老屋', desc: '' };
    const nextRes = resTiers[curResTier + 1] || null;
    const isMainlandRestricted = state.year >= 1950 && state.year <= 1987 && (!state.post1949Choice || state.post1949Choice === 'mainland');
    const canUpRes = Boolean(state.age >= 15 && nextRes && (h.cash || 0) >= nextRes.cost && !(isMainlandRestricted && nextRes.tier >= 2));
    detailControlsHtml = `
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>灯下立项筹划（不耗精神 · 管理个人长线企划 · ${activeCount}/2）</strong>
        </div>
        ${activeCount < 2 && templates.length
          ? `<div class="town-list-rows">
              ${templates.slice(0, 4).map((tpl) => `
                <div class="town-list-item">
                  <div>
                    <strong>${esc(tpl.title)}</strong>
                    <div class="meta-line">${esc(tpl.stages?.[0] || '')}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="start-project" data-template-id="${esc(tpl.id)}">立项</button>
                </div>
              `).join('')}
            </div>`
          : `<div class="meta-line">${activeCount >= 2 ? '当前两项企划名额已满，可在左栏放下旧企划后再立新项。' : '尚在少年或暂未达立项门槛，长成后可在此谋划创业、考证、还债或远行。'}</div>`}
      </div>
      ${state.age >= 15 ? `
        <div class="town-counter" style="margin-top:8px">
          <div class="town-counter-head">
            <strong>居所品质与修葺（不耗精神 · 当前：${esc(curRes.name)}）</strong>
          </div>
          <div class="meta-line" style="margin-bottom:6px">${esc(curRes.desc)}${nextRes ? ` 下一档「${esc(nextRes.name)}」：${esc(nextRes.desc)}` : ' 已达最高安居档次。'}</div>
          ${nextRes && isMainlandRestricted && nextRes.tier >= 2 ? '<div class="meta-line" style="margin-bottom:6px;color:var(--seal)">1950–1987 年大陆暂不开放私人置办独院洋楼，可待 1988 年后或移居港澳台海外再置。</div>' : ''}
          ${nextRes ? `
            <div class="town-btn-row">
              <button type="button" class="btn btn-sm btn-pine" data-action="town-free-op" data-op-type="upgrade-residence" ${canUpRes ? '' : 'disabled'}>升级至「${esc(nextRes.name)}」（-${nextRes.cost}钞）</button>
            </div>
          ` : ''}
        </div>
      ` : ''}
      ${kids.length ? `
        <div class="town-counter" style="margin-top:8px">
          <div class="town-counter-head">
            <strong>膝下子辈与孙辈（不耗精神 · 随时替孩子定名）</strong>
          </div>
          <div class="town-list-rows">
            ${kids.map((ch, idx) => {
              const cAge = Math.max(0, state.year - (ch.born || state.year));
              const gcStr = (ch.grandchildren || []).length ? ` · 孙辈：${ch.grandchildren.map((g) => g.name).join('、')}` : '';
              return `
                <div class="town-list-item">
                  <div>
                    <strong>${esc(ch.name)}（${cAge} 岁 · ${esc(ch.status)}）</strong>
                    <div class="meta-line">书香 ${ch.aptitude?.book ?? 20} · 手艺 ${ch.aptitude?.craft ?? 20} · 处世 ${ch.aptitude?.social ?? 20}${esc(gcStr)}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-ghost" data-action="rename-child-prompt" data-child-idx="${idx}" data-child-name="${esc(ch.name)}">改名</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
    `;
  } else if (dist.id === 'contacts') {
    const living = Object.values(state.contacts || {}).filter((c) => isContactMet(state, c));
    const chosen = living.find((c) => c.id === selectedContactId) || living[0] || null;
    const relStatus = state.lived?.relationship?.status || 'single';
    const canRemarry = state.age >= 24 && ['single', 'delayed', 'single-by-choice', 'widowed', 'divorced'].includes(relStatus);
    const canRomance = Boolean(chosen && Game.isContactRomanceEligible && Game.isContactRomanceEligible(state, chosen));
    const canPropose = canRomance && ((chosen.relation || 0) >= 48 || (chosen.courtingProgress || 0) >= 2);
    detailControlsHtml = `
      <div class="town-counter">
        <div class="town-counter-head">
          <strong>挑一位健在熟人登门面谈（耗精神 1 点）</strong>
          <span>可联络：<b>${living.length}</b> 人</span>
        </div>
        ${living.length && chosen
          ? `<div style="margin:8px 0">
              <label style="font-size:12.5px;color:var(--muted);display:block;margin-bottom:4px">选择拜访对象：</label>
              <select class="ff-select" id="townContactSelect" style="width:100%;max-width:420px">
                ${living.map((c) => `<option value="${esc(c.id)}" ${c.id === chosen.id ? 'selected' : ''}>${esc(c.label)}（${esc(c.role)} · 交情 ${Math.round(c.relation || 20)}）</option>`).join('')}
              </select>
              <div class="meta-line" style="margin-top:6px">
                <div>近来挂心：<b>${esc(chosen.agenda || '安顿自家生计')}</b></div>
                <div>做人底线：${esc(chosen.boundary || '公私分明')}</div>
              </div>
              <div class="town-btn-row" style="margin-top:8px">
                <button type="button" class="btn btn-sm btn-pine" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="chat" ${state.spirit >= 1 ? '' : 'disabled'}>提茶登门叙旧（精神 -1）</button>
                <button type="button" class="btn btn-sm" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="ask-help" ${state.spirit >= 1 && state.age >= 15 ? '' : 'disabled'}>开口借钱周转（精神 -1）</button>
                <button type="button" class="btn btn-sm" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="ask-intro" ${state.spirit >= 1 && state.age >= 15 ? '' : 'disabled'}>托写跨行荐信（精神 -1）</button>
                ${canRomance ? `<button type="button" class="btn btn-sm" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="court" ${state.spirit >= 1 ? '' : 'disabled'}>约茶散步示好（精神 -1）</button>` : ''}
                ${canRomance ? `<button type="button" class="btn btn-sm btn-primary" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="propose" ${state.spirit >= 1 && canPropose ? '' : 'disabled'}>${canPropose ? '表白议亲结伴（精神 -1）' : '表白议亲（需交情≥48）'}</button>` : ''}
                ${canRemarry ? `<button type="button" class="btn btn-sm btn-ghost" data-action="town-contact-visit" data-contact-id="${esc(chosen.id)}" data-intent="remarry" ${state.spirit >= 1 ? '' : 'disabled'}>托其说媒议亲（精神 -1）</button>` : ''}
              </div>
            </div>`
          : `<div class="meta-line">眼下暂无可当面登门的在世熟人。</div>`}
      </div>
    `;
  } else if (dist.id === 'port' && state.year <= 1948 && state.age >= 16) {
    const cities = (Game.PRE1949_RELOCATE_CITIES || []).filter((c) => c.key !== profile.regionKey);
    const chosenCity = cities.find((c) => c.key === relocateCityKey) || cities[0] || null;
    const isWartime = state.year >= 1937 && state.year <= 1945;
    const fareCash = isWartime ? 6.5 : 4.5;
    const canAffordFare = (h.cash || 0) >= fareCash || (h.goldOrFx || 0) >= 2.0;
    const lastRel = state.townState?.lastRelocateYear;
    const coolOk = lastRel == null || (state.year - lastRel) >= 3;
    detailControlsHtml = chosenCity
      ? `<div class="town-counter">
          <div class="town-counter-head">
            <strong>民国自主跨埠闯荡（1949 年前 · 耗精神 2 · 盘缠 ${fareCash} 钞或 2 金）</strong>
            <span>当前所在：<b>${esc(profile.placeName)}</b></span>
          </div>
          <div style="margin:8px 0">
            <label for="townRelocateSelect" style="font-size:12.5px;color:var(--muted);display:block;margin-bottom:4px">选择迁往商埠：</label>
            <select class="ff-select" id="townRelocateSelect" style="width:100%;max-width:420px">
              ${cities.map((c) => `<option value="${esc(c.key)}" ${c.key === chosenCity.key ? 'selected' : ''}>${esc(c.label)} — ${esc(c.note)}</option>`).join('')}
            </select>
            ${!coolOk ? `<div class="meta-line" style="margin-top:4px;color:var(--seal)">刚迁居不久，须至 ${lastRel + 3} 年方可再次举家跨埠。</div>` : ''}
            <div class="town-btn-row" style="margin-top:8px">
              <button type="button" class="btn btn-sm btn-primary" data-action="town-relocate" data-city-key="${esc(chosenCity.key)}" ${!dist.visited && coolOk && canAffordFare && state.spirit >= 2 ? '' : 'disabled'}>购票迁往${esc(chosenCity.label)}（精神 -2）</button>
            </div>
          </div>
        </div>`
      : '';
  }

  const medInfo = Game.computeMedicalFee ? Game.computeMedicalFee(state) : { fee: 1.2, stageLabel: '挂号把脉抓药调理', tag: '' };
  const visitBtnLabels = {
    home: '留在宅中整顿家务陪家人（休整 +1 · 限 1 次）',
    workplace: '在处所加班盘账挣零用（精神 -2）',
    market: '逛遍米市摊位打听行情（精神 -1）',
    bank: '向老账房探询银根与风声（精神 -1）',
    teahouse: '喝茶读报听满城风声（精神 -1）',
    clinic: `${medInfo.stageLabel}（现钞 -${medInfo.fee}${medInfo.tag ? ` · ${medInfo.tag}` : ''} · 精神 -1）`,
    port: '赴码头车站查船期寄家书（精神 -2）',
  };
  const visitNeedSpirit = { home: -1, workplace: 2, market: 1, bank: 1, teahouse: 1, clinic: 1, port: 2 }[dist.id] ?? 1;
  const ageLockedDistrict = state.age < 13 && ADULT_ONLY_DISTRICTS.has(dist.id);
  const retiredWorkplace = dist.id === 'workplace' && Boolean(state.lived?.career?.retiredYear || state.post1949?.employment?.status === 'retired');
  const clinicShortCash = dist.id === 'clinic' && (h.cash || 0) < medInfo.fee;
  const visitBlocked = dist.visited
    || ageLockedDistrict
    || retiredWorkplace
    || clinicShortCash
    || (visitNeedSpirit < 0 && recoveryUsed)
    || (visitNeedSpirit > 0 && state.spirit < visitNeedSpirit);

  const singleVisitBtn = dist.id !== 'contacts'
    ? `<div style="margin-top:10px">
        <button type="button" class="btn btn-pine btn-sm"
          data-action="town-visit" data-district-id="${esc(dist.id)}"
          ${visitBlocked ? 'disabled' : ''}>
          ${ageLockedDistrict
            ? '年满 13 岁起方可自行进出此坊'
            : (retiredWorkplace
              ? '已办妥荣休交接，不再下车间加班'
              : (dist.visited
              ? `${periodWord}已实地走访过此处`
              : (clinicShortCash
                ? `手头现钞不足 ${medInfo.fee}（暂无法${esc(medInfo.stageLabel)}）`
                : (visitNeedSpirit < 0 && recoveryUsed ? `${periodWord}已休整过一次` : esc(visitBtnLabels[dist.id] || '实地走动')))))}
        </button>
      </div>`
    : '';

  const seasonLabel = state.timeMode === 'seasonal' ? `${state.year} 年 · ${profile.seasonName}` : `${state.year} 年`;
  const advanceBtnLabel = state.timeMode === 'seasonal'
    ? `过完 ${state.year} 年${profile.seasonName} ▸`
    : `过完 ${state.year} 年 ▸`;

  return `
    <section class="town-panel" id="townSandboxPanel">
      <div class="town-header">
        <div>
          <h3>${esc(profile.placeName)} · 城埠八坊</h3>
          <div class="town-vignette">${esc(profile.seasonVignette)}</div>
        </div>
        <div class="town-quota-badges">
          <span class="spirit-pill">剩余精神 ${state.spirit} / ${state.spiritMax}</span>
          <span class="spirit-pill">即时打理 ${profile.freeOpsThisSeason} / ${profile.maxFreeOps}</span>
        </div>
      </div>

      ${profile.lastTownNote ? `<div class="town-feedback-strip" aria-live="polite"><strong>城埠近记：</strong>${esc(profile.lastTownNote)}</div>` : ''}

      <div class="town-grid">${districtCardsHtml}</div>

      <div class="town-detail-card">
        <div class="town-detail-head">
          <h4>${esc(dist.icon)} ${esc(dist.name)}</h4>
          <span class="story-year-tag">${esc(seasonLabel)}</span>
        </div>
        <p class="town-detail-atmo">${esc(dist.atmosphere)}</p>
        ${detailControlsHtml}
        ${singleVisitBtn}
      </div>

      <div class="turn-controls" style="margin-top:14px">
        <button type="button" class="btn btn-sm btn-ghost" data-action="switch-center-tab" data-tab="tasks">◂ 返回${periodWord}要务排班</button>
        <button type="button" class="btn btn-primary" data-action="advance-season">${esc(advanceBtnLabel)}</button>
      </div>
    </section>
  `;
}
