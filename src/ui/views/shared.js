// UI 通用转义、标签芯片与无障碍渲染工具

export function esc(val) {
  return String(val == null ? '' : val).replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[ch]);
}

export function renderEffectChips(preview, includeSpirit = false) {
  if (!preview) return '';
  const chips = [];
  if (preview.gains?.length) {
    chips.push(`<span class="chip">收益 ↑ ${esc(preview.gains.join('、'))}</span>`);
  }
  if (preview.risks?.length) {
    chips.push(`<span class="chip risk">代价 ↓ ${esc(preview.risks.join('、'))}</span>`);
  }
  if (preview.affectedPeople?.length) {
    chips.push(`<span class="chip ctx">牵动：${esc(preview.affectedPeople.join('、'))}</span>`);
  }
  if (preview.channels?.length) {
    chips.push(`<span class="chip ctx">消息：${esc(preview.channels.join('、'))}</span>`);
  }
  if (includeSpirit && preview.spiritAmount != null) {
    chips.push(`<span class="chip">${preview.spiritKind === 'recover' ? `休养恢复 +${preview.spiritAmount}` : `精神 -${preview.spiritAmount}`}</span>`);
  }
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export const WORK_STATUS_LABELS = {
  full: '正常当值',
  'reduced-hours': '半日轻班',
  'on-leave': '告假休养中',
  'awaiting-shift': '调班候复中',
  ended: '已离岗待新路',
};

export const SCALE_TIER_LABELS = {
  B0: '个体谋生',
  B1: '小摊作坊',
  B2: '街面小铺',
  B3: '商号工坊',
  B4: '中型厂号',
  B5: '大型实业',
  B6: '特许财团',
};

export function domainNameOf(C, domainKey) {
  return C?.designRegistry?.domains?.[domainKey]?.name || '基础生计';
}

export const CHAPTER_LABELS = {
  childhood: '幼年成长',
  livelihood: '成年谋生',
  war: '战火岁月',
  postwar: '战后动荡',
  post1949: '此后人生',
  'late-life': '中晚岁月',
  death: '人生终章',
};

export const REGION_GROUPS = [
  { key: 'all', label: '全部 18 家' },
  { key: 'subei', label: '苏北淮北', families: ['subeipoor', 'subeiartisans'] },
  { key: 'jiangnan', label: '江南乡镇', families: ['jiangnansilkwater', 'jiangnanshen'] },
  { key: 'shanghai', label: '上海都市', families: ['shanghailabor', 'shanghaigongshang'] },
  { key: 'northchina', label: '华北平津', families: ['northchinadroughtfarm', 'tianjinclerks'] },
  { key: 'northeast', label: '东北关外', families: ['northeastsettlers', 'northeastrailworkers'] },
  { key: 'hankou', label: '长江中游·汉口', families: ['hankouport', 'hankoucommerce'] },
  { key: 'guangdong', label: '广东侨乡沿海', families: ['guangdongqiaoxiang', 'guangdongcoastal'] },
  { key: 'southwest', label: '西南川渝', families: ['southwestwarworkers', 'sichuanmedicine'] },
  { key: 'guanzhong', label: '关中西安', families: ['guanzhongirrigation', 'xianartisans'] },
];

export const DISCLOSURE_HTML = `
  <p><strong>史实背景与时代锚点：</strong>所有标注“时代近况”的历史事件与年代政策均依托公开史料、档案馆与地方志整理，知情时展示出处链接；未查实的细部数据保持未知，绝不硬编精度。</p>
  <p><strong>人物与日常情节：</strong>游戏中全部出生家庭、主人公、亲友街坊、商号铺名、地方社团以及个人生活遭遇均为艺术创作虚构，不影射任何真实历史人物，亦不替玩家生成真实历史党派籍贯。</p>
  <p><strong>体验边界：</strong>本作为历史背景互动文字叙事，不提供现实医疗、法律或财务意见；终局仅如实陈列已发生、已确认及仍未知的人生事实，不设分数、段位与胜负排行。</p>
`;
