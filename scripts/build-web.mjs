// 生产前端极速构建脚本：
// 1. 预烘焙全部 29 份手工资产 + 纯数据内容包 + 去公文体清洗 + 旗帜人物 lifeBeats -> dist/base-content.json（剔除 650KB 仅审计用元数据，无双重转义，浏览器异步多线程 JSON 解析）
// 2. 用 esbuild (--charset=utf8 --minify) 打包浏览器入口 -> dist/app.bundle.js 与 dist/theme.min.css（70+ 串行瀑布压成 3 个并行请求！）
// 3. 自动校验预烘焙底库 + loader-browser.js 与源码 loadContent() 数据规模 100% 一致
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { loadContent } from '../src/content/loader.js';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const legacyJsPath = path.join(distDir, 'base-content.js');
if (fs.existsSync(legacyJsPath)) fs.unlinkSync(legacyJsPath);

const t0 = performance.now();
const C = await loadContent();
const tLoad = performance.now();

// 剥离仅有的 3 组含动态函数的剧本包（由 app.bundle.js 直接挂载）及仅审计/设计规范用静态元数据
const STRIP_KEYS = new Set([
  'crisisScenarios', 'encountersPack', 'storyArcsPack',
  'contentRegistries', 'reviewSources', 'sceneFrames', 'densityExpansion',
  'extraContacts', 'lifeDensityStandard', 'livedLifeStandard', 'publicLifeStandard',
]);
const baseOnly = {};
for (const key of Object.keys(C)) {
  if (!STRIP_KEYS.has(key)) baseOnly[key] = C[key];
}
baseOnly.contentRegistries = {
  version: C.contentRegistries.version,
  designVersion: C.contentRegistries.designVersion,
  stats: Object.assign({}, C.contentRegistries.stats),
};

const jsonPayload = JSON.stringify(baseOnly);
const baseOutPath = path.join(distDir, 'base-content.json');
fs.writeFileSync(baseOutPath, jsonPayload, 'utf-8');

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const esbuildOpts = { cwd: rootDir, stdio: 'pipe', shell: process.platform === 'win32' };
execFileSync(npxCmd, [
  '--yes', 'esbuild',
  'src/ui/app-bundle-entry.js',
  '--bundle',
  '--format=esm',
  '--target=es2020',
  '--charset=utf8',
  '--minify',
  '--outfile=dist/app.bundle.js',
], esbuildOpts);

execFileSync(npxCmd, [
  '--yes', 'esbuild',
  'src/ui/theme.css',
  '--bundle',
  '--charset=utf8',
  '--minify',
  '--outfile=dist/theme.min.css',
], esbuildOpts);

// 交叉核验：模拟浏览器载入 dist/base-content.json + loader-browser.js
const { loadBrowserContent } = await import('../src/content/loader-browser.js');
const browserC = await loadBrowserContent(JSON.parse(jsonPayload));

const expectedStats = C.contentRegistries.stats;
const actualStats = browserC.contentRegistries.stats;
for (const [k, v] of Object.entries(expectedStats)) {
  if (actualStats[k] !== v) {
    throw new Error(`Build parity mismatch on ${k}: expected ${v}, got ${actualStats[k]}`);
  }
}

const sizeInfo = (rel) => {
  const buf = fs.readFileSync(path.join(rootDir, rel));
  const gz = zlib.gzipSync(buf, { level: 9 });
  return `${rel}: ${(buf.length / 1024).toFixed(1)} KB (gzip ${(gz.length / 1024).toFixed(1)} KB)`;
};

const tEnd = performance.now();
console.log(`=== 《民国人生》前端极速构建完成（耗时 ${((tEnd - t0) / 1000).toFixed(2)}s，Node 装载清洗 ${Math.round(tLoad - t0)}ms）===`);
console.log(' -', sizeInfo('dist/base-content.json'));
console.log(' -', sizeInfo('dist/app.bundle.js'));
console.log(' -', sizeInfo('dist/theme.min.css'));
console.log('[PASS] 预烘焙底库与源码 100% 一致：', JSON.stringify(actualStats));
