// 多回合个人企划引擎（projects[]）：让漫长一生始终有主动立项、阶段里程碑与真实取舍
import { clamp, round1, addFact, addLog, addUnique, isContactMet } from './utils.js';
import { applyEconomyDelta, startDecisionEnterprise, ensureEconomyLedger } from './economy.js';

export function ensureProjects(state) {
  if (!Array.isArray(state.projects)) state.projects = [];
  return state.projects;
}

export function activeProjects(state) {
  return ensureProjects(state).filter((p) => p.status === 'active');
}

export function availableProjectTemplates(C, state) {
  const templates = C.projectTemplates || [];
  const existingIds = ensureProjects(state).map((p) => p.id);
  const matched = templates.filter((tpl) => {
    if (existingIds.includes(tpl.id)) return false;
    if (tpl.minAge != null && state.age < tpl.minAge) return false;
    if (tpl.maxAge != null && state.age > tpl.maxAge) return false;
    if (tpl.minYear != null && state.year < tpl.minYear) return false;
    if (tpl.maxYear != null && state.year > tpl.maxYear) return false;
    if (tpl.families && !tpl.families.includes(state.familyKey)) return false;
    if (tpl.post1949Choices && !tpl.post1949Choices.includes(state.post1949Choice)) return false;
    if (tpl.requiresDebt && (state.economyLedger?.holdings?.debt || 0) < tpl.requiresDebt) return false;
    if (tpl.minCash && (state.economyLedger?.holdings?.cash || 0) + (state.economyLedger?.holdings?.goldOrFx || 0) < tpl.minCash) return false;
    return true;
  });

  // 按时间窗口紧迫度、地域专属度与债务紧迫度优先排序，确保如 1955–1962 澳门竞投不被通用模板埋没
  const priorityOf = (tpl) => {
    let score = 0;
    if (tpl.kind === 'concession') score += 90;
    if (tpl.post1949Choices && tpl.post1949Choices.includes(state.post1949Choice)) score += 50;
    if (tpl.maxYear != null && tpl.minYear != null && (tpl.maxYear - tpl.minYear) <= 12) score += 35;
    if (tpl.requiresDebt && (state.economyLedger?.holdings?.debt || 0) >= 6) score += 30;
    if (tpl.families && tpl.families.includes(state.familyKey)) score += 20;
    if (tpl.minYear != null && tpl.minYear >= 1978 && state.year >= 1978) score += 25;
    return score;
  };
  return matched.sort((a, b) => priorityOf(b) - priorityOf(a));
}

export function startProject(C, state, projectId) {
  const active = activeProjects(state);
  if (active.length >= 2) return { ok: false, reason: '精力有限，同时最多专注两项长远企划。' };
  const tpl = (C.projectTemplates || []).find((item) => item.id === projectId);
  if (!tpl) return { ok: false, reason: '未找到这项企划。' };
  if (ensureProjects(state).some((p) => p.id === projectId)) return { ok: false, reason: '这项企划已在册。' };

  const instance = {
    id: tpl.id,
    kind: tpl.kind,
    title: tpl.title,
    summary: tpl.summary,
    startedYear: state.year,
    progress: 10,
    stageIndex: 0,
    stages: tpl.stages.slice(),
    status: 'active',
    completedYear: null,
    targetDomainKey: tpl.targetDomainKey || null,
    credentialGrant: tpl.credentialGrant || null,
    enterpriseReward: tpl.enterpriseReward || null,
    debtClear: Boolean(tpl.debtClear),
    lastMilestoneYear: state.year,
  };
  state.projects.push(instance);
  addLog(state, `【立下企划】决定着手筹划「${tpl.title}」——${tpl.stages[0]}。`, 'choice', 'project');
  addFact(state, {
    id: `project-start:${tpl.id}`,
    kind: 'project',
    text: `${state.year} 年着手筹划「${tpl.title}」。`,
    source: 'project-engine',
  });
  return { ok: true, project: instance };
}

export function pauseOrAbandonProject(state, projectId, nextStatus = 'abandoned') {
  const project = ensureProjects(state).find((p) => p.id === projectId && p.status === 'active');
  if (!project) return false;
  project.status = nextStatus;
  addLog(state, `【调整企划】因时局或家计牵绊，决定${nextStatus === 'paused' ? '暂缓' : '放下'}「${project.title}」，已攒下的手艺与门路仍留在身上。`, '', 'project');
  return true;
}

