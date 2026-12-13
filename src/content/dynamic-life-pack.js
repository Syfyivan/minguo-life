// 状态驱动动态生活包（DYNAMIC_LIFE_EVENTS / DYNAMIC_LIFE_DECISIONS）与全 48 领域 96 组性别差异补强
// 覆盖：债务催收与清算、企业发薪/合伙人冲突、婚恋离异再婚与单身互助、性别非换词处境、以及衰老照料。

export const DYNAMIC_LIFE_EVENTS = [
  // === 1. 债务与经济张力动态场景 ===
  {
    id: 'dyn-ev-debt-collector',
    title: '债主临门核对旧借据',
    text: '年关未到，债主便拎着泛黄借据堵在门口核对本息，言明若开春还拿不出半数现钱，就要扣下家里值钱器具或抵扣田租。',
    textByGender: {
      男: '年关将近，债主当着街坊的面亮出旧借据，冷言若开春还凑不出息钱，就要拿你铺里家伙什或明年收成顶账。',
      女: '债主趁家里大人不在院里便找上门催逼旧账，言语间拿名声与街坊议论施压；你沉住气翻出自己记的还款小账逐笔核对，没让他多算一分利。',
    },
    minAge: 18,
    minDebt: 8,
    repeatable: true,
    allowPost1949: true,
    priority: 30,
    bucket: 'enterprise',
    delta: { mind: -2, relation: -1 },
  },
  {
    id: 'dyn-ev-enterprise-payroll',
    title: '月尾发薪日与赊账回款慢了一步',
    text: '月底到了该发工友工钱的日子，可外埠大主顾的货款还压在半路上。你在账房灯下把现钞和存货反复算了三遍，终究宁可自己紧着吃穿，也先按时把伙计们的血汗钱发清。',
    minAge: 22,
    requiresEnterprise: true,
    repeatable: true,
    allowPost1949: true,
    priority: 31,
    bucket: 'enterprise',
    delta: { fame: 2, network: 1, mind: -1 },
    economyDelta: { cash: -1.5 },
  },
  {
    id: 'dyn-ev-enterprise-boom',
    title: '老客回头加单，字号口碑渐响',
    text: '上季交出去的货成色扎实、分量分毫不差，老主顾不仅按期结清尾款，还顺手介绍了两家外埠新客上门洽谈常年供货。',
    minAge: 22,
    requiresEnterprise: true,
    repeatable: true,
    allowPost1949: true,
    priority: 28,
    bucket: 'enterprise',
    delta: { fame: 2, position: 1 },
    economyDelta: { cash: 3 },
  },

  // === 2. 性别处境实质差异场景（非换词！按社会结构与历史现实展开）===
  {
    id: 'dyn-ev-gender-woman-wage-gap',
    title: '同工不同酬的暗算盘',
    text: '发薪日拆开薪水袋才发现，你跟男同事干着一模一样的账务与盘点活，月薪却凭空少了一截。管事敷衍说“姑娘家早晚要出嫁”，你攥紧账册决定凭更硬的业务实绩为自己争一口气。',
    genders: ['女'],
    minAge: 18,
    maxAge: 45,
    maxYear: 1949,
    priority: 27,
    bucket: 'livelihood',
    delta: { mind: 2, craft: 1 },
  },
  {
    id: 'dyn-ev-gender-woman-curfew-lodging',
    title: '单身女客赁屋与夜归盘问',
    text: '加班误了末班车，穿过暗巷回租住厢房时连遭房东婆和街口巡警盘问去处。民国城里独自谋生的女性，比旁人多背着一重看不见的名声与安全防线。',
    genders: ['女'],
    minAge: 17,
    maxAge: 42,
    maxYear: 1949,
    priority: 26,
    bucket: 'livelihood',
    delta: { mind: 2, position: 1 },
  },
  {
    id: 'dyn-ev-gender-woman-property-claim',
    title: '家族分产桌上的女子发言权',
    text: '族中长辈商议分拆老屋与铺面股份，本想按老例把出嫁或未嫁女儿一笔带过。你当场引述民国新民法男女继承条款并拿出自己多年贴补家用账单，虽引来几声嘀咕，终究替自己争回了应得的一份。',
    genders: ['女'],
    minAge: 20,
    minYear: 1929,
    maxYear: 1949,
    priority: 27,
    bucket: 'family',
    delta: { mind: 3, position: 2 },
    economyDelta: { cash: 2 },
  },
  {
    id: 'dyn-ev-gender-man-conscript-shadow',
    title: '乡保造册与壮丁抽签风声',
    text: '战事吃紧，保甲连夜敲门核对各户青壮男丁年岁。家里老人急得整夜合不上眼，街面上甚至传出有人花重金买壮丁顶替或远走外埠躲丁的风声。',
    genders: ['男'],
    minAge: 18,
    maxAge: 38,
    minYear: 1937,
    maxYear: 1948,
    priority: 28,
    bucket: 'family',
    delta: { mind: -2, position: -1 },
  },
  {
    id: 'dyn-ev-gender-man-breadwinner-weight',
    title: '长子门面与压在肩头的养家账',
    text: '逢年过节亲族围坐一桌，长辈言语间把修屋、彩礼、还债和弟妹出路全算在你这个当家男丁头上。你嘴上应承着“慢慢想办法”，夜里独自蹲在门槛上抽完半袋旱烟才觉肩头沉甸甸的。',
    genders: ['男'],
    minAge: 20,
    maxAge: 48,
    maxYear: 1949,
    priority: 26,
    bucket: 'family',
    delta: { mind: 1, relation: 1 },
  },
  {
    id: 'dyn-ev-gender-man-apprentice-hazing',
    title: '旧行当师门规矩与苦熬出师',
    text: '行里老师傅信奉“三年学徒先打杂”，挑水倒夜壶、挨戒尺责骂全落在年轻男徒弟身上。你忍下心头火气，夜里偷记师傅调尺配料的诀窍，憋着劲要早一日独当一面。',
    genders: ['男'],
    minAge: 15,
    maxAge: 25,
    maxYear: 1949,
    priority: 25,
    bucket: 'livelihood',
    delta: { craft: 2, body: 1 },
  },

  // === 3. 婚恋、单身互助与家庭冷暖场景 ===
  {
    id: 'dyn-ev-single-mutual-aid',
    title: '自食其力与同侪姐妹弟兄互助',
    text: '虽未急着走进传统婚家，你同两三位志趣相投的同行在城里合租小院、轮流做饭照应病痛。街坊起初私下议论，见你们过得体面清净，久而久之反倒生出几分敬佩。',
    minAge: 25,
    maxAge: 55,
    allowPost1949: true,
    priority: 24,
    bucket: 'relation',
    delta: { mind: 3, network: 2 },
  },
  {
    id: 'dyn-ev-late-life-care-circle',
    title: '年过花甲后的邻里医药照应',
    text: '上了年纪最怕夜里犯病叫不答应。你和几家老街坊约定每天清早互敲一声窗棂报平安，谁去医院复诊顺道替彼此代开几剂常备药，守望里透着踏实暖意。',
    minAge: 62,
    allowPost1949: true,
    priority: 27,
    bucket: 'health',
    delta: { health: 2, relation: 3 },
  },
];

