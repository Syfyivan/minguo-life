// 统一 ESM 内容加载器（Node.js 测试与浏览器 <script type="module"> 零构建共用）
// 1. 顺序载入 28 份手工精写资产（正式退役旧 v0.7.25-v0.7.26 填空模板包）
// 2. 挂载 v1.0.0 六大核心内容扩展包（全 48 领域双家庭转入、24 企划、后半生 48×8 岗位与分代剧情、265+ 史实锚点、640+ 持续人物、动态生活与 96 性别变体）
// 3. 执行去公文体清洗、1949 后防泄漏封堵与统一 contentRegistries 构建

import { sanitizeContent } from './sanitizer.js';
import { PROJECT_TEMPLATES } from './projects.js';
import { CAREER_TRANSITIONS, WORK_ARRANGEMENT_DECISIONS } from './transitions.js';
import { POST1949_DOMAIN_JOBS, POST1949_ORDINARY_EVENTS, POST1949_DECISIONS, POST1949_ACTIONS } from './post1949-pack.js';
import { EXTRA_ERA_ANCHORS, ERA_CRISIS_DECISIONS } from './era-anchors-pack.js';
import { EXTRA_CONTACTS, enrichAllContactAgendas } from './contacts-pack.js';
import { DYNAMIC_LIFE_EVENTS, DYNAMIC_LIFE_DECISIONS, ensureAllGenderDomainVariants } from './dynamic-life-pack.js';
import { TOWN_PACK } from './town-pack.js';
import { CRISIS_SCENARIOS } from './crises-pack.js';
import { ENCOUNTERS_PACK } from './encounters-pack.js';
import { TAILORED_ENCOUNTERS_PACK } from './tailored-encounters-pack.js';
import { STORY_ARCS_PACK } from './story-arcs-pack.js';
import { FLAGSHIP_STORY_ARCS } from './flagship-arcs-pack.js';
import { FLAGSHIP_FAMILY_DECISIONS, FLAGSHIP_ORDINARY_EVENTS, applyFlagshipLifePack } from './flagship-life-pack.js';
import { URBAN_FAMILY_ARCS, URBAN_FAMILY_ENCOUNTERS, URBAN_CONTACT_UPDATES } from './family-arcs-urban-pack.js';
import { RURAL_FAMILY_ARCS, RURAL_FAMILY_ENCOUNTERS, RURAL_CONTACT_UPDATES } from './family-arcs-rural-pack.js';
import { FRONTIER_FAMILY_ARCS, FRONTIER_FAMILY_ENCOUNTERS, applyAllFamilyParityContacts } from './family-arcs-frontier-pack.js';
import { TALENTS_PACK } from './talents-pack.js';
import { ERA_WAVES_PACK } from './era-waves-pack.js';
import { LEGEND_STORY_ARCS, LEGEND_CONTACTS_PACK } from './legend-arcs-pack.js';

const LEGACY_HANDCRAFTED_FILES = [
  'game-content',
  'life-expansion',
  'complete-life',
  'postwar-era',
  'lived-life',
  'public-life',
  'family-expansion',
  'family-expansion-f17',
  'family-expansion-f18',
  'family-expansion-f05',
  'family-expansion-f10',
  'family-expansion-f13',
  'family-expansion-f14',
  'family-expansion-f11',
  'family-expansion-f08',
  'family-expansion-f12',
  'family-expansion-f09',
  'family-expansion-f15',
  'family-expansion-f02',
  'family-expansion-f03',
  'family-expansion-f07',
  'domain-expansion-education-knowledge',
  'domain-expansion-medical-public-health',
  'domain-expansion-care-professional-associations',
  'domain-expansion-wartime-relief-public-service',
  'domain-expansion-identity-finance-concession',
  'density-expansion-family-life',
  'density-expansion-route-work',
];

function appendUniqueById(targetList, additions) {
  const existing = new Set((targetList || []).map((item) => item && item.id).filter(Boolean));
  (additions || []).forEach((item) => {
    if (!item || !item.id || existing.has(item.id)) return;
    targetList.push(item);
    existing.add(item.id);
  });
}

