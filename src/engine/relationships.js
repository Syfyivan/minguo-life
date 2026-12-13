// 父母、配偶/亲密关系、差异化子女成长与自主联系人谈判引擎
import { clamp, round1, random, stableIndex, addFact, addLog, subjectIsDead, isContactMet } from './utils.js';
import { applyEconomyDelta } from './economy.js';
import { submitCareerApplication } from './career.js';

// 三态自主回应计算（accept / conditional / refuse），杜绝“好感够就无条件服从”
export function computeSubjectResponse(state, person, request = {}) {
  const relation = Number(person?.relation ?? 30);
  const agency = Number(person?.agency ?? 70);
  const align = Number(request.alignment ?? 0);
  const boundaryPenalty = request.violatesBoundary ? 40 : 0;
  const burdenPenalty = request.personBurden ? 20 : 0;
  const jitter = Math.round((random(state) - 0.5) * 12);
  const score = relation + align - boundaryPenalty - burdenPenalty - Math.round((agency - 60) * 0.25) + jitter;

  if (!request.violatesBoundary && score >= 60) return { decision: 'accept', score };
  if (!request.violatesBoundary && score >= 36) return { decision: 'conditional', score };
  return { decision: 'refuse', score };
}

export function tickParentsLifecycle(C, state) {
  const parents = state.lived?.parents || {};
  const profiles = C.parentProfiles?.[state.familyKey] || {};
  const updates = [];

  Object.keys(parents).forEach((key) => {
    const parent = parents[key];
    const profile = profiles[key];
    const subject = state.subjects?.[key];
    if (!parent) return;

    // 延迟确认已发生但未确认的死亡
    if (parent.deathYear && parent.status === 'dead-unconfirmed') {
      if (state.year >= parent.deathYear + 1) {
        parent.status = 'dead-confirmed';
        parent.confirmationYear = state.year;
        if (subject) subject.status = 'dead-confirmed';
        const note = `${state.year} 年经乡邻来信与亲故交叉核实，确认${parent.name}已于 ${parent.deathYear} 年去世。`;
        addFact(state, { id: `parent-death-confirmed:${key}`, kind: 'subject', text: note, source: 'parent-lifecycle', ending: true });
        addLog(state, `【噩耗确认】${note}`, 'bad', 'family');
        updates.push(note);
      }
      return;
    }

    if (parent.deathYear) return;

    // 检查是否到达自然衰老/病逝窗口
    const subjectSickDead = subject && subject.health != null && subject.health <= 0;
    const reachedTarget = state.year >= (parent.targetDeathYear || (parent.born + 72));
    if (subjectSickDead || reachedTarget) {
      const separated = Boolean(state.post1949Choice && state.post1949Choice !== 'mainland') || ['subei-soldier', 'subei-refugee', 'shen-refugee'].includes(state.routeKey);
      parent.deathYear = state.year;
      parent.status = separated ? 'dead-unconfirmed' : 'dead-confirmed';
      parent.confirmationYear = separated ? null : state.year;
      if (subject) {
        subject.status = parent.status;
        subject.health = 0;
      }
      // 同步同名联系人状态，绝不复活
      Object.values(state.contacts || {}).forEach((c) => {
        if (c.label === parent.name) c.status = 'deceased';
      });
      const text = separated
        ? `${state.year} 年，留在旧地的${parent.name}病重辞世，但你身在异乡，当年只闻零星传言尚未核实。`
        : `${state.year} 年，${parent.name}在身边走完一生（享年 ${state.year - (parent.born || 1878)} 岁），你与亲友办妥了身后事。`;
      parent.lastActivity = `于 ${state.year} 年去世`;
      parent.history.push({ year: state.year, text });
      addFact(state, { id: `parent-death:${key}`, kind: 'subject', text, source: 'parent-lifecycle', ending: true });
      addLog(state, `【至亲辞世】${text}`, 'bad', 'family');
      state._turnHighlight = { type: 'parent-death', name: parent.name };
      updates.push(text);
      return;
    }

    // 在世父母每 3–4 年更新独立营生与话语
    if (profile && (state.year - (parent.lastUpdateYear || 0) >= 3)) {
      const activities = profile.activities || [];
      const words = profile.words || [];
      if (activities.length) parent.lastActivity = activities[stableIndex(`${state.seed}:${key}:act:${state.year}`, activities.length)];
      if (words.length) parent.lastWords = words[stableIndex(`${state.seed}:${key}:word:${state.year}`, words.length)];
      parent.lastUpdateYear = state.year;
      updates.push(`${parent.name}今年${parent.lastActivity}。`);
    }
  });

  return updates.join(' ') || null;
}

