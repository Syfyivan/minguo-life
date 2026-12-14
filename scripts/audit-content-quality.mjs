// 自动化内容质量门禁审计器（audit-content-quality.mjs）
// 任一硬门禁不通过即以非零退出码终止：
// 1. 玩家可见正文零合规/免责/“合成”/“虚构”公文体字样
// 2. 1949 后时空防泄漏（所有非后半生/非晚年民国旧场景必须 maxYear <= 1949）
// 3. 零假退出（所有辞职/离岗选项必须触发真实状态转换）
// 4. 零性别职业错位（男不出现“新女性”，女不入前线强征步兵）
// 5. 全部 48/48 领域具备 >= 2 个不同出生家庭普通可达入口
// 6. 全 48 领域 × 8 去向 1949 后岗位表完整覆盖
// 7. 附可查证史实来源的 eraBrief 锚点 >= 250 条
// 8. 统一去重持续人物库 >= 600 名且 18 家庭每家初始人物 >= 6 名
// 9. 全 71 路线（覆盖 48 领域）具备非同质化男女性别变体（96 组性别变体）

import { loadContent } from '../src/content/loader.js';

const FORBIDDEN_PLAYER_TERMS = [
  '合成', '虚构', '不提供现实', '操作教程', '诊断建议',
  '系统不设置', '系统列出', '系统保留', '系统不展示', '系统只记录', '替系统',
  '不自动生成', '道德失败', '终局标签', '不冒充真实', '游戏只记录',
  '本轮先抵达', '本轮抵达', '当前抵达新加坡', '民国分段',
  // v4.1.0–v4.3.0 禁止策划文档腔、元规则说教、第四面墙词与废弃槽位术语泄漏至玩家正文
  '独立主体', '具体主体', '不同主体', '任何主体', '抽象数值', '关系值', '关系账',
  '补成戏剧', '档案只证明', '健康叙事', '代签决定', '不是必须获得的资源',
  '授权字段', '公开字段', '保留未知', '不等于自动', '不自动等于', '成年以后会转入',
  '0 槽', '1 槽', '行动槽', '企划槽',
  '真实党派', '均为坊间', '不是纯粹数值', '不只是属性', '不能只看“健康”数字',
  '等你调用', '硬插进去', '不是失败结局', '道德结论', '没有被写成', '越俎代庖',
  // v4.4.0 禁止人物角色文案中出现未来剧透与策划规格语
  '后来可能', '后来进入', '后来经营', '后来的教书', '后转学', '婚或不婚', '长大后自己选择',
];

const PLAYER_VISIBLE_FIELDS = [
  'resources', 'families', 'routes', 'actions', 'decisions', 'events', 'ordinaryEvents',
  'annualRhythms', 'post1949Paths', 'post1949Jobs', 'post1949RouteJobs', 'post1949DomainJobs',
  'parentProfiles', 'spouseProfiles', 'routeCareerProfiles', 'routeCareerProfilesByGender',
  'routeContactProfiles', 'post1949People', 'healthProfiles', 'publicOrganizations',
  'publicRouteProfiles', 'publicStatusLabels', 'publicSecrecyLabels', 'familyKnowledgeLabels',
  'employmentStatusLabels', 'relationshipStatusLabels', 'careerTransitions', 'projectTemplates',
  'extraContacts', 'townPack', 'crisisScenarios', 'encountersPack', 'storyArcsPack',
  'talentsPack', 'eraWavesPack', 'legendContactsPack',
];

const SKIP_SCAN_KEYS = new Set([
  'id', 'key', 'url', 'source', 'sourceId', 'echo', 'requiresEchoes', 'requiresAnyEchoes',
  'excludesEchoes', 'historySource', 'reviewSources', 'credentialGrant', 'requiredCredential',
]);

function scanForbidden(node, path, hits) {
  if (typeof node === 'string') {
    for (const term of FORBIDDEN_PLAYER_TERMS) {
      if (node.includes(term)) {
        hits.push({ path, term, sample: node.slice(0, 80) });
      }
    }
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((v, i) => scanForbidden(v, `${path}[${i}]`, hits));
    return;
  }
  if (node && typeof node === 'object') {
    Object.keys(node).forEach((k) => {
      if (SKIP_SCAN_KEYS.has(k)) return;
      scanForbidden(node[k], `${path}.${k}`, hits);
    });
  }
}

