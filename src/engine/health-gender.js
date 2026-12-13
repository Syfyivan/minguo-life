// 8 维动态性别处境（genderContext）、身体生活（bodyLife）、写实分级疾病与战时缺药、年龄曲线与写实死亡窗口
import { clamp, round1, random, stableIndex, addFact, addLog, isContactMet } from './utils.js';
import { ensureEconomyLedger, applyEconomyDelta } from './economy.js';

export function buildGenderContext(C, state) {
  const isFemale = state.identity.gender === '女';
  const year = state.year;
  const dest = state.post1949Choice || 'mainland';
  const married = state.lived?.relationship?.status === 'married';
  const isUrban = ['shanghailabor', 'shanghaigongshang', 'tianjinclerks', 'hankouport', 'hankoucommerce', 'southwestwarworkers', 'xianartisans'].includes(state.familyKey);
  const rich = ['shanghaigongshang', 'jiangnanshen', 'hankoucommerce', 'guangdongcoastal', 'sichuanmedicine'].includes(state.familyKey);

  const educationAccess = isFemale
    ? (year < 1920 && !isUrban && !rich
      ? { level: 'restricted', reason: '乡间女学稀少且家计吃紧，女孩入学常须与长辈反复争取。', changedYear: year, sourceTag: 'SRC-GENDER-EDU' }
      : year < 1950
        ? { level: 'conditional', reason: '女校与男女同校已陆续开放，但学费、单身住宿与家门期待仍构成阻力。', changedYear: year, sourceTag: 'SRC-D19-NJU-WOMEN' }
        : { level: 'open', reason: '1950 年后各地女子就学门槛进一步放宽，仍受家计与实际地域条件约束。', changedYear: year, sourceTag: 'SRC-POST49-EDU' })
    : (rich || isUrban
      ? { level: 'open', reason: '城镇与书香/商号家庭优先提供识字与学徒入口，但也伴随养家或接班期待。', changedYear: year, sourceTag: 'SRC-GENDER-EDU' }
      : { level: 'conditional', reason: '虽无性别入学禁忌，但农忙劳力与学费缺口随时可能打断学业。', changedYear: year, sourceTag: 'SRC-GENDER-EDU' });

  const workAccess = isFemale
    ? (year < 1950
      ? { level: 'segmented', reason: '工种与薪级存在明显性别隔离，部分重体力与掌柜席位门槛苛刻，但纺纱、护理、教育与文书有独立入口。', changedYear: year, sourceTag: 'SRC-F05-SHANGHAI-SOCIETY' }
      : dest === 'hong-kong'
        ? { level: 'expanding', reason: '战后香港纺织、制衣与商号吸纳大量女工与女职员，但同工不同酬仍常见。', changedYear: year, sourceTag: 'SRC-HK-INDUSTRY' }
        : { level: 'expanding', reason: '新时期女性公开就业范围扩大，晋升与家务分工仍须逐件争取。', changedYear: year, sourceTag: 'SRC-POST49-WORK' })
    : { level: 'broad-with-duty', reason: '多数行业对男性开放，但无产者仍受籍贯、保人、工伤与兵役暴露挤压。', changedYear: year, sourceTag: 'SRC-GENDER-WORK' };

  const propertyControl = isFemale
    ? (year < 1931
      ? { level: 'contested', reason: '家族田产与商号契约习惯挂在男丁名下，女性须靠独立工薪与书面私账守住财产权。', changedYear: year, sourceTag: 'SRC-LONGQUAN-LAW' }
      : year >= 1950 && dest === 'mainland'
        ? { level: 'statutory-transition', reason: '《婚姻法》确立男女平等财产权，但乡间与家门习惯仍在逐步磨合。', changedYear: year, sourceTag: 'SRC-MARRIAGE-1950' }
        : { level: 'conditional', reason: '法律文本渐认女性继承与契约权，实际签字与处分仍要看雇主、商号与婚家执行。', changedYear: year, sourceTag: 'SRC-LONGQUAN-LAW' })
    : { level: 'customary', reason: '社会习惯常将家产与债责一并记在男丁名下，既带支配权也带连带偿债压力。', changedYear: year, sourceTag: 'SRC-LONGQUAN-LAW' };

  const marriagePressure = (state.age >= 16 && state.age <= 32 && !married)
    ? (isFemale
      ? { level: 'high', reason: '亲族与街坊频频议论婚龄，守住独身或延婚需要独立收入与住处支撑。', changedYear: year, sourceTag: 'SRC-MARRIAGE-CUSTOM' }
      : { level: 'medium', reason: '长辈催促成家立户，聘礼、房租与赡养责任同时压在肩上。', changedYear: year, sourceTag: 'SRC-MARRIAGE-CUSTOM' })
    : { level: 'low', reason: married ? '已形成稳定家庭或伴侣边界，日常重心转向共同谋生与分账。' : '年岁已过催婚高峰，亲族议论渐少。', changedYear: year, sourceTag: 'SRC-MARRIAGE-CUSTOM' };

  const mobilityConstraint = isFemale && year < 1950
    ? { level: 'guarded', reason: '单身夜行、跨省远行与孤身租房常招致盘问与闲言，结伴或持有可靠介绍信尤为重要。', changedYear: year, sourceTag: 'SRC-MOBILITY' }
    : (year >= 1937 && year <= 1949)
      ? { level: 'wartime', reason: '战乱关卡、路条与盘查遍布水陆交通，任何远行都要冒失散与盘缠耗尽之险。', changedYear: year, sourceTag: 'SRC-WAR-1937' }
      : { level: 'normal', reason: '出行主要受路费、证件与当地户籍/居留手续约束。', changedYear: year, sourceTag: 'SRC-MOBILITY' };

  const militaryExposure = (!isFemale && state.age >= 18 && state.age <= 42 && year >= 1933 && year <= 1949)
    ? { level: 'high', reason: '1933 年兵役法施行后，适龄男子面临征募与战时抓丁风险。', changedYear: year, sourceTag: 'SRC-CONSCRIPTION-1933' }
    : (isFemale && year >= 1937 && year <= 1945)
      ? { level: 'support-only', reason: '法定兵役不征女子，但可自愿投身战地护理、运输登记与后方救济支援。', changedYear: year, sourceTag: 'SRC-CONSCRIPTION-1933' }
      : { level: 'low', reason: '当前年龄或年代无直接法定兵役压力。', changedYear: year, sourceTag: 'SRC-CONSCRIPTION-1933' };

  const parentsAlive = Object.values(state.lived?.parents || {}).filter((p) => !p.deathYear).length;
  const youngChildren = (state.lived?.children || []).filter((c) => year - (c.born || year) < 14).length;
  const careLoad = (parentsAlive > 0 || youngChildren > 0)
    ? { level: isFemale && year < 1955 ? 'heavy' : 'moderate', reason: `家中仍有老亲或幼童待照看${isFemale ? '，习俗常默认由女眷搭把手，须主动谈清轮班分工' : '，工时与陪诊之间需留出余地'}。`, changedYear: year, sourceTag: 'SRC-CARE-LOAD' }
    : { level: 'light', reason: '眼前照料负担较轻，可以把更多精神投向谋生或企划。', changedYear: year, sourceTag: 'SRC-CARE-LOAD' };

  const legalPracticeGap = (year >= 1950 && dest === 'hong-kong' && year < 1971)
    ? { level: 'wide', reason: '香港在 1971 年婚姻改革前仍并行旧式婚俗与成文法，家庭权益常须逐案交涉。', changedYear: year, sourceTag: 'SRC-HK-MARRIAGE-1971' }
    : (year >= 1950 && dest === 'mainland' && year <= 1955)
      ? { level: 'narrowing', reason: '新法颁布与地方落实之间存在数年磨合期，登记与家庭协商缺一不可。', changedYear: year, sourceTag: 'SRC-MARRIAGE-1950' }
      : { level: 'moderate', reason: '纸面法令、地方执行与东家/家门惯例之间仍留有缝隙。', changedYear: year, sourceTag: 'SRC-LONGQUAN-LAW' };

  const next = {
    recordedGender: state.identity.gender,
    educationAccess,
    workAccess,
    propertyControl,
    marriagePressure,
    mobilityConstraint,
    militaryExposure,
    careLoad,
    legalPracticeGap,
    history: state.genderContext?.history || [],
  };

  if (state.year === state.identity.born || state.year === 1933 || state.year === 1950 || state.year === 1971) {
    if (!next.history.some((entry) => entry.year === state.year)) {
      next.history.push({
        year: state.year,
        place: state.post1949?.place || state.identity.place,
        workLevel: workAccess.level,
        legalGap: legalPracticeGap.level,
        note: propertyControl.reason,
      });
    }
  }
  state.genderContext = next;
  return next;
}