const SPOUSE_TOPICS = [
  '家里余钱怎么分给两边老人与日常口粮',
  '一方换工或加班时，晚间家务和照看老人由谁接手',
  '物价渐涨，手头现钱要不要换成糙米或存下应急',
  '孩子或晚辈来年继续念书还是早点学门手艺',
  '外面风声渐紧，要不要一起迁往别埠另寻出路',
];

export function tickSpouseAndMarriage(C, state) {
  const rel = state.lived?.relationship;
  if (!rel || !rel.spouse) return null;
  if (rel.spouse.status === 'dead') return null;

  // 检查配偶自然寿终
  const spouseBorn = rel.spouse.born || (state.identity.born + 1);
  const spouseTargetDeath = rel.spouse.targetDeathYear || (spouseBorn + 70 + stableIndex(`${state.seed}:spouse-age`, 18));
  rel.spouse.targetDeathYear = spouseTargetDeath;

  if (state.year >= spouseTargetDeath) {
    rel.spouse.status = 'dead';
    rel.spouse.deathYear = state.year;
    // 若早已离异，前配偶辞世仅记旧闻，绝不将离异状态覆写为丧偶！
    if (rel.status === 'divorced') {
      const text = `${state.year} 年，昔年已协议离异的旧伴${rel.spouse.name}病逝（享年 ${state.year - spouseBorn} 岁），你听闻后轻叹半晌。`;
      rel.lastInteraction = text;
      rel.lastInteractionYear = state.year;
      rel.history.push({ year: state.year, kind: 'ex-spouse-death', text });
      addLog(state, `【旧伴辞世】${text}`, 'info', 'relationship');
      return text;
    }
    rel.status = 'widowed';
    if (state.subjects?.spouse) state.subjects.spouse.status = 'widowed';
    const text = `${state.year} 年，伴侣${rel.spouse.name}病逝（享年 ${state.year - spouseBorn} 岁），多年相伴至此画下句点。`;
    rel.lastInteraction = text;
    rel.lastInteractionYear = state.year;
    rel.history.push({ year: state.year, kind: 'widowed', text });
    addFact(state, { id: `spouse-death:${state.year}`, kind: 'subject', text, source: 'relationship-lifecycle', ending: true });
    addLog(state, `【伴侣离世】${text}`, 'bad', 'relationship');
    state._turnHighlight = { type: 'spouse-death', name: rel.spouse.name };
    return text;
  }

  // 已离异不再触发夫妻家用协商
  if (rel.status === 'divorced') return null;

  // 每 4 年触发一次真实互动或三态自主协商（动态过滤与当前有子/年代不符的议题）
  if (state.year - (rel.lastInteractionYear || 0) >= 4) {
    const hasChildren = (state.lived?.children || []).length > 0;
    const validTopics = SPOUSE_TOPICS.filter((t, idx) => {
      if (idx === 3 && !hasChildren) return false;
      if (idx === 4 && state.year > 1949) return false;
      return true;
    });
    const pool = validTopics.length ? validTopics : SPOUSE_TOPICS.slice(0, 3);
    const topic = pool[stableIndex(`${state.seed}:spouse-topic:${state.year}`, pool.length)];
    let text = '';
    if (rel.status === 'living-apart') {
      text = `今年收到${rel.spouse.name}从另一处托人转来的家信，说那边${rel.spouse.occupation}勉强糊口，叮嘱你顾好身体。`;
    } else if (rel.status === 'separated') {
      text = `分居已有一段时日，${rel.spouse.name}托人核清了往日共同账目，彼此仍各自守着现在的日子。`;
    } else {
      const spousePerson = {
        relation: state.res.relation || 45,
        agency: 76,
      };
      const resp = computeSubjectResponse(state, spousePerson, {
        alignment: (state.economyLedger?.holdings?.debt || 0) >= 12 ? -10 : 5,
        personBurden: state.genderContext?.careLoad?.level === 'heavy',
      });
      if (resp.decision === 'accept') {
        text = `今年与${rel.spouse.name}就「${topic}」摊开商议，两人意见合拍，顺当定下了家计与分工。`;
        state.res.relation = clamp(round1((state.res.relation || 0) + 2), 0, 100);
      } else if (resp.decision === 'conditional') {
        text = `今年与${rel.spouse.name}就「${topic}」反复拉锯，对方坚持先守住各自工钱与照料底线，最终各退半步重记家账。`;
      } else {
        rel.conflictCount = (rel.conflictCount || 0) + 1;
        text = `今年就「${topic}」与${rel.spouse.name}意见相左，对方直言不能由你单方面拍板，两人冷战数日后暂且搁置分歧。`;
        state.res.relation = clamp(round1((state.res.relation || 0) - 2), 0, 100);
      }
    }
    rel.lastInteraction = text;
    rel.lastInteractionYear = state.year;
    rel.history.push({ year: state.year, kind: 'dialogue', text });
    return text;
  }
  return null;
}

