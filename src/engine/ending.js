// 死亡发生与确认、7 章个人传记 + 8 张具体生活画像与跨局「民国众生图鉴」提取
import { addFact, addLog } from './utils.js';
import { routeLabelFor, ensureEmployment } from './career.js';
import { ensureEconomicLife, RESIDENCE_TIERS, ENTERPRISE_STRATEGIES } from './economy.js';
import { ensurePublicLife } from './public-life.js';

export function deathCause(state) {
  const lastCondition = state.lived?.health?.lastEpisode?.condition;
  if (state.res.health <= 0 && state.routeDomainKey === 'D37') return '早年战伤与积劳';
  if (state.res.health <= 0 && (state.routeDomainKey === 'D40' || state.post1949Choice === 'in-motion')) return '长年奔波劳损与疾病';
  if (state.res.health <= 0) return lastCondition ? `${lastCondition}与长期体衰` : '积劳成疾与身体耗损';
  if (state.age >= 84) return lastCondition ? `高龄自然衰老，晚年伴有${lastCondition}` : '高龄后的自然衰老';
  return lastCondition ? `${lastCondition}反复发作后的体衰` : '疾病与体衰';
}

export function deathPlace(C, state) {
  if (state.post1949?.place) return state.post1949.place;
  const postPath = C.post1949Paths?.[state.post1949Choice];
  return postPath ? postPath.place : state.identity.place;
}

const SCALE_TIER_NAMES = {
  B0: '个体谋生', B1: '小摊作坊', B2: '街面小铺', B3: '商号工坊', B4: '中型厂号', B5: '大型实业', B6: '特许财团',
};

function domainNameFor(C, key) {
  return C.designRegistry?.domains?.[key]?.name || '基础生计';
}

export function buildLifePortrait(C, state) {
  const lived = state.lived || {};
  const career = lived.career || {};
  const econ = ensureEconomicLife(state);
  const operatingOrPast = econ.enterprises.map((e) => {
    const stratLabel = ENTERPRISE_STRATEGIES[e.strategy]?.label;
    return `${e.name}（${SCALE_TIER_NAMES[e.scaleTier] || '街面小铺'}${stratLabel ? `·${stratLabel}` : ''}，${e.closedYear ? `${e.openedYear}–${e.closedYear}` : `${e.openedYear} 年起`}）`;
  });
  const domainChain = (state.domainHistory || []).map((d) => `${domainNameFor(C, d.domainKey)}（${d.startYear}${d.endYear ? `–${d.endYear}` : '起'}）`).join(' → ');

  const careerText = career.role
    ? `一生历经行当：${domainChain || domainNameFor(C, state.routeDomainKey)}；曾于${career.workplace}担任${career.role}（累计记录 ${career.history?.length || 0} 年工作现场）${career.retiredYear ? `，于 ${career.retiredYear} 年办理晚年交接` : ''}。${operatingOrPast.length ? `涉足经营：${operatingOrPast.join('；')}。` : ''}`
    : '早年即遇变故，未及形成长久成年职业。';

  const parents = Object.values(lived.parents || {});
  const parentsText = parents.length
    ? parents.map((p) => `${p.name}（${p.occupation}）${p.deathYear ? `于 ${p.deathYear} 年辞世${p.confirmationYear && p.confirmationYear !== p.deathYear ? `，${p.confirmationYear} 年始得确信` : ''}` : '仍在世'}，生前常说：${p.lastWords || '各自顾好日子'}`).join('；') + '。'
    : '父母生平记录不详。';

  const rel = lived.relationship || {};
  const relText = rel.spouse
    ? `与${rel.spouse.name}（${rel.spouse.occupation}）结伴，历经 ${rel.conflictCount || 0} 次重大分歧协商，最终状态为「${C.relationshipStatusLabels?.[rel.status] || rel.status}」。${rel.lastInteraction || ''}`
    : `亲密关系保持「${C.relationshipStatusLabels?.[rel.status] || '未婚独身'}」，以亲友与邻里互助陪伴晚年。`;

  const children = lived.children || [];
  const childrenText = children.length
    ? children.map((c) => {
        const gc = (c.grandchildren || []).length ? `，并添孙辈${c.grandchildren.map((g) => g.name).join('、')}` : '';
        return `${c.name}（${c.status}${c.spouseName ? `，与${c.spouseName}成家` : ''}${gc}）`;
      }).join('；') + '。'
    : '此生未养育子女，财产与照料悉依自身与亲友安排。';

  const contacts = Object.values(state.contacts || {});
  const beatHighlights = contacts
    .filter((c) => Array.isArray(c.history) && c.history.length > 0)
    .slice(0, 3)
    .map((c) => `${c.label}（${c.history[c.history.length - 1].year} 年：${c.history[c.history.length - 1].text}）`);
  const friendsText = contacts.length
    ? `一生共结识 ${contacts.length} 名具名往来者，其中包括${contacts.slice(0, 8).map((c) => `${c.label}（${c.role}）`).join('、')}等，各有自己的家计与归宿。${beatHighlights.length ? `故人浮沉犹在眼前：${beatHighlights.join('；')}。` : ''}`
    : '往来人物稀少。';

  const episodes = (lived.health?.history || []).filter((e) => e.type === 'episode' || (e.condition && e.type !== 'treatment'));
  const chronics = state.bodyLife?.chronicConditions || [];
  const healthText = `生平共记 ${episodes.length} 次明确病痛发作、${lived.health?.treatedCount || 0} 次延医诊治${chronics.length ? `，遗留旧疾包括${chronics.join('、')}` : ''}。`;

  const pub = ensurePublicLife(C, state);
  const publicText = pub.status === 'unaffiliated'
    ? '一生未加入公共社团，专心顾守家计与本职。'
    : `公共经历落脚于「${pub.organizationName}」，实际承担：${pub.publicRole}；最后动态：${pub.lastUpdate}`;

  const innerText = lived.inner?.current || '临终心事未及留字。';

  return {
    career: careerText,
    parents: parentsText,
    relationship: relText,
    children: childrenText,
    friends: friendsText,
    health: healthText,
    publicLife: publicText,
    inner: innerText,
  };
}