function buildContentRegistries(C) {
  const people = {};
  const registerPerson = (p, source) => {
    if (!p || !p.id) return;
    if (!people[p.id]) {
      people[p.id] = {
        id: p.id,
        name: p.name || p.label || p.id,
        label: p.label || p.name || p.id,
        role: p.role || '',
        region: p.region || p.location || '',
        agenda: p.agenda || '',
        boundary: p.boundary || '',
        source,
        isSynthetic: true,
      };
    }
  };

  Object.entries(C.families || {}).forEach(([fk, fam]) => {
    Object.values(fam.contacts || {}).forEach((c) => registerPerson(c, `family:${fk}`));
  });
  Object.entries(C.routeContactProfiles || {}).forEach(([rk, list]) => {
    (list || []).forEach((c) => registerPerson(c, `route:${rk}`));
  });
  Object.entries(C.publicRouteProfiles || {}).forEach(([rk, prof]) => {
    if (prof?.contact) registerPerson(prof.contact, `public:${rk}`);
  });
  (C.careerTransitions || []).forEach((tr) => {
    (tr.contacts || []).forEach((c) => registerPerson(c, `transition:${tr.id}`));
  });
  (C.extraContacts || []).forEach((c) => registerPerson(c, `extra:${c.region || 'general'}`));
  (C.legendContactsPack || []).forEach((c) => registerPerson(c, 'legend:era'));

  const scenes = {};
  (C.ordinaryEvents || []).forEach((ev) => {
    if (ev && ev.id) scenes[ev.id] = { id: ev.id, title: ev.title, bucket: ev.bucket || 'general', post1949: Boolean(ev.post1949Choices) };
  });

  const histories = {};
  const sources = {};
  (C.events || []).forEach((ev) => {
    if (!ev || !ev.id) return;
    if (ev.eraBrief) {
      histories[ev.id] = {
        id: ev.id,
        year: ev.year,
        title: ev.title,
        scope: ev.eraScope || '时局近况',
        sourceLabel: ev.historySource?.label || '',
        sourceUrl: ev.historySource?.url || '',
      };
      if (ev.historySource?.url) {
        sources[ev.historySource.url] = {
          label: ev.historySource.label,
          url: ev.historySource.url,
        };
      }
    }
  });
  Object.values(C.reviewSources || {}).forEach((src) => {
    if (src?.url) sources[src.url] = { label: src.label || src.title || src.url, url: src.url };
  });

  C.contentRegistries = {
    version: '4.0.0',
    designVersion: 'design-v6.0.0',
    scenes,
    people,
    histories,
    sources,
    reviews: {
      automatedAudit: 'scripts/audit-content-quality.mjs',
      externalHumanReview: 'pending-external-historian-medical-legal-signoff',
    },
    stats: {
      families: Object.keys(C.families || {}).length,
      domains: new Set(Object.values(C.legacyRouteDomainMap || {})).size,
      routes: Object.keys(C.routes || {}).length,
      actions: (C.actions || []).length,
      decisions: (C.decisions || []).length,
      ordinaryEvents: (C.ordinaryEvents || []).length,
      eraAnchors: Object.keys(histories).length,
      people: Object.keys(people).length,
      careerTransitions: (C.careerTransitions || []).length,
      projectTemplates: (C.projectTemplates || []).length,
      townRegions: Object.keys(C.townPack?.regions || {}).length,
      crisisScenarios: (C.crisisScenarios || []).length,
      encounters: (C.encountersPack || []).length,
      storyArcs: (C.storyArcsPack || []).length,
      eraWaves: (C.eraWavesPack || []).length,
      talents: (C.talentsPack || []).length,
    },
  };
}

let cachedContent = null;

export async function loadContent() {
  if (cachedContent) return cachedContent;

  if (typeof globalThis.window === 'undefined') {
    globalThis.window = globalThis;
  }

  for (const name of LEGACY_HANDCRAFTED_FILES) {
    await import(`../../assets/${name}.js`);
  }

  const C = globalThis.MINGUO_GAME_CONTENT;
  if (!C) throw new Error('Failed to initialize base MINGUO_GAME_CONTENT');

  // 挂载 v1.0.0–v2.0.0 核心内容包
  C.projectTemplates = PROJECT_TEMPLATES.slice();
  C.careerTransitions = CAREER_TRANSITIONS.slice();
  C.post1949DomainJobs = POST1949_DOMAIN_JOBS;
  C.townPack = TOWN_PACK;
  C.crisisScenarios = CRISIS_SCENARIOS.slice();
  C.encountersPack = ENCOUNTERS_PACK.concat(
    TAILORED_ENCOUNTERS_PACK,
    URBAN_FAMILY_ENCOUNTERS,
    RURAL_FAMILY_ENCOUNTERS,
    FRONTIER_FAMILY_ENCOUNTERS,
  );
  C.talentsPack = TALENTS_PACK.slice();
  C.eraWavesPack = ERA_WAVES_PACK.slice();
  C.legendContactsPack = LEGEND_CONTACTS_PACK.slice();
  C.storyArcsPack = STORY_ARCS_PACK.concat(
    FLAGSHIP_STORY_ARCS,
    URBAN_FAMILY_ARCS,
    RURAL_FAMILY_ARCS,
    FRONTIER_FAMILY_ARCS,
    LEGEND_STORY_ARCS,
  );

  appendUniqueById(C.decisions, WORK_ARRANGEMENT_DECISIONS);
  appendUniqueById(C.decisions, POST1949_DECISIONS);
  appendUniqueById(C.decisions, ERA_CRISIS_DECISIONS);
  appendUniqueById(C.decisions, DYNAMIC_LIFE_DECISIONS);
  appendUniqueById(C.decisions, FLAGSHIP_FAMILY_DECISIONS);

  appendUniqueById(C.ordinaryEvents, POST1949_ORDINARY_EVENTS);
  appendUniqueById(C.ordinaryEvents, DYNAMIC_LIFE_EVENTS);
  appendUniqueById(C.ordinaryEvents, FLAGSHIP_ORDINARY_EVENTS);
  appendUniqueById(C.actions, POST1949_ACTIONS);
  appendUniqueById(C.events, EXTRA_ERA_ANCHORS);

  enrichAllContactAgendas(C);
  ensureAllGenderDomainVariants(C);

  // 全局去公文体清洗、时空隔离加固、假退出修复与合成元数据标记
  sanitizeContent(C);

  // 在旧三家人物补全之后挂载全部 18 家庭熟人跨年代 lifeBeats、清洗剧透角色与成年结识门控
  applyFlagshipLifePack(C);
  applyAllFamilyParityContacts(C, [URBAN_CONTACT_UPDATES, RURAL_CONTACT_UPDATES]);

  // 构建统一可审计内容总库
  buildContentRegistries(C);

  cachedContent = C;
  return C;
}