export function applyRelationshipEntry(C, state, mode) {
  const rel = state.lived.relationship;
  const profile = C.spouseProfiles?.[state.familyKey]?.[state.identity.gender] || {
    name: state.identity.gender === '男' ? '林素云' : '陈秉文',
    bornOffset: 0,
    occupation: '在当地商号或作坊谋生',
    values: '主张家用、照料与各自职业明明白白分清',
  };
  if (mode === 'single-by-choice' || mode === 'delayed') {
    rel.status = mode;
    rel.lastInteraction = mode === 'single-by-choice'
      ? '决定不勉强成婚，把重心留给自己的谋生、亲人与挚友往来。'
      : '暂缓婚事，先稳住眼下的生计与住处再作打算。';
    rel.lastInteractionYear = state.year;
    rel.history.push({ year: state.year, kind: mode, text: rel.lastInteraction });
    return;
  }
  rel.status = mode === 'partnered-separate-homes' ? 'partnered-separate-homes' : 'married';
  rel.startedYear = state.year;
  rel.spouse = {
    name: profile.name,
    born: state.identity.born + Number(profile.bornOffset || 0),
    occupation: profile.occupation,
    values: profile.values,
    status: 'alive',
  };
  rel.lastInteraction = `${state.year} 年与${profile.name}（${profile.occupation}）结为伴侣，两人谈清了家用与各自工作的边界。`;
  rel.lastInteractionYear = state.year;
  rel.history.push({ year: state.year, kind: rel.status, text: rel.lastInteraction });
  if (state.subjects?.spouse) {
    state.subjects.spouse.name = profile.name;
    state.subjects.spouse.occupation = profile.occupation;
    state.subjects.spouse.status = 'married-with-terms';
  }
}

export function applyRelationshipResolution(state, resolution) {
  const rel = state.lived.relationship;
  if (!rel || !rel.spouse) return;
  rel.conflictCount = (rel.conflictCount || 0) + 1;
  if (resolution === 'separate') {
    rel.status = 'separated';
    rel.lastInteraction = `${state.year} 年因家计与去留分歧难弥，与${rel.spouse.name}协议暂时分居，账目各自理清。`;
    if (state.subjects?.spouse) state.subjects.spouse.status = 'separated';
  } else if (resolution === 'divorce') {
    rel.status = 'divorced';
    rel.lastInteraction = `${state.year} 年与${rel.spouse.name}和平结束婚姻，彼此留有体面，各自另谋新生活。`;
    if (state.subjects?.spouse) state.subjects.spouse.status = 'separated';
  } else {
    rel.status = 'married';
    rel.lastInteraction = `${state.year} 年与${rel.spouse.name}摊开账本与照料分工重谈，总算寻回默契。`;
  }
  rel.lastInteractionYear = state.year;
  rel.history.push({ year: state.year, kind: resolution, text: rel.lastInteraction });
}

