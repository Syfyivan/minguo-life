// 《民国人生》v4.0「名作与建树工坊」引擎
// 允许玩家亲手命名并创作书刊、画作戏曲、古建工程蓝图、医学科学论文与国货名牌，
// 根据学识/手艺/禀赋掷出四档品质（坊间小品→传世名作），并按年收获持续版税与青史留名！
import { clamp, round1, random, stableIndex, applyDelta, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';
import { TALENTS_BY_ID } from '../content/talents-pack.js';

export const CREATION_CATALOG = [
  {
    id: 'book',
    name: '文学著述 · 杂文 / 小说 / 诗集',
    shortName: '文学著述',
    icon: '笔',
    spiritCost: 2,
    cashCost: 0.6,
    primaryAttr: 'knowledge',
    secondaryAttr: 'mind',
    minAge: 14,
    defaultTitles: ['旧巷微尘集', '寒灯呐喊录', '江风白话诗草', '市井世态百记', '山河手札', '新芽杂文选'],
    desc: '写就白话小说、犀利杂文或诗集投印发行，像鲁迅、巴金一般以笔撼动人心。',
  },
  {
    id: 'journal',
    name: '独立报刊 · 同人杂志与专栏',
    shortName: '报刊杂志',
    icon: '报',
    spiritCost: 2,
    cashCost: 1.5,
    primaryAttr: 'knowledge',
    secondaryAttr: 'network',
    minAge: 16,
    defaultTitles: ['新声周刊', '晨钟旬报', '江畔副刊', '民声月报', '星火画报', '实务评论'],
    desc: '筹办属于自己的同人刊物或专栏，聚拢南北读者与志士，影响力辐射四方。',
  },
  {
    id: 'art',
    name: '丹青音律 · 书画 / 摄影 / 新编戏曲',
    shortName: '艺韵名作',
    icon: '艺',
    spiritCost: 2,
    cashCost: 0.8,
    primaryAttr: 'craft',
    secondaryAttr: 'mind',
    minAge: 13,
    defaultTitles: ['运河秋烟图', '老街光影画册', '孤城新声剧本', '山河墨韵长卷', '松风琴谱', '清河风物志'],
    desc: '打磨一幅倾心书画、摄影画册或新编戏曲脚本，惊艳艺坛与戏园。',
  },
  {
    id: 'blueprint',
    name: '营造工程 · 古建测绘与桥梁设计',
    shortName: '营造蓝图',
    icon: '筑',
    spiritCost: 2,
    cashCost: 1.2,
    primaryAttr: 'craft',
    secondaryAttr: 'knowledge',
    minAge: 16,
    defaultTitles: ['古刹斗拱实测图录', '跨江钢桥受力蓝图', '江南水闸营造图谱', '新式民居采光图集', '山城防空拱券图'],
    desc: '像林徽因、梁思成、茅以升一般，以精准墨线测绘古建或设计利民大桥。',
  },
  {
    id: 'science',
    name: '医道格物 · 医学验方与科学论文',
    shortName: '医科专著',
    icon: '医',
    spiritCost: 2,
    cashCost: 1.0,
    primaryAttr: 'knowledge',
    secondaryAttr: 'craft',
    minAge: 16,
    defaultTitles: ['平价济世验方集', '近代检疫隔离实录', '土法化工制碱笔记', '农桑水利改良考', '妇幼卫生简易手册'],
    desc: '总结临床救命验方、防疫规程或科学实测论文，造福万家并留名学界。',
  },
  {
    id: 'brand',
    name: '民族实业 · 国货名牌与独门工艺',
    shortName: '国货招牌',
    icon: '牌',
    spiritCost: 2,
    cashCost: 2.0,
    primaryAttr: 'craft',
    secondaryAttr: 'network',
    minAge: 17,
    defaultTitles: ['飞鸿牌精纺细布', '松鹤纯碱国货', '金锚牌耐磨机件', '江南青瓷新窑', '清河老字号名茶'],
    desc: '打磨一款足以叫板外商的过硬国货招牌与工艺，赚取源源不断商誉红利。',
  },
];

export const CREATION_BY_ID = Object.fromEntries(CREATION_CATALOG.map((c) => [c.id, c]));

export const QUALITY_META = {
  sketch: { key: 'sketch', label: '坊间小品', color: 'muted', cash: 1.2, fame: 2, royalty: 0 },
  buzz: { key: 'buzz', label: '报刊热议', color: 'pine', cash: 2.8, fame: 5, royalty: 0.45 },
  classic: { key: 'classic', label: '洛阳纸贵', color: 'gold', cash: 5.5, fame: 9, royalty: 1.1 },
  legendary: { key: 'legendary', label: '传世名作', color: 'seal', cash: 9.0, fame: 15, royalty: 2.2 },
};

export function ensureCreations(state) {
  if (!Array.isArray(state.creations)) state.creations = [];
  return state.creations;
}

export function suggestCreationTitle(state, typeId) {
  const spec = CREATION_BY_ID[typeId] || CREATION_CATALOG[0];
  const existing = new Set((state.creations || []).map((c) => c.title));
  const list = spec.defaultTitles || ['时代手记'];
  const start = stableIndex(`${state.seed}:creation:${typeId}:${(state.creations || []).length}:${state.year}`, list.length);
  for (let i = 0; i < list.length; i += 1) {
    const cand = list[(start + i) % list.length];
    if (!existing.has(cand)) return cand;
  }
  return `${list[start]}·续篇`;
}

export function recordCreation(state, { type, title, quality = 'classic', year = null, royalty = null }) {
  ensureCreations(state);
  const spec = CREATION_BY_ID[type] || CREATION_CATALOG[0];
  const qm = QUALITY_META[quality] || QUALITY_META.classic;
  const cleanTitle = String(title || suggestCreationTitle(state, spec.id)).trim().slice(0, 20);
  const rec = {
    id: `cr-${state.year}-${state.creations.length + 1}`,
    type: spec.id,
    typeName: spec.shortName,
    title: cleanTitle,
    quality: qm.key,
    qualityLabel: qm.label,
    year: year || state.year,
    age: state.age,
    royalty: royalty != null ? royalty : qm.royalty,
  };
  state.creations.push(rec);
  return rec;
}

export function createMasterwork(C, state, { type = 'book', title = '' } = {}) {
  ensureCreations(state);
  if (state.over) return { ok: false, message: '此生已经落幕。' };
  const spec = CREATION_BY_ID[type];
  if (!spec) return { ok: false, message: '未知的创作门类。' };
  if (state.age < spec.minAge) return { ok: false, message: `需年满 ${spec.minAge} 岁方可独立发表此类成果。` };

  const spiritCost = spec.spiritCost || 2;
  if ((state.spirit || 0) < spiritCost) {
    return { ok: false, message: `剩余精神不足（需 ${spiritCost} 点，当前 ${state.spirit || 0} 点）。` };
  }
  const h = state.economyLedger?.holdings || {};
  if ((h.cash || 0) < spec.cashCost) {
    return { ok: false, message: `纸墨/材料本钱不足（需现钞 ${spec.cashCost}，当前 ${h.cash || 0}）。` };
  }
  const sameYearCount = state.creations.filter((c) => c.year === state.year).length;
  if (sameYearCount >= 2) {
    return { ok: false, message: '今年已发表两部倾心之作，先沉淀见闻与阅历，明年再构思新作吧。' };
  }

  state.spirit = clamp((state.spirit || 0) - spiritCost, 0, state.spiritMax || 12);
  applyEconomyDelta(state, { cash: -spec.cashCost }, { kind: 'creation', title: `筹备《${title || spec.shortName}》本钱` });

  // 计算品质分：主属性 0.58 + 副属性 0.30 + 禀赋加成 + 历史阅历加成 + 灵感随机（0..24）
  const pVal = Number(state.attrs?.[spec.primaryAttr] || 20);
  const sVal = Number(state.attrs?.[spec.secondaryAttr] || 20);
  let talentBonus = 0;
  (state.talents || []).forEach((tid) => {
    const t = TALENTS_BY_ID[tid];
    if (t && (t.creationTypes || []).includes(spec.id)) talentBonus += Number(t.creationBonus || 10);
  });
  const historyExp = Math.min(10, (state.historyParticipation?.entries?.length || 0) * 2);
  const spark = Math.floor(random(state) * 25);
  const score = Math.round(pVal * 0.58 + sVal * 0.30 + talentBonus + historyExp + spark);

  let qualityKey = 'sketch';
  if (score >= 92) qualityKey = 'legendary';
  else if (score >= 76) qualityKey = 'classic';
  else if (score >= 56) qualityKey = 'buzz';

  const qm = QUALITY_META[qualityKey];
  const finalTitle = String(title || '').trim().slice(0, 20) || suggestCreationTitle(state, spec.id);
  const rec = recordCreation(state, { type: spec.id, title: finalTitle, quality: qualityKey });

  applyDelta(C, state, {
    fame: qm.fame,
    [spec.primaryAttr]: qualityKey === 'legendary' ? 3 : 2,
    mind: qualityKey === 'legendary' ? 3 : 1,
  });
  applyEconomyDelta(state, { cash: qm.cash }, { kind: 'creation', title: `《${finalTitle}》（${qm.label}）首发收益` });

  const praiseByQuality = {
    sketch: `你的新作《${finalTitle}》在街坊与同行间小范围传看，虽未轰动全城，却为你攒下了扎实口碑与 ${qm.cash} 现钞稿酬。`,
    buzz: `《${finalTitle}》一经问世便引来报刊热议！不少读者与行家专门登门赞叹，首发收获 ${qm.cash} 现钞，往后每年还将带来持续版税/收益。`,
    classic: `惊艳四座！《${finalTitle}》甫一推出便“洛阳纸贵”，南北书肆与商街争相传诵！你一口气收获 ${qm.cash} 现钞与大幅声望，每年更有丰厚长尾红利！`,
    legendary: `震动时代的一代杰作！《${finalTitle}》被学界与坊间公推为【传世名作】，海内外争相转载收藏！声望暴涨 ${qm.fame}、首发收获 ${qm.cash} 现钞，名字已正式铭入青史名作馆！`,
  };

  if (qualityKey === 'classic' || qualityKey === 'legendary') {
    addFact(state, {
      id: `creation:${rec.id}`,
      kind: 'creation',
      text: `${state.year} 年创作发表${spec.shortName}《${finalTitle}》，获评「${qm.label}」，传诵南北。`,
      source: 'creation-workshop',
      ending: qualityKey === 'legendary',
    });
  }
  addLog(state, `【名作问世 · ${qm.label}】发表${spec.shortName}《${finalTitle}》（综合火候 ${score} 分，收益 +${qm.cash} 现钞、声望 +${qm.fame}）。`, qualityKey === 'sketch' ? 'info' : 'good', 'creation');
  state.classPosition = computeClassPosition(state);
  syncMoneyFromLedger(state);

  return {
    ok: true,
    creation: rec,
    score,
    message: praiseByQuality[qualityKey],
  };
}

export function settleAnnualCreationRoyalties(state) {
  const list = ensureCreations(state);
  if (!list.length) return null;
  let totalCash = 0;
  let topWork = null;
  list.forEach((c) => {
    const ageOfWork = Math.max(0, state.year - (c.year || state.year));
    if (ageOfWork < 1 || ageOfWork > 22) return;
    const decay = ageOfWork <= 6 ? 1 : (ageOfWork <= 14 ? 0.6 : 0.35);
    const earned = round1((c.royalty || 0) * decay);
    if (earned >= 0.1) {
      totalCash = round1(totalCash + earned);
      if (!topWork || (c.royalty || 0) > (topWork.royalty || 0)) topWork = c;
    }
  });
  if (totalCash <= 0) return null;
  applyEconomyDelta(state, { cash: totalCash }, { kind: 'royalty', title: `传世名作年度版税与商誉红利（${topWork ? `《${topWork.title}》等` : '名作集'}）` });
  addLog(state, `【名作版税】代表作《${topWork?.title || '个人作品'}》等持续热销，今年汇来版税/品牌红利 +${totalCash} 现钞。`, 'good', 'creation');
  return { totalCash, topWork };
}