export function advanceMatchingProjects(C, state, action, opts = {}) {
  const active = activeProjects(state);
  if (!active.length) return [];
  const outcomes = [];
  const scale = opts.scale != null ? opts.scale : (state.timeMode === 'seasonal' ? 0.45 : 1.0);

  active.forEach((project) => {
    let gain = 0;
    if (action.projectId === project.id) gain = 26;
    else if (action.projectKind && action.projectKind === project.kind) gain = 18;
    else if (action.careerAction && (project.kind === 'startup' || project.kind === 'concession')) gain = 10;
    else if (action.channels?.includes('books') && project.kind === 'credential') gain = 12;
    if (!gain) return;
    gain = Math.max(4, round1(gain * scale));

    const prevStage = project.stageIndex;
    project.progress = clamp(round1(project.progress + gain), 0, 100);
    const totalStages = Math.max(1, project.stages.length);
    const nextStage = Math.min(totalStages - 1, Math.floor((project.progress / 100) * totalStages));

    if (project.progress >= 100) {
      project.status = 'completed';
      project.completedYear = state.year;
      project.stageIndex = totalStages - 1;
      const rewardNote = completeProjectReward(C, state, project);
      outcomes.push(`企划「${project.title}」历经 ${Math.max(1, state.year - project.startedYear + 1)} 年筹备终于落成！${rewardNote}`);
      addLog(state, `【企划落成】「${project.title}」大功告成。${rewardNote}`, 'good', 'project');
      addFact(state, {
        id: `project-done:${project.id}`,
        kind: 'project',
        text: `${state.year} 年完成多年筹划的「${project.title}」。`,
        source: 'project-engine',
        ending: true,
      });
      state._turnHighlight = { type: 'project-complete', title: project.title };
    } else if (nextStage > prevStage) {
      project.stageIndex = nextStage;
      project.lastMilestoneYear = state.year;
      const stageText = project.stages[nextStage];
      outcomes.push(`「${project.title}」迈入新阶段（${Math.round(project.progress)}%）：${stageText}。`);
      addLog(state, `【企划推进】「${project.title}」进入新阶段：${stageText}。`, 'info', 'project');
      state._turnHighlight = { type: 'project-milestone', title: project.title };
    }
  });

  return outcomes;
}

function completeProjectReward(C, state, project) {
  const notes = [];
  if (project.credentialGrant) {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, project.credentialGrant);
    notes.push('取得了新的行业凭据与转行敲门砖。');
  }
  if (project.debtClear && state.economyLedger) {
    const cleared = Math.min(state.economyLedger.holdings.debt || 0, 10);
    applyEconomyDelta(state, { debt: -cleared, property: 2 });
    notes.push('多年旧债得以清偿，家里重见喘息余地。');
  }
  if (project.enterpriseReward) {
    startDecisionEnterprise(C, state, project.enterpriseReward, `project:${project.id}`);
    notes.push(`正式立起字号「${project.enterpriseReward.name}」，开启独立经营账本。`);
  }
  if (project.kind === 'migration') {
    applyEconomyDelta(state, { goldOrFx: 3 });
    state.res.position = clamp(round1(state.res.position + 5), 0, 100);
    notes.push('备齐了盘缠、硬通货与可靠门路，日后远行更有退路。');
  }
  if (project.kind === 'search-kin') {
    state.res.relation = clamp(round1(state.res.relation + 6), 0, 100);
    notes.push('历经多方打听与托信核查，远方亲故的最后下落终于有了着落。');
  }
  if (project.kind === 'concession') {
    if (!Array.isArray(state.credentials)) state.credentials = [];
    addUnique(state.credentials, 'macau-consortium-ready');
    applyEconomyDelta(state, { goldOrFx: 4 });
    notes.push('凑齐了独立出资人与旅业方案，具备参与公开竞投的现实底气。');
  }
  if (!notes.length) {
    state.attrs.mind = clamp(round1(state.attrs.mind + 4), 0, 100);
    state.attrs.fame = clamp(round1(state.attrs.fame + 3), 0, 100);
    notes.push('这几年的筹谋没有落空，人脉与底气都厚实了不少。');
  }
  return notes.join('');
}

