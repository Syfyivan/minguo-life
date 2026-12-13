// 民国人生 · 18 家庭具体生活密度包 v0.7.23
// 本包补足父母、朋友、婚姻、疾病、工作与顾客六类日常；人物均为合成虚构。
(function (root) {
  'use strict';

  var C = root.MINGUO_GAME_CONTENT;
  if (!C) throw new Error('MINGUO_GAME_CONTENT is required before density-expansion-family-life.js');

  C.version = '0.7.23';

  var profiles = {
    subeipoor: {
      code: 'f01', place: '苏北河埠与租田之间', worksite: '河埠集市的粮担旁',
      object: '一只补过两次的粮袋', product: '受潮后重新筛过的杂粮',
      boss: '管租人赵有德', coworker: '丁友顺', customer: '买粮的船娘冯三姐', supplier: '借出种子的周淑兰', doctor: '走村看病的蒋郎中',
      symptom1: '午后发冷、夜里高热并连续咳嗽', symptom2: '常年挑担留下的腰痛和膝肿',
      expense: '母亲的药钱、租粮和两边老人照料', move: '要不要离开租田去城里接短工',
      sourceIds: ['SRC-F02-SOCIAL-AFFAIRS', 'SRC-F02-FLOOD-1931'],
    },
    jiangnanshen: {
      code: 'f04', place: '江南沈家书房与明德中学之间', worksite: '明德中学校务室',
      object: '一册受潮后逐页编号的旧书', product: '校订后的讲义和副刊稿件',
      boss: '校长严伯修', coworker: '教员陆君平', customer: '来问停学办法的学生何佩真', supplier: '送纸墨的同兴书铺', doctor: '惠民诊所的马会宁医师',
      symptom1: '连日低热、咽痛并在授课时失声', symptom2: '多年伏案造成的眼痛和手指麻木',
      expense: '房租、纸墨、双方父母医药和亲族借款', move: '是否为新教职迁居并保留各自工作',
      sourceIds: ['SRC-D19-NJU-COURSES', 'SRC-D21-SHANGHAI-PRESS'],
    },
    shanghaigongshang: {
      code: 'f06', place: '上海棉布号、织造作场与租界街面之间', worksite: '顾记棉布号后院作场',
      object: '一张写明色号、尺数和交期的货单', product: '小批棉布和成衣铺订单',
      boss: '账房孙立根', coworker: '挡车女工徐云', customer: '成衣铺薛老板', supplier: '恒丰货栈的棉纱经手人', doctor: '同仁诊所的周医师',
      symptom1: '机器间棉尘引起的胸闷、咳嗽和眼红', symptom2: '长期核账造成的头痛与失眠',
      expense: '工友欠薪、夫妻家用和双方父母医药', move: '是否把住处迁近作场并由谁放弃原岗位',
      sourceIds: ['SRC-F05-SHANGHAI-SOCIETY', 'SRC-D47-SH-FINANCE-ARCHIVES'],
    },
    sichuanmedicine: {
      code: 'f16', place: '成都近郊药铺与饮食摊之间', worksite: '赵茂春药铺的柜台和后库',
      object: '一包写着药名、剂量和经手人的纸包', product: '验过气味与受潮情况的药材',
      boss: '药铺掌柜赵茂春', coworker: '登记员钱文淑', customer: '反复取药的罗嫂', supplier: '送药材的山货行经手人', doctor: '坐堂看诊者蒋济川',
      symptom1: '吃坏食物后的腹痛、呕吐和脱水', symptom2: '久站切药留下的腕痛与腰酸',
      expense: '病亲药钱、摊位炉火和双方父母照料', move: '是否离开家铺接受卫生所训练',
      sourceIds: ['SRC-F16-COMMERCE', 'SRC-D27-WCH-HISTORY'],
    },
    guanzhongirrigation: {
      code: 'f17', place: '关中村渠、集市与迁移落脚处之间', worksite: '村渠分水口与粮店账桌',
      object: '一块刻着轮水次序的木牌', product: '按户分清的水时和秋粮',
      boss: '渠首何老成', coworker: '邻户周满仓', customer: '来换水时的菜农刘嫂', supplier: '集市粮店的赵掌柜', doctor: '镇上仁安药铺的田先生',
      symptom1: '饮水不洁后的腹泻、发热和虚弱', symptom2: '修渠挑土留下的肩伤与旧寒腿',
      expense: '粮债、迁居盘缠和两边老人照料', move: '灾年先迁谁、留下谁看地和多久汇一次钱',
      sourceIds: ['SRC-F17-IRRIGATION', 'SRC-F17-FAMINE'],
    },
    xianartisans: {
      code: 'f18', place: '西安手艺铺、车站与客店之间', worksite: '德顺修理铺的工台',
      object: '一张画着尺寸并写明材料的修理工单', product: '修好的车轮、锁件和客店器具',
      boss: '铺主马敬修', coworker: '学徒白守成', customer: '客店掌柜许瑞和', supplier: '东关五金行的送货人', doctor: '西关惠安诊所的梁医师',
      symptom1: '金属屑入眼后的刺痛、流泪和视物模糊', symptom2: '多年弯腰锉磨造成的腕麻和腰痛',
      expense: '工具债、铺租和双方父母医药', move: '是否随车站新活迁铺并让谁承担旧客户',
      sourceIds: ['SRC-F18-XIAN-ECONOMY-LOWER', 'SRC-F18-MARKET-MEMORY'],
    },
    shanghailabor: {
      code: 'f05', place: '上海纱厂、棚户租屋与市场之间', worksite: '纱厂验布间和挡车工段',
      object: '一张逐班写着停机时辰的工票', product: '验出疵点并重新标记的棉纱与坯布',
      boss: '工头赵炳坤', coworker: '验布女工周惠珍', customer: '来取布的裁衣铺吴师傅', supplier: '仓库领料员罗季生', doctor: '工房附近济民诊所的沈医师',
      symptom1: '棉尘、夜班后出现的咳嗽、气短和头晕', symptom2: '卷布碰伤手指后反复肿痛',
      expense: '房租、停工日的口粮和双方父母药钱', move: '是否换厂、搬屋以及谁继续照看孩子和老人',
      sourceIds: ['SRC-F05-SHANGHAI-SOCIETY', 'SRC-F05-SHANGHAI-ADMIN'],
    },
    northeastrailworkers: {
      code: 'f10', place: '东北站区、货场与工人住区之间', worksite: '宽城子站货场检修棚',
      object: '一本写着车次、件数和交接人的工簿', product: '检修后的车轴部件和封好的货件',
      boss: '检修领工周连山', coworker: '货场木工林福来', customer: '托运药箱的商户金顺玉', supplier: '机务材料库的韩保成', doctor: '站区诊疗所的崔医师',
      symptom1: '冬夜值班后的高热、胸痛和持续咳嗽', symptom2: '搬运与检修留下的腰伤和听力下降',
      expense: '站区房租、煤钱和双方父母照料', move: '岗位调动时是否随迁以及谁保留原来的工作',
      sourceIds: ['SRC-F10-KUANCHENGZI', 'SRC-F10-JILIN-ECONOMY'],
    },
    guangdongqiaoxiang: {
      code: 'f13', place: '广东侨乡圩镇、侨批铺与学校之间', worksite: '侨批代写与汇款核对柜台',
      object: '一封分开写明寄款人、收款人和转递地址的侨批', product: '核过印记、金额与回信地址的汇款单',
      boss: '侨批铺经手人陈启隆', coworker: '代写信者郑慧兰', customer: '等候远方回款的梁伯母', supplier: '往返县城的邮递员冯启安', doctor: '圩镇仁济所的黄医师',
      symptom1: '湿热季节反复发作的高热与寒战', symptom2: '长期伏案代写造成的眼痛和手腕麻木',
      expense: '两地家用、双方父母医药和出洋盘缠', move: '谁先出洋、谁留在本地工作及多久汇一次钱',
      sourceIds: ['SRC-F13-UNESCO-QIAOPI', 'SRC-F13-GD-POSTAL-1929-1949'],
    },
    guangdongcoastal: {
      code: 'f14', place: '广东沿海埠头、客栈与船票房之间', worksite: '内港船票房和小客栈柜台',
      object: '一张写着船名、舱位、行李件数和退票条件的票据', product: '核过船期的客位与分件托运货物',
      boss: '票房掌事伍启祥', coworker: '客栈账务许瑞芳', customer: '带两只木箱候船的陈玉嫂', supplier: '码头货栈验件人梁炳生', doctor: '内港同善堂的何医师',
      symptom1: '晕船后持续呕吐、脱水和站立不稳', symptom2: '夜班守柜与搬箱留下的胃痛和肩伤',
      expense: '船费、客栈租金和两边老人照料', move: '是否迁港、由谁守住原工作和何时接家人',
      sourceIds: ['SRC-F14-GD-WATER-GUEST-CERTIFICATE', 'SRC-F14-GD-CUSTOMS'],
    },
    hankouport: {
      code: 'f11', place: '汉口码头、河街饭摊与车行之间', worksite: '码头货栈短驳点',
      object: '一块写着货号、件数和搬运班次的木牌', product: '按件交清的棉包、木箱和食材',
      boss: '码头领班郭长顺', coworker: '短驳工赵诚安', customer: '催送食材的饭馆孙荷香', supplier: '船行交件人蔡伯安', doctor: '河街济生诊所的罗医师',
      symptom1: '洪水后饮水不净造成的腹痛、发热和脱水', symptom2: '拉车搬包留下的膝伤、腰痛和手掌裂口',
      expense: '车份、房租、药钱和双方父母照料', move: '涨水或停航时先搬谁、工具放哪和谁继续挣钱',
      sourceIds: ['SRC-F11-HUBEI-DOCK-RECORDS', 'SRC-F11-WUHAN-FLOOD-1931'],
    },
    tianjinclerks: {
      code: 'f08', place: '天津手艺铺、邮务站与租住房之间', worksite: '成衣铺账桌和邮务递送点',
      object: '一张写明尺码、订金和取货日的成衣单', product: '按样核过的成衣与逐件登记的邮件',
      boss: '铺主韩守义', coworker: '核样女工刘瑞芳', customer: '来改冬衣的王太太', supplier: '布行送样人赵广成', doctor: '南市平民诊所的杜医师',
      symptom1: '冬季受寒后的高热、咽痛和耳痛', symptom2: '久坐抄账与缝纫造成的眼痛和腕伤',
      expense: '房租、煤钱和双方父母医药', move: '新岗位远离住处时由谁换工、谁照料老人',
      sourceIds: ['SRC-F08-TIANJIN-GUILDS', 'SRC-F08-TIANJIN-INDUSTRY'],
    },
    hankoucommerce: {
      code: 'f12', place: '汉口江汉商街、行栈与干货摊之间', worksite: '行栈账房和仓间',
      object: '一张分列货主、经手人、船期和受潮情况的货单', product: '分装干货与核过包装的寄卖货',
      boss: '行栈账房徐立臣', coworker: '仓栈验货人蔡伯安', customer: '自有摊位的蒋秀英', supplier: '母亲冯月娥的干货供货人', doctor: '江汉路惠民诊所的陈医师',
      symptom1: '误食变质干货后的腹痛、呕吐和发热', symptom2: '抄单盘货留下的眼痛、胃痛和腕伤',
      expense: '铺租、赊账、双方父母药钱和雇员工资', move: '是否共同开店、谁出库存以及失败后怎样分账',
      sourceIds: ['SRC-F12-HANKOU-CHAMBER', 'SRC-F12-JIANGHAN-ROAD'],
    },
    northeastsettlers: {
      code: 'f09', place: '东北邻屯、垦地与小站之间', worksite: '屯边垦地和农具修理棚',
      object: '一本画着地界、播种日和借用牲口的薄册', product: '按垄清点的粮豆与修好的农具',
      boss: '屯长赵守义', coworker: '邻屯农户孙福来', customer: '换农具的菜农赵春梅', supplier: '小站粮栈的金掌柜', doctor: '邻屯巡诊的朴医师',
      symptom1: '严寒后手脚冻伤、发热和伤口渗液', symptom2: '多年开荒留下的腰伤与慢性咳嗽',
      expense: '种子债、冬储煤粮和双方父母照料', move: '地权有争议时留下、换屯或去小站做工',
      sourceIds: ['SRC-F09-MIGRATION-CONTEXT', 'SRC-F09-MIXED-COMMUNITIES'],
    },
    southwestwarworkers: {
      code: 'f15', place: '西南迁入工厂、住区与防空洞之间', worksite: '迁入工厂民用维修间',
      object: '一张分列机器编号、停机原因和经手人的维修卡', product: '修复后的民用机件和仓务清单',
      boss: '维修领班蒋守文', coworker: '住区代课者何碧兰', customer: '来领生活器具的周师傅', supplier: '材料库登记员罗秋白', doctor: '工厂医务室的钱医师',
      symptom1: '空袭后耳鸣、失眠和突发心悸', symptom2: '夜班维修造成的手伤、腰痛和长期疲倦',
      expense: '租屋、两地家书、双方父母医药和战后迁费', move: '战后回原籍、留川还是分两地继续工作',
      sourceIds: ['SRC-F15-MOVED-INDUSTRY', 'SRC-F15-BOMBING'],
    },
    subeiartisans: {
      code: 'f02', place: '苏北乡村作坊、河埠与集市之间', worksite: '赶集摊位和农具修理桌',
      object: '一张写明修什么、用谁的料和何时取件的工单', product: '修好的镰刀、木桶与小批针线货',
      boss: '集市摊头周桂生', coworker: '缝补代写者韩月贞', customer: '带裂桶来修的王嫂', supplier: '镇江货行送小五金的经手人', doctor: '圩镇保生堂的许先生',
      symptom1: '锈钉划伤后红肿、发热和手指难屈', symptom2: '常年赶集挑担留下的肩痛与足底裂口',
      expense: '工具债、货款和双方父母药钱', move: '是否离村摆摊、谁保管工具和旧客怎样交代',
      sourceIds: ['SRC-F02-ZHENJIANG-CHAMBER', 'SRC-F02-SOCIAL-AFFAIRS'],
    },
    jiangnansilkwater: {
      code: 'f03', place: '江南水田、蚕房与丝厂之间', worksite: '蚕房缫丝灶和丝厂检验台',
      object: '一本写着蚕种、工票、丝重和受潮情况的小账', product: '分级蚕茧与检过粗细的生丝',
      boss: '丝厂领班陆水生', coworker: '检验女工沈月秀', customer: '收茧商陈掌柜', supplier: '送蚕种的合作户顾阿嫂', doctor: '水乡仁济所的吴医师',
      symptom1: '蚕房闷热后高热、头痛和持续乏力', symptom2: '缫丝热水造成的手部皮炎与关节痛',
      expense: '田租、蚕种、药钱和双方父母照料', move: '进丝厂、守蚕房或迁往亲族处时怎样分工',
      sourceIds: ['SRC-F03-WUXI-SILK', 'SRC-F03-SILK-ARCHIVE'],
    },
    northchinadroughtfarm: {
      code: 'f07', place: '华北旱地、庙会与铁路小站之间', worksite: '旱地麦田和庙会货摊',
      object: '一本分列粮债、驴车份额和短工工票的薄账', product: '留种麦、庙会小货与铁路短工工票',
      boss: '粮行管事孙守安', coworker: '季节农工冯安秀', customer: '来换留种粮的赵大嫂', supplier: '庙会货商刘掌柜', doctor: '县城施诊所的高医师',
      symptom1: '饥饿与风沙后持续咳嗽、发热和虚弱', symptom2: '拉车收割留下的膝伤与胃痛',
      expense: '粮债、牲口草料和双方父母医药', move: '旱年外出做工时谁守地、谁带老人和钱怎么寄回',
      sourceIds: ['SRC-F07-NORTH-FAMINE-1921', 'SRC-F07-TEMPLE-FAIR'],
    },
  };

  var effects = {
    parent: { relation: 2, mind: 1, money: -1 }, friend: { network: 2, relation: 1, money: -1 },
    spouse: { relation: 1, mind: 1, money: -2 }, health: { health: -2, money: -2, mind: -1 },
    work: { craft: 2, money: 1, health: -1 }, customer: { money: 1, network: 1, mind: -1 },
  };

  function parent(familyKey, key) {
    return (C.parentProfiles[familyKey] || {})[key] || {
      name: key === 'mother' ? '母亲' : '父亲', occupation: '维持家计', activities: ['核对当天家用'], words: ['“先把谁做了什么说清。”'],
    };
  }

  function contacts(familyKey) {
    return Object.keys((C.families[familyKey] || {}).contacts || {}).map(function (key) {
      var item = C.families[familyKey].contacts[key];
      return { name: item.label || item.name || '一名邻人', role: item.role || '有自己生计的熟人' };
    });
  }

  function spouseText(familyKey, makeText) {
    var profiles = C.spouseProfiles[familyKey] || {};
    return {
      男: makeText(profiles['男'] || { name: '伴侣', occupation: '有自己的工作', values: '共同商量生活安排' }),
      女: makeText(profiles['女'] || { name: '伴侣', occupation: '有自己的工作', values: '共同商量生活安排' }),
    };
  }

  function install(familyKey, profile, slug, category, title, text, scope) {
    var event = Object.assign({
      id: 'density-' + profile.code + '-' + slug,
      title: title,
      text: typeof text === 'string' ? text : text['男'],
      textByGender: typeof text === 'string' ? null : text,
      families: [familyKey],
      priority: 25,
      delta: effects[category],
      sourceIds: profile.sourceIds.slice(),
      reviewStatus: 'human-authored-source-linked-first-pass-reviewed',
      reviewNote: '已检查具名人物、地点、实物、矛盾、当年结果与后续影响；还需在全量五千场景完成后统一文字终审。',
      densityPack: 'family-life-v1',
      densityCategory: category,
      familyOriginOnly: true,
      densityFacets: ['named-person', 'specific-place', 'physical-object', 'conflict', 'same-year-result', 'later-consequence'],
    }, scope || {});
    C.ordinaryEvents.push(event);
  }

  function cleanPersonName(raw) {
    return String(raw || '一位熟人').replace(/（[^）]*）|\([^)]*\)/g, '').trim() || '一位熟人';
  }

  Object.keys(profiles).forEach(function (familyKey) {
    var p = profiles[familyKey];
    var mother = parent(familyKey, 'mother');
    var father = parent(familyKey, 'father');
    var people = contacts(familyKey);
    var friendA = people[0] || { name: p.coworker, role: '邻人' };
    var friendB = people[1] || people[0] || { name: p.customer, role: '熟人' };
    var friendAName = cleanPersonName(friendA.name);
    var friendBName = cleanPersonName(friendB.name);

    install(familyKey, p, 'parent-mother', 'parent', mother.name + '的灯下小账',
      '夜深油灯如豆，在' + p.place + '，' + mother.name + '刚忙完手头活计，又俯身' + mother.activities[0] + '，把' + p.object + '、零碎进项和压箱底的药钱分门别类码进布包。家里有人想把那点零钱先挪去补公账，她轻轻按住包袱叹了口气：“' + String(mother.words[0]).replace(/[“”]/g, '') + '”那晚虽少还了一笔旧债，一家人却头一回晓得母亲心里藏着多少精细打算。',
      { minAge: 5, maxAge: 22 });
    install(familyKey, p, 'parent-father', 'parent', father.name + '带回来的实诚口信',
      '傍晚收工回到' + p.place + '，' + father.name + '抖落一身灰土，' + father.activities[0] + '。家里原本指望这次门路能一口气填平' + p.expense + '，他却拿出' + p.object + '一笔笔算给大家听：哪些已现结、哪些还得等秋后、哪些东家压根没松口。这回虽只补上一小截缺口，你却记住了父亲那份不吹嘘、不糊弄的实在劲。',
      { minAge: 9, maxAge: 28 });
    install(familyKey, p, 'friend-shared-object', 'friend', friendAName + '登门归还旧物',
      '在' + p.place + '，' + friendAName + '前日急借走' + p.object + '，原说两天便还。到了日子偏赶上对方家里出了急事脱不开身，却仍托街坊捎了口信和一小包点心过来致歉，第三天清早就把物件擦洗干净原样送回。人情往来贵在有交代，自那回起，你们俩往后搭手做事反而更信得过彼此。',
      { minAge: 11, maxAge: 35 });
    install(familyKey, p, 'friend-separate-choice', 'friend', friendBName + '各自奔前程',
      '在' + p.place + '的巷口茶棚里，' + friendBName + '端着粗瓷碗同你深谈了半晌，坦言家里老小实在走不开，这回没法随你一道谋划「' + p.move + '」。临别前两人拌了几句嘴，转头又各自软下口气，把共摊过的零钱与' + p.object + '清点明白，互留了往后捎信的铺号。山高水长，同路一程已是缘分，往后各有各的奔头。',
      { minAge: 16, maxAge: 43 });
    install(familyKey, p, 'spouse-household-ledger', 'spouse', '油灯下的家用三本账',
      spouseText(familyKey, function (spouse) {
        return '在' + p.place + '，' + spouse.name + '下工回来见家里还没商量就打算挪其工钱去贴补' + p.expense + '，一时委屈与火气一齐涌上来。两人隔着油灯争到半夜，最后各自冷静下来，摊开纸笔把日常米面、应急余钱与两边老人孝敬分成三栏记明。话虽说得直接，心里那股闷气倒散了大半。';
      }), { minAge: 21, maxAge: 48, requiresSubjectNotStatus: { spouse: 'not-met' } });
    install(familyKey, p, 'spouse-work-move', 'spouse', '去留之间的深夜长谈',
      spouseText(familyKey, function (spouse) {
        return spouse.name + '在' + p.place + '拿回一纸难得的新岗位复信，偏巧同你盘算的「' + p.move + '」撞了车。谁都不愿轻易丢掉辛苦挣来的体面营生，又不舍得分隔两地。两人把房租、路费与双方老亲的照应一条条摆上桌，终究定下先试着两头奔走半年，届时再看光景重新打算。';
      }), { minAge: 24, maxAge: 52, requiresSubjectNotStatus: { spouse: 'not-met' } });
    install(familyKey, p, 'health-acute', 'health', p.symptom1 + '绊住了脚步',
      '在' + p.place + '连日奔波，你先觉' + p.symptom1 + '，咬牙撑着赶到' + p.worksite + '，不到半日便眼前发黑再也站不住。' + p.doctor + '把过脉摇了摇头，嘱咐这回绝不能硬顶，须抓药卧床静养。家里为这两天停工、药钱和照料人手忙得团团转，虽服药后渐缓，身子骨到底薄了一层。',
      { minAge: 8, maxAge: 38 });
    install(familyKey, p, 'health-chronic', 'health', '落下的老毛病 · ' + p.symptom2,
      '年岁渐长，这日在' + p.worksite + '正忙着，旧日攒下的' + p.symptom2 + '忽然发作，手上一抖差点误了活计。多亏' + p.coworker + '眼疾手快替你接了半晌班，' + p.doctor + '诊过也叹这是常年劳损落下的病根，只能减活慢养。你花钱抓了调理汤药、跟东家商量挪换轻省活，头一回真切感到岁月不饶人。',
      { minAge: 39, maxAge: 72 });
    install(familyKey, p, 'work-boss-order', 'work', p.boss + '压下来的急活',
      '在' + p.worksite + '，' + p.boss + '临近收工忽然丢来一批' + p.product + '催着连夜赶完，却含糊不提损耗算谁的。你拉上' + p.coworker + '，按' + p.object + '逐件清点成色与数目，先把本分能保的那一截漂漂亮亮干完交差。虽少挣了点赶工赏钱，次月盘账查出坏货时，却稳稳保住了自己的清白饭碗。',
      { minAge: 17, maxAge: 55 });
    install(familyKey, p, 'work-colleague-error', 'work', p.coworker + '出岔子的那个傍晚',
      p.coworker + '在' + p.worksite + '一时忙乱抄错了' + p.product + '的批号，偏巧' + p.customer + '已经上门催取。你没落井下石，也没替对方糊里糊涂背黑锅，而是翻出' + p.object + '陪着核清错处，两人掌灯加班连夜补救。虽然各自扣了点工钱，可这一回处事公道，连主顾都暗暗竖起大拇指。',
      { minAge: 20, maxAge: 59 });
    install(familyKey, p, 'customer-complaint', 'customer', p.customer + '提着旧单找上门',
      p.customer + '大步跨进' + p.worksite + '，把' + p.object + '往桌上一拍，气冲冲指出收到的' + p.product + '跟原先说好的成色对不上。你没拿熟客情面敷衍，当场拆检核实，痛快退还了差价并重定了交期。这一单虽少赚了几个钱，反倒把这位挑剔主顾的心留得死死的。',
      { minAge: 21, maxAge: 63 });
    install(familyKey, p, 'customer-credit', 'customer', p.supplier + '先清旧账再发新货',
      '在' + p.place + '，' + p.supplier + '拉来新一批' + p.product + '，却先掏出泛黄的旧折子要求结清前欠、写明货期才肯卸车。你没死撑面子硬赊，把' + p.object + '、现钞底数和滞销风险一五一十摆上台面，最终只进了一半急需的货。买卖虽收小了一圈，晚上关上门却睡得格外踏实。',
      { minAge: 25, maxAge: 67 });
  });

  C.densityExpansion = C.densityExpansion || {};
  C.densityExpansion.familyLifeV1 = {
    version: '0.7.23', familyCount: Object.keys(profiles).length, scenesPerFamily: 12,
    sceneCount: Object.keys(profiles).length * 12,
    categories: ['parent', 'friend', 'spouse', 'health', 'work', 'customer'],
    note: '第一批家庭具体生活密度包；不代表五千条场景总门槛已经完成。',
  };
})(typeof window !== 'undefined' ? window : globalThis);