const REMARRIAGE_CANDIDATES = {
  男: [
    { name: '陈素芳', occupation: '在成衣铺与街坊间帮人裁补谋生', values: '通情达理，主张各自守好底钱与儿女体面' },
    { name: '沈秋芸', occupation: '小学教员兼写代书信', values: '性情温和却有主见，愿寻知冷知热之人搭伴' },
    { name: '梁玉珍', occupation: '经营街口熟食茶水小摊', values: '勤快利索，不图虚排场只求安稳过日子' },
    { name: '陆明秀', occupation: '医院药房与街道记账熟手', values: '看重彼此坦诚相待、有事商量着来' },
  ],
  女: [
    { name: '周敬之', occupation: '商号老账房兼代算税账', values: '性情沉稳，敬重伴侣独立营生与私房账目' },
    { name: '林志远', occupation: '中学教员兼报馆校对', values: '温和守礼，主张家务照料两人分担' },
    { name: '何永安', occupation: '机修铺老师傅', values: '手艺踏实、待人宽厚，不爱摆大男子架子' },
    { name: '徐文彬', occupation: '诊所药师与街坊文书', values: '心细体贴，盼晚景有人共品一盏热茶' },
  ],
};

// 丧偶/离异/独身者主动托媒或自由相识再婚结伴（保留过往婚姻记录与三态自主回应）
export function attemptRemarriage(C, state, introducer = null) {
  const rel = state.lived?.relationship;
  if (!rel) return { ok: false, message: '尚无婚姻状态记录。' };
  if (state.age < 24) return { ok: false, message: '年满 24 岁起方可托熟人说媒或自主再议婚事。' };
  if (['married', 'partnered-separate-homes', 'living-apart'].includes(rel.status)) {
    return { ok: false, message: '眼下已有在身伴侣，不必另议婚事。' };
  }

  const pool = REMARRIAGE_CANDIDATES[state.identity.gender] || REMARRIAGE_CANDIDATES['男'];
  const idx = stableIndex(`${state.seed}:remarry:${state.year}:${(rel.previousSpouses || []).length}`, pool.length);
  const cand = pool[idx];
  const matcher = introducer?.label || '热心街坊';
  const candidatePerson = {
    relation: Math.min(85, Number(state.res.relation || 35) + Number(introducer?.relation || 20) * 0.35),
    agency: 74,
  };
  const resp = computeSubjectResponse(state, candidatePerson, {
    alignment: (state.economyLedger?.holdings?.debt || 0) >= 14 ? -12 : 12,
  });

  if (resp.decision === 'refuse') {
    const msg = `${matcher}热心替你引见了${cand.name}（${cand.occupation}），茶馆聊过一晌，对方觉着各自家口与性情还差了点火候，礼貌拱手婉拒了。`;
    rel.lastInteraction = msg;
    rel.lastInteractionYear = state.year;
    rel.history.push({ year: state.year, kind: 'remarriage-refused', text: msg });
    addLog(state, `【说媒未成】${msg}`, 'info', 'relationship');
    return { ok: true, matched: false, message: msg };
  }

  if (rel.spouse) {
    if (!Array.isArray(rel.previousSpouses)) rel.previousSpouses = [];
    rel.previousSpouses.push(Object.assign({}, rel.spouse, { endedStatus: rel.status }));
  }

  const wasRemarry = rel.status === 'widowed' || rel.status === 'divorced' || (rel.previousSpouses || []).length > 0;
  rel.status = resp.decision === 'conditional' ? 'partnered-separate-homes' : 'married';
  rel.startedYear = state.year;
  rel.spouse = {
    name: cand.name,
    born: state.identity.born + (idx % 3) - 1,
    occupation: cand.occupation,
    values: cand.values,
    status: 'alive',
  };
  const msg = resp.decision === 'conditional'
    ? `经${matcher}牵线，你与${cand.name}（${cand.occupation}）相谈甚欢。两人约定各自保留原住处与旧账，往后彼此照应结伴同行。`
    : `经${matcher}牵线，你与${cand.name}（${cand.occupation}）心意相通，简单摆了桌清酒${wasRemarry ? '再续前缘、重新成家' : '正式结为连理'}。`;
  rel.lastInteraction = msg;
  rel.lastInteractionYear = state.year;
  rel.history.push({ year: state.year, kind: wasRemarry ? 'remarried' : 'married', text: msg });
  if (state.subjects?.spouse) {
    state.subjects.spouse.name = cand.name;
    state.subjects.spouse.occupation = cand.occupation;
    state.subjects.spouse.status = 'married-with-terms';
  }
  state.res.relation = clamp(round1((state.res.relation || 30) + 5), 0, 100);
  state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 3), 0, 100);
  addFact(state, {
    id: `remarry:${state.year}:${cand.name}`,
    kind: 'life',
    text: `${state.year} 年经${matcher}引荐，与${cand.name}（${cand.occupation}）${wasRemarry ? '再婚结伴共度余生' : '携手成家'}。`,
    source: 'relationship-lifecycle',
    ending: true,
  });
  addLog(state, `【良缘再续】${msg}`, 'good', 'relationship');
  return { ok: true, matched: true, message: msg };
}

