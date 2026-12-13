// 多回合个人企划引擎（projects[]）：让漫长一生始终有主动立项、阶段里程碑与真实取舍
import { clamp, round1, addFact, addLog, addUnique } from './utils.js';
import { applyEconomyDelta, startDecisionEnterprise } from './economy.js';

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
