// 浏览器生产打包入口（供 scripts/build-web.mjs 经 esbuild 产出 dist/app.bundle.js）
import { loadBrowserContent } from '../content/loader-browser.js';
import { bootAppWithLoader } from './app-core.js';

if (typeof document !== 'undefined') {
  const start = () => {
    bootAppWithLoader(loadBrowserContent).catch((err) => {
      const pick = document.getElementById('screen-pick');
      if (pick) {
        pick.innerHTML = `<div class="opening-banner" style="border-left-color:var(--seal)"><div><strong style="color:var(--seal)">载入遇到意外</strong><p>${String(err?.message || err)}</p></div><button type="button" class="btn btn-primary" onclick="location.reload()">刷新重试</button></div>`;
      }
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}