export function ensureBodyLife(state) {
  const isFemale = state.identity.gender === '女';
  state.bodyLife = Object.assign({
    recordedGender: state.identity.gender,
    reproductiveProfile: isFemale ? 'pregnancy-capable' : 'not-pregnancy-capable',
    reproductiveState: 'none',
    injuries: [],
    chronicConditions: [],
    reproductiveHistory: [],
    bodilyAutonomyHistory: [],
  }, state.bodyLife || {});
  return state.bodyLife;
}

const ILLNESS_POOL = {
  rural: [
    { name: '秋后寒热久咳', severity: 'moderate', workImpact: '下田喘促，挑担使不上力', cost: 1.4 },
    { name: '汛后肠胃泄泻', severity: 'acute', workImpact: '连日卧床乏力，需人照看煎药', cost: 1.6 },
    { name: '常年劳损腰腿痛', severity: 'chronic', workImpact: '阴雨天关节酸胀，重活需减量', cost: 1.2 },
    { name: '冬夜风寒发热', severity: 'acute', workImpact: '高热数日，须停工休养', cost: 1.5 },
  ],
  urban: [
    { name: '车间棉尘喘咳', severity: 'chronic', workImpact: '夜班后胸闷气短，难以连轴加班', cost: 1.8 },
    { name: '伏案目痛与偏头痛', severity: 'moderate', workImpact: '核账抄写易花眼，工时被迫缩短', cost: 1.4 },
    { name: '湿热时令高热', severity: 'acute', workImpact: '突发高热卧床，须告假诊治', cost: 2.0 },
    { name: '积劳胃痛失眠', severity: 'chronic', workImpact: '饮食难安，精神恢复变慢', cost: 1.5 },
  ],
  wartime: [
    { name: '行路冻伤与溃疮', severity: 'acute', workImpact: '行走受阻，须换药包扎', cost: 1.8 },
    { name: '劳顿吐血与肺弱', severity: 'severe', workImpact: '体魄大损，急需诊治与长期静养', cost: 2.8 },
    { name: '惊悸失眠与耳鸣', severity: 'moderate', workImpact: '警报或巨响后心神难定', cost: 1.4 },
  ],
};