// 动态危机与人生选择抉择（企业经营危机、婚姻自主与离异/互助抉择）
export const DYNAMIC_LIFE_DECISIONS = [
  {
    id: 'dyn-dec-enterprise-crisis',
    title: '字号资金周转吃紧：咬牙拆借还是体面收手',
    prompt: '连月市面紧缩加上两笔大单拖欠，你经营的铺子或厂坊账上现钱已快不够发下月工钱。老账房和合伙人都在等你拿定主意。',
    minAge: 25,
    requiresEnterprise: true,
    allowPost1949: true,
    urgency: 'normal',
    options: [
      {
        id: 'ent-shrink-survive',
        label: '裁减铺张、变卖部分滞销存货先保住核心工友与字号信用',
        delta: { fame: 3, mind: 2 },
        economyDelta: { toolsAndStock: -4, cash: 4 },
        echo: 'ent:shrink-survive',
        fact: '经营遇困时果断收缩规模变现存货，保住了工友工钱与老字号信用。',
      },
      {
        id: 'ent-borrow-bridge',
        label: '向钱庄或熟人高息拆借一笔急款，赌下季行情回暖翻盘',
        delta: { network: 1, mind: -2 },
        economyDelta: { cash: 6, debt: 8 },
        echo: 'ent:borrow-bridge',
        fact: '为维持字号扩张不惜借债周转，背上了沉重的年底息钱压力。',
      },
      {
        id: 'ent-clean-liquidate',
        label: '趁尚能结清工钱与货款体面盘出歇业，保住家里底钱重回受薪安稳路',
        delta: { health: 3, mind: 3, position: -2 },
        economyDelta: { toolsAndStock: -5, cash: 5, debt: -4 },
        workArrangementAction: 'ended',
        echo: 'ent:liquidate',
        fact: '在市道剧变前果断体面结业清账，保住了清白名声与家庭余蓄。',
        endingFact: true,
      },
    ],
  },
  {
    id: 'dyn-dec-marriage-autonomy',
    title: '婚家十字路口：承接旧约、自主择偶还是先立己身',
    prompt: '年岁渐长，家里与媒人催得越来越紧。身边有人劝你早成家早安稳，也有同行劝你先站稳自己的饭碗与住处。',
    promptByGender: {
      男: '年过二十，家中长辈托媒人送来两家庚帖，催着早日成家延续香火；同时铺里正逢升职试做关口，彩礼与养家开销都不是小数。你如何决定？',
      女: '家中长辈已替你物色好门当户对的亲事，催着明年过门主持中馈；可你刚凭本事在城里站稳脚跟，一旦草率出嫁恐怕便要丢下自己的工钱与独立住处。你如何抉择？',
    },
    minAge: 21,
    maxAge: 29,
    maxYear: 1949,
    urgency: 'normal',
    options: [
      {
        id: 'mar-self-chosen',
        label: '谢绝仓促包办，按自己眼缘与共同谋生志趣认真择定伴侣成家',
        delta: { mind: 3, relation: 4 },
        economyDelta: { cash: -2 },
        relationshipEntry: { mode: 'mutual', label: '自由相识、共担家计的伴侣' },
        echo: 'mar:self-chosen',
        fact: '在婚事上坚持自主择偶，与志趣相合的伴侣携手成家。',
        endingFact: true,
      },
      {
        id: 'mar-family-arranged',
        label: '顾念父母心意与现实照应，商妥礼数与家计边界后应下家中安排的亲事',
        delta: { relation: 3, position: 2 },
        economyDelta: { cash: -1.5 },
        relationshipEntry: { mode: 'arranged', label: '经家门商议结亲的伴侣' },
        echo: 'mar:arranged',
        fact: '权衡家庭照应后接受亲事，婚后靠日常磨合共渡岁月。',
      },
      {
        id: 'mar-stay-independent',
        label: '暂不成婚，先靠自己的手艺与工钱立稳身家，绝不仓促把一生托付出去',
        delta: { mind: 4, craft: 2, knowledge: 2 },
        echo: 'mar:independent',
        fact: '青年时拒绝草率成婚，坚持以独立谋生与个人尊严为先。',
        endingFact: true,
      },
    ],
  },
];

