// 开发源码直跑入口（保留免构建直读 src/ + assets/ 能力；线上生产由 demo.html 加载 dist/app.bundle.js）
import { loadContent } from '../content/loader.js';
import { bootAppWithLoader } from './app-core.js';

export async function bootApp() {
  return bootAppWithLoader(loadContent);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bootApp(); });
  } else {
    bootApp();
  }
}