export function pickIllnessForState(state) {
  const urban = ['shanghailabor', 'shanghaigongshang', 'tianjinclerks', 'hankouport', 'hankoucommerce', 'southwestwarworkers', 'xianartisans'].includes(state.familyKey);
  const pool = (state.year >= 1937 && state.year <= 1945) ? ILLNESS_POOL.wartime : (urban ? ILLNESS_POOL.urban : ILLNESS_POOL.rural);
  const idx = stableIndex(`${state.seed}:illness:${state.year}:${state.age}`, pool.length);
  return pool[idx];
}

// 动态计算看诊药费：区分急重症两阶段治疗、战时/金圆券缺药加价、以及医界熟人平价留药折扣
export function computeMedicalFee(state, conditionObj = null) {
  const cur = conditionObj || state.lived?.health?.current || null;
  let base = 1.2;
  let stageLabel = '固本调理';
  if (cur && cur.status === 'recovering') {
    base = 1.0;
    stageLabel = '复诊巩固';
  } else if (cur && cur.status === 'active') {
    if (cur.severity === 'severe') { base = 2.8; stageLabel = '急重诊治（首诊）'; }
    else if (cur.severity === 'acute') { base = 2.0; stageLabel = '急症诊治（首诊）'; }
    else { base = 1.4; stageLabel = '对症抓药'; }
  }
  const wartimeShortage = (state.year >= 1937 && state.year <= 1945) || state.year === 1948 || state.year === 1949;
  const medFriend = Object.values(state.contacts || {}).find((c) => isContactMet(state, c) && (c.relation || 0) >= 42 && /大夫|医师|药铺|医馆|护士|产婆|郎中|药行|医/.test(String(c.role || '')));
  let fee = base;
  let tag = '';
  if (wartimeShortage) {
    if (medFriend) {
      fee = round1(base * 1.05);
      tag = `战时紧药·获${medFriend.label}平价留药`;
    } else {
      fee = round1(base * 1.6);
      tag = '战时缺药加价';
    }
  } else if (medFriend) {
    fee = Math.max(0.8, round1(base * 0.85));
    tag = `熟人${medFriend.label}诊金从宽`;
  }
  return { fee, base, stageLabel, tag, wartimeShortage, medFriendName: medFriend?.label || null };
}