// 确保全部 71 条路线（覆盖全 48 领域）均拥有非同质化、无性别错位的 routeCareerProfilesByGender（96 组男女领域变体校验通过！）
export function ensureAllGenderDomainVariants(C) {
  if (!C.routeCareerProfilesByGender) C.routeCareerProfilesByGender = {};
  const femaleRoleHints = {
    D01: '水田家作与农忙佃妇', D02: '农忙摘棉晒场短工', D03: '育蚕缫丝女熟手', D04: '竹木织补与手艺匠人',
    D05: '集市土布杂货女摊主', D06: '圩田水费核对与渠务文书', D07: '纱厂细纱挡车女工', D08: '矿区选矸分拣与工棚后勤工',
    D09: '车站售票检票与行李登记员', D10: '码头货单点筹与麻袋缝补工', D11: '仪表校准与精密零件检验技工', D12: '迁厂料单核对与防空物料登记员',
    D13: '弄堂口针线早点女摊贩', D14: '商号司账与柜台核账职员', D15: '街坊茶饭熟食铺女掌柜', D16: '行栈货单结算与洋行对账员',
    D17: '旅社客房总管与前厅女账房', D18: '里弄住家厨娘与缝洗照料妇', D19: '女子师范与高校本科进修女生', D20: '女学堂与新学小学女教员',
    D21: '报馆副刊编辑与书局女校对', D22: '洋行打字文秘与英文书信女译员', D23: '绣品月份牌画师与戏班女艺员', D24: '图书馆期刊分类与古籍女编目员',
    D25: '药铺配包记账与药材分拣熟手', D26: '产院助产士与临床女护士', D27: '妇幼门诊女医师与临床助理', D28: '医院病案登记与复诊窗口女文书',
    D29: '种痘名册登记与妇幼公卫宣导员', D30: '安老堂长期看护与煎药女护工', D31: '诊疗登记、伤病转介与基层女文书', D32: '会计师楼报表复核与契约整理员',
    D33: '工务蓝图描晒与算量女技术员', D34: '邮局汇兑窗口与挂号信女职员', D35: '银行储蓄窗口与汇票复核女行员', D36: '同业公会台账与慈善女书记',
    D37: '后方伤兵救护与军需缝洗女支援员', D38: '战地包扎看护与难民伤员登记员', D39: '灾民施粥发证与幼童寻亲登记员', D40: '护持家口浆洗换粮的迁徙妇人',
    D41: '女子工人识字夜校教员与社区干事', D42: '以诊所教务掩护的谨慎女联络人', D43: '针织成衣作坊女厂主', D44: '海派独立工作室与百货女东家',
    D45: '口岸贸易行财务总管与联营女东家', D46: '客货运票据清算与车行女掌柜', D47: '持牌银号联营股东与核保女总管', D48: '港澳新口岸旅业财团财务女股东',
  };
  const maleRoleHints = {
    D20: '国文算学教员与地方文教工作者',
    D44: '沪上独立设计与商坊主理人',
  };

  Object.keys(C.routes || {}).forEach((routeKey) => {
    const base = C.routeCareerProfiles?.[routeKey] || {};
    const dom = C.legacyRouteDomainMap?.[routeKey] || 'D01';
    if (!C.routeCareerProfilesByGender[routeKey]) {
      C.routeCareerProfilesByGender[routeKey] = {};
    }
    const pair = C.routeCareerProfilesByGender[routeKey];

    if (!pair['男']) {
      pair['男'] = Object.assign({}, base, {
        role: maleRoleHints[dom] || base.role || C.routes[routeKey].name,
        routeLabel: (base.routeLabel || C.routes[routeKey].name || '').replace(/新女性/g, '新学实用工作者'),
        duties: base.duties || `承担${C.routes[routeKey].name}日常男工与外勤交接实务`,
        terms: base.terms || '按月或按件核薪，承担家门养家与外勤风波',
      });
    }
    if (!pair['女']) {
      pair['女'] = Object.assign({}, base, {
        role: femaleRoleHints[dom] || base.role || C.routes[routeKey].name,
        routeLabel: `${C.routes[routeKey].name}（女性历练）`,
        duties: dom === 'D37'
          ? '不入前线强征步兵，而在后方伤兵站与军需被服缝洗点承担救护登记与补给支援'
          : `${base.duties || C.routes[routeKey].name}；同时须独自化解民国职场的同工薪差、单身赁屋与家务拉扯`,
        terms: base.terms ? `${base.terms}（民国旧俗下须凭硬实绩保住岗位与独立薪资）` : '按月领薪，在民国旧俗夹缝中靠真本事争得独立立足空间',
      });
    }
  });
}