export function resolvePost1949Relationship(state, option) {
  const rel = state.lived.relationship;
  if (!rel || !rel.spouse || rel.spouse.status === 'dead') return;
  if (rel.status === 'separated' || rel.status === 'divorced') return;
  const familyFirst = /family|home|together|reunite|household/i.test(`${option.id}:${option.label}`);
  if (state.post1949Choice === 'mainland' || familyFirst) {
    rel.status = 'married';
    rel.lastInteraction = `${state.year} 年安顿下来后，与${rel.spouse.name}在${state.post1949.place || '现居地'}重聚同住，共同应付新时期的日子。`;
  } else {
    rel.status = 'living-apart';
    rel.lastInteraction = `${state.year} 年你先赴${state.post1949.place || '异地'}立足，${rel.spouse.name}因原职与老亲暂留旧地，靠托信与汇款维系联系。`;
  }
  rel.lastInteractionYear = state.year;
  rel.history.push({ year: state.year, kind: 'post1949-rel', text: rel.lastInteraction });
}

// 18 家庭差异化子女成年路径（彻底修复旧版把后 15 家全写成“商号领薪”的 Bug！）
const FAMILY_CHILD_PATHS = {
  subeipoor: ['回乡种田兼做农闲修堤短工', '赴邻镇学木匠手艺自立门户', '进城棉纺厂做熟练挡车工'],
  subeiartisans: ['接下走村修农具的担子', '在县城集市盘下一间杂货固定摊', '考入地区师范做乡村小学教员'],
  jiangnansilkwater: ['在镇上茧行与丝厂做检验工', '读完高小进县城合作社记账', '随姑母学裁缝在市镇谋生'],
  jiangnanshen: ['考入大学攻读文史或理工', '在中学教书兼替报馆校稿', '学成医护在地方医院坐班'],
  shanghailabor: ['进沪西机器厂当学徒出师', '做纺织厂熟练验布与领班', '靠夜校识字考进电车公司票务'],
  shanghaigongshang: ['读完商科进洋行或实业部任事', '自立门户开办技术设计工作室', '南下香港参与航运与进出口商行'],
  northchinadroughtfarm: ['在铁路工段做常年养路与巡检工', '去县城集市做粮油行伙计', '留乡经营农作并学修水车'],
  tianjinclerks: ['考进天津邮务局做分拣职员', '在商街洋布行做账房文书', '学成精细成衣手艺带徒谋生'],
  northeastsettlers: ['守住邻屯熟地并兼做农机修配', '进林区或小站货场做理货工', '去省城读工科技术学校'],
  northeastrailworkers: ['进机务段当火车检修技工', '考入工矿夜校转做制图技术员', '调往南方厂矿做熟练钳工'],
  hankouport: ['在汉口码头货栈做理货领班', '靠攒下的钱开了一间河街早点铺', '学修机动驳船转做船机技工'],
  hankoucommerce: ['在江汉商行做采购与会计助理', '自立干货批发摊并拓展邻省货路', '考入财经专科学校做审计员'],
  guangdongqiaoxiang: ['在县城邮电与侨批馆做汇兑核算', '南下香港或新加坡商号打拼', '留乡办侨校任教并照料家宅'],
  guangdongcoastal: ['跑港澳客货轮船务管理', '在澳门或香港酒店旅业做前台主管', '合伙经营沿海小货转口贸易'],
  southwestwarworkers: ['留重庆进入机械制造厂做技术员', '读完护校在地方医院做病案护理', '考入高校攻读土木测绘'],
  sichuanmedicine: ['考入医专成为医院临床大夫', '继承老药铺手艺并拓展中药炮制', '在省城经营家常菜馆立业'],
  guanzhongirrigation: ['进入县水利站做渠务测绘员', '在关中粮站与运输队谋得稳当差事', '赴西安机械厂学徒成为技工'],
  xianartisans: ['在西安车站货务与机电铺自立', '经营客店账务并扩成小旅社', '考入西北工学院攻读机械'],
};