// 统一写实分级医疗处理（轻症一次断根；急重症分两阶段：首诊压症 -> 恢复期复诊/静养断根；慢性旧疾按年压症调理）
export function applyMedicalTreatment(C, state, placeName = '街口诊所') {
  const ledger = ensureEconomyLedger(state);
  const health = state.lived.health;
  const bodyLife = ensureBodyLife(state);
  const cur = health.current;
  const info = computeMedicalFee(state, cur);

  if ((ledger.holdings.cash || 0) < info.fee) {
    return { ok: false, message: `${info.stageLabel}需现钞 ${info.fee}${info.tag ? `（${info.tag}）` : ''}，眼下手头现钞不足（当前 ${ledger.holdings.cash || 0}）。` };
  }

  applyEconomyDelta(state, { cash: -info.fee }, { kind: 'medical', title: `${placeName}${info.stageLabel}`, note: info.tag || '' });
  health.treatedCount = (health.treatedCount || 0) + 1;
  const noteSuffix = info.tag ? `（${info.tag}）` : '';

  if (cur && cur.status === 'active') {
    if (cur.severity === 'severe' || cur.severity === 'acute') {
      cur.status = 'recovering';
      cur.recoveringSinceYear = state.year;
      cur.result = `${state.year} 年在${placeName}首诊压住「${cur.condition}」，转入静养恢复期，仍须复诊巩固且切忌透支。`;
      state.res.health = clamp(round1((state.res.health || 50) + (cur.severity === 'severe' ? 6 : 7)), 0, 100);
      state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 1), 0, 100);
      health.history.push({ type: 'treatment', year: state.year, condition: cur.condition, text: cur.result });
      addLog(state, `【首诊稳势】花现钞 ${info.fee}${noteSuffix}在${placeName}诊治「${cur.condition}」，急势暂压转入恢复静养期。`, 'info', 'health');
      return { ok: true, fee: info.fee, message: `在${placeName}花现钞 ${info.fee}${noteSuffix}问诊抓药，「${cur.condition}」急势已压住，转入恢复期——下回合复诊巩固且切莫熬夜透支方可彻底断根。` };
    }
    cur.status = 'treated';
    cur.result = `${state.year} 年及时在${placeName}对症服药，「${cur.condition}」顺利痊愈。`;
    state.res.health = clamp(round1((state.res.health || 50) + 8), 0, 100);
    state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 2), 0, 100);
    health.history.push({ type: 'treatment', year: state.year, condition: cur.condition, text: cur.result });
    health.current = null;
    addLog(state, `【诊治康复】花现钞 ${info.fee}${noteSuffix}在${placeName}治妥「${cur.condition}」。`, 'good', 'health');
    return { ok: true, fee: info.fee, message: `在${placeName}花现钞 ${info.fee}${noteSuffix}对症抓药休养，「${cur.condition}」已见大好断根。` };
  }

  if (cur && cur.status === 'recovering') {
    const condName = cur.condition;
    cur.status = 'treated';
    cur.result = `${state.year} 年按期赴${placeName}复诊巩固，「${condName}」彻底断根痊愈。`;
    state.res.health = clamp(round1((state.res.health || 50) + 8), 0, 100);
    state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 2), 0, 100);
    health.history.push({ type: 'treatment', year: state.year, condition: condName, text: cur.result });
    health.current = null;
    addLog(state, `【复诊断根】花现钞 ${info.fee}${noteSuffix}在${placeName}复诊调理，「${condName}」彻底康复。`, 'good', 'health');
    return { ok: true, fee: info.fee, message: `按期赴${placeName}花现钞 ${info.fee}${noteSuffix}复诊调理，「${condName}」终于彻底断根、元气回升。` };
  }

  // 无急性病症时：若有慢性旧疾则今年压症平稳，否则固本汤药养身
  state.res.health = clamp(round1((state.res.health || 50) + 6), 0, 100);
  state.attrs.mind = clamp(round1((state.attrs.mind || 20) + 1), 0, 100);
  if ((bodyLife.chronicConditions || []).length > 0) {
    bodyLife.chronicControlledYear = state.year;
    return { ok: true, fee: info.fee, message: `在${placeName}花现钞 ${info.fee}${noteSuffix}按方抓药调理「${bodyLife.chronicConditions[0]}」，今年旧疾平稳不作祟。` };
  }
  return { ok: true, fee: info.fee, message: `在${placeName}花现钞 ${info.fee}${noteSuffix}请大夫把脉开了两帖固本汤药，连日劳顿的身子舒展了不少。` };
}

