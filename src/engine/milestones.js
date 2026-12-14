// 可选人生阶段里程碑（阶段志向成就）引擎：完不成绝无惩罚，达成即发放实在奖励并记入生平
import { clamp, round1, has, addUnique, applyDelta, addFact, addLog, syncMoneyFromLedger } from './utils.js';
import { applyEconomyDelta, computeClassPosition } from './economy.js';

const MILL_DOMAINS = new Set(['D07', 'D08', 'D09', 'D11', 'D12']);
const FARM_CRAFT_DOMAINS = new Set(['D01', 'D02', 'D03', 'D04', 'D05', 'D06']);
const BIZ_DOMAINS = new Set(['D13', 'D14', 'D16', 'D17', 'D32', 'D35', 'D45', 'D46', 'D47', 'D48']);
const MED_DOMAINS = new Set(['D25', 'D26', 'D27', 'D28', 'D29', 'D30']);
const EDU_DOMAINS = new Set(['D19', 'D20', 'D21', 'D22', 'D23', 'D24', 'D31', 'D33', 'D34', 'D36']);

function isMillWorker(s) {
  return s.routeKey === 'subei-millworker' || MILL_DOMAINS.has(s.routeDomainKey);
}

export const LIFE_MILESTONES = [
  // === 一、童年与少年阶段（5–14 岁） ===
  {
    id: 'ms-child-literacy',
    stage: '童年启蒙',
    title: '初识三百字',
    desc: '趁年少练熟读写算账，不再做睁眼瞎。',
    rewardText: '心智 +3 · 声望 +2',
    visible: (s) => s.age >= 5 && s.age <= 15,
    check: (s) => (s.attrs?.knowledge || 0) >= 25,
    progress: (s) => `学识 ${Math.round(s.attrs?.knowledge || 0)}/25`,
    delta: { mind: 3, fame: 2 },
    fact: '年少时勤学识字算账，早早褪去蒙昧、看得懂街面告示与账本。',
  },
  {
    id: 'ms-child-popular',
    stage: '童年启蒙',
    title: '巷口好人缘',
    desc: '嘴甜脚勤，让街坊长辈都记得你的好。',
    rewardText: '人脉 +4 · 心智 +2',
    visible: (s) => s.age >= 5 && s.age <= 15,
    check: (s) => (s.res?.relation || 0) >= 45,
    progress: (s) => `人情 ${Math.round(s.res?.relation || 0)}/45`,
    delta: { network: 4, mind: 2 },
    fact: '自幼勤快懂事，在乡邻街坊间攒下极好人缘。',
  },
  {
    id: 'ms-child-handy',
    stage: '童年启蒙',
    title: '早早替家分忧',
    desc: '练实身骨或攒出一点贴家手艺，替大人减轻担子。',
    rewardText: '现钞 +1.2 · 人情 +3',
    visible: (s) => s.age >= 6 && s.age <= 15,
    check: (s) => (s.attrs?.body || 0) >= 26 || (s.attrs?.craft || 0) >= 22,
    progress: (s) => `体魄 ${Math.round(s.attrs?.body || 0)}/26 或手艺 ${Math.round(s.attrs?.craft || 0)}/22`,
    delta: { relation: 3 },
    economyDelta: { cash: 1.2 },
    fact: '年岁不大便早早练实身骨手艺，替父母分担了不少家用操劳。',
  },

  // === 二、纱厂女工 / 厂矿工匠专属四级进阶链（D07–D12） ===
  {
    id: 'ms-mill-first-remit',
    stage: '工坊立脚',
    title: '头一回攒钱寄家',
    desc: '入厂立足后寄信寄钱回老家，或靠工钱攒出稳当现钞与手艺。',
    rewardText: '人情 +5 · 声望 +3',
    visible: (s) => isMillWorker(s) && s.age >= 13 && s.age <= 35,
    check: (s) => Boolean(s.remittedHomeCount >= 1) || ((s.economyLedger?.holdings?.cash || 0) >= 12 && (s.attrs?.craft || 0) >= 28),
    progress: (s) => (s.remittedHomeCount >= 1 ? '已寄回老家' : `寄信寄钱 0/1（或现钞 ${s.economyLedger?.holdings?.cash || 0}/12 · 手艺 ${Math.round(s.attrs?.craft || 0)}/28）`),
    delta: { relation: 5, fame: 3 },
    fact: '进厂做工后头一回靠自己挣的血汗钱贴补老家，立稳自立脚跟。',
  },
  {
    id: 'ms-mill-night-ledger',
    stage: '工坊进阶',
    title: '夜校算清计件账',
    desc: '下工苦学算账识字，从此再不怕工头糊弄工钱。',
    rewardText: '现钞 +2.0 · 心智 +4',
    visible: (s) => isMillWorker(s) && s.age >= 13 && s.age <= 42,
    check: (s) => (s.attrs?.knowledge || 0) >= 48 && (s.attrs?.craft || 0) >= 36,
    progress: (s) => `学识 ${Math.round(s.attrs?.knowledge || 0)}/48 · 手艺 ${Math.round(s.attrs?.craft || 0)}/36`,
    delta: { mind: 4 },
    economyDelta: { cash: 2.0 },
    fact: '做工之余坚持夜校识字算账，能独立核清车间计件工资，赢得姐妹信服。',
  },
  {
    id: 'ms-mill-skilled-hand',
    stage: '车间能手',
    title: '细纱间熟练挡车手',
    desc: '练出全车间数一数二的娴熟手艺与硬朗身骨，成为厂里离不开的老把式。',
    rewardText: '现钞 +3.0 · 声望 +5 · 获「熟练工口碑」',
    visible: (s) => isMillWorker(s) && s.age >= 15 && s.age <= 55,
    check: (s) => (s.attrs?.craft || 0) >= 55 && (s.attrs?.body || 0) >= 45,
    progress: (s) => `手艺 ${Math.round(s.attrs?.craft || 0)}/55 · 体魄 ${Math.round(s.attrs?.body || 0)}/45`,
    delta: { fame: 5, position: 3 },
    economyDelta: { cash: 3.0 },
    credentialGrant: 'skilled-mill-hand',
    fact: '凭过硬手艺成为车间数一数二的熟练老把式，赢得工友与厂方敬重。',
    endingFact: true,
  },
  {
    id: 'ms-mill-foreman-or-leap',
    stage: '破茧升迁',
    title: '工段领班或跨行破茧',
    desc: '既可凭口碑人脉晋身车间领班，也可借夜校与手艺跨行转入技师、文书、医护或自营作坊！',
    rewardText: '处境 +6 · 声望 +6 · 现钞 +4.0',
    visible: (s) => (isMillWorker(s) || (s.domainHistory || []).some((d) => MILL_DOMAINS.has(d.domainKey))) && s.age >= 18,
    check: (s) => ((s.attrs?.fame || 0) >= 28 && (s.attrs?.network || 0) >= 45)
      || (s.careerApplications || []).some((a) => a.status === 'retained')
      || (s.economicLife?.enterprises || []).length > 0,
    progress: (s) => `声望 ${Math.round(s.attrs?.fame || 0)}/28 · 人脉 ${Math.round(s.attrs?.network || 0)}/45（或跨行留用 / 自立作坊）`,
    delta: { position: 6, fame: 6 },
    economyDelta: { cash: 4.0 },
    fact: '从基层车间一路磨砺破茧，晋为行内骨干或成功跨入更广阔谋生天地。',
    endingFact: true,
  },

  // === 三、农桑 / 水利 / 手艺进阶链（D01–D06） ===
  {
    id: 'ms-farm-full-granary',
    stage: '乡土立根',
    title: '丰年余粮满囤',
    desc: '手头存粮厚实，纵遇青黄不接或荒年也不必低头借高利粮。',
    rewardText: '处境 +3 · 声望 +3 · 现钞 +1.5',
    visible: (s) => FARM_CRAFT_DOMAINS.has(s.routeDomainKey) && s.age >= 15,
    check: (s) => (s.economyLedger?.holdings?.grain || 0) >= 8,
    progress: (s) => `存粮 ${s.economyLedger?.holdings?.grain || 0}/8`,
    delta: { position: 3, fame: 3 },
    economyDelta: { cash: 1.5 },
    fact: '精耕细作攒下满囤余粮，成为乡里难得不惧青荒的踏实人家。',
  },
  {
    id: 'ms-craft-master',
    stage: '手艺出师',
    title: '一门养家硬手艺',
    desc: '把一门手艺磨到十里八乡交口称赞，走到哪埠都饿不死。',
    rewardText: '现钞 +2.5 · 声望 +4 · 工具存货 +1.5',
    visible: (s) => FARM_CRAFT_DOMAINS.has(s.routeDomainKey) && s.age >= 16,
    check: (s) => (s.attrs?.craft || 0) >= 52,
    progress: (s) => `手艺 ${Math.round(s.attrs?.craft || 0)}/52`,
    delta: { fame: 4 },
    economyDelta: { cash: 2.5, toolsAndStock: 1.5 },
    fact: '苦练出一手十里闻名的扎实手艺，凭真功夫立稳门户。',
    endingFact: true,
  },

  // === 四、商贸 / 会计 / 金融 / 航运进阶链 ===
  {
    id: 'ms-biz-first-capital',
    stage: '商途初立',
    title: '第一桶周转现本',
    desc: '守清账目、压低旧债，攒出随时可抓住行情的活钱底气。',
    rewardText: '人脉 +4 · 心智 +3',
    visible: (s) => BIZ_DOMAINS.has(s.routeDomainKey) && s.age >= 16,
    check: (s) => (s.economyLedger?.holdings?.cash || 0) >= 18 && (s.economyLedger?.holdings?.debt || 0) <= 2,
    progress: (s) => `现钞 ${s.economyLedger?.holdings?.cash || 0}/18 · 旧债 ${s.economyLedger?.holdings?.debt || 0}≤2`,
    delta: { network: 4, mind: 3 },
    fact: '在商埠起落里攒下清白周转现本，头一回有了进退自如的筹码。',
  },
  {
    id: 'ms-biz-iron-abacus',
    stage: '商界口碑',
    title: '滴水不漏铁算盘',
    desc: '账目学识与商海心智双双过硬，同行见了都要礼让三分。',
    rewardText: '现钞 +3.0 · 声望 +5',
    visible: (s) => BIZ_DOMAINS.has(s.routeDomainKey) && s.age >= 18,
    check: (s) => (s.attrs?.knowledge || 0) >= 50 && (s.attrs?.mind || 0) >= 55,
    progress: (s) => `学识 ${Math.round(s.attrs?.knowledge || 0)}/50 · 心智 ${Math.round(s.attrs?.mind || 0)}/55`,
    delta: { fame: 5, position: 3 },
    economyDelta: { cash: 3.0 },
    fact: '凭滴水不漏的算账功底与沉稳眼光，在商埠赢得铁算盘美名。',
    endingFact: true,
  },

  // === 五、医药 / 护理 / 防疫进阶链 ===
  {
    id: 'ms-med-herb-master',
    stage: '杏林入门',
    title: '辨药识方独当一面',
    desc: '学识与炮制诊护手艺并进，能稳稳接住一方病家托付。',
    rewardText: '声望 +5 · 现钞 +2.5',
    visible: (s) => MED_DOMAINS.has(s.routeDomainKey) && s.age >= 16,
    check: (s) => (s.attrs?.knowledge || 0) >= 48 && (s.attrs?.craft || 0) >= 45,
    progress: (s) => `学识 ${Math.round(s.attrs?.knowledge || 0)}/48 · 手艺 ${Math.round(s.attrs?.craft || 0)}/45`,
    delta: { fame: 5 },
    economyDelta: { cash: 2.5 },
    fact: '潜心研习医理辨药与诊护技艺，终能独当一面济世活人。',
  },
  {
    id: 'ms-med-benevolent',
    stage: '仁心传誉',
    title: '一方杏林仁声',
    desc: '医德与口碑传遍街坊，无论贫富病家见你皆怀敬重。',
    rewardText: '心智 +4 · 人脉 +5 · 现钞 +3.0',
    visible: (s) => MED_DOMAINS.has(s.routeDomainKey) && s.age >= 22,
    check: (s) => (s.attrs?.fame || 0) >= 35 && (s.res?.relation || 0) >= 55,
    progress: (s) => `声望 ${Math.round(s.attrs?.fame || 0)}/35 · 人情 ${Math.round(s.res?.relation || 0)}/55`,
    delta: { mind: 4, network: 5 },
    economyDelta: { cash: 3.0 },
    fact: '行医护人以仁厚清白立身，在一方街市留下口碑载道的杏林仁声。',
    endingFact: true,
  },

  // === 六、文教 / 报业 / 文书 / 工程进阶链 ===
  {
    id: 'ms-edu-scholar',
    stage: '笔墨立身',
    title: '笔墨算学立身',
    desc: '练就扎实学识与条理，在学堂、报馆或案牍间站稳脚跟。',
    rewardText: '声望 +5 · 现钞 +2.0',
    visible: (s) => EDU_DOMAINS.has(s.routeDomainKey) && s.age >= 16,
    check: (s) => (s.attrs?.knowledge || 0) >= 58,
    progress: (s) => `学识 ${Math.round(s.attrs?.knowledge || 0)}/58`,
    delta: { fame: 5 },
    economyDelta: { cash: 2.0 },
    fact: '凭扎实笔墨学问立身行当，言辞账册皆有章法。',
  },
  {
    id: 'ms-edu-voice',
    stage: '清流口碑',
    title: '文教清流口碑',
    desc: '靠清白口碑与广博同道人脉，成为本地受人敬重的专业中坚。',
    rewardText: '处境 +5 · 心智 +4',
    visible: (s) => EDU_DOMAINS.has(s.routeDomainKey) && s.age >= 22,
    check: (s) => (s.attrs?.fame || 0) >= 35 && (s.attrs?.network || 0) >= 45,
    progress: (s) => `声望 ${Math.round(s.attrs?.fame || 0)}/35 · 人脉 ${Math.round(s.attrs?.network || 0)}/45`,
    delta: { position: 5, mind: 4 },
    fact: '多年来恪守专业清誉，结下广博同道情谊，成一时文教清流。',
    endingFact: true,
  },

  // === 七、通用人生跨越成就（全出身、全职业可选追） ===
  {
    id: 'ms-debt-free',
    stage: '家计安稳',
    title: '无债一身轻',
    desc: '把家里压头旧债彻底清零，手里还留有安身余钱。',
    rewardText: '心智 +4 · 处境 +3',
    visible: (s) => s.age >= 14 && (Boolean(s.hadDebtBefore) || (s.economyLedger?.holdings?.debt || 0) > 0),
    check: (s) => (s.economyLedger?.holdings?.debt || 0) <= 0 && (s.economyLedger?.holdings?.cash || 0) >= 4,
    progress: (s) => `旧债 ${s.economyLedger?.holdings?.debt || 0}→0 · 现钞 ${s.economyLedger?.holdings?.cash || 0}/4`,
    delta: { mind: 4, position: 3 },
    fact: '咬牙还清压在心头的积年旧债，全家头一回无债一身轻。',
  },
  {
    id: 'ms-first-property',
    stage: '安身立命',
    title: '置办恒产底牌',
    desc: '在城埠房牙置下田宅物业，或攒足压箱金银外币抵御世变。',
    rewardText: '处境 +5 · 心智 +4',
    visible: (s) => s.age >= 18,
    check: (s) => (s.economyLedger?.holdings?.property || 0) >= 2 || (s.economyLedger?.holdings?.goldOrFx || 0) >= 4,
    progress: (s) => `田产房产 ${s.economyLedger?.holdings?.property || 0}/2 或金银 ${s.economyLedger?.holdings?.goldOrFx || 0}/4`,
    delta: { position: 5, mind: 4 },
    fact: '凭半生节俭与筹划置下恒产或金银底牌，抵御乱世风浪底气大增。',
  },
  {
    id: 'ms-own-signboard',
    stage: '自立门户',
    title: '自挂字号招牌',
    desc: '通过企划或经营开办属于自己的小铺、作坊或商号。',
    rewardText: '声望 +5 · 人脉 +4 · 现钞 +3.0',
    visible: (s) => s.age >= 20,
    check: (s) => (s.economicLife?.enterprises || []).length > 0,
    progress: (s) => `在营或曾办字号 ${(s.economicLife?.enterprises || []).length}/1`,
    delta: { fame: 5, network: 4 },
    economyDelta: { cash: 3.0 },
    fact: '白手筹划挂起属于自己的字号招牌，走出独立经营一步。',
    endingFact: true,
  },
  {
    id: 'ms-career-leap',
    stage: '跨行新生',
    title: '跨行开辟第二天地',
    desc: '在茶馆或托熟人递交试工申请并成功留用，打破出身单一轨道。',
    rewardText: '心智 +5 · 声望 +4 · 现钞 +2.5',
    visible: (s) => s.age >= 17,
    check: (s) => (s.careerApplications || []).some((a) => a.status === 'retained'),
    progress: (s) => `跨行试工留用 ${(s.careerApplications || []).filter((a) => a.status === 'retained').length}/1`,
    delta: { mind: 5, fame: 4 },
    economyDelta: { cash: 2.5 },
    fact: '靠试工真本事跨行留用，亲手打破出生起点为人生开辟第二天地。',
    endingFact: true,
  },
  {
    id: 'ms-project-done',
    stage: '有志竟成',
    title: '首项个人企划落成',
    desc: '定下目标、步步推进，把一件跨年大事稳稳办成。',
    rewardText: '心智 +4 · 声望 +4 · 现钞 +2.0',
    visible: (s) => s.age >= 16,
    check: (s) => (s.projects || []).some((p) => p.status === 'completed'),
    progress: (s) => `已完成企划 ${(s.projects || []).filter((p) => p.status === 'completed').length}/1`,
    delta: { mind: 4, fame: 4 },
    economyDelta: { cash: 2.0 },
    fact: '定志立项并持之以恒将其落成，体尝了久久为功的踏实成就感。',
  },
  {
    id: 'ms-survive-war',
    stage: '历劫生还',
    title: '熬过烽火迎天亮',
    desc: '带着一口精气神和家计熬过漫长八年抗战岁月。',
    rewardText: '心智 +4 · 人情 +4',
    visible: (s) => s.year >= 1937 && s.year <= 1948,
    check: (s) => s.year >= 1946 && !s.over,
    progress: (s) => `熬至 1946 年胜利（当前 ${s.year} 年）`,
    delta: { mind: 4, relation: 4 },
    fact: '历经八年战火与颠沛流离，终与身边人一同迎来抗战胜利天亮。',
  },
  {
    id: 'ms-new-era-root',
    stage: '后半生立稳',
    title: '新天地里站稳脚跟',
    desc: '跨过 1949 分水岭后在新老埠头安顿下来，续写后半生。',
    rewardText: '处境 +4 · 现钞 +2.5',
    visible: (s) => s.year >= 1950,
    check: (s) => s.year >= 1953 && Boolean(s.post1949Choice),
    progress: (s) => `1949 后安顿至 1953 年（当前 ${s.year} 年）`,
    delta: { position: 4 },
    economyDelta: { cash: 2.5 },
    fact: '翻过 1949 年大转折后很快在新秩序中站稳脚跟，开启平实后半生。',
  },
  {
    id: 'ms-arc-complete',
    stage: '半生剧目',
    title: '半生羁绊终得回响',
    desc: '走完任一部 4 幕连续家族列传或长线羁绊，见证横跨数十年的结局。',
    rewardText: '心智 +5 · 声望 +4',
    visible: (s) => Object.keys(s.storyArcs?.progress || {}).length > 0,
    check: (s) => (s.storyArcs?.completedIds || []).length >= 1,
    progress: (s) => `已落幕长线剧目 ${(s.storyArcs?.completedIds || []).length}/1`,
    delta: { mind: 5, fame: 4 },
    fact: '跨越数十载风云走完一段半生羁绊，往事终得厚重回响。',
  },
  {
    id: 'ms-late-legacy',
    stage: '古稀回望',
    title: '古稀犹明 · 留墨后世',
    desc: '年满七十岁，凭一声清誉、成材晚辈或落成企划为平生作注。',
    rewardText: '心智 +6 · 声望 +5',
    visible: (s) => s.age >= 60,
    check: (s) => s.age >= 70 && ((s.attrs?.fame || 0) >= 35 || (s.lived?.children || []).some((c) => Boolean(c.adultPath)) || (s.projects || []).filter((p) => p.status === 'completed').length >= 2),
    progress: (s) => `年满 70 岁（当前 ${s.age}）且声望 ${Math.round(s.attrs?.fame || 0)}/35 或晚辈成材`,
    delta: { mind: 6, fame: 5 },
    fact: '步入古稀之年依然耳目清明，半生声誉与家风稳稳留赠后人。',
    endingFact: true,
  },

  // === 八、才艺与生活志趣成就（写诗文 / 唱戏习乐 / 书画手工 / 练武强身，纯可选、有奖无罚） ===
  {
    id: 'ms-passion-published',
    stage: '笔墨生花',
    title: '铅字见报 · 首获稿费',
    desc: '灯下坚持写诗文向报刊副刊投稿，终让自己的名字变成铅字印上报纸。',
    rewardText: '现钞 +2.5 · 声望 +5 · 获「报刊撰稿人」口碑',
    visible: (s) => s.age >= 12 && ((s.passionCounts?.write || 0) >= 1 || (s.attrs?.knowledge || 0) >= 45),
    check: (s) => (s.passionCounts?.write || 0) >= 2 && (s.attrs?.knowledge || 0) >= 55,
    progress: (s) => `投稿诗文 ${s.passionCounts?.write || 0}/2 次 · 学识 ${Math.round(s.attrs?.knowledge || 0)}/55`,
    delta: { fame: 5, mind: 3 },
    economyDelta: { cash: 2.5 },
    credentialGrant: 'newspaper-contributor',
    fact: '业余笔耕不辍，诗文随笔终获报刊副刊采用见报并领得稿费。',
    endingFact: true,
  },
  {
    id: 'ms-passion-stage-music',
    stage: '梨园丝竹',
    title: '梨园票友 · 丝竹雅士',
    desc: '忙里偷闲唱戏吊嗓或习乐演奏，活出一份不被柴米压垮的风雅气度。',
    rewardText: '人脉 +5 · 心智 +4 · 声望 +4',
    visible: (s) => s.age >= 10 && (((s.passionCounts?.opera || 0) + (s.passionCounts?.music || 0)) >= 1),
    check: (s) => ((s.passionCounts?.opera || 0) + (s.passionCounts?.music || 0)) >= 3,
    progress: (s) => `唱戏/习乐累计 ${(s.passionCounts?.opera || 0) + (s.passionCounts?.music || 0)}/3 次`,
    delta: { network: 5, mind: 4, fame: 4 },
    fact: '工余潜心票戏习乐，在戏园琴友间小有名气，以丝竹曲韵慰藉半生。',
  },
  {
    id: 'ms-passion-art-craft',
    stage: '丹青巧艺',
    title: '笔下丹青 · 艺韵成趣',
    desc: '研墨临画、木刻版画或摆弄暗房手工，在寻常日子里琢磨出惊艳器物。',
    rewardText: '手艺 +4 · 现钞 +2.0 · 声望 +4',
    visible: (s) => s.age >= 11 && (((s.passionCounts?.paint || 0) + (s.passionCounts?.['craft-photo'] || 0)) >= 1),
    check: (s) => ((s.passionCounts?.paint || 0) + (s.passionCounts?.['craft-photo'] || 0)) >= 3,
    progress: (s) => `书画/木刻/摄影手工累计 ${(s.passionCounts?.paint || 0) + (s.passionCounts?.['craft-photo'] || 0)}/3 次`,
    delta: { craft: 4, fame: 4 },
    economyDelta: { cash: 2.0 },
    fact: '闲暇勤修书画版画与精巧手作，雅趣小成且颇受街坊赏识。',
  },
  {
    id: 'ms-passion-martial',
    stage: '强身健骨',
    title: '身手矫健 · 拳脚护身',
    desc: '清晨不辍练武强身，把一副硬朗体魄锻造成乱世最稳的本钱。',
    rewardText: '健康 +6 · 体魄 +4 · 声望 +3',
    visible: (s) => s.age >= 10 && ((s.passionCounts?.martial || 0) >= 1),
    check: (s) => (s.passionCounts?.martial || 0) >= 2 && (s.attrs?.body || 0) >= 65,
    progress: (s) => `晨练武术 ${s.passionCounts?.martial || 0}/2 次 · 体魄 ${Math.round(s.attrs?.body || 0)}/65`,
    delta: { health: 6, body: 4, fame: 3 },
    fact: '常年坚持清晨习武强身，筋骨矫健、乱世中更添护身底气。',
  },
  // === 九、荣休晚年与家脉传世成就 ===
  {
    id: 'ms-retired-grace',
    stage: '功成身退',
    title: '体面荣休 · 颐养天年',
    desc: '年过花甲体面办妥荣休交接，带着半生积蓄与清誉步入晚景。',
    rewardText: '健康 +5 · 心智 +4',
    visible: (s) => s.age >= 58,
    check: (s) => Boolean(s.lived?.career?.retiredYear || s.post1949?.employment?.status === 'retired'),
    progress: (s) => (s.lived?.career?.retiredYear ? `已于 ${s.lived.career.retiredYear} 年荣休` : '满 60 岁可在城埠营生处办理荣休（满 65 岁自动交接）'),
    delta: { health: 5, mind: 4 },
    fact: '半生勤勉劳作后体面办理荣休交接，从容步入清闲晚景。',
  },
  {
    id: 'ms-senior-memoir',
    stage: '墨留后世',
    title: '口述传家 · 平生手记',
    desc: '晚年灯下整理旧信与口述回忆录，把一代人的真实冷暖留给子孙。',
    rewardText: '声望 +5 · 心智 +4',
    visible: (s) => s.age >= 60,
    check: (s) => (s.seniorMemoirCount || 0) >= 2,
    progress: (s) => `整理口述回忆录 ${s.seniorMemoirCount || 0}/2 册`,
    delta: { fame: 5, mind: 4 },
    fact: '晚年灯下亲笔整理数册口述回忆录，将百年风浪与家史留传后世。',
    endingFact: true,
  },
  {
    id: 'ms-senior-charity',
    stage: '乐善乡梓',
    title: '财散人聚 · 遗泽街坊',
    desc: '省下余财捐资乡里学堂或街坊义诊，在人情世故外多留一份善缘。',
    rewardText: '声望 +6 · 人情 +5',
    visible: (s) => s.age >= 58 && ((s.economyLedger?.holdings?.cash || 0) >= 8 || (s.seniorCharityCount || 0) > 0),
    check: (s) => (s.seniorCharityCount || 0) >= 1,
    progress: (s) => `捐资行善 ${s.seniorCharityCount || 0}/1 次`,
    delta: { fame: 6, relation: 5 },
    fact: '晚年乐善好施、捐资修桥助学与街坊义诊，赢得一方敬重。',
    endingFact: true,
  },
  {
    id: 'ms-free-romance',
    stage: '两情相悦',
    title: '情投意合 · 知心成家',
    desc: '在亲友会馆与相识相知的具名熟人约茶示好、表白结伴，携手共度人生。',
    rewardText: '人情 +5 · 心智 +4',
    visible: (s) => s.age >= 17 && s.age <= 55,
    check: (s) => Boolean(s.lived?.relationship?.spouse?.contactId),
    progress: (s) => (s.lived?.relationship?.spouse?.contactId ? `已与${s.lived.relationship.spouse.name}结伴` : '亲友坊自由追求成婚 0/1'),
    delta: { relation: 5, mind: 4 },
    fact: '凭借真心相待与熟人自由结伴成家，在风云岁月里寻得平生知己。',
    endingFact: true,
  },
  {
    id: 'ms-residence-upgrade',
    stage: '安居乐业',
    title: '窗明几净 · 置居安身',
    desc: '攒下家资修葺砖瓦居所或置办敞亮独院，让一家老小住得安稳舒心。',
    rewardText: '处境 +4 · 健康 +3 · 声望 +3',
    visible: (s) => s.age >= 18,
    check: (s) => (s.residenceTier || 0) >= 2,
    progress: (s) => `当前居所档次 ${s.residenceTier || 0}/2`,
    delta: { position: 4, health: 3, fame: 3 },
    fact: '凭借多年积蓄置办下宽敞体面的自家宅院，令一家老小安居乐业。',
    endingFact: true,
  },
  {
    id: 'ms-heirloom-collector',
    stage: '雅物传家',
    title: '书画器物 · 雅藏传家',
    desc: '在城埠市集收齐至少 2 件民国传家雅物（丛书、留声机、相机、缝纫机、立轴或怀表）。',
    rewardText: '声望 +4 · 心智 +4',
    visible: (s) => s.age >= 18,
    check: (s) => (s.heirlooms || []).length >= 2,
    progress: (s) => `已珍藏雅物 ${(s.heirlooms || []).length}/2 件`,
    delta: { fame: 4, mind: 4 },
    fact: '在柴米奔波之外亦珍藏数件传家雅物，留住一方书香与时代印记。',
  },
  {
    id: 'ms-enterprise-grow',
    stage: '字号兴旺',
    title: '字号扩充 · 商誉日隆',
    desc: '在营生处所字号经营台亲手将名下字号扩充至 B2 以上规模。',
    rewardText: '声望 +5 · 现钞 +3.0 · 处境 +4',
    visible: (s) => (s.economicLife?.enterprises || []).some((e) => e.status === 'operating'),
    check: (s) => (s.economicLife?.enterprises || []).some((e) => ['B2', 'B3', 'B4', 'B5', 'B6'].includes(e.scaleTier)),
    progress: (s) => {
      const top = (s.economicLife?.enterprises || []).reduce((b, e) => (e.scaleTier > b ? e.scaleTier : b), 'B0');
      return `最高字号规模 ${top}（需 ≥ B2）`;
    },
    delta: { fame: 5, position: 4 },
    economyDelta: { cash: 3.0 },
    fact: '苦心经营并将名下字号扩充壮大，在商埠赢得响亮字号声望。',
    endingFact: true,
  },
  {
    id: 'ms-era-wave-participant',
    stage: '弄潮时代',
    title: '身在潮头 · 亲历大时代',
    desc: '在时代近况的关键历史浪潮中亲身下场作出至少 2 次时代抉择，不再只作旁观者。',
    rewardText: '声望 +5 · 心智 +4',
    visible: (s) => s.age >= 12,
    check: (s) => (s.historyParticipation?.entries || []).length >= 2,
    progress: (s) => `已亲身参与历史浪潮 ${(s.historyParticipation?.entries || []).length}/2 次`,
    delta: { fame: 5, mind: 4 },
    fact: '在波澜壮阔的百年风云中多次亲身弄潮表态，把自己的足迹刻进时代浪头。',
  },
  {
    id: 'ms-masterwork-author',
    stage: '名作问世',
    title: '洛阳纸贵 · 名作传世',
    desc: '在名作与建树工坊（或传奇长线）中创作并发表至少 1 部「洛阳纸贵」或「传世名作」级代表作。',
    rewardText: '声望 +6 · 现钞 +3.0 · 学识 +3',
    visible: (s) => s.age >= 14,
    check: (s) => (s.creations || []).some((c) => c.quality === 'classic' || c.quality === 'legendary'),
    progress: (s) => {
      const n = (s.creations || []).filter((c) => c.quality === 'classic' || c.quality === 'legendary').length;
      return `已诞生经典/传世名作 ${n}/1 部`;
    },
    delta: { fame: 6, knowledge: 3 },
    economyDelta: { cash: 3.0 },
    fact: '亲手创作发表名动南北的代表之作，赢得学界与坊间长久赞誉。',
    endingFact: true,
  },
  {
    id: 'ms-legend-crowned',
    stage: '青史留名',
    title: '一代宗师 · 传奇丰碑',
    desc: '走完任一部五幕传奇史诗长线（文豪/营造/抗战名将/红色奠基/实业泰斗/医圣/教育家），加冕传世封号。',
    rewardText: '声望 +10 · 心智 +6',
    visible: (s) => s.age >= 18,
    check: (s) => (s.legendTitles || []).length >= 1,
    progress: (s) => ((s.legendTitles || []).length ? `已加冕「${s.legendTitles[0]}」` : '加冕传世传奇封号 0/1'),
    delta: { fame: 10, mind: 6 },
    fact: '历经五幕沧桑淬炼，终以一代宗师与民族脊梁之身铭刻百年青史。',
    endingFact: true,
  },
  {
    id: 'ms-family-generations',
    stage: '家脉绵长',
    title: '子辈自立 · 天伦绕膝',
    desc: '见证子辈自立成材或迎来孙辈膝下承欢，守住满门烟火温度。',
    rewardText: '人情 +5 · 心智 +5',
    visible: (s) => s.age >= 50 && (s.lived?.children || []).length > 0,
    check: (s) => (s.lived?.children || []).some((c) => Boolean(c.adultPath) || (c.grandchildren || []).length > 0) && (s.res?.relation || 0) >= 50,
    progress: (s) => `子辈自立 ${(s.lived?.children || []).filter((c) => c.adultPath).length}/1 · 人情 ${Math.round(s.res?.relation || 0)}/50`,
    delta: { relation: 5, mind: 5 },
    fact: '亲眼见证下一代自立成家、家门烟火代代相传。',
    endingFact: true,
  },
];