export function applyFamilyFuture(C, state, optionId) {
  if (optionId === 'no-children') {
    if (state.subjects?.children) state.subjects.children.status = 'no-children-by-choice';
    addFact(state, { id: 'family-future:none', kind: 'life', text: `${state.year} 年明确不作生育安排，把精力留给眼前生活与长久情谊。`, source: 'family-future' });
    return;
  }
  const names = C.childNames?.[state.familyKey] || [`${state.identity.name.slice(0, 1)}念安`, `${state.identity.name.slice(0, 1)}知远`];
  const childName = names[state.lived.children.length % names.length];
  const child = {
    name: childName,
    born: state.year,
    kind: optionId === 'support-younger' ? '晚辈亲属' : '子女',
    status: '幼年成长中',
    lastUpdate: `${state.year} 年开始照料${childName}，家里多了一份牵挂与开支。`,
    adultPath: null,
  };
  state.lived.children.push(child);
  if (state.subjects?.children) state.subjects.children.status = optionId === 'support-younger' ? 'supporting-younger-kin' : 'raising-child-together';
  addFact(state, { id: `family-future:${state.year}`, kind: 'life', text: `${state.year} 年迎来${child.kind}${childName}，家庭照料与教育账目随之重排。`, source: 'family-future' });
}

export function tickChildrenLifecycle(state) {
  const children = state.lived?.children || [];
  if (!children.length) return null;
  const notes = [];
  const pool = FAMILY_CHILD_PATHS[state.familyKey] || FAMILY_CHILD_PATHS.tianjinclerks;

  children.forEach((child, idx) => {
    const childAge = state.year - (child.born || state.year);
    if (childAge === 7 && child.status === '幼年成长中') {
      child.status = '入学识字';
      child.lastUpdate = `${child.name}满七岁入蒙学识字，书本与衣鞋又添一笔固定开销。`;
      notes.push(child.lastUpdate);
    } else if (childAge === 15 && child.status === '入学识字') {
      child.status = '少年学艺或深造';
      child.lastUpdate = `${child.name}十五岁开始分流，一边读书学手艺，一边有了自己的主意。`;
      notes.push(child.lastUpdate);
    } else if (childAge === 21 && !child.adultPath) {
      let chosenPath = pool[stableIndex(`${state.seed}:child:${idx}:${state.familyKey}`, pool.length)];
      if (state.post1949Choice === 'hong-kong') chosenPath = '在香港商号或制衣工场独立谋生';
      else if (state.post1949Choice === 'taiwan') chosenPath = '在台湾城镇公教或加工厂自立成家';
      else if (state.post1949Choice === 'macau') chosenPath = '在澳门旅业商贸中独当一面';
      else if (state.post1949Choice === 'southeast-asia' || state.post1949Choice === 'overseas') chosenPath = '在海外华埠与本地职场扎下脚跟';
      child.adultPath = chosenPath;
      child.status = `成年自立 · ${chosenPath}`;
      child.lastUpdate = `${child.name}成年后选择「${chosenPath}」，搬去自租住处，逢年过节常寄信问安。`;
      addFact(state, { id: `child-adult:${idx}`, kind: 'life', text: `${state.year} 年，${child.name}成年自立，走上「${chosenPath}」的道路。`, source: 'children-lifecycle', ending: true });
      notes.push(child.lastUpdate);
    } else if (state.age >= 58 && childAge >= 23 && child.adultPath && (state.year - (child.lastSupportYear || 0)) >= 4) {
      // 成年子女晚年真实反哺：寄赡养费、病榻照料回血、携孙辈探望
      child.lastSupportYear = state.year;
      const warmRelation = (state.res?.relation || 40) >= 45;
      const needCare = state.lived?.health?.current?.status === 'active' || (state.res?.health || 70) < 55;
      if (needCare) {
        state.res.health = clamp(round1((state.res.health || 50) + (warmRelation ? 5 : 3)), 0, 100);
        state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 2), 0, 100);
        child.lastUpdate = `闻知你身子抱恙，${child.name}特意向单位告假几日赶回身边煎药照料，替你把药费与杂事一并料理妥当。`;
        addLog(state, `【子辈照料】${child.lastUpdate}`, 'good', 'family');
      } else if (idx % 2 === 0 || (state.economyLedger?.holdings?.cash || 0) < 8) {
        const stipend = warmRelation ? 2.0 : 1.2;
        applyEconomyDelta(state, { cash: stipend });
        state.res.relation = clamp(round1((state.res.relation || 40) + 2), 0, 100);
        child.lastUpdate = `${child.name}从「${child.adultPath}」的工钱里省出一笔赡养贴补（现钞 +${stipend}）寄回家中，信里反复叮嘱天冷添衣、莫舍不得买肉吃。`;
        addLog(state, `【子辈贴补】${child.lastUpdate}`, 'good', 'family');
      } else {
        state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 3), 0, 100);
        state.res.relation = clamp(round1((state.res.relation || 40) + 3), 0, 100);
        child.lastUpdate = `年节时分，${child.name}提着点心布料携孙辈回乡探望，满院子顿时响起久违的孩童笑声。`;
        addLog(state, `【天伦探望】${child.lastUpdate}`, 'good', 'family');
      }
      notes.push(child.lastUpdate);
    }
  });
  return notes.join(' ') || null;
}