export function tickHealthAndBody(C, state) {
  const health = state.lived.health;
  const bodyLife = ensureBodyLife(state);

  // 1. 相容身体生命周期节点（平实克制，绝不猎奇）
  if (bodyLife.reproductiveProfile === 'pregnancy-capable') {
    if (state.age === 14 && bodyLife.reproductiveState === 'none') {
      bodyLife.reproductiveState = 'menstruating';
      bodyLife.reproductiveHistory.push({ year: state.year, stage: 'menarche', note: '初潮后身体节奏变化，母亲或女伴交代了日常避寒与照料办法。' });
    } else if (state.age >= 48 && state.age <= 52 && bodyLife.reproductiveState === 'menstruating') {
      bodyLife.reproductiveState = 'menopause';
      bodyLife.reproductiveHistory.push({ year: state.year, stage: 'menopause', note: '年近五十经信渐止，偶有潮热与失眠，重新调整了白日作息。' });
    }
  }

  // 2. 处理旧病未治及恢复期静养/透支复发的真实后果（不再 2 年自动白给痊愈！）
  if (health.current && health.current.status === 'recovering') {
    const recYears = state.year - (health.current.recoveringSinceYear || state.year);
    if (state.spirit <= 2 && random(state) < 0.48) {
      health.current.status = 'active';
      health.current.year = state.year;
      state.res.health = clamp(round1(state.res.health - 5), 0, 100);
      addLog(state, `【静养透支复发】「${health.current.condition}」恢复期强撑劳累导致病情反复，须重新诊治休养。`, 'bad', 'health');
    } else if (recYears >= 1) {
      const curedName = health.current.condition;
      health.current.status = 'treated';
      health.current.result = '经过静养调理未再透支，元气渐复、病情彻底平息。';
      health.current = null;
      addLog(state, `【静养痊愈】「${curedName}」经过仔细将养已彻底平复。`, 'good', 'health');
    }
  } else if (health.current && health.current.status === 'active') {
    const untreatedYears = state.year - (health.current.year || state.year);
    if (untreatedYears >= 1) {
      if (health.current.severity === 'severe' || health.current.severity === 'acute') {
        state.res.health = clamp(round1(state.res.health - 5), 0, 100);
        if (untreatedYears >= 2) {
          if (random(state) < 0.42) {
            health.current.status = 'chronic';
            health.current.result = '拖延未治转为旧疾，每逢换季与劳累便易复发。';
            if (!bodyLife.chronicConditions.includes(health.current.condition)) {
              bodyLife.chronicConditions.push(health.current.condition);
            }
            addLog(state, `【旧疾缠身】${health.current.condition}久拖未愈，落下了常年病根。`, 'bad', 'health');
          } else {
            health.current.status = 'recovered-weak';
            health.current.result = '硬扛过急性期，虽渐平复，元气却明显薄了一截。';
            health.current = null;
          }
        }
      } else if (untreatedYears >= 2) {
        health.current.status = 'managed';
        health.current.result = '靠减缓劳作勉强压住，仍留有隐忧。';
        health.current = null;
      }
    }
  }
  // 慢性旧疾若本年未曾调理压症，岁末隐微耗损元气
  if ((bodyLife.chronicConditions || []).length > 0 && bodyLife.chronicControlledYear !== state.year && state.age >= 35 && state.year % 2 === 0) {
    state.res.health = clamp(round1(state.res.health - 1.5), 0, 100);
  }

  // 3. 触发新的具名疾病发作（按种子个体化抖动窗口 ±3 岁，体魄强健者可安然躲过，彻底告别“逢 8/26 岁必病”！）
  const baseAnchors = [8, 25, 43, 58, 70, 82];
  const personalWindows = baseAnchors.map((base, idx) => {
    const jitter = stableIndex(`${state.seed}:ill-win:${idx}`, 7) - 3; // -3..+3
    return clamp(base + jitter, 5, 92);
  });
  const dynamicRisk = (state.res.health < 42 ? 0.16 : 0.045)
    + (state.age >= 60 ? 0.05 : 0)
    + (bodyLife.chronicConditions.length * 0.03)
    + (state.economyLedger?.holdings?.debt >= 14 ? 0.05 : 0);
  const episodesCount = (health.history || []).filter((e) => e.type === 'episode' || (e.condition && e.type !== 'treatment')).length;
  const hitPersonalWindow = personalWindows.includes(state.age) && episodesCount < 6;
  const fitEvasion = (state.attrs.body || 0) >= 65 && (state.res.health || 0) >= 78 && random(state) < 0.48;
  const needScheduled = hitPersonalWindow && !fitEvasion;

  if (!health.current && (needScheduled || random(state) < dynamicRisk)) {
    const picked = pickIllnessForState(state);
    const episode = {
      type: 'episode',
      year: state.year,
      condition: picked.name,
      severity: picked.severity,
      status: 'active',
      text: `${state.year} 年突发${picked.name}，${picked.workImpact}。`,
      result: '尚在发作期，若不求医休养，恐伤及根本或转成旧疾。',
      cost: picked.cost,
    };
    health.current = episode;
    health.lastEpisode = episode;
    health.history.push(episode);
    const hit = picked.severity === 'severe' ? -9 : picked.severity === 'acute' ? -6 : -4;
    state.res.health = clamp(round1(state.res.health + hit), 0, 100);
    addLog(state, `【身体发作】${episode.text}`, 'bad', 'health');
  }

  // 4. 年龄衰老与高区属性维护衰减（防属性中年全 100 饱和）
  if (state.age >= 45 && state.age < 60 && state.age % 4 === 0) {
    state.attrs.body = clamp(round1(state.attrs.body - 1), 0, 100);
  } else if (state.age >= 60 && state.age < 75 && state.age % 2 === 0) {
    state.attrs.body = clamp(round1(state.attrs.body - 1), 0, 100);
    state.res.health = clamp(round1(state.res.health - 1), 0, 100);
  } else if (state.age >= 75) {
    state.attrs.body = clamp(round1(state.attrs.body - 1), 0, 100);
    state.res.health = clamp(round1(state.res.health - 1.5), 0, 100);
  }

  // 精神上限随年龄自然收缩（60 岁起 10，75 岁起 8）
  state.spiritMax = state.age >= 75 ? 8 : state.age >= 60 ? 10 : (C.spiritMax || 12);
  state.spirit = clamp(state.spirit, 0, state.spiritMax);

  // 高区（>75）能力每两年轻微生疏 -1（若当年未锻炼该能力）
  if (state.age >= 25 && state.year % 2 === 0) {
    ['knowledge', 'craft', 'network', 'fame'].forEach((key) => {
      if ((state.attrs[key] || 0) > 75) {
        state.attrs[key] = clamp(round1(state.attrs[key] - 1), 0, 100);
      }
    });
  }

  if (state.res.health <= 22 && state.life.dangerSince == null) {
    state.life.dangerSince = state.year;
    addFact(state, {
      id: `protagonist-danger-${state.year}`,
      kind: 'health',
      text: `自 ${state.year} 年起，身体明显转入高危期。`,
      source: 'life-state',
    });
  }
}

