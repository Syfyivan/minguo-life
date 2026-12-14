// 生产浏览器极速内容装载器：并行 fetch 预烘焙纯 JSON 底库（原生多线程 JSON 解析 + 0 串行资产瀑布），实时挂载 3 组含函数动态剧本包
import { CRISIS_SCENARIOS } from './crises-pack.js';
import { ENCOUNTERS_PACK } from './encounters-pack.js';
import { TAILORED_ENCOUNTERS_PACK } from './tailored-encounters-pack.js';
import { STORY_ARCS_PACK } from './story-arcs-pack.js';
import { FLAGSHIP_STORY_ARCS } from './flagship-arcs-pack.js';
import { URBAN_FAMILY_ARCS, URBAN_FAMILY_ENCOUNTERS } from './family-arcs-urban-pack.js';
import { RURAL_FAMILY_ARCS, RURAL_FAMILY_ENCOUNTERS } from './family-arcs-rural-pack.js';
import { FRONTIER_FAMILY_ARCS, FRONTIER_FAMILY_ENCOUNTERS } from './family-arcs-frontier-pack.js';
import { LEGEND_STORY_ARCS } from './legend-arcs-pack.js';

let cachedBrowserContent = null;
const BASE_JSON_URL = './dist/base-content.json?v=400';

// 在真实浏览器模块解析瞬间立即启动预拉取，与 DOM 解析并行
const prefetchPromise = (typeof fetch === 'function' && typeof document !== 'undefined')
  ? fetch(BASE_JSON_URL, { mode: 'cors', credentials: 'same-origin' }).then((res) => {
      if (!res.ok) throw new Error(`底库请求失败（HTTP ${res.status}）`);
      return res.json();
    })
  : null;

export async function loadBrowserContent(preloadedBase = null) {
  if (cachedBrowserContent) return cachedBrowserContent;

  const base = preloadedBase || (prefetchPromise ? await prefetchPromise : null);
  if (!base || typeof base !== 'object') {
    throw new Error('预烘焙内容包 dist/base-content.json 未成功载入，请强刷页面重试。');
  }

  base.crisisScenarios = CRISIS_SCENARIOS.slice();
  base.encountersPack = ENCOUNTERS_PACK.concat(
    TAILORED_ENCOUNTERS_PACK,
    URBAN_FAMILY_ENCOUNTERS,
    RURAL_FAMILY_ENCOUNTERS,
    FRONTIER_FAMILY_ENCOUNTERS,
  );
  base.storyArcsPack = STORY_ARCS_PACK.concat(
    FLAGSHIP_STORY_ARCS,
    URBAN_FAMILY_ARCS,
    RURAL_FAMILY_ARCS,
    FRONTIER_FAMILY_ARCS,
    LEGEND_STORY_ARCS,
  );

  if (base.contentRegistries?.stats) {
    base.contentRegistries.stats.crisisScenarios = base.crisisScenarios.length;
    base.contentRegistries.stats.encounters = base.encountersPack.length;
    base.contentRegistries.stats.storyArcs = base.storyArcsPack.length;
  }

  cachedBrowserContent = base;
  return base;
}