// 自主联系人引擎：每年最多推演 1 位活跃联系人（主动引荐跨领域机会、人生变迁、自然疏远与自然辞世）
export function tickAutonomousPeople(C, state) {
  const contacts = Object.values(state.contacts || {});
  if (!contacts.length) return null;

  const parentNames = Object.values(state.lived?.parents || {}).map((p) => p.name);
  let highlight = null;

  contacts.forEach((c) => {
    if (c.status === 'deceased' || parentNames.includes(c.label)) return;
    // 尚未达到结识年纪的成年同事/同学先不触发老去与动态；首次满龄时记一笔自然结识
    if (c.minAge != null && state.age < c.minAge) return;
    if (c.minAge != null && !c._metLogged && state.age >= c.minAge) {
      c._metLogged = true;
      c.lastInteractYear = state.year;
      c.lastUpdateYear = state.year;
      addLog(state, `【新结故交】年岁渐长，你在读书谋生间结识了${c.label}（${c.role}）。`, 'info', 'social');
    }
    // 自然辞世
    const born = c.born || (state.identity.born - 6);
    const deathAge = c.targetDeathAge || (70 + stableIndex(`${state.seed}:${c.id}:death`, 18));
    if (state.year - born >= deathAge) {
      c.status = 'deceased';
      c.lastUpdateYear = state.year;
      c.currentActivity = `于 ${state.year} 年辞世`;
      if ((c.relation || 0) >= 40 && !highlight) {
        highlight = `闻讯故交${c.label}（${c.role}）今年辞世，往日共事的光景历历在目。`;
        addLog(state, `【故交凋零】${highlight}`, 'bad', 'social');
      }
      return;
    }

    // 超过 5 年未往来的非同住联系人关系缓慢回落
    const gap = state.year - (c.lastInteractYear || c.lastUpdateYear || state.year);
    if (gap >= 5 && c.status !== 'family' && state.year % 2 === 0 && (c.relation || 0) > 18) {
      c.relation = Math.max(15, round1((c.relation || 0) - 2));
    }
  });

  // 每年挑 1 名在世且过冷却期的非父母联系人触发真实自主动态（优先推进已到年份/年龄窗口的个人命运节点 lifeBeats）
  const findReadyBeat = (c) => {
    const npcAge = state.year - (c.born || state.identity.born);
    return (c.lifeBeats || []).find((b) => {
      if (!b || b._fired) return false;
      if (b.minAge != null && npcAge < b.minAge) return false;
      if (b.minYear != null && state.year < b.minYear) return false;
      if (b.maxYear != null && state.year > b.maxYear) return false;
      if (b.onlyGender && b.onlyGender !== state.identity?.gender) return false;
      return true;
    }) || null;
  };

  const candidates = contacts.filter((c) => isContactMet(state, c) && !parentNames.includes(c.label) && state.year >= (c.proactiveCooldownYear || 0));
  if (candidates.length && !highlight) {
    const beatReady = candidates.filter((c) => Boolean(findReadyBeat(c)));
    const pool = (beatReady.length && random(state) < 0.78) ? beatReady : candidates;
    const picked = pool[stableIndex(`${state.seed}:npc:${state.year}`, pool.length)];
    picked.proactiveCooldownYear = state.year + (beatReady.includes(picked) ? 3 : 4);
    picked.lastUpdateYear = state.year;

    const beat = findReadyBeat(picked);

    // 1. 触发该联系人独立的人生节点（更新职业/近况/去向并记入对方生平）
    if (beat) {
      beat._fired = true;
      picked.currentActivity = beat.text;
      if (beat.roleUpdate) picked.role = beat.roleUpdate;
      if (beat.agendaUpdate) picked.agenda = beat.agendaUpdate;
      if (beat.locationUpdate) picked.location = beat.locationUpdate;
      if (beat.relationDelta) picked.relation = clamp(round1((picked.relation || 25) + Number(beat.relationDelta)), 0, 100);
      picked.lastWords = beat.quote || '“各自保重，有空常通个信。”';
      if (!Array.isArray(picked.history)) picked.history = [];
      picked.history.push({ year: state.year, text: beat.text });
      if (picked.history.length > 12) picked.history.shift();
      highlight = `${picked.label}近况：${beat.text}`;
      if (beat.fact) {
        addFact(state, {
          id: `npc-beat:${picked.id}:${state.year}`,
          kind: 'social',
          text: beat.fact,
          source: 'npc-lifebeat',
          ending: Boolean(beat.endingFact),
        });
      }
      addLog(state, `【故人命运·${picked.label}】${beat.text}`, 'info', 'social');
    } else if (picked.canIntroduceTransition && (picked.relation || 0) >= 42 && state.age >= 18 && state.year <= 1948) {
      // 2. 信任足够时，主动引荐跨领域试工机会！
      const res = submitCareerApplication(C, state, picked.canIntroduceTransition);
      if (res.ok) {
        picked.lastWords = `“我替你打听了个实在去处，去不去试做由你自己拿主意。”`;
        highlight = `${picked.label}主动递来门路，引荐你申请「${res.application.title}」。`;
      }
    } else {
      // 3. 结合时代与对方议程的自然动态（杜绝千人一面固定台词）
      const tones = [
        `${picked.label}（${picked.role}）今年忙着「${picked.agenda || '安顿自家生计'}」，抽空托人捎话问你近来可好。`,
        `街面碰见${picked.label}，对方聊起近来行情与家里开销，仍守着「${picked.boundary || '公私分明'}」的脾性。`,
        `${picked.label}换了班次，抽闲送来几句地方口风，顺道嘱咐你这年头别把现钱全压在一处。`,
      ];
      highlight = tones[stableIndex(`${state.seed}:${picked.id}:${state.year}`, tones.length)];
      picked.currentActivity = picked.agenda || picked.role;
      picked.lastWords = state.year >= 1937 && state.year <= 1949
        ? '“世道乱得很，先把口粮和家人的去处稳住再说。”'
        : '“各自都有一摊难处，能搭把手的时候再相帮。”';
    }
  }

  if (highlight) {
    state.lived.social.lastUpdate = highlight;
    state.lived.social.history.push({ year: state.year, text: highlight });
    if (state.lived.social.history.length > 80) state.lived.social.history.shift();
  }
  return highlight;
}
