// 300 随机种子蒙特卡洛平衡与体验验证仿真器（balance-sim.mjs）
// 覆盖 18 家庭 × 2 性别 × 3 类玩家画像（稳健深耕 steady / 主动企划 project / 家庭照料 care），
// 严格核验《平衡模型、随机种子验收与试玩迭代协议.md》全部体验与数值 KPI。

import { loadContent } from '../src/content/loader.js';
import { createEngine } from '../src/engine/index.js';

const PERSONAS = ['steady', 'project', 'care'];

async function main() {
  const t0 = Date.now();
  const C = await loadContent();
  const Game = createEngine(C);
  const familyKeys = Object.keys(C.families);

  const TOTAL_RUNS = 300;
  const deathAges = [];
  const post49DestCounts = {};
  const bucketCounts = {};
  const familyNetWorths = {};
  let completed = 0;
  let post49SceneCount = 0;
  let post49RhythmCount = 0;
  let post49LeakCount = 0;
  let maxNormalYearDecisions = 0;
  let maxMajorYearDecisions = 0;
  let maxCuratedActions = 0;
  let totalInnerThoughts = 0;
  let uniqueInnerThoughtsSum = 0;
  let enterpriseRuns = 0;
  let liquidatedRuns = 0;
  let projectCompletedRuns = 0;
  let transitionRetainedRuns = 0;
  let totalCrisesCompleted = 0;
  const crisisCounts = {};
  let totalEncounters = 0;
  let totalTwists = 0;
  let totalKnocks = 0;
  let totalMiracles = 0;
  let livesWithMiracle = 0;
  let maxMiraclesInOneLife = 0;
  let totalDelayedPayoffsFired = 0;
  let totalStoryArcActs = 0;
  let totalStoryArcsCompleted = 0;
  let livesWithStoryArc = 0;
  let totalEraWaves = 0;
  let totalLegendCrowned = 0;
  let duplicateActionHits = 0;
  const age14AttrAvgs = [];

  const MAJOR_YEARS = new Set([1937, 1945, 1948, 1949]);

  for (let i = 0; i < TOTAL_RUNS; i += 1) {
    const fk = familyKeys[i % familyKeys.length];
    const roundIdx = Math.floor(i / familyKeys.length);
    const gender = (i + roundIdx) % 2 === 0 ? '女' : '男';
    const persona = PERSONAS[(i + roundIdx) % PERSONAS.length];
    const seed = 1000 + i * 37;

    const state = Game.createGame({ familyKey: fk, gender, seed });
    const seenThoughts = new Set();
    let totalThoughtsThisRun = 0;
    let guard = 0;

    while (!state.over && guard < 220) {
      while (state.activeCrisis || state.historyParticipation?.activeWave || state.storyArcs?.active || state.activeEncounter || state.pendingDecision) {
        if (state.activeCrisis) {
          const eligible = state.activeCrisis.currentStep.options.filter((o) => o.enabled);
          if (!eligible.length) throw new Error(`No enabled options for crisis ${state.activeCrisis.id}`);
          const pick = eligible[(i + state.activeCrisis.stepIndex) % eligible.length];
          Game.resolveCrisisStep(state, pick.id);
        } else if (state.historyParticipation?.activeWave) {
          const eligible = state.historyParticipation.activeWave.options.filter((o) => o.enabled);
          if (!eligible.length) throw new Error(`No enabled options for eraWave ${state.historyParticipation.activeWave.id}`);
          const pick = eligible[(i + state.year) % eligible.length];
          Game.resolveEraWave(state, pick.id);
          totalEraWaves += 1;
        } else if (state.storyArcs?.active) {
          const eligible = state.storyArcs.active.options.filter((o) => o.enabled);
          if (!eligible.length) throw new Error(`No enabled options for story arc ${state.storyArcs.active.arcId}`);
          const pick = eligible[(i + state.storyArcs.active.actNumber) % eligible.length];
          Game.resolveStoryArcStep(state, pick.id);
          totalStoryArcActs += 1;
        } else if (state.activeEncounter) {
          const tier = state.activeEncounter.tier;
          const eligible = state.activeEncounter.options.filter((o) => o.enabled);
          if (!eligible.length) throw new Error(`No enabled options for encounter ${state.activeEncounter.id}`);
          const pick = eligible[(i + state.year + state.season) % eligible.length];
          Game.resolveEncounter(state, pick.id);
          totalEncounters += 1;
          if (tier === 'twist') totalTwists += 1;
          else if (tier === 'knock') totalKnocks += 1;
          else if (tier === 'miracle') totalMiracles += 1;
        } else {
          const eligible = state.pendingDecision.options.filter((o) => o.enabled && !o.hidden);
          if (!eligible.length) throw new Error(`No enabled options for ${state.pendingDecision.id}`);
          let pick = eligible[0];
          if (state.pendingDecision.id === 'final-1949') {
            pick = eligible[i % eligible.length];
          } else if (persona === 'project' && eligible.length > 1) {
            pick = eligible[(i + state.year) % eligible.length];
          } else if (persona === 'care') {
            pick = eligible.find((o) => Number(o.delta?.relation || 0) > 0 || Number(o.delta?.health || 0) > 0) || eligible[0];
          }
          Game.choose(state, pick.id);
        }
      }
      if (state.over) break;

      const curated = Game.selectTurnActions(state);
      if (curated.length > maxCuratedActions) maxCuratedActions = curated.length;
      const curatedTitles = curated.map((a) => a.name);
      if (new Set(curatedTitles).size !== curatedTitles.length) duplicateActionHits += 1;
      if (state.age === 14 && (state.season || 0) === 0) {
        const vals = Object.values(state.attrs || {}).map(Number);
        if (vals.length) age14AttrAvgs.push(vals.reduce((a, b) => a + b, 0) / vals.length);
      }

      const plan = Game.recommendedActions(state, persona);
      const curYear = state.year;
      Game.advanceYear(state, plan);

      // 检查单年抉择堆叠数量
      const queuedCount = (state.pendingDecision ? 1 : 0) + (state.pendingDecisionQueue?.length || 0);
      if (MAJOR_YEARS.has(curYear)) {
        if (queuedCount > maxMajorYearDecisions) maxMajorYearDecisions = queuedCount;
      } else if (queuedCount > maxNormalYearDecisions) {
        maxNormalYearDecisions = queuedCount;
      }

      // 统计内心独白去重率（仅按跨年计算，不把同一年的季节轻结算重复计数）
      const thought = state.lived?.inner?.current;
      if (thought && state.year !== curYear) {
        totalThoughtsThisRun += 1;
        seenThoughts.add(thought);
      }
      guard += 1;
    }

    (state.completedCrises || []).forEach((cid) => {
      totalCrisesCompleted += 1;
      crisisCounts[cid] = (crisisCounts[cid] || 0) + 1;
    });
    const mCount = state.miraclesCount || 0;
    if (mCount >= 1) livesWithMiracle += 1;
    if (mCount > maxMiraclesInOneLife) maxMiraclesInOneLife = mCount;
    totalDelayedPayoffsFired += (state.facts || []).filter((f) => f.source === 'delayed-payoff').length;
    const completedArcs = (state.storyArcs?.completedIds || []).length;
    totalStoryArcsCompleted += completedArcs;
    if (Object.keys(state.storyArcs?.progress || {}).length >= 1) livesWithStoryArc += 1;

    if (state.over && state.life?.deathOccurredYear) {
      completed += 1;
      deathAges.push(state.age);
    }

    totalInnerThoughts += totalThoughtsThisRun;
    uniqueInnerThoughtsSum += seenThoughts.size;

    const dest = state.post1949Choice || 'died-pre1949';
    post49DestCounts[dest] = (post49DestCounts[dest] || 0) + 1;

    (state.annualNarratives || []).forEach((n) => {
      bucketCounts[n.bucket || 'general'] = (bucketCounts[n.bucket || 'general'] || 0) + 1;
      if (n.year >= 1950) {
        if (n.kind === 'rhythm') post49RhythmCount += 1;
        else post49SceneCount += 1;
        // 检查后半生非大陆去向是否出现旧民国农村租佃泄漏
        if (state.post1949Choice && state.post1949Choice !== 'mainland' && /清河埠收租|苏北租田|关中轮水/.test(n.text || '')) {
          post49LeakCount += 1;
        }
      }
    });

    const h = state.economyLedger.holdings;
    const nw = h.cash + h.grain + h.goldOrFx * 1.4 + h.toolsAndStock + h.property - h.debt;
    if (!familyNetWorths[fk]) familyNetWorths[fk] = [];
    familyNetWorths[fk].push(nw);

    if ((state.economicLife?.enterprises || []).length > 0) enterpriseRuns += 1;
    if ((state.economicLife?.enterprises || []).some((e) => e.status === 'liquidated')) liquidatedRuns += 1;
    if ((state.projects || []).some((p) => p.status === 'completed')) projectCompletedRuns += 1;
    if ((state.careerApplications || []).some((a) => a.status === 'retained')) transitionRetainedRuns += 1;
    if ((state.legendTitles || []).length > 0) totalLegendCrowned += 1;
  }

  deathAges.sort((a, b) => a - b);
  const avgAge = (deathAges.reduce((s, v) => s + v, 0) / Math.max(1, deathAges.length)).toFixed(1);
  const p10Age = deathAges[Math.floor(deathAges.length * 0.1)];
  const p50Age = deathAges[Math.floor(deathAges.length * 0.5)];
  const p90Age = deathAges[Math.floor(deathAges.length * 0.9)];
  const post49Total = post49SceneCount + post49RhythmCount;
  const post49RhythmRate = post49Total ? ((post49RhythmCount / post49Total) * 100).toFixed(2) : '0.00';
  const thoughtUniqueness = totalInnerThoughts ? ((uniqueInnerThoughtsSum / totalInnerThoughts) * 100).toFixed(1) : '0.0';
  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(2);

  const avgWorth = (fk) => {
    const arr = familyNetWorths[fk] || [0];
    return (arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1);
  };

  const age14Mean = age14AttrAvgs.length
    ? (age14AttrAvgs.reduce((s, v) => s + v, 0) / age14AttrAvgs.length).toFixed(1)
    : '0.0';

  console.log(`=== 《民国人生》v4.0.0（schema 10 · 天生禀赋 + 21 历史浪潮 + 7 大宗师传奇 + 弹性四季）300 种子蒙特卡洛平衡仿真报告（耗时 ${elapsedSec}s）===`);
  console.log(`- 完整终局完成率：${completed} / ${TOTAL_RUNS} (${((completed / TOTAL_RUNS) * 100).toFixed(1)}%)`);
  console.log(`- 寿命分布：均值 ${avgAge} 岁 | P10=${p10Age} | 中位数=${p50Age} | P90=${p90Age} | 最小=${deathAges[0]} | 最大=${deathAges[deathAges.length - 1]}`);
  console.log(`- 14 岁少年六维均值：${age14Mean} [门槛 < 65] | 同回合重复行动按钮：${duplicateActionHits} 次 [门槛 == 0]`);
  console.log(`- 1949 后兜底节律占比：${post49RhythmRate}% (${post49RhythmCount}/${post49Total} 年) [门槛 <= 15%]`);
  console.log(`- 1949 后跨时空泄漏：${post49LeakCount} 次 [门槛 == 0]`);
  console.log(`- 抉择峰值防堆叠：常规年最多 ${maxNormalYearDecisions} 组 [<=2] | 重大转折年最多 ${maxMajorYearDecisions} 组 [<=3]`);
  console.log(`- 单回合展示行动上限：最多 ${maxCuratedActions} 项 [<=14]`);
  console.log(`- 内心独白去重率：${thoughtUniqueness}% [门槛 >= 85%]`);
  console.log(`- 多回合企划落成局数：${projectCompletedRuns}/${TOTAL_RUNS} | 跨领域转入留用局数：${transitionRetainedRuns}/${TOTAL_RUNS}`);
  console.log(`- 企业经营局数：${enterpriseRuns}/${TOTAL_RUNS}（清算破产：${liquidatedRuns}）`);
  console.log(`- 危机时间缩放触发总场次：${totalCrisesCompleted} 场（分布：${JSON.stringify(crisisCounts)}）`);
  console.log(`- 历史浪潮亲身参与：共 ${totalEraWaves} 场（每局均值 ${(totalEraWaves / TOTAL_RUNS).toFixed(1)} 场） | 加冕一代宗师/传奇封号：${totalLegendCrowned}/${TOTAL_RUNS} 局`);
  console.log(`- 长线羁绊与传奇剧目：${livesWithStoryArc}/${TOTAL_RUNS} 局亲历（均值 ${(totalStoryArcActs / TOTAL_RUNS).toFixed(1)} 幕/局，完整落幕 ${totalStoryArcsCompleted} 部）`);
  console.log(`- 突发波澜 / 熟人叩门 / 罕见奇迹分布：每局均值 ${(totalEncounters / TOTAL_RUNS).toFixed(1)} 次（波澜 ${(totalTwists / TOTAL_RUNS).toFixed(1)} / 叩门 ${(totalKnocks / TOTAL_RUNS).toFixed(1)} / 奇迹 ${(totalMiracles / TOTAL_RUNS).toFixed(2)}），一生至少遇 1 次奇迹占 ${((livesWithMiracle / TOTAL_RUNS) * 100).toFixed(1)}%，单局最高奇迹 ${maxMiraclesInOneLife} 次 [<=3]，跨年因果回响 ${totalDelayedPayoffsFired} 次`);
  console.log(`- 阶层分化样本（终局净值均值）：F01 苏北贫农=${avgWorth('subeipoor')} | F04 江南沈家=${avgWorth('jiangnanshen')} | F06 上海工商=${avgWorth('shanghaigongshang')}`);
  console.log(`- 后半生去向分布：${JSON.stringify(post49DestCounts)}`);
  console.log(`- 场景内容桶分布：${JSON.stringify(bucketCounts)}`);

  const failures = [];
  if (completed !== TOTAL_RUNS) failures.push(`存在 ${TOTAL_RUNS - completed} 局未正常走到死亡终局`);
  if (Number(post49RhythmRate) > 15) failures.push(`1949 后节律兜底率 ${post49RhythmRate}% 超过 15% 上限`);
  if (post49LeakCount > 0) failures.push(`检测到 ${post49LeakCount} 次 1949 后时空泄漏`);
  if (maxNormalYearDecisions > 2) failures.push(`常规年抉择堆叠达 ${maxNormalYearDecisions} 组，超过 2 组上限`);
  if (maxMajorYearDecisions > 3) failures.push(`重大转折年抉择堆叠达 ${maxMajorYearDecisions} 组，超过 3 组上限`);
  if (maxCuratedActions > 14) failures.push(`单回合展示行动达 ${maxCuratedActions} 项，超过 14 项上限`);
  if (Number(thoughtUniqueness) < 85) failures.push(`内心独白去重率 ${thoughtUniqueness}% 低于 85% 门槛`);
  if (maxMiraclesInOneLife > 3) failures.push(`存在单局奇迹触发达 ${maxMiraclesInOneLife} 次，超过 3 次硬上限`);
  if (totalEncounters / TOTAL_RUNS < 5) failures.push(`每局平均突发/叩门仅 ${(totalEncounters / TOTAL_RUNS).toFixed(1)} 次，偏寡淡`);
  if (duplicateActionHits > 0) failures.push(`检测到 ${duplicateActionHits} 次单回合重复行动标题`);
  if (Number(age14Mean) >= 65) failures.push(`14 岁少年六维均值达 ${age14Mean}，超出写实少年成长区间（< 65）`);

  if (failures.length) {
    console.error('\n[FAIL] 蒙特卡洛平衡验证未通过：');
    failures.forEach((f, idx) => console.error(`  ${idx + 1}. ${f}`));
    process.exit(1);
  }
  console.log('\n[PASS] 全部 300 种子蒙特卡洛体验与平衡指标通过！');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