export function computeNaturalDeathAge(seed) {
  // 三次伪均匀平均近似正态分布，落在 54..94 岁（中位数约 75 岁），兼顾乱世体质跨度与长寿老人
  const s = (seed >>> 0) || 1;
  const u1 = ((Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const u2 = ((Math.imul(s ^ 0x9e3779b9, 22695477) + 1) >>> 0) / 4294967296;
  const u3 = ((Math.imul(s ^ 0x85ebca6b, 1103515245) + 12345) >>> 0) / 4294967296;
  const approxNormal = (u1 + u2 + u3) / 3;
  return clamp(Math.round(54 + approxNormal * 40), 54, 94);
}

export function shouldDieThisYear(C, state) {
  if (state.age >= (C.maximumAge || 105)) return true;
  if (state.res.health <= 0) return true;
  // 乱世/大疫/灾荒/重病下的真实提前死亡风险（年龄 ≥ 24）
  const activeSevere = state.lived?.health?.current?.status === 'active' && state.lived.health.current.severity === 'severe';
  const crisisYear = state.year === 1918 || state.year === 1931 || (state.year >= 1937 && state.year <= 1945) || (state.year >= 1959 && state.year <= 1961 && state.post1949Choice === 'mainland');
  if (state.age >= 24 && (state.res.health <= 28 || (activeSevere && crisisYear && state.res.health <= 44))) {
    const chronicPenalty = (state.bodyLife?.chronicConditions?.length || 0) * 0.06;
    const wartimeBoost = (state.year >= 1937 && state.year <= 1945 && ['D37', 'D38', 'D40'].includes(state.routeDomainKey)) ? 0.14 : 0;
    const debtBoost = (state.economyLedger?.holdings?.debt || 0) >= 16 ? 0.06 : 0;
    const severityBase = state.res.health <= 14 ? 0.24 : state.res.health <= 26 ? 0.09 : 0.04;
    if (random(state) < (severityBase + chronicPenalty + wartimeBoost + debtBoost)) return true;
  }
  const healthAdjustment = clamp(Math.round((Number(state.res.health || 50) - 52) / 14), -5, 5);
  const chronicShift = -Math.min(5, (state.bodyLife?.chronicConditions?.length || 0) * 2);
  const deathAge = clamp(Number(state.life.naturalDeathAge || 75) + healthAdjustment + chronicShift, 48, C.maximumAge || 105);
  return state.age >= deathAge;
}