export function buildLifeChapters(C, state) {
  const portrait = buildLifePortrait(C, state);
  const postPath = C.post1949Paths?.[state.post1949Choice];
  const emp = ensureEmployment(state);
  const death = state.life || {};
  const completedProjects = (state.projects || []).filter((p) => p.status === 'completed').map((p) => `「${p.title}」`);
  const achievedMs = (state.achievedMilestones || []).map((m) => `《${m.title}》`);
  const crisisWarFacts = (state.facts || [])
    .filter((f) => String(f.id || '').startsWith('crisis-done:') || (Number(f.year || 0) >= 1931 && Number(f.year || 0) <= 1949 && (f.kind === 'era' || f.kind === 'economy' || /抗战|战争|空袭|金圆券|通胀|溃堤|撤|逃难|沦陷|日军|船票/.test(f.text))))
    .slice(0, 4)
    .map((f) => f.text);
  const miracleFacts = (state.facts || []).filter((f) => String(f.source || '').startsWith('mir-'));
  const storyArcFacts = (state.facts || []).filter((f) => f.kind === 'story-arc');
  const payoffFacts = (state.facts || []).filter((f) => f.source === 'delayed-payoff');
  const miracleAndPayoffFacts = [...miracleFacts, ...storyArcFacts.slice(-2), ...payoffFacts]
    .slice(0, 4)
    .map((f) => `${f.year} 年，${f.text}`);
  const arcProgList = Object.values(state.storyArcs?.progress || {}).filter((p) => (p.recaps || []).length > 0);
  const arcSummarySentence = arcProgList.length
    ? `半生羁绊剧目：${arcProgList.map((p) => `《${p.title}》（${p.completed ? '四幕落幕' : `行至第 ${p.actIndex} 幕`}：${p.recaps[p.recaps.length - 1]}）`).join('；')}。`
    : '';
  const postwarExtra = state.facts
    .filter((f) => f.source === 'postwar-settlement' || f.source === 'career-transition')
    .slice(0, 2)
    .map((f) => f.text)
    .join(' ');

  const passionNames = {
    write: '灯下诗文投稿',
    paint: '研墨书画木刻',
    opera: '戏园票友吊嗓',
    music: '丝竹琴韵自娱',
    martial: '清晨习武强身',
    lang: '研习外文书信',
    cooking: '烹茗好菜宴客',
    'craft-photo': '摄影暗房精工',
    salon: '读书演剧雅集',
  };
  const topPassions = Object.entries(state.passionCounts || {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => passionNames[k] || k);
  const passionSentence = topPassions.length ? `平生闲趣雅好：偏爱${topPassions.join('、')}，在柴米风浪之外留住了一份自我天地。` : '';
  const resName = (state.residenceTier || 0) >= 1 ? RESIDENCE_TIERS[state.residenceTier]?.name : '';
  const heirloomNames = (state.heirlooms || []).map((x) => `「${x.name}」`);
  const livingSentence = [
    resName ? `生前安居于「${resName}」` : '',
    heirloomNames.length ? `家中珍藏传家雅物：${heirloomNames.slice(0, 4).join('、')}` : '',
  ].filter(Boolean).join('，');
  const livingTail = livingSentence ? `${livingSentence}。` : '';

  const seniorSentence = [
    state.seniorMemoirCount ? `晚年灯下整理平生口述回忆录 ${state.seniorMemoirCount} 册留传后人` : '',
    state.seniorCharityCount ? `捐资修桥助学与街坊义诊 ${state.seniorCharityCount} 次` : '',
    state.estatePlanDone ? '生前亦从容理清田宅存折与身后托付' : '',
  ].filter(Boolean).join('，');
  const seniorTail = seniorSentence ? `${seniorSentence}。` : '';

  const historyEntries = state.historyParticipation?.entries || [];
  const legendTitles = state.legendTitles || [];
  const milRank = state.historyParticipation?.militaryRank;
  const creations = state.creations || [];
  const historyLegendParts = [];
  if (legendTitles.length) historyLegendParts.push(`一生青史留名，获世人敬颂为「${legendTitles.join('」「')}」`);
  if (milRank) historyLegendParts.push(`曾身披戎装或投身救亡，履历记有「${milRank}」`);
  if (historyEntries.length) {
    historyLegendParts.push(`亲身参与并回应了 ${historyEntries.length} 场时代大潮（包括${historyEntries.slice(0, 4).map((e) => `${e.year} 年${e.eraTag}`).join('、')}${historyEntries.length > 4 ? '等' : ''}）`);
  }
  if (creations.length) {
    const topWorks = creations
      .slice()
      .sort((a, b) => (b.royalty || 0) - (a.royalty || 0))
      .slice(0, 3)
      .map((w) => `《${w.title}》（${w.qualityLabel}）`);
    historyLegendParts.push(`亲手创作留世成果 ${creations.length} 部，代表作有${topWorks.join('、')}`);
  }
  const historyLegendTail = historyLegendParts.length ? `${historyLegendParts.join('；')}。` : '';

  return [
    {
      key: 'birth-family',
      title: '一、出生与成长',
      text: `${state.identity.name}生于 ${state.identity.born} 年，长在${state.identity.place}的${state.identity.familyName}。${portrait.parents}`,
    },
    {
      key: 'livelihood',
      title: '二、成年谋生与跨行履历',
      text: `${portrait.career}${completedProjects.length ? `半生曾立志并落成企划：${completedProjects.join('、')}。` : ''}${achievedMs.length ? `平生陆续达成的阶段志向包括：${achievedMs.slice(0, 6).join('、')}${achievedMs.length > 6 ? `等共 ${achievedMs.length} 项` : ''}。` : ''}`,
    },
    {
      key: 'war',
      title: '三、战乱与通胀岁月',
      text: crisisWarFacts.join(' ') || '抗战与战后通胀起落间，靠守住家计和熟人帮衬熬了过来。',
    },
    {
      key: 'postwar',
      title: '四、战后重接与公共边界',
      text: postwarExtra ? `${portrait.publicLife} ${postwarExtra}` : portrait.publicLife,
    },
    {
      key: 'post1949',
      title: '五、1949 与后半生',
      text: postPath
        ? `1949 年后走向「${postPath.name}」，落脚于${state.post1949.place || postPath.place}。${emp.role ? `在当地曾于${emp.workplace}担任${emp.role}。` : ''}${portrait.relationship}`
        : '未能活过 1949 年分水岭，一生停留在民国岁月里。',
    },
    {
      key: 'late-life',
      title: '六、中晚年、青史丰碑与半生奇遇',
      text: `${([state.post1949?.livelihoodLater, state.post1949?.correspondence, state.post1949?.care, state.post1949?.legacy].filter(Boolean).join('；') || '晚年放慢脚步，整理旧信与余生照料').replace(/[。；]$/, '')}。${historyLegendTail}${livingTail}${seniorTail}${passionSentence}${arcSummarySentence}${miracleAndPayoffFacts.length ? `平生难忘奇遇与因果回响：${miracleAndPayoffFacts.join(' ')} ` : ''}${portrait.children}${portrait.health}`,
    },
    {
      key: 'death',
      title: '七、辞世与确认',
      text: death.deathOccurredYear
        ? `${death.deathOccurredYear} 年，${state.identity.name}在${death.deathPlace}因${death.cause}辞世，享年 ${death.deathOccurredYear - state.identity.born} 岁。${death.deathConfirmedYear === death.deathOccurredYear ? '当年由身边亲友确认身后事。' : `直至 ${death.deathConfirmedYear} 年始经转信交叉确认。`}`
        : '此生仍在继续。',
    },
  ];
}

export function buildEndingFacts(C, state) {
  const death = state.life || {};
  const portrait = buildLifePortrait(C, state);
  const facts = [];
  if (death.deathOccurredYear) {
    facts.push(`${state.identity.name}生于 ${state.identity.born} 年，卒于 ${death.deathOccurredYear} 年，享年 ${death.deathOccurredYear - state.identity.born} 岁。`);
    facts.push(`辞世地点为${death.deathPlace}，原因为${death.cause}，于 ${death.deathConfirmedYear} 年完成确认。`);
  }
  facts.push(`出身${state.identity.familyName}（${state.identity.place}），共经历 ${state.annualNarratives.length} 个推进年份。`);
  facts.push(`具体工作与经营：${portrait.career}`);
  if (state.post1949Choice && C.post1949Paths?.[state.post1949Choice]) {
    facts.push(`1949 年后去向：${C.post1949Paths[state.post1949Choice].name}（${state.post1949.place || C.post1949Paths[state.post1949Choice].place}）。`);
  }
  const h = state.economyLedger?.holdings;
  if (h) {
    facts.push(`临终家计账面：现钞 ${h.cash}、存粮 ${h.grain}、硬通货 ${h.goldOrFx}、工具房产 ${Math.round((h.toolsAndStock + h.property) * 10) / 10}、未清旧债 ${h.debt}。`);
  }
  facts.push(`父母生平：${portrait.parents}`);
  facts.push(`伴侣与亲密关系：${portrait.relationship}`);
  facts.push(`子辈与晚辈：${portrait.children}`);
  facts.push(`往来故交：${portrait.friends}`);
  facts.push(`身体与旧疾：${portrait.health}`);
  facts.push(`公共生活：${portrait.publicLife}`);
  const arcProgList = Object.values(state.storyArcs?.progress || {}).filter((p) => (p.recaps || []).length > 0);
  if (arcProgList.length) {
    facts.push(`亲历长线羁绊剧目（${arcProgList.length} 部）：${arcProgList.map((p) => `《${p.title}》${p.completed ? '（完结）' : ''}·${p.recaps[p.recaps.length - 1]}`).join('；')}`);
  }
  if ((state.legendTitles || []).length) {
    facts.push(`青史传世封号：${state.legendTitles.map((t) => `「${t}」`).join('、')}。`);
  }
  if ((state.historyParticipation?.entries || []).length) {
    facts.push(`亲身参与历史浪潮（${state.historyParticipation.entries.length} 次）：${state.historyParticipation.entries.slice(0, 5).map((e) => `${e.year} 年${e.eraTag}（${e.badge}）`).join('；')}。`);
  }
  if ((state.creations || []).length) {
    facts.push(`个人代表名作与建树（${state.creations.length} 部）：${state.creations.slice(0, 4).map((w) => `《${w.title}》[${w.qualityLabel}]`).join('、')}。`);
  }
  const notableMiracles = [
    ...(state.facts || []).filter((f) => String(f.source || '').startsWith('mir-')),
    ...(state.facts || []).filter((f) => f.source === 'delayed-payoff'),
  ];
  if (notableMiracles.length) {
    facts.push(`平生奇遇与跨年回响（${notableMiracles.length} 桩）：${notableMiracles.slice(0, 4).map((f) => `${f.year} 年·${f.text}`).join(' ')}`);
  }
  facts.push(`时代知情记录：亲历并明悉来由的时代节点 ${state.knownEvents.length} 项，先承其冲击而当时未明来由者 ${state.unknownImpacts.length} 项。`);
  facts.push(`最后心事：${portrait.inner}`);
  return facts;
}

export function finalizeDeath(C, state) {
  const life = state.life;
  life.status = 'dead';
  life.deathOccurredYear = state.year;
  life.deathPlace = deathPlace(C, state);
  life.cause = deathCause(state);
  const delayed = state.post1949Choice === 'in-motion' || state.post1949Choice === 'unsettled';
  life.deathConfirmedYear = state.year + (delayed ? 1 : 0);

  addFact(state, {
    id: 'protagonist-death-occurred',
    year: life.deathOccurredYear,
    kind: 'death',
    text: `${state.identity.name}在${life.deathPlace}因${life.cause}去世。`,
    source: 'life-state',
    ending: true,
  });
  addFact(state, {
    id: 'protagonist-death-confirmed',
    year: life.deathConfirmedYear,
    kind: 'death',
    text: delayed ? '辞世消息于次年经旧址与熟人交叉确认。' : '当年由身边人确认并料理身后事。',
    source: 'life-state',
    ending: true,
  });
  addLog(state, '这一生行至终点：辞世并完成事实确认。', 'bad', 'death');
  state.chapter = 'death';
  state.over = true;
  state.endYear = life.deathOccurredYear;
  state.endingFacts = buildEndingFacts(C, state);
  state.endingNarrative = buildEndingNarrative(C, state);
}

export function buildEndingNarrative(C, state) {
  const chapters = buildLifeChapters(C, state);
  return `${state.identity.name}的一生（${state.identity.born}—${state.life?.deathOccurredYear || '仍在继续'}）\n\n`
    + chapters.map((c) => `${c.title}\n${c.text}`).join('\n\n');
}

// 跨局无排名「民国众生图鉴」记录摘要
export function buildAtlasRecord(C, state) {
  return {
    id: `${state.identity.id}:${state.seed}:${state.endYear || state.year}`,
    name: state.identity.name,
    gender: state.identity.gender,
    familyKey: state.canonicalFamilyKey || state.familyKey,
    familyName: state.identity.familyName,
    born: state.identity.born,
    endYear: state.endYear || state.year,
    ageAtDeath: (state.endYear || state.year) - state.identity.born,
    domainsVisited: [...new Set((state.domainHistory || []).map((d) => d.domainKey).filter(Boolean))],
    post1949Choice: state.post1949Choice || null,
    deathPlace: state.life?.deathPlace || state.identity.place,
    cause: state.life?.cause || '',
    eraIdsSeen: (state.eraHistory || []).map((e) => e.id),
    completedProjects: (state.projects || []).filter((p) => p.status === 'completed').map((p) => p.title),
  };
}