// 企划推进至中段（>=45% 且未办过中途风波）触发一次真实高张力中盘抉择
export function buildProjectCrossroadDecisions(state) {
  const active = activeProjects(state).filter((p) => p.progress >= 45 && p.progress < 95 && !p.crossroadDone);
  if (!active.length) return [];
  const p = active[0];
  const h = ensureEconomyLedger(state).holdings;
  const metContacts = Object.values(state.contacts || {})
    .filter((c) => isContactMet(state, c))
    .sort((a, b) => (b.relation || 0) - (a.relation || 0));
  const bestHelper = metContacts.find((c) => (c.relation || 0) >= 32) || null;
  const cashCost = 3.5;
  const canPay = (h.cash || 0) >= cashCost;

  const scenarioByKind = {
    startup: `筹划「${p.title}」已行至半途（进度 ${Math.round(p.progress)}%），眼看就要落地，却卡在铺面押金、首批货源与同业保举上。`,
    credential: `备考与实操「${p.title}」已经过半（进度 ${Math.round(p.progress)}%），临门一脚需要补齐参考讲义、器具费或寻一位业内前辈指点迷津。`,
    'debt-clear': `「${p.title}」正到紧要关口（进度 ${Math.round(p.progress)}%），债主见你手头松动提出一次性折让结清尾账，但也须拿出实打实的诚意。`,
    migration: `筹备「${p.title}」已经过半（进度 ${Math.round(p.progress)}%），路条船票与异地落脚介绍信须提前定妥，迟则生变。`,
    'search-kin': `打听「${p.title}」的线索刚刚接上头（进度 ${Math.round(p.progress)}%），若要顺藤摸瓜核实最后几封转信，须出些脚力费或托熟人跑一趟。`,
    concession: `「${p.title}」筹建财团与标书已过半程（进度 ${Math.round(p.progress)}%），海埠各方势力都在打听你的资本底牌与合伙信誉。`,
  };
  const prompt = scenarioByKind[p.kind] || `长线企划「${p.title}」已推进过半（${Math.round(p.progress)}%），眼下正逢最磨人的中盘瓶颈——是花钱提速、托熟人搭桥，还是沉下心慢慢熬过去？`;

  const options = [
    {
      id: 'push-cash',
      label: `咬牙垫出 ${cashCost} 现钞打通关节（直接推进 +24%、声望 +2）`,
      enabled: canPay,
      disabledReason: canPay ? '' : `手头现钞不足 ${cashCost}（当前 ${h.cash || 0}）`,
      hidden: false,
      effects: [`现钞 -${cashCost}`, '企划进度 +24%', '声望 +2'],
    },
    bestHelper
      ? {
          id: `lean-contact:${bestHelper.id}`,
          label: `登门托熟人「${bestHelper.label}」搭把手（推进 +18%、人脉 +2）`,
          enabled: true,
          disabledReason: '',
          hidden: false,
          effects: ['企划进度 +18%', '人脉 +2', `欠下${bestHelper.label}一份人情`],
        }
      : {
          id: 'lean-network',
          label: '多走动几家同业茶座凑消息与帮手（推进 +15%、人脉 +2）',
          enabled: (state.attrs?.network || 0) >= 24,
          disabledReason: (state.attrs?.network || 0) >= 24 ? '' : '需人脉达到 24 以上方可凭面子凑齐帮手',
          hidden: false,
          effects: ['企划进度 +15%', '人脉 +2'],
        },
    {
      id: 'grind-steady',
      label: '不花冤枉钱也不求人，灯下多熬几宿自己啃下来（推进 +12%、心智 +2）',
      enabled: true,
      disabledReason: '',
      hidden: false,
      effects: ['企划进度 +12%', '心智 +2', '手艺 +1'],
    },
  ];

  return [{
    id: `project-crossroad:${p.id}`,
    title: `中盘风波 · ${p.title}`,
    prompt,
    urgency: 'normal',
    options,
  }];
}

export function applyProjectCrossroadChoice(C, state, decisionId, optionId) {
  const projectId = String(decisionId || '').replace(/^project-crossroad:/, '');
  const project = ensureProjects(state).find((p) => p.id === projectId && p.status === 'active');
  if (!project) return null;
  project.crossroadDone = true;

  let gain = 12;
  let note = '';
  if (optionId === 'push-cash') {
    applyEconomyDelta(state, { cash: -3.5 }, { kind: 'project', title: `企划中盘加码：${project.title}` });
    state.attrs.fame = clamp(round1((state.attrs.fame || 10) + 2), 0, 100);
    gain = 24;
    note = `爽快垫出 3.5 现钞打通中盘瓶颈，「${project.title}」进度大涨。`;
  } else if (String(optionId || '').startsWith('lean-contact:')) {
    const cid = optionId.replace('lean-contact:', '');
    const c = state.contacts?.[cid];
    if (c) {
      c.relation = clamp(round1((c.relation || 30) - 3), 0, 100);
      c.lastInteractYear = state.year;
      c.lastWords = `既是老交情，这桩「${project.title}」的中盘关节我替你搭把手。`;
    }
    state.attrs.network = clamp(round1((state.attrs.network || 20) + 2), 0, 100);
    gain = 18;
    note = `多亏${c?.label || '熟人'}出面搭桥，「${project.title}」顺利迈过最难熬的半途。`;
  } else if (optionId === 'lean-network') {
    state.attrs.network = clamp(round1((state.attrs.network || 20) + 2), 0, 100);
    gain = 15;
    note = `跑遍同业茶座凑齐消息与门路，「${project.title}」重新跑通了关节。`;
  } else {
    state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 2), 0, 100);
    state.attrs.craft = clamp(round1((state.attrs.craft || 20) + 1), 0, 100);
    gain = 12;
    note = `咬牙灯下自己一点点啃下难关，既省下现钞又磨出真底气。`;
  }

  project.progress = clamp(round1(project.progress + gain), 0, 100);
  const totalStages = Math.max(1, project.stages.length);
  project.stageIndex = Math.min(totalStages - 1, Math.floor((project.progress / 100) * totalStages));
  if (project.progress >= 100) {
    project.status = 'completed';
    project.completedYear = state.year;
    project.stageIndex = totalStages - 1;
    const rewardNote = completeProjectReward(C, state, project);
    note += ` 借此一鼓作气，企划「${project.title}」提前大功告成！${rewardNote}`;
    addFact(state, {
      id: `project-done:${project.id}`,
      kind: 'project',
      text: `${state.year} 年闯过中盘风波，完成多年筹划的「${project.title}」。`,
      source: 'project-engine',
      ending: true,
    });
    state._turnHighlight = { type: 'project-complete', title: project.title };
  }
  addLog(state, `【企划中盘】${note}`, 'good', 'project');
  return note;
}