export function ensureMilestonesState(state) {
  if (!Array.isArray(state.achievedMilestones)) state.achievedMilestones = [];
  if (state.hadDebtBefore === undefined) {
    state.hadDebtBefore = Number(state.economyLedger?.holdings?.debt || 0) > 0;
  } else if (Number(state.economyLedger?.holdings?.debt || 0) > 0) {
    state.hadDebtBefore = true;
  }
  if (!Number.isFinite(state.remittedHomeCount)) state.remittedHomeCount = 0;
  return state.achievedMilestones;
}

export function evaluateMilestones(C, state) {
  ensureMilestonesState(state);
  if (state.over) return [];
  const doneIds = new Set(state.achievedMilestones.map((m) => m.id));
  const newlyUnlocked = [];

  // 多轮扫描以支持链式达成（例如奖励现钞刚好满足前序“攒钱寄家”门槛时立刻触发，不再拖到下回合）
  let pass = 0;
  let foundInPass = true;
  while (foundInPass && pass < 5) {
    foundInPass = false;
    pass += 1;
    for (const def of LIFE_MILESTONES) {
      if (doneIds.has(def.id)) continue;
      if (!def.visible(state)) continue;
      if (!def.check(state)) continue;

      if (def.delta) applyDelta(C, state, def.delta);
      if (def.economyDelta) applyEconomyDelta(state, def.economyDelta, { kind: 'milestone', title: `达成阶段志向《${def.title}》奖励` });
      if (def.credentialGrant) {
        if (!Array.isArray(state.credentials)) state.credentials = [];
        addUnique(state.credentials, def.credentialGrant);
      }

      const rec = {
        id: def.id,
        title: def.title,
        stage: def.stage,
        year: state.year,
        age: state.age,
        rewardText: def.rewardText,
      };
      state.achievedMilestones.push(rec);
      doneIds.add(def.id);
      newlyUnlocked.push(rec);
      foundInPass = true;

      addFact(state, {
        id: `milestone:${def.id}`,
        kind: 'milestone',
        text: def.fact,
        source: 'life-milestone',
        ending: Boolean(def.endingFact),
      });
      addLog(state, `【阶段志向达成·《${def.title}》】${def.fact}（奖励：${def.rewardText}）`, 'good', 'milestone');
    }
  }

  if (newlyUnlocked.length) {
    state.lastMilestoneNotice = newlyUnlocked[newlyUnlocked.length - 1];
    state.classPosition = computeClassPosition(state);
    syncMoneyFromLedger(state);
  }
  return newlyUnlocked;
}

export function getActiveMilestones(state, limit = 3) {
  ensureMilestonesState(state);
  const doneIds = new Set(state.achievedMilestones.map((m) => m.id));
  const candidates = LIFE_MILESTONES
    .filter((def) => !doneIds.has(def.id) && def.visible(state))
    .map((def) => ({
      id: def.id,
      stage: def.stage,
      title: def.title,
      desc: def.desc,
      rewardText: def.rewardText,
      progress: def.progress(state),
      priority: def.id.startsWith('ms-mill-') || def.id.startsWith('ms-farm-') || def.id.startsWith('ms-craft-') || def.id.startsWith('ms-biz-') || def.id.startsWith('ms-med-') || def.id.startsWith('ms-edu-') ? 2 : 1,
    }));
  // 优先展示与当前职业/身份强绑定的阶段志向，再搭配通用人生跨越成就
  candidates.sort((a, b) => b.priority - a.priority);
  return candidates.slice(0, limit);
}