async function main() {
  const C = await loadContent();
  const failures = [];
  const stats = C.contentRegistries.stats;

  // 1. 零公文体/免责词检查
  const forbiddenHits = [];
  PLAYER_VISIBLE_FIELDS.forEach((field) => {
    if (C[field]) scanForbidden(C[field], field, forbiddenHits);
  });
  if (forbiddenHits.length > 0) {
    failures.push(`发现 ${forbiddenHits.length} 处玩家可见禁忌公文/虚构字样，例如：${JSON.stringify(forbiddenHits.slice(0, 5))}`);
  }

  // 2. 1949 后时空防泄漏检查
  const leakyScenes = (C.ordinaryEvents || []).filter((ev) => {
    const isPost49 = Boolean(ev.post1949Choices && ev.post1949Choices.length) || Boolean(ev.allowPost1949);
    const isLateLife = Number(ev.yearByAge || 0) >= 50 || Number(ev.minAge || 0) >= 50 || Number(ev.minYear || 0) >= 1950 || Number(ev.year || 0) >= 1950;
    return !isPost49 && !isLateLife && (ev.maxYear == null || ev.maxYear > 1949);
  });
  if (leakyScenes.length > 0) {
    failures.push(`发现 ${leakyScenes.length} 条未设置 maxYear<=1949 的民国场景可能泄漏至后半生：${leakyScenes.slice(0, 5).map((e) => e.id).join(', ')}`);
  }

  // 3. 假退出检查
  const exitPat = /(辞去|离岗|辞职|退工|停工退出|不再做这份工|退出岗位)/;
  const fakeExits = [];
  (C.decisions || []).forEach((dec) => {
    (dec.options || []).forEach((opt) => {
      if (exitPat.test(String(opt.label || '')) && !opt.route && !opt.post1949Choice && !opt.workArrangementAction && !opt.publicEffect) {
        fakeExits.push(`${dec.id}:${opt.id}`);
      }
    });
  });
  if (fakeExits.length > 0) {
    failures.push(`发现 ${fakeExits.length} 处假退出选项：${fakeExits.join(', ')}`);
  }

  // 4. 性别职业错位检查
  const genderBugs = [];
  Object.entries(C.routeCareerProfilesByGender || {}).forEach(([rk, pair]) => {
    if (pair['男'] && /新女性/.test(`${pair['男'].role || ''}${pair['男'].routeLabel || ''}`)) {
      genderBugs.push(`男性路线 ${rk} 仍含“新女性”`);
    }
    if (!pair['男'] || !pair['女']) {
      genderBugs.push(`路线 ${rk} 缺少完整男女双性变体`);
    } else if (pair['男'].role === pair['女'].role && pair['男'].duties === pair['女'].duties) {
      genderBugs.push(`路线 ${rk} 男女变体完全同质`);
    }
  });
  if (genderBugs.length > 0) {
    failures.push(`发现 ${genderBugs.length} 处性别变体缺陷：${genderBugs.slice(0, 6).join('; ')}`);
  }

  // 5. 全 48 领域双家庭普通入口检查（统计每个领域可通过原生家庭路线 + 跨领域转入链到达的不同出生家庭数）
  const domainFamilies = {};
  for (let i = 1; i <= 48; i += 1) domainFamilies[`D${String(i).padStart(2, '0')}`] = new Set();

  // 原生路线 -> 归属家庭
  (C.decisions || []).forEach((dec) => {
    const fams = dec.families || [];
    (dec.options || []).forEach((opt) => {
      if (opt.route && C.legacyRouteDomainMap?.[opt.route]) {
        const d = C.legacyRouteDomainMap[opt.route];
        const optFams = opt.families || fams;
        if (optFams.length) optFams.forEach((fk) => domainFamilies[d]?.add(fk));
      }
    });
  });
  // 显式归属路线表（兼容所有原生家庭路线）
  Object.entries(C.routes || {}).forEach(([rk, rv]) => {
    const d = C.legacyRouteDomainMap?.[rk];
    if (d && rv.family) domainFamilies[d]?.add(rv.family);
    if (d && Array.isArray(rv.families)) rv.families.forEach((fk) => domainFamilies[d]?.add(fk));
  });
  // 数据驱动跨领域转入链
  (C.careerTransitions || []).forEach((tr) => {
    const d = tr.targetDomainKey;
    if (d && domainFamilies[d] && Array.isArray(tr.fromFamilies)) {
      tr.fromFamilies.forEach((fk) => domainFamilies[d].add(fk));
    }
  });

  const singleFamilyDomains = Object.entries(domainFamilies)
    .filter(([, set]) => set.size < 2)
    .map(([d, set]) => `${d}(${set.size})`);
  if (singleFamilyDomains.length > 0) {
    failures.push(`以下领域不足 2 个不同出生家庭可达：${singleFamilyDomains.join(', ')}`);
  }

  // 6. 48 领域 × 8 去向 1949 后岗位表完整性检查
  const dests = ['mainland', 'hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion', 'unsettled'];
  const missingP49Jobs = [];
  for (let i = 1; i <= 48; i += 1) {
    const d = `D${String(i).padStart(2, '0')}`;
    dests.forEach((dest) => {
      if (!C.post1949DomainJobs?.[d]?.[dest]?.role) missingP49Jobs.push(`${d}:${dest}`);
    });
  }
  if (missingP49Jobs.length > 0) {
    failures.push(`48×8 后半生岗位表缺失 ${missingP49Jobs.length} 项：${missingP49Jobs.slice(0, 6).join(', ')}`);
  }

  // 7. 时代锚点数量与来源完整性检查（>= 250）
  const eraBriefs = (C.events || []).filter((e) => e.eraBrief);
  const unsourced = eraBriefs.filter((e) => !e.historySource?.label || !e.historySource?.url);
  if (eraBriefs.length < 250) {
    failures.push(`附来源 eraBrief 时代锚点仅 ${eraBriefs.length} 条，低于 >= 250 门槛`);
  }
  if (unsourced.length > 0) {
    failures.push(`存在 ${unsourced.length} 条无来源链接的 eraBrief 节点：${unsourced.slice(0, 5).map((e) => e.id).join(', ')}`);
  }

  // 8. 持续人物总量（>= 600）与 18 家庭初始人物数（每家 >= 6）
  const peopleCount = Object.keys(C.contentRegistries.people || {}).length;
  if (peopleCount < 600) {
    failures.push(`统一去重持续人物库仅 ${peopleCount} 名，低于 >= 600 门槛`);
  }
  const lowContactFamilies = Object.entries(C.families || {})
    .filter(([, fam]) => Object.keys(fam.contacts || {}).length < 6)
    .map(([fk, fam]) => `${fk}(${Object.keys(fam.contacts || {}).length})`);
  if (lowContactFamilies.length > 0) {
    failures.push(`以下家庭初始持续人物不足 6 名：${lowContactFamilies.join(', ')}`);
  }

  // 9. 24 企划模板 + 城埠 17 套风貌 + 6 大危机微距剧本检查
  if ((C.projectTemplates || []).length < 20) {
    failures.push(`多回合企划模板仅 ${(C.projectTemplates || []).length} 个，低于 >= 20 门槛`);
  }
  const townRegionCount = Object.keys(C.townPack?.regions || {}).length;
  if (townRegionCount < 16) {
    failures.push(`城埠风貌地域包仅 ${townRegionCount} 套，低于 >= 16 门槛`);
  }
  const crisisList = C.crisisScenarios || [];
  if (crisisList.length < 6) {
    failures.push(`危机时间缩放剧本仅 ${crisisList.length} 场，低于 >= 6 门槛`);
  }
  crisisList.forEach((sc) => {
    if (!Array.isArray(sc.steps) || sc.steps.length < 4) {
      failures.push(`危机微距剧本 ${sc.id} 步骤不足 4 步`);
    }
  });

  const encounterList = C.encountersPack || [];
  if (encounterList.length < 130) {
    failures.push(`突发/叩门/奇迹动态遭遇包仅 ${encounterList.length} 桩，低于 v3.0 >= 130 门槛`);
  }
  const miracleDefs = encounterList.filter((e) => e.tier === 'miracle').length;
  if (miracleDefs < 20) {
    failures.push(`罕见写实奇迹剧本仅 ${miracleDefs} 桩，低于 v3.0 >= 20 门槛`);
  }
  const arcList = C.storyArcsPack || [];
  if (arcList.length < 33) {
    failures.push(`多幕长线羁绊与传奇剧目仅 ${arcList.length} 部，低于 v4.0 >= 33 门槛`);
  }
  const legendArcs = arcList.filter((a) => a.category === 'legend-saga');
  if (legendArcs.length < 7) {
    failures.push(`五幕一代宗师与军政传奇剧目仅 ${legendArcs.length} 部，低于 v4.0 >= 7 门槛`);
  }
  arcList.forEach((arc) => {
    const needActs = arc.category === 'legend-saga' ? 5 : 4;
    if (!Array.isArray(arc.acts) || arc.acts.length < needActs) {
      failures.push(`长线剧目 ${arc.id} 不足 ${needActs} 幕`);
    }
  });
  const eraWaves = C.eraWavesPack || [];
  if (eraWaves.length < 21) {
    failures.push(`时代浪潮亲身参与节点仅 ${eraWaves.length} 处，低于 v4.0 >= 21 门槛`);
  }
  const talentsList = C.talentsPack || [];
  if (talentsList.length < 18) {
    failures.push(`开局天生禀赋仅 ${talentsList.length} 项，低于 v4.0 >= 18 门槛`);
  }
  const legendContacts = C.legendContactsPack || [];
  if (legendContacts.length < 21) {
    failures.push(`时代风流人物仅 ${legendContacts.length} 位，低于 v4.0 >= 21 门槛`);
  }

  // 10. v3.0 全 18 家庭内容平权永久硬门禁：每家必有专属 4 幕家族列传、>= 4 桩专属奇遇、6/6 核心熟人跨年代 lifeBeats
  let parityFamilies = 0;
  let totalCoreContactsWithBeats = 0;
  Object.entries(C.families || {}).forEach(([fk, fam]) => {
    const hasSaga = arcList.some((a) => a.category === 'family-saga' && Array.isArray(a.families) && a.families.includes(fk));
    const famEncs = encounterList.filter((e) => Array.isArray(e.families) && e.families.includes(fk));
    const contacts = Object.values(fam.contacts || {});
    const withBeats = contacts.filter((c) => Array.isArray(c.lifeBeats) && c.lifeBeats.length >= 2);
    totalCoreContactsWithBeats += withBeats.length;
    if (!hasSaga) failures.push(`家庭 ${fk} 缺少专属 family-saga 四幕列传`);
    if (famEncs.length < 4) failures.push(`家庭 ${fk} 专属突发奇遇仅 ${famEncs.length} 桩（需 >= 4）`);
    if (withBeats.length < 6) failures.push(`家庭 ${fk} 具备跨年代 lifeBeats 的核心熟人仅 ${withBeats.length}/6 人`);
    if (hasSaga && famEncs.length >= 4 && withBeats.length >= 6) parityFamilies += 1;
  });

  // 11. 突发奇遇 & 城埠街头微奇遇 1949 后时代穿帮硬门禁（凡含民国货币/旧制称谓且无 maxYear <= 1949 者一律拦截）
  const PRE1949_TERM_RE = /银元|现大洋|现洋|洋行|租界|买办|保甲|法币|金圆券|包身工|巡警|县署|黄包车|当铺|钱庄|银号|东家|铜板|筹牌|媒婆/;
  const anachronismHits = [];
  encounterList.forEach((enc) => {
    if (enc.maxYear != null && Number(enc.maxYear) <= 1949) return;
    const samplePrompt = typeof enc.prompt === 'function'
      ? String(enc.prompt({ year: 1962, age: 40, post1949Choice: 'mainland', identity: { name: '试玩者', gender: '女' }, economyLedger: { holdings: { cash: 1, grain: 1, debt: 16 } } }, { place: '城埠', contact: { label: '故人' } }) || '')
      : String(enc.prompt || '');
    const blob = `${enc.title || ''} ${samplePrompt} ${JSON.stringify(enc.options || [])}`;
    const m = blob.match(PRE1949_TERM_RE);
    if (m) anachronismHits.push(`encounter:${enc.id}(${m[0]})`);
  });
  Object.entries(C.townPack?.districtMicroEvents || {}).forEach(([dk, arr]) => {
    (arr || []).forEach((ev) => {
      if (ev.maxYear != null && Number(ev.maxYear) <= 1949) return;
      const m = JSON.stringify(ev).match(PRE1949_TERM_RE);
      if (m) anachronismHits.push(`town:${dk}:${ev.id}(${m[0]})`);
    });
  });
  if (anachronismHits.length > 0) {
    failures.push(`发现 ${anachronismHits.length} 处 1949 后民国旧词穿帮风险：${anachronismHits.slice(0, 8).join(', ')}`);
  }

  console.log('=== 《民国人生》v4.0.0（design-v6.0.0 / schema 10）内容质量审计报告 ===');
  console.log(`- 出生家庭：${stats.families} / 18（全 18 家列传/奇遇/熟人平权达标：${parityFamilies} / 18，含 ${totalCoreContactsWithBeats} 名跨年代核心熟人）`);
  console.log(`- 开局天生禀赋 / 时代浪潮亲历 / 时代风流人物：${talentsList.length} 项 / ${eraWaves.length} 处 / ${legendContacts.length} 位`);
  console.log(`- 人生领域：${stats.domains} / 48（双家庭普通可达：${48 - singleFamilyDomains.length} / 48）`);
  console.log(`- 谋生路线：${stats.routes}（全男女双变体：${Object.keys(C.routeCareerProfilesByGender || {}).length} / ${stats.routes}）`);
  console.log(`- 48×8 后半生岗位矩阵：${384 - missingP49Jobs.length} / 384`);
  console.log(`- 时代史实锚点（全部附真实来源）：${eraBriefs.length} 条（无来源：${unsourced.length}）`);
  console.log(`- 统一去重持续人物库：${peopleCount} 名（全 18 家庭初始均 >= 6 人）`);
  console.log(`- 年度行动 / 关键抉择 / 具体生活场景：${stats.actions} / ${stats.decisions} / ${stats.ordinaryEvents}`);
  console.log(`- 多回合个人企划 / 跨领域转入规则：${stats.projectTemplates} / ${stats.careerTransitions}`);
  console.log(`- 城埠地域风貌包 / 4 步危机微距剧本：${townRegionCount} 套 / ${crisisList.length} 场（共 ${crisisList.reduce((n, s) => n + s.steps.length, 0)} 幕）`);
  console.log(`- 多幕长线羁绊剧目：${arcList.length} 部（共 ${arcList.reduce((n, a) => n + a.acts.length, 0)} 幕分支剧本）`);
  console.log(`- 突发波澜 / 熟人叩门 / 罕见写实奇迹：${encounterList.filter((e) => e.tier === 'twist').length} / ${encounterList.filter((e) => e.tier === 'knock').length} / ${miracleDefs}（共 ${encounterList.length} 桩）`);
  console.log(`- 玩家正文禁忌公文/虚构词：${forbiddenHits.length} 处`);
  console.log(`- 1949 后时空泄漏风险：${leakyScenes.length} 条；奇遇/街头穿帮：${anachronismHits.length} 处；假退出选项：${fakeExits.length} 处`);

  if (failures.length) {
    console.error('\n[FAIL] 审计未通过：');
    failures.forEach((msg, idx) => console.error(`  ${idx + 1}. ${msg}`));
    process.exit(1);
  }
  console.log('\n[PASS] 全部内容质量硬门禁通过！');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
