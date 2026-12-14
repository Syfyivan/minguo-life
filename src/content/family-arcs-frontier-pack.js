// 全 18 家庭内容平权（批次三 · 铁道、迁川与西北 4 家 + 广东侨乡余下 2 位父母轨迹）：
// 覆盖 northeastrailworkers / southwestwarworkers / guanzhongirrigation / xianartisans (+ guangdongqiaoxiang 补全)
// 每家均配备：1 部专属 4 幕家族列传（16 幕）+ 4 桩专属突发/叩门/奇迹（16 桩）+ 全部核心熟人跨年代 lifeBeats（26 人）

function post49Zone(state) {
  const ch = state.post1949Choice || 'mainland';
  if (ch === 'mainland') return 'mainland';
  if (['hong-kong', 'taiwan', 'macau'].includes(ch)) return 'hktwmo';
  return 'overseas';
}

export const FRONTIER_FAMILY_ARCS = [
  // =========================================================================
  // 1. 东北铁路、矿业与附属服务工人家（northeastrailworkers）：《铁北钢轨 · 蒸汽鸣笛记》
  // =========================================================================
  {
    id: 'arc-fam-northeastrailworkers',
    title: '铁北钢轨 · 蒸汽鸣笛记',
    category: 'family-saga',
    families: ['northeastrailworkers'],
    summary: '长春铁北漫天飞雪的钢轨、机务段汽笛、俄汉双语货单与工区医务室，见证着东北铁路工人家庭半个世纪的硬朗坚守。',
    initCast: () => ({
      foreman: '赵万顺',
      translator: '安娜·彼得罗娃',
      nurse: '孙瑞琴',
      sibling: '韩秋生',
    }),
    startCondition: (state) => state.familyKey === 'northeastrailworkers' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 铁北试班与多语货单',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `初冬铁北风硬如刀，中东与南满联运货场积压了一列急需转运的洋货专列。工头${arc.cast.foreman}放出两个机务段试班名额，但要先过识单与清点工具关；车站翻译文书${arc.cast.translator}正因一页涂改模糊的俄汉货单皱眉，若能在发车前核清件数，工头必对你刮目相看。`,
        options: [
          {
            id: 'help-anna-check',
            label: '帮安娜·彼得罗娃逐箱核对铅封编号与俄文标码，在鸣笛前查出两箱错装货件',
            hint: '赢得车站文书与工头双重赏识，学识与外语眼界骤升',
            delta: { knowledge: 5, fame: 4, network: 4, position: 3 },
            channels: ['correspondence'],
            setFlags: { act1: 'clerk-star' },
            recap: () => '铁北试班首夜你协助安娜查清多语错装货箱，凭细心与灵性赢得路局上下青睐。',
            outcome: (s, arc) => `${arc.cast.translator}蓝眼睛一亮，用带着口音却真诚的中文连声夸赞：“好样的年轻人！往后晚上我教你认车站俄文和机械简图！”${arc.cast.foreman}当场把正式工牌拍在了你掌心。`,
            fact: () => '年少试班时协助车站翻译安娜查出错装国际货箱，赢得路局正式工位。',
          },
          {
            id: 'master-wrench',
            label: '跟着赵万顺钻进冒着蒸汽的机车检修坑苦练扳手钳工，靠硬手艺拿稳试班名额',
            hint: '练出一手吃香铁路机修手艺，工钱稳步走高',
            economyDelta: { cash: 2.2 },
            delta: { craft: 6, body: 2, position: 3 },
            setFlags: { act1: 'mechanic' },
            recap: () => '你一头扎进蒸汽机车检修坑苦练钳工，凭硬手艺拿稳铁北机务段正职。',
            outcome: (s, arc) => `满脸煤灰钻出地沟时，你已把制动阀拆装得丝毫不差。${arc.cast.foreman}递过一块粗毛巾哈哈大笑：“咱们铁北工人就认手底下见真章！”`,
            fact: () => '在长春铁北机务段苦练机车钳工手艺，凭真本事站稳脚跟。',
          },
          {
            id: 'back-sibling-school',
            label: '自己接下最累的煤场搬运短班挣现钱，把脱产进修机修夜校的机会让给韩秋生',
            hint: '吃苦护弟妹，现钞与亲情双厚',
            economyDelta: { cash: 2.8 },
            delta: { body: 2, health: -1, relation: 6, mind: 2 },
            setFlags: { act1: 'sacrificed' },
            recap: () => '你扛起煤场重活挣现钱，把珍贵的机修进修班名额让给了手足韩秋生。',
            outcome: (s, arc) => `${arc.cast.sibling}攥着录取通知眼眶通红：“哥姐，这本机修笔记我每天回来一字不落地讲给你听，咱们一起出人头地！”`,
            fact: () => '扛起货场重活成全手足韩秋生攻读铁路机修班，兄妹同心。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 严寒断轨与工区救护',
        minAge: 21,
        maxAge: 34,
        minGapYears: 4,
        prompt: (s, arc) => `零下三十五度寒流突袭，铁北线外道岔钢轨脆裂，一列满载旅客和煤粮的晚班车眼看半个钟头后就要进站！${arc.cast.foreman}在抢修中砸伤了小腿血流不止，工区护理${arc.cast.nurse}正急着止血包扎，铁轨上的夹板螺栓却还差最后一道紧固！`,
        options: [
          {
            id: 'fix-rail-freeze',
            label: '接过沉重道钉锤顶着刺骨北风抢紧夹板、挥起红提灯引列车安全慢速过岔',
            hint: '冒冻伤风险救下整列旅客性命，铁北威望空前',
            delta: { craft: 4, fame: 8, body: 2, health: -2, position: 4 },
            economyDelta: { cash: 3.0 },
            setFlags: { act2: 'rail-hero' },
            recap: () => '酷寒钢轨脆裂之夜你顶风抢修并执灯护送客车平安过岔，救下整列旅客。',
            outcome: (s, arc) => `蒸汽机车喷着滚滚白雾稳稳驶过道岔，司机探出头拉响三声长笛致敬！养好伤的${arc.cast.foreman}逢人便说你是铁北第一条硬汉/巾帼。`,
            fact: () => '严寒断轨之夜冒冻抢修道岔护送客车脱险，名震长春铁北工区。',
            endingFact: true,
          },
          {
            id: 'rescue-and-signal',
            label: '立刻帮孙瑞琴抬走负伤工头防冻坏失血，同时跑回信号楼发急电让列车提前停站',
            hint: '冷静守程序救人又保车，医护与路局皆服你稳重',
            delta: { mind: 5, relation: 6, network: 4, fame: 4 },
            setFlags: { act2: 'safe-signal' },
            recap: () => '断轨险情中你冷静发急电截停客车并协助孙瑞琴抢救负伤工头，零伤亡化解大祸。',
            outcome: (s, arc) => `${arc.cast.nurse}抹着额头冷汗长舒一口气：“要不是你当机立断抬他进暖屋止血、又及时通知信号楼，今晚可就出两条人命了！”`,
            fact: () => '严寒断轨险情中冷静截停客车并协助救护负伤工头，化险为夷。',
          },
          {
            id: 'help-anna-archive',
            label: '趁路局整顿寒冬规程，协助安娜与孙瑞琴起草一份铁路工人冬防劳保与伤病赔付条陈',
            hint: '改善全工区弟兄的冬日处境，学识与人脉并进',
            delta: { knowledge: 5, network: 5, fame: 5, relation: 4 },
            setFlags: { act2: 'safety-charter' },
            recap: () => '你与安娜、孙瑞琴联合推动铁路工区冬防劳保条陈，替数百户铁路家庭争得实惠。',
            outcome: () => '新规贴上宿舍布告栏那天，工友们领到了加厚棉手套和免费伤药配额，铁北宿舍区暖意融融。',
            fact: () => '联合路局同僚促成铁北冬防劳保与工伤照护改善，惠及全工区。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 战后抢修“死火机车”',
        minAge: 30,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `新中国东北铁路全线大会战，铁北老机务段掀起技术革新热潮。老工友${arc.cast.foreman}、${arc.cast.nurse}和如今已成技术员的${arc.cast.sibling}聚在车间里，邀你挑大梁领衔修复两台遗留多年的老式蒸汽机车头。`;
          }
          return `战后东北局势风云变幻，机务段停着三台被炸毁锅炉的“死火机车”，缺零件又缺煤，许多外籍与旧职员纷纷打包离去。翻译${arc.cast.translator}临离别前悄悄将一整箱精密公英制机车维修手册托付给你，问你是留守抢修机车撑起通车命脉，还是趁乱南下入关另谋新路？`;
        },
        options: [
          {
            id: 'revive-locomotive',
            label: '接下安娜的维修手册日夜带队拆拼旧件，硬把“死火机车”重新烧旺汽笛开上干线',
            hint: '立下震撼路局的大功，成为最受倚重的铁路老总工',
            economyDelta: { cash: 4.0, toolsAndStock: 2.0 },
            delta: { craft: 7, fame: 8, position: 6 },
            setFlags: { act3: 'revived-train' },
            recap: () => '你凭安娜托付的维修手册带队拼修起战损蒸汽机车，汽笛重鸣震撼铁北全段。',
            outcome: () => '当沉寂三年的老机车轰隆喷出雪白蒸汽滑出库房，全段数百名工人齐齐抛起棉帽欢呼！',
            fact: () => '战后借珍贵维修手册带队修复报废蒸汽机车，立下路局头功。',
            endingFact: true,
          },
          {
            id: 'protect-depot-folk',
            label: '先顾全铁北宿舍老弱，联合孙瑞琴把工区煤仓和药房稳妥守住，熬过动荡交接期',
            hint: '零损失守住全宿舍区平安，人情声望俱佳',
            economyDelta: { grain: 2.5 },
            delta: { relation: 7, fame: 6, mind: 4 },
            setFlags: { act3: 'protected-depot' },
            recap: () => '动荡交接岁月里你与孙瑞琴守住铁北宿舍煤仓与医务室，护全百户铁路人家平安。',
            outcome: () => '外面炮声隆隆，铁北宿舍区火炕不灭、伤病有药，老少街坊全都记着你的大恩。',
            fact: () => '战后动荡期守住铁北工区煤仓与医务室，护佑百余户铁路家口。',
          },
          {
            id: 'escort-anna-farewell',
            label: '帮安娜妥善打点行装平安离境，同时收存好她的外文技工藏书为全家留足退路',
            hint: '重情重义且获赠珍贵外语与技术资产',
            economyDelta: { goldOrFx: 2.0 },
            delta: { knowledge: 5, relation: 5, network: 5 },
            setFlags: { act3: 'farewell-anna' },
            recap: () => '乱世离别之际你护送老友安娜平安登车，她将毕生珍藏的俄英技术词典与怀表赠你留念。',
            outcome: (s, arc) => `站台飘雪，${arc.cast.translator}挥着围巾用中文喊道：“老朋友，保重！铁轨连着远方，我们心里永远记得铁北！”`,
            fact: () => '乱世中重义护送旧友安娜平安离境，珍藏其所赠外文技术典籍。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 钢铁长龙与老工牌',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1955,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `新一代内燃机车呼啸着驶过长春铁北高架桥。你摩挲着那枚磨得发亮的铜质老铁路工牌，满头白发的${arc.cast.foreman}、${arc.cast.nurse}和${arc.cast.sibling}聚在职工俱乐部礼堂，请你戴上大红花上台给新进段的小伙姑娘讲讲铁北半个世纪的钢轨春秋。`;
          }
          return `客居他乡多年，每听见远处火车汽笛仍会心头一动。这日收到${arc.cast.sibling}寄来的旧照与家书，信里说铁北老机务段早换上了崭新大机车，当年一起修过道岔的孙护士与老工友们都托信向你问安。`;
        },
        options: [
          {
            id: 'train-next-rail',
            label: '走上讲台把严寒查轨、敬畏每颗道钉的铁路规矩传给新一代年轻技工',
            hint: '一生工匠精神薪火相传，荣光满怀',
            delta: { fame: 7, mind: 6, relation: 6, craft: 3 },
            recap: () => '晚年重登铁北机务段讲台，将半生敬畏钢轨与守望工友的铁路魂传给新一代。',
            outcome: () => '礼堂响起雷鸣般掌声，窗外正好一列特快鸣笛掠过——几代东北铁路人拿青春铺就的钢铁长龙，正奔向更远的远方。',
            fact: () => '晚年向新一代铁路技工传授铁北半世安全匠心，荣享崇高敬重。',
            endingFact: true,
          },
          {
            id: 'gather-old-crew',
            label: '婉拒繁复场面，约上老工友围坐小酒馆吃一盘锅包肉喝两盅热老白干话当年',
            hint: '真挚酣畅的战友情谊，晚年身心舒泰',
            delta: { health: 4, mind: 6, relation: 8 },
            recap: () => '晚年与铁北老工友围炉畅饮，半世冰雪与汽笛声化作一桌暖酒笑谈。',
            outcome: () => '酒过三巡，老哥几个拍着大腿回忆零下三十度抢道岔的那一夜，笑声穿透了整个冬夜。',
            fact: () => '晚年与铁北机务段老工友把酒话旧，半生情谊滚烫如初。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. 西南战时迁入工厂与基层事务家（southwestwarworkers, born 1930）：《江北雾灯 · 迁川机床记》
  // =========================================================================
  {
    id: 'arc-fam-southwestwarworkers',
    title: '江北雾灯 · 迁川机床记',
    category: 'family-saga',
    families: ['southwestwarworkers'],
    summary: '1938 年逆江迁川的精密机床、嘉陵江畔防空洞的煤油灯，以及山城老院的烟火情，铸就了 1930 一代迁厂子弟的半生传奇。',
    initCast: () => ({
      director: '赵克俭',
      landlady: '周碧云',
      nurse: '熊瑞芳',
      sibling: '郭静宜',
    }),
    // 注意：southwestwarworkers 生于 1930 年，14 岁已是 1944 年！
    startCondition: (state) => state.familyKey === 'southwestwarworkers' && state.age >= 14 && state.age <= 22 && state.year <= 1953,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 雾都防空洞与核心模具箱',
        minAge: 14,
        maxAge: 22,
        minGapYears: 0,
        prompt: (s, arc) => `嘉陵江晨雾未散，防空警报突然拉响，江北迁建厂区一片忙乱！仓管负责人${arc.cast.director}正抢着把两箱从汉口一路背入四川的精密母机模具往山洞里搬，不巧脚下一滑扭了腰；同时山坡老院房东${arc.cast.landlady}和妹妹${arc.cast.sibling}还在半坡石梯上扶着病弱长辈，诊疗点护士${arc.cast.nurse}高喊大家快进洞！`,
        options: [
          {
            id: 'carry-molds-and-help',
            label: '先扶稳妹妹与周阿姨进洞，再折返与赵克俭咬牙抬起沉重模具箱冲进山洞',
            hint: '护住全家又立大功，厂区上下视你为少年柱石',
            delta: { body: 2, health: -1, craft: 4, fame: 6, relation: 4 },
            setFlags: { act1: 'saved-molds' },
            recap: () => '山城警报拉响之际你护老扶幼又折返抢出汉口迁川母机模具，名动江北厂区。',
            outcome: (s, arc) => `警报解除后，车间外墙挨了弹片，可山洞里两箱价值连城的精密模具毫发无伤！${arc.cast.director}扶着老腰赞叹：“这批机器从汉口保到重庆，全靠你接上了这口气！”`,
            fact: () => '年少时在重庆江北空袭警报下冒险抢出汉口迁川精密模具，立功厂区。',
          },
          {
            id: 'assist-clinic-ward',
            label: '帮熊瑞芳迅速将厂区诊疗点的磺胺急救箱与担架抢进防空洞，救护碰伤工友',
            hint: '沉着医护之风大受好评，解锁人情与医务门路',
            delta: { knowledge: 4, mind: 4, relation: 6, network: 3 },
            setFlags: { act1: 'clinic-helper' },
            recap: () => '你在江北空袭警报中协助护士熊瑞芳抢运药箱救护伤员，展露过人沉稳。',
            outcome: (s, arc) => `${arc.cast.nurse}一边包扎一边夸你手稳心细：“小小年纪见血不慌，往后厂医院或卫生所缺人我头一个举荐你！”`,
            fact: () => '山城防空洞抢险中协助护士熊瑞芳保住急药并救护伤员。',
          },
          {
            id: 'guard-family-books',
            label: '护着周碧云和妹妹安全进洞，顺手抢出全家积蓄罐和厂里历年技术图纸簿',
            hint: '周全务实，家里与技术账本两不误',
            economyDelta: { cash: 1.8 },
            delta: { mind: 4, knowledge: 3, relation: 4 },
            setFlags: { act1: 'guarded-home' },
            recap: () => '你沉着护住妹妹与老房东平安避险，并抢出了珍贵技术图纸与全家细软。',
            outcome: (s, arc) => `走出山洞时，${arc.cast.landlady}直拍胸口夸你比大人还周到，当月主动免了你家半月房租。`,
            fact: () => '空袭警报中周全护佑家人邻里并保全厂区图纸，深受山城街坊信赖。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 复员留渝与川汉新路',
        minAge: 19,
        maxAge: 31,
        minGapYears: 4,
        prompt: (s, arc) => `烽火渐远、新纪元开启，许多当年从江汉随厂入川的技工面临去留抉择：有的想坐江轮东返武汉老家，有的扎根重庆江北扩建新厂。仓管${arc.cast.director}邀你进厂核心技改科挑大梁，妹妹${arc.cast.sibling}正准备报考高校或会计中专，而本地房东${arc.cast.landlady}依依不舍端来一锅腊肉汤送行或挽留。`,
        options: [
          {
            id: 'root-in-factory',
            label: '接过老一辈迁川技工的衣钵，立志扎根实业攻克高精度机床国产零件试制',
            hint: '手艺与职业地位大跃升，奠定后半生稳固事业',
            economyDelta: { cash: 3.5 },
            delta: { craft: 6, knowledge: 4, position: 5, fame: 4 },
            setFlags: { act2: 'chief-tech' },
            recap: () => '战后改制之际你勇挑技改重担，带领江北老厂试制出首批国产高精度零件。',
            outcome: (s, arc) => `新零件装上老汉口母机运转如飞，${arc.cast.director}激动地拍着车床：“老祖宗背进四川的机器，终于在你们年轻人手里脱胎换骨了！”`,
            fact: () => '挑起迁川老厂技术革新大梁，试制成功国产精密机床部件。',
            endingFact: true,
          },
          {
            id: 'support-sibling-edu',
            label: '先稳妥做着仓务与基层统计拿定薪，省吃俭用全力供郭静宜读完大学或专业校',
            hint: '一家出高材生，亲情与家族眼界大跨步',
            minCash: 2.0,
            economyDelta: { cash: -2.0 },
            delta: { relation: 7, mind: 4, knowledge: 3, network: 3 },
            setFlags: { act2: 'backed-sister' },
            recap: () => '你省俭薪俸全力供妹妹郭静宜完成深造，替家门培养出新一代专业栋梁。',
            outcome: (s, arc) => `${arc.cast.sibling}拿到毕业证书头一件事便是买了一块新上海牌手表戴在你腕上，眼泪扑簌簌往下掉。`,
            fact: () => '节衣缩食全力供养妹妹郭静宜完成高等教育，成就家门栋梁。',
          },
          {
            id: 'build-local-bond',
            label: '帮周碧云与周边老街坊修缮山城石梯、合办厂区夜校与互助托儿点，川汉一家亲',
            hint: '彻底融入巴蜀水土，人情口碑遍及江北',
            delta: { relation: 7, fame: 6, network: 5 },
            setFlags: { act2: 'community-bridge' },
            recap: () => '你热心筹办厂区托儿点与夜校，消弭了外省迁厂工与山城本地街坊的隔阂。',
            outcome: (s, arc) => `${arc.cast.landlady}逢人就夸：“啥子外地人本地人？住进咱江北坡院、帮街坊带娃修路的，全是一家人！”`,
            fact: () => '创办江北厂区互助托儿点与夜校，赢得川汉两地街坊一致赞誉。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 艰苦攻关与山城风雨',
        minAge: 29,
        maxAge: 46,
        minGapYears: 5,
        prompt: (s, arc) => `进入六七十年代，西南迎来大三线建设热潮，老厂承担起成套机械与医院精密器械攻关任务，偏偏外援配件断供、连年暑热又让不少老师傅累出胃病肺疾。护士${arc.cast.nurse}担心你熬坏身子，${arc.cast.director}却指着图纸上最后一道公差难关向你求助。`,
        options: [
          {
            id: 'solve-tolerance',
            label: '住进车间半月反复磨削测算，凭巧思土洋结合硬把公差卡进发丝十分之一',
            hint: '技艺登峰造极，荣获全厂最高技术荣誉',
            economyDelta: { cash: 4.0 },
            delta: { craft: 7, knowledge: 5, fame: 7, health: -2 },
            setFlags: { act3: 'master-craft' },
            recap: () => '外援断供关头你土洋结合攻克精密公差难关，成为大后方机械界响当当的劳模总师。',
            outcome: () => '验收仪指针稳稳停在红线之内，车间里爆发出震耳欢呼。你的名字连同革新工艺被郑重写进了厂史馆。',
            fact: () => '在配件断供之际土洋结合攻克核心精密公差难关，名载厂史。',
            endingFact: true,
          },
          {
            id: 'guard-workers-health',
            label: '坚持合理排班、联手熊瑞芳在车间配齐防暑绿豆汤与劳保口罩，稳扎稳打保人又保产',
            hint: '护住工友健康与人心，虽晚十天完工却零事故',
            delta: { health: 3, relation: 7, fame: 6, mind: 4 },
            setFlags: { act3: 'humane-lead' },
            recap: () => '攻关最紧时你坚持科学轮班与防暑护工，做到零工伤零中暑圆满交卷。',
            outcome: (s, arc) => `${arc.cast.nurse}由衷竖起拇指：“机器坏了还能修，人垮了一家就塌了！有你这样的好带头人，大伙心里最服气。”`,
            fact: () => '技术攻关期间坚持科学轮班与防暑护工，创下零事故佳绩。',
          },
          {
            id: 'train-apprentices',
            label: '把历年积累的拆装笔记印成小册子手把手带出十二名年轻徒弟，集体合力啃下硬骨头',
            hint: '桃李满车间，既不透支自身又收获深厚传承',
            delta: { knowledge: 4, network: 6, relation: 5, craft: 3 },
            setFlags: { act3: 'mentor' },
            recap: () => '你编印实用技工手册倾囊带出十二名精锐徒弟，合力完成了高难攻关。',
            outcome: () => '十二个小伙姑娘轮番上阵配合默契，不仅漂亮交差，往后几十年全厂骨干大半都是你门下弟子。',
            fact: () => '编印实操工艺笔记带出十二名技术骨干，薪火相传。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 两江灯火与改革春风',
        minAge: 48,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1978,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `改革开放春风吹暖巴蜀山城，两江之上跨江大桥与高楼拔地而起。当年一起躲过防空洞、熬过攻关夜的${arc.cast.nurse}、${arc.cast.sibling}和满车间徒弟在朝天门江畔摆起热腾腾的九宫格老火锅，邀你把当年汉口迁川一路走来的故事讲给新一辈工程师听。`;
          }
          return `客居异乡步入鬓白之年，一封自重庆江北寄来的厚信里夹着几张两江夜景彩照——${arc.cast.sibling}和老同事${arc.cast.nurse}在信里欣喜地说，老迁建厂区如今成了现代机械产业园，当年保下的那台汉口老母机被擦得锃亮摆进了展厅正中。`;
        },
        options: [
          {
            id: 'toast-chongqing',
            label: '举杯敬嘉陵江与滚烫山城烟火，嘱咐后辈把这份不怕难的迁川精气神传下去',
            hint: '豪迈通透，半生实业梦终得辉煌回响',
            delta: { mind: 6, fame: 6, relation: 7, health: 3 },
            recap: () => '晚年在两江灯火与火锅热气中与故友徒弟举杯，见证老迁川机床走进崭新时代。',
            outcome: () => '两江倒映着万家璀璨灯火，江风吹散了半个世纪的防空雾霭。生于 1930 的这一代人，终于亲眼看见了繁华太平的盛景。',
            fact: () => '晚年在山城两江灯火中见证迁川老厂焕发新生，桃李满堂。',
            endingFact: true,
          },
          {
            id: 'advise-new-firm',
            label: '应邀替改制后的新机械厂免费做两年工艺顾问，把压箱底的老图纸全数字化归档',
            hint: '余热生辉、口碑与晚年体面俱臻极境',
            economyDelta: { cash: 3.0 },
            delta: { craft: 4, fame: 8, knowledge: 4, mind: 5 },
            recap: () => '晚年发挥余热将半世纪迁川机械图纸整理归档，受全行业尊为元老匠师。',
            outcome: () => '一张张泛黄蓝图在年轻工程师手里重新焕发生机，老厂长握着你的手连声称谢，这份体面足慰平生。',
            fact: () => '晚年重返老厂整理半世纪迁川工艺图谱，获全行业崇高敬重。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. 关中灌溉迁移家（guanzhongirrigation）：《渭原水牌 · 关中麦渠记》
  // =========================================================================
  {
    id: 'arc-fam-guanzhongirrigation',
    title: '渭原水牌 · 关中麦渠记',
    category: 'family-saga',
    families: ['guanzhongirrigation'],
    summary: '关中东原的古老水渠、一块按时辰轮灌的枣木水牌，系着八百里秦川农家旱年保苗、丰年丰收的血脉。',
    initCast: () => ({
      keeper: '魏永年',
      widow: '乔三娥',
      hauler: '高顺来',
      dealer: '刘掌柜',
    }),
    startCondition: (state) => state.familyKey === 'guanzhongirrigation' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 东原大旱与枣木轮水牌',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `关中春夏大旱，渭原支渠水流细如线。上游两户霸道财主私堵木闸抢水，下游孤寡农妇${arc.cast.widow}和十几户贫农的麦地干裂得能塞进巴掌！管水记账的${arc.cast.keeper}拿着祖传枣木水牌急得直转圈，粮店${arc.cast.dealer}则在集口囤麦看涨，车夫${arc.cast.hauler}悄悄说邻县兴修新泾惠渠正招工给麦面。`,
        options: [
          {
            id: 'enforce-water-tally',
            label: '陪魏永年提着祖传水牌与历年渠账去公所据理拍案，硬逼上游按时辰放水救下游',
            hint: '直面强豪立住东原公道，乡邻无不拥戴',
            economyDelta: { grain: 2.4 },
            delta: { fame: 6, mind: 4, relation: 6, network: 3 },
            setFlags: { act1: 'water-justice' },
            recap: () => '关中大旱争水时你护着魏永年亮出老渠账拍案维权，替下游十几户抢回救命浇麦水。',
            outcome: (s, arc) => `木闸吱呀提起，清亮渠水欢快漫过干裂麦田，${arc.cast.widow}拉着全家在渠埂上连连作揖。${arc.cast.keeper}郑重把副水牌塞进你手心：“往后东原水账就靠你接着记公道！”`,
            fact: () => '关中大旱争水风波中据旧渠账维权放闸，保住下游十余户麦收。',
          },
          {
            id: 'work-new-canal',
            label: '跟着高顺来去修筑新式石砌引水总渠做工换白面，既救眼前荒又学水利修造真本事',
            hint: '现粮充足且学会真水利工程手艺',
            economyDelta: { grain: 2.6, cash: 1.5 },
            delta: { body: 3, craft: 5, knowledge: 2 },
            setFlags: { act1: 'canal-builder' },
            recap: () => '大旱之年你随高顺来投身关中新渠修筑，既换回救命麦面又练出石砌水利硬手艺。',
            outcome: () => '修通放水那日，滚滚清泉顺着水泥石渠涌向千里渭原，连老工程师都夸你筑闸稳当得像老师傅。',
            fact: () => '大旱之年参加关中新式水利修渠，凭双手换粮并掌握筑渠工艺。',
          },
          {
            id: 'barter-yarn-grain',
            label: '帮乔三娥与自家亲族把织好的关中粗布连夜赶大车运去集市换刘掌柜的救荒麦种',
            hint: '以工副业避开旱灾，稳妥护住一家老小',
            economyDelta: { grain: 2.0, cash: 1.8 },
            delta: { network: 4, relation: 4, craft: 2 },
            setFlags: { act1: 'cloth-barter' },
            recap: () => '大旱之时你组织乡亲织布换粮，靠商贸变通护住东原几户口粮。',
            outcome: (s, arc) => `${arc.cast.dealer}捏着厚实耐穿的关中土布满意点头，爽快多添了半斗陈麦。`,
            fact: () => '关中大旱中组织土布换粮自救，护住家门与亲族安稳度荒。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 关中灾后迁移与粮行赊种',
        minAge: 21,
        maxAge: 34,
        minGapYears: 4,
        prompt: (s, arc) => `旱涝加上连年兵差，东原不少人家被迫推着独轮车西迁宝鸡、西安寻活路。粮店${arc.cast.dealer}提出愿把一批抗旱硬红麦种分期赊给你带乡邻复耕；车夫${arc.cast.hauler}则约你趁陇海铁路西延，一起倒运关中棉花和陕南药材去西安赚大钱。`,
        options: [
          {
            id: 'lead-replanting',
            label: '挑头替留乡十户担保赊下刘掌柜的抗旱硬红麦种，修清支渠守住关中老家根基',
            hint: '深耕乡土与田产，秋后丰收威望与存粮齐升',
            economyDelta: { grain: 3.5, property: 2.0 },
            delta: { fame: 6, relation: 6, position: 4 },
            setFlags: { act2: 'stayed-root' },
            recap: () => '灾后你担保赊来抗旱硬红麦种并率众清淤修渠，让关中东原重新麦浪滚滚。',
            outcome: () => '秋收硬红麦磨出的面粉又香又筋道，十户人家准时还清刘掌柜的种账，你家也添置了两亩好水浇地。',
            fact: () => '灾后担保赊种并带众清淤复耕，令关中东原重现麦田丰景。',
            endingFact: true,
          },
          {
            id: 'cotton-trade-xian',
            label: '同高顺来合股将关中长绒白棉运进西安纱厂交货，趁铁路通车大赚一笔实业差价',
            hint: '现钞猛增，从庄稼汉跨入关中商路能人',
            economyDelta: { cash: 4.8, goldOrFx: 1.0 },
            delta: { network: 6, mind: 4, position: 3 },
            setFlags: { act2: 'cotton-merchant' },
            recap: () => '你趁陇海线延伸与高顺来贩运关中长绒棉入西安纱厂，攒下丰厚家业。',
            outcome: (s, arc) => `${arc.cast.hauler}甩着鞭花高唱一嗓子秦腔：“关中白棉进了城就是银疙瘩，咱俩这趟走对了路！”`,
            fact: () => '把握陇海线通车机遇贩运关中长绒棉入西安，攒下殷实商产。',
          },
          {
            id: 'weave-coop',
            label: '联合乔三娥与手足马秀梅建起东原农闲土布纺线小坊，让乡里妇女冬天也有现钱进账',
            hint: '细水长流、男女均享实惠，家风人情俱厚',
            economyDelta: { cash: 2.8, toolsAndStock: 2.5 },
            delta: { craft: 5, relation: 6, fame: 5 },
            setFlags: { act2: 'loom-coop' },
            recap: () => '你与乔三娥合办东原冬闲纺线织布小坊，使乡里十余户人家冬日不再坐吃山空。',
            outcome: (s, arc) => `隆冬腊月里织机咔哒作响，${arc.cast.widow}数着现钱含笑抹泪：“如今寡妇老幼也能靠自己双手挣来热油泼面吃喽！”`,
            fact: () => '合办关中东原冬闲纺线小坊，助乡里十余户冬日自食其力。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 潼关烽火与过境难民潮',
        minAge: 30,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `关中东原修起高扬程抽水站与水泥防渗干渠，老管水${arc.cast.keeper}摩挲着那块传了几十年的旧枣木水牌，同${arc.cast.hauler}邀你去新水闸剪彩，商议怎样把几十年东原治水记账的规矩写进新渠管理章程。`;
          }
          return `中原大饥荒叠加潼关战火，成群河南河北逃难乡亲沿着陇海铁道涌入关中！粮价陡涨、流言四起，粮店${arc.cast.dealer}急着关门停售防抢粮，${arc.cast.keeper}则担忧外地难民蜂拥进村引发水源与口粮冲突。`;
        },
        options: [
          {
            id: 'open-porridge-work',
            label: '说服刘掌柜平价出粮、领着乡亲设粥棚并以修渠挖堰换工济难，化危机为生机',
            hint: '仁义与眼光兼备，既救活流民又替东原修成万年石渠',
            economyDelta: { property: 2.0, grain: 1.5 },
            delta: { fame: 8, relation: 8, mind: 5 },
            setFlags: { act3: 'canal-relief' },
            recap: () => '中原逃荒潮涌入关中时你倡议以工代赈修渠施粥，救活百余难民又修成东原万年石渠。',
            outcome: () => '外乡好汉吃饱热麦粥卖力垒石修渠，原村既没闹乱子又得了十里好渠，关中父老称赞这是秦川数十年未见的义举。',
            fact: () => '中原逃荒潮涌入关中时组织以工代赈修渠施粥，功德惠及两省百姓。',
            endingFact: true,
          },
          {
            id: 'trade-salt-medicine',
            label: '与高顺来借大车队跑川陕古道运回平价食盐草药，既稳物价又攒足乱世硬通货',
            hint: '稳健通商，家计与硬通货双双丰盈',
            economyDelta: { goldOrFx: 2.5, cash: 3.0 },
            delta: { network: 5, position: 4 },
            setFlags: { act3: 'qinling-trade' },
            recap: () => '乱世紧俏期你与高顺来跑川陕古道调运盐药平抑市价，全家积蓄愈发硬实。',
            outcome: () => '翻越秦岭险道带回的岩盐与川药成了关中急需，合理取利之余，手里也稳稳握住了抗通胀的金银。',
            fact: () => '乱世中冒雪跑川陕古道调运盐药，稳市平价亦厚实家资。',
          },
          {
            id: 'guard-village-gate',
            label: '先照看本村水闸与粮囤不出乱子，留些粗麦饼在村口路边接济过路老幼',
            hint: '守本分兼存慈心，全家平平安安',
            economyDelta: { grain: 2.2 },
            delta: { health: 2, relation: 4, mind: 3 },
            setFlags: { act3: 'steady-gate' },
            recap: () => '难民过境潮中你稳守本村水闸粮囤并在村口留饼济老幼，安然度过险年。',
            outcome: () => '既保住了全村老小口粮，又没对饿肚子的过路孩子闭门不顾，夜里睡得心安理得。',
            fact: () => '乱世饥荒期稳守东原水渠并量力施饼济难，全家安宁。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 秦腔清流与枣木老水牌',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1954,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `仲夏收麦时节，宽阔的水泥新渠波光粼粼流过八百里秦川。老伙计${arc.cast.keeper}、${arc.cast.widow}与${arc.cast.hauler}搬出大老碗端来滚烫油泼辣子扯面，台子上正吼着高亢痛快的秦腔：“老哥老姐，这辈子咱把旱地熬成了金麦原，值啦！”`;
          }
          return `客居异乡多年，闻见辣子葱花香便想起关中老家。远方寄来一封厚信——${arc.cast.keeper}的后人告诉你，东原新修的灌溉总渠清流不断，大伙还把那块刻着你名字的老枣木水牌挂在渠管站墙上念旧。`;
        },
        options: [
          {
            id: 'bowl-of-noodles',
            label: '蹲在麦场槐树下痛快吃一大老碗油泼面，听着秦腔把半生治水故事讲给娃娃们听',
            hint: '质朴豪爽、康泰舒心，半生关中魂归于圆满',
            delta: { health: 4, mind: 6, relation: 7, fame: 5 },
            recap: () => '晚年在麦场老槐树下同故人吃油泼面听秦腔，半生秦川旱涝化作满怀豪情。',
            outcome: () => '一碗热面下肚浑身舒坦，麦浪随关中大风起伏如海。曾经渴得嗓子冒烟的东原，如今成了儿孙衣食无忧的粮仓。',
            fact: () => '晚年见证关中渭原渠通麦丰，与老友同听秦腔安享天年。',
            endingFact: true,
          },
          {
            id: 'donate-canal-stones',
            label: '捐出一笔养老结余替村尾支渠铺砌防渗青砖，让最远的几块薄地也年年喝饱水',
            hint: '惠泽百世农田，关中东原口碑永存',
            minCash: 2.0,
            economyDelta: { cash: -2.0 },
            delta: { fame: 8, relation: 8, mind: 5 },
            recap: () => '晚年捐资替东原村尾支渠砌筑防渗砖沟，功德惠及世世代代。',
            outcome: () => '清亮渠水第一次顺畅流到最偏远的坡地，老乡们都说这辈子最忘不了你家修的这截“长寿渠”。',
            fact: () => '晚年捐资修砌东原支渠防渗砖沟，泽被关中乡梓后代。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. 西安手艺商号与交通家（xianartisans）：《城南修坊 · 陇海烟火记》
  // =========================================================================
  {
    id: 'arc-fam-xianartisans',
    title: '城南修坊 · 陇海烟火记',
    category: 'family-saga',
    families: ['xianartisans'],
    summary: '西安古城墙根的铁木修配坊、陇海车站喧天的汽笛与悦来小客店灯火，写就西北匠商在古道新铁轨交汇处的传奇。',
    initCast: () => ({
      master: '孙绍庭',
      freight: '冯宝义',
      innkeeper: '白秀珍',
      scribe: '赵文淑',
    }),
    startCondition: (state) => state.familyKey === 'xianartisans' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 陇海急单与城南修配绝活',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `陇海铁路西进关中，西安城南客商云集。车站货房老手${arc.cast.freight}急匆匆抱来一件卡死的洋式起重绞盘齿轮，说今夜装卸大货急用、洋行技师却要等三天后从郑州坐车来修！老东家${arc.cast.master}眼神花得看不清细齿，客店掌柜${arc.cast.innkeeper}与代书${arc.cast.scribe}围在案边看你敢不敢接下这桩惊天急活。`,
        options: [
          {
            id: 'rebuild-gear',
            label: '点起汽灯连夜手工锉配崩断的钢齿轮齿槽，天亮前让起重绞盘重新转得咔哒响',
            hint: '手艺名震西安城南与陇海车站，厚酬与客源滚滚而来',
            economyDelta: { cash: 3.0 },
            delta: { craft: 6, fame: 6, network: 4 },
            setFlags: { act1: 'gear-wizard' },
            recap: () => '你点汽灯通宵手工锉配修好车站洋式起重齿轮，一战名动西安城南与陇海货房。',
            outcome: (s, arc) => `${arc.cast.freight}摇动绞盘轻松吊起千斤木箱，拍案叫绝：“咱西安老街小铺的手艺竟不输上海洋技师！”${arc.cast.master}老泪纵横，当场收你做衣钵传人。`,
            fact: () => '年少时通宵手工锉修陇海车站洋式起重绞盘，技艺名动西安城南。',
          },
          {
            id: 'co-design-freight',
            label: '请赵文淑画下零件图纸、联合三家老街铁木铺分工赶制，按时交活共分厚酬',
            hint: '显露大掌柜统筹手腕，整条城南老街服你号令',
            economyDelta: { cash: 2.0 },
            delta: { network: 6, mind: 4, relation: 5 },
            setFlags: { act1: 'street-leader' },
            recap: () => '你联合城南三家老铺连夜分工赶制车站急件，凭统筹魄力赢得整条手艺街拥护。',
            outcome: () => '众人拾柴火焰高，天没亮便稳稳交活。三家老东家拿了分钱齐齐赞你既有手艺更有大掌柜气度。',
            fact: () => '统筹城南多家手艺铺连夜协力完成车站急修单，立下商街威望。',
          },
          {
            id: 'inn-supply-service',
            label: '趁车站客商暴增帮白秀珍把小客店添置热水浴桶与寄存货房，先赚稳当客流现钱',
            hint: '商铺实业来钱稳健，零风险厚实家底',
            economyDelta: { cash: 2.8, toolsAndStock: 1.5 },
            delta: { position: 3, relation: 4, mind: 2 },
            setFlags: { act1: 'inn-partner' },
            recap: () => '你抓住陇海线客潮协助白秀珍升级城南小客店与货房，稳稳赚回第一桶实业现钞。',
            outcome: (s, arc) => `${arc.cast.innkeeper}笑逐颜开：“火车一通，十个过客八个要找干净店歇脚存货，咱这小店算是找着聚宝盆啦！”`,
            fact: () => '把握陇海线客潮协助升级城南客店与货房，收益稳健。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 西京扩建与南北大商潮',
        minAge: 21,
        maxAge: 34,
        minGapYears: 4,
        prompt: (s, arc) => `火车拉来半个中原的工厂、学校与商帮，西安城南一间临街双开间大铺面正好招租！老东家${arc.cast.master}年迈想把修配老招牌交给你扩建，${arc.cast.innkeeper}愿入股合开“修配兼货栈客店”大字号，而${arc.cast.scribe}提醒你战云渐近，须留出稳妥现金与硬通货不可孤注一掷。`,
        options: [
          {
            id: 'open-grand-workshop',
            label: '接下老东家招牌并联合白秀珍开出“城南机修货栈联号”，车马机具修配与宿客一条龙',
            hint: '正式跃升西安殷实铺东，声望与房产实业齐飞',
            minCash: 3.5,
            economyDelta: { cash: -3.5, property: 3.5, toolsAndStock: 3.0 },
            delta: { craft: 4, fame: 6, position: 5, network: 5 },
            setFlags: { act2: 'big-shop' },
            recap: () => '你整合修配坊与客店开出西安城南大联号，跃升为陇海线上响当当的殷实铺东。',
            outcome: () => '红底金字招牌挂上城南大街那天，车站伙计和老街坊燃起长鞭祝贺，从此车马商旅往来络绎不绝。',
            fact: () => '创办西安城南机修货栈联号，成为古城手艺商界名号。',
            endingFact: true,
          },
          {
            id: 'rail-contract-steady',
            label: '不盲目贪大铺面，专签陇海车站货房与汽车行长年定点保修约，零负债稳赚纯利',
            hint: '现金流极为充沛，稳健抗风浪',
            economyDelta: { cash: 4.5, goldOrFx: 1.5 },
            delta: { craft: 5, position: 4, mind: 3 },
            setFlags: { act2: 'contract-pro' },
            recap: () => '你稳扎稳打签下陇海车站长年保修合约，低开销高盈余攒下丰厚银元底气。',
            outcome: (s, arc) => `${arc.cast.freight}乐呵呵地签下三年保修契：“有你坐镇城南，车站拖车和磅秤再不怕掉链子！”`,
            fact: () => '与陇海铁路货房签下长年定点保修约，以零负债稳健生财。',
          },
          {
            id: 'school-and-account',
            label: '留出半间房请赵文淑替城南学徒与流亡青年办夜校讲识字算账，以商扶文攒人脉',
            hint: '人脉学识与城南德望暴涨，门生遍布古城',
            delta: { knowledge: 5, fame: 6, network: 6, relation: 5 },
            setFlags: { act2: 'guild-mentor' },
            recap: () => '你在城南修配铺旁腾屋办起学徒识字算账夜校，广结西北工商业青年良才。',
            outcome: (s, arc) => `${arc.cast.scribe}提着灯笼笑道：“教出一群既懂扳手又明账理的西安好手艺人，比独吞一家大铺更有后劲！”`,
            fact: () => '腾屋资助创办西安城南学徒识字算账夜校，广结良才。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 战时大后方抢修汽车队',
        minAge: 30,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `西安迎来西北工业基地大建设，昔日老街手艺铺陆续整合为公私合营机械修配厂。老伙计${arc.cast.freight}、${arc.cast.innkeeper}与${arc.cast.scribe}在城墙根茶社找你商议：是把城南修坊老班底整建制带入新厂任车间技师，还是保住老街便民修配门面？`;
          }
          return `抗战相持期西安成了西北战略枢纽，一队抢运抗战西药和伤员的木炭汽车半道熄火趴窝在南门外，全城急缺修车技工与钢板弹簧！同时黑市商贩出双倍金条求你优先替他们修装满私货的卡车。`;
        },
        options: [
          {
            id: 'fix-ambulance-first',
            label: '一口回绝黑市金条，拆下自家备用好钢板连夜抢修医药救护车队，分文不取急诊工费',
            hint: '舍重金成大义，西北军民交口称誉',
            delta: { fame: 9, relation: 7, craft: 4, mind: 5, health: -1 },
            economyDelta: { cash: 1.5 },
            setFlags: { act3: 'patriotic-artisan' },
            recap: () => '战时紧要关头你拒收黑市金条、拆自家好料连夜抢修医药救护车队，义名传遍古城西安。',
            outcome: () => '清晨五点救护车队轰鸣驶出南门奔赴前线，领队军医站在车门上向满身机油的你行了一个庄重军礼。',
            fact: () => '抗战时期拒收黑市金条，无偿拆料通宵抢修前线医药救护车队。',
            endingFact: true,
          },
          {
            id: 'fix-both-high-tax',
            label: '先修救护车分文不收，再狠敲黑市商贩一笔高价修车金拿去全买成平价米面济街坊',
            hint: '侠气又机智，既济城南百姓又不让自家吃亏',
            economyDelta: { grain: 3.0, goldOrFx: 1.5 },
            delta: { mind: 5, fame: 7, network: 5 },
            setFlags: { act3: 'robin-artisan' },
            recap: () => '你先无偿抢修医药车队，再高价收黑市车费买米接济城南老弱，大快人心。',
            outcome: (s, arc) => `${arc.cast.innkeeper}拍手大笑：“既救了前线伤兵又宰了黑心囤商济穷邻，全西安城就数你最痛快！”`,
            fact: () => '无偿抢修救护车队并以高价商车修费购粮济贫，侠名满西安。',
            endingFact: true,
          },
          {
            id: 'charge-fair-reserve',
            label: '按先来后到公道排单修完车队，结回现钞银元稳固老街十几名伙计的生计',
            hint: '稳健克制、护住全家与学徒饭碗',
            economyDelta: { cash: 3.5, goldOrFx: 1.5 },
            delta: { position: 4, mind: 3 },
            setFlags: { act3: 'steady-shop' },
            recap: () => '乱世紧要关头你按规矩公道修车结账，保住了城南修坊十几口伙计的稳妥生计。',
            outcome: () => '两辆车先后修好上路，伙计们领到足额工钱米面，动荡岁月里大家没一个人挨饿。',
            fact: () => '战时按序公道修配车队，稳保城南修坊众伙计衣食无忧。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 钟楼晚照与城南老招牌',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1954,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `夕阳把西安古城墙与钟楼镀成一片暖金。鬓发如雪的${arc.cast.innkeeper}、${arc.cast.freight}和${arc.cast.scribe}在城南老街羊肉泡馍馆订了一桌好菜，墙上还挂着一块仿制的昔年老修配坊木匾：“半辈子风风雨雨，咱城南老街坊能全须全尾坐在一块掰馍喝茶，真叫一个美！”`;
          }
          return `客居异乡白首怀古，这日收到西安老街寄来的家信与一枚古城墙明信片——${arc.cast.scribe}在信里细细写着城南如今新修的宽阔大街与繁华车流，说当年修过钟表汽车的老主顾们至今还夸你那手绝活。`;
        },
        options: [
          {
            id: 'share-paomo',
            label: '亲手细细掰好一碗滚烫羊肉泡馍，与老街坊举杯细数城南半世纪烟火春秋',
            hint: '古城厚重烟火气温暖余生，身心安泰',
            delta: { health: 4, mind: 6, relation: 8, fame: 5 },
            recap: () => '晚年在钟楼夕阳下与城南故旧共吃泡馍话半生，古城烟火温暖收官。',
            outcome: () => '热气腾腾的汤碗驱散秋意，窗外钟楼钟声悠扬。从铁锤风箱到铁路汽车，这一生在长安城脚下走得响亮踏实。',
            fact: () => '晚年与西安城南故旧把酒话旧，半生匠商春秋归于从容。',
            endingFact: true,
          },
          {
            id: 'donate-craft-museum',
            label: '把半生珍藏的老修配工具箱与城南商业手记捐给地方工匠陈列馆留作见证',
            hint: '匠人名姓长留古城史册，声望圆满',
            delta: { fame: 8, knowledge: 4, mind: 6 },
            recap: () => '晚年将半生修配工具与城南商街手记捐藏古城陈列馆，匠心永驻长安。',
            outcome: () => '玻璃柜里泛着岁月包浆的扳手与账本静静诉说着民国至今的西北工业变迁，晚辈仰头读着你的名字满眼崇敬。',
            fact: () => '晚年将毕生修配器具与手记捐藏地方陈列馆，名留西安工匠史。',
            endingFact: true,
          },
        ],
      },
    ],
  },
];

export const FRONTIER_FAMILY_ENCOUNTERS = [
  // === northeastrailworkers (4 桩) ===
  {
    id: 'tw-nerail-frozen-switch',
    tier: 'twist',
    badge: '铁北突发 · 寒夜冻岔',
    families: ['northeastrailworkers'],
    minAge: 14,
    maxAge: 55,
    title: '暴雪封死铁北编组站主道岔',
    prompt: '深冬半夜暴雪夹冰雨把编组站最紧要的一号道岔冻成了死铁块，半小时后运煤专列就要进场，若不撬开冰壳全城冬季供暖煤车都要误点！',
    options: [
      {
        id: 'torch-and-salt',
        label: '提上煤油喷灯与工业粗盐冲进风雪，烤化冰棱撬顺扳道杆保专列准点进场',
        hint: '手脚冻红却赢下路局重赏与工友大赞',
        economyDelta: { cash: 2.2 },
        delta: { craft: 3, body: 2, health: -1, fame: 4 },
        outcome: '喷灯蓝焰驱散严寒，咔嚓一声扳道杆顺利落锁！运煤专列轰鸣入站，站长当场多发了两天双倍夜班津贴。',
      },
      {
        id: 'rally-snow-crew',
        label: '立刻吹哨叫齐值班六名工友轮流铲冰泼热水，人多力量大既不冻伤又准点通车',
        hint: '团队协作稳妥保安全',
        delta: { network: 4, relation: 4, mind: 2 },
        outcome: '六个人十分钟便清干净道岔冰碴，大伙回暖屋喝着热姜汤笑赞你懂得带队。',
      },
    ],
  },
  {
    id: 'tw-nerail-freight-seal',
    tier: 'twist',
    badge: '铁北突发 · 铅封疑案',
    families: ['northeastrailworkers'],
    minAge: 16,
    maxAge: 54,
    maxYear: 1949,
    title: '过境货车车厢铅封出现撬痕',
    prompt: '夜班巡检货场时，你借手电微光发现一节装满呢绒棉布的车厢铅封被人动过手脚！再过一刻钟巡逻警卫交接班，一旦放行明日查出失窃整个夜班组都要背黑锅。',
    options: [
      {
        id: 'report-with-witness',
        label: '立刻喊来工头与值班翻译三人当场验封签字留证，彻底洗脱夜班弟兄嫌疑',
        hint: '按章办事护住全班饭碗，威望大涨',
        delta: { mind: 4, fame: 5, position: 3, relation: 3 },
        outcome: '三方当场清点发现内贼尚未及下手，不仅保住了整车货物，夜班十几名兄弟也都逃过了一场冤狱。',
      },
      {
        id: 'quiet-watch-catch',
        label: '按兵不动守在暗处看清偷货耗子真面目后高声喝破吓退宵小，重打备封',
        hint: '胆大心细保住公私平安',
        delta: { body: 2, mind: 4, fame: 3 },
        economyDelta: { cash: 1.4 },
        outcome: '贼人丢下撬棍落荒而逃，货主事后查明真相悄悄送来一份谢礼。',
      },
    ],
  },
  {
    id: 'kn-nerail-anna-petrova',
    tier: 'knock',
    badge: '故人叩门 · 安娜',
    families: ['northeastrailworkers'],
    preferredContactIds: ['f10_anna_petrova'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 46,
    maxYear: 1949,
    title: '车站翻译安娜雪夜来借炭炉与旧译书',
    prompt: (s, ctx) => `滴水成冰的冬夜，车站翻译${ctx.contact?.label || '安娜·彼得罗娃'}裹着单薄旧呢大衣敲开你家门：她租住的铁北老屋暖气管爆裂冻住了，身边还堆着几箱珍贵外文机械辞典怕受潮毁损，想借你家暖屋暂存一夜并烤烤手脚。`,
    options: [
      {
        id: 'host-warmly',
        label: '赶紧烧旺火炕煮一锅热土豆牛肉汤招待她，细心帮她把外文辞典垫高烘干',
        hint: '雪夜深情招待，日后将获意想不到的珍贵技术馈赠',
        delta: { knowledge: 3, relation: 6, mind: 2 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 3,
          title: '安娜亲译赠予的《近代蒸汽与电机维修实务》手稿',
          text: '安娜一直铭记那个暖炕热汤的雪夜，特意花半年工余把俄德双语机车与电机维修秘诀译成工整中文赠你，助你手艺与薪水连跳两级！',
          economyDelta: { cash: 3.8 },
          delta: { knowledge: 5, craft: 5, position: 3 },
          fact: '雪夜热汤款待老友安娜并护其藏书，数年后获赠珍贵手译机修全册。',
        },
        outcome: '安娜捧着热汤碗眼含热泪：“长春的冬天这么冷，你们家的火炕却暖到心里头去了。”',
      },
      {
        id: 'help-fix-pipe',
        label: '拎上管钳和麻丝帮她连夜把冻裂的暖气管修好通热，让她在自己屋里睡安稳觉',
        hint: '显露过硬钳工绝活，收获满满敬意',
        delta: { craft: 4, relation: 5, body: 1 },
        contactRelationDelta: 11,
        outcome: '一个钟头后暖气管重新咕噜滚热起来，安娜惊讶得直夸你是铁北最神奇的巧手匠人。',
      },
    ],
  },
  {
    id: 'mir-nerail-locomotive-patent',
    tier: 'miracle',
    badge: '奇遇 · 铁北技改奇功',
    families: ['northeastrailworkers'],
    minAge: 19,
    maxAge: 60,
    title: '自创抗寒蒸汽回水防冻阀获全路推广嘉奖',
    prompt: '连年酷寒里机车进水阀总易结冰爆裂，你观察锅炉余热整整两冬，利用废铜管和弹簧巧妙设计出一套简易自动回温防冻阀！装车试跑零下四十度风雪线竟滴水不冻，总工程师闻讯专程乘专车来铁北验看嘉奖！',
    options: [
      {
        id: 'accept-award-promote',
        label: '坦然接受全路技术嘉奖奖金并受聘为首席革新指导，推广至东北全线百余台机车',
        hint: '名利双收，手艺与声望登上时代顶峰',
        economyDelta: { cash: 6.5 },
        delta: { craft: 9, knowledge: 6, fame: 9, position: 6 },
        outcome: '铁道公报头版刊登了这项来自基层工人的巧思，全线冬季停运事故直降七成，你的名字成了东北铁路界活传奇。',
        fact: '自创机车抗寒防冻阀获全路推广嘉奖，荣膺东北铁路革新传奇。',
        endingFact: true,
      },
      {
        id: 'share-bonus-crew',
        label: '领下嘉奖荣誉后将大半奖金分给一起熬夜试件的老工友添置过冬棉袍与煤钱',
        hint: '极高德望与死忠人脉，全铁北无人不服',
        economyDelta: { cash: 3.0 },
        delta: { craft: 7, fame: 10, relation: 10, mind: 5 },
        outcome: '领奖台下老工友们眼眶发红齐声高呼你的名字——一笔奖金换来几百户铁路人一辈子的真敬重。',
        fact: '发明机车抗寒防冻阀获奖后与工友共享奖金，德艺双馨传遍铁北。',
        endingFact: true,
      },
    ],
  },

  // === southwestwarworkers (4 桩, born 1930) ===
  {
    id: 'tw-swwar-airraid-blueprint',
    tier: 'twist',
    badge: '山城突发 · 江雾急递',
    families: ['southwestwarworkers'],
    minAge: 14,
    maxAge: 52,
    title: '暴雨冲断江北渡口亟送图纸过嘉陵江',
    prompt: '夏雨把嘉陵江涨成赤红急流，南岸机械分厂急等一套修改后的阀门蓝图明天开工，偏偏轮渡停航只剩老纤夫的小木划子敢贴岸斜渡。',
    options: [
      {
        id: 'wrap-oilcloth-cross',
        label: '用双层油纸蜂蜡封死蓝图筒，随老船工抢在雨歇空档稳妥渡江准时交图',
        hint: '不畏险阻立下厂务功劳，赢得领导器重',
        economyDelta: { cash: 2.0 },
        delta: { body: 2, fame: 5, position: 3 },
        outcome: '图纸分毫不湿交到分厂车间，厂长当场给你记了一笔嘉奖并多发一笔补贴。',
      },
      {
        id: 'telephone-dictate',
        label: '急中生智跑去电讯局按坐标尺寸逐项电话口述核对，不出江险同样准点开工',
        hint: '聪明稳健、零风险完成急务',
        delta: { knowledge: 4, mind: 4, network: 3 },
        outcome: '两头工程师对着方格纸一毫米不差复原出全部改动，大伙齐赞你脑瓜转得快。',
      },
    ],
  },
  {
    id: 'tw-swwar-fog-ferry',
    tier: 'twist',
    badge: '山城突发 · 坡院滑石',
    families: ['southwestwarworkers'],
    minAge: 14,
    maxAge: 56,
    title: '连阴秋雨冲松江北坡院老石坎',
    prompt: '巴蜀秋雨连下十天，老院门前那道青石梯坎被山泉掏空了半边，随时可能垮塌堵住十几户工人上下班的必经路！',
    options: [
      {
        id: 'drain-and-shore',
        label: '号召院里年轻工友挖通山坡排水暗沟、垒起粗木顶撑加固石坎，化险为夷',
        hint: '实干护院，川汉街坊齐声称道',
        delta: { body: 2, craft: 3, relation: 6, fame: 4 },
        outcome: '山泉顺着新挖明沟哗哗排走，石梯稳如磐石，房东周碧云特意炖了一锅山药老鸭汤谢大伙。',
      },
      {
        id: 'report-factory-masons',
        label: '绘图向厂务基建科递交危墙险情报告，请专业石匠连夜用三合土彻修稳固',
        hint: '善用组织与专业渠道彻底根治隐患',
        delta: { knowledge: 2, network: 4, position: 2 },
        outcome: '两天后基建石匠就把石梯修得宽敞平整，从此雨天再不怕打滑塌方。',
      },
    ],
  },
  {
    id: 'kn-swwar-xiong-ruifang',
    tier: 'knock',
    badge: '故人叩门 · 熊瑞芳',
    families: ['southwestwarworkers'],
    preferredContactIds: ['f15_xiong_ruifang'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 54,
    title: '厂区护士熊瑞芳求助熬制防暑清凉汤',
    prompt: (s, ctx) => `山城三伏暑热逼人，车间温度飙过四十度，连续倒下五六名中暑工友。厂诊疗点护士${ctx.contact?.label || '熊瑞芳'}忙得脚不沾地，赶来敲你门求助搭把手熬藿香金银花大锅茶并帮着登记伤病卡。`,
    options: [
      {
        id: 'brew-and-record',
        label: '挽袖生起大炉连熬三大桶冰井凉茶送到车间，并替她把百余份职工病案整理得井井有条',
        hint: '雪中送炭结下医护深缘，日后大病难关必有照应',
        delta: { knowledge: 3, relation: 6, fame: 5, health: -1 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 4,
          title: '熊瑞芳替全家请来名医调养并赠紧俏滋补良药',
          text: '当年你顶着酷暑帮她护住全厂工友的熊瑞芳调任江北总医院护士长，逢换季特意替你和家人请老名医细细调理旧疾，省去大笔医药费！',
          economyDelta: { cash: 3.0 },
          delta: { health: 8, relation: 5 },
          fact: '酷暑协助厂区护士熊瑞芳救护中暑工友，日后得其倾力医疗照应。',
        },
        outcome: '热火朝天的车间里工友们喝上清凉草药茶连声叫好，熊瑞芳抹去额头汗珠由衷感激你仗义相助。',
      },
      {
        id: 'organize-records',
        label: '留在阴凉诊室替她把凌乱的病案卡与药库账册理顺，减她大半文书负担',
        hint: '不伤体力又提升学识与人情',
        delta: { knowledge: 3, mind: 3, relation: 4 },
        contactRelationDelta: 9,
        outcome: '不到半天积压三月的病案全部归档清楚，熊瑞芳赞你细心能干。',
      },
    ],
  },
  {
    id: 'mir-swwar-precision-lathe',
    tier: 'miracle',
    badge: '奇遇 · 山城巧匠名扬',
    families: ['southwestwarworkers'],
    minAge: 19,
    maxAge: 62,
    title: '妙手救活停产多年进口精密坐标镗床',
    prompt: '厂里压箱底的一台瑞士精密坐标镗床因缺原厂微型蜗轮停产七年，几位外请专家看了都摇头说只能报废。你利用业余时间细测齿形、借川西老铜匠失蜡法自铸并手工研磨出一对严丝合缝的铜蜗轮，开机试切误差竟为零！',
    options: [
      {
        id: 'register-innovation',
        label: '将全套手工研磨工艺写成报告上报工业厅，荣膺川渝机械界最高技术嘉奖与破格晋级',
        hint: '职业声望、技艺与收入全面起飞',
        economyDelta: { cash: 6.5 },
        delta: { craft: 9, knowledge: 6, fame: 9, position: 6 },
        outcome: '这台镇厂之宝重获新生替国家省下巨额外汇，你的革新奖状挂进了厂展览室正中央，一家人喜气洋洋。',
        fact: '自制研磨微型蜗轮救活报废进口精密镗床，获西南工业界破格嘉奖。',
        endingFact: true,
      },
      {
        id: 'start-apprentice-group',
        label: '借这次轰动全厂的机会组建“老带新精密攻关小组”，让更多年轻工人掌握绝活',
        hint: '门生满厂，德艺双全受人敬仰',
        economyDelta: { cash: 3.5 },
        delta: { craft: 7, network: 8, fame: 8, relation: 7 },
        outcome: '厂里立刻划出专门实训间由你领衔授课，往后二十年西南机械厂大半首席技师都曾听过你的课。',
        fact: '救活精密镗床后领衔创办攻关实训组，为西南培育大批核心技师。',
        endingFact: true,
      },
    ],
  },

  // === guanzhongirrigation (4 桩) ===
  {
    id: 'tw-gzirr-canal-gate',
    tier: 'twist',
    badge: '关中突发 · 渠口淤塞',
    families: ['guanzhongirrigation'],
    minAge: 13,
    maxAge: 55,
    title: '暴雨山洪泥沙瞬间堵死东原分水涵洞',
    prompt: '一场急雨把黄土原上的枯枝泥沙全冲进了村口分水涵洞，上游积水越顶越高，眼看就要冲垮土堤淹毁百亩即将扬花的麦田！',
    options: [
      {
        id: 'dive-clear-culvert',
        label: '腰系粗麻绳下到齐胸浊水里拿铁钩清出卡死的树杈，瞬间打通涵洞保住百亩麦田',
        hint: '吃尽泥水苦却救了全村一季收成，德望倍增',
        economyDelta: { grain: 2.0 },
        delta: { body: 2, health: -1, fame: 6, relation: 6 },
        outcome: '轰隆一声闷响，积水顺着涵洞畅快奔涌而下！百亩麦田转危为安，村口老少端着热米汤欢呼迎你上岸。',
        fact: '山洪堵死分水涵洞时系绳下水清障，保住东原百亩麦田。',
      },
      {
        id: 'open-side-spillway',
        label: '果断招呼乡邻在荒沟旁挖开泄洪岔口分流卸压，等水势缓了再安全清淤',
        hint: '冷静避险、不伤筋骨且保住大局',
        delta: { mind: 4, network: 4, relation: 4 },
        outcome: '洪水顺荒沟安全泄走，虽溅湿两亩边地却保住了九成八好麦，连老管水都赞你有谋略。',
      },
    ],
  },
  {
    id: 'tw-gzirr-seed-loan',
    tier: 'twist',
    badge: '关中突发 · 种麦紧缺',
    families: ['guanzhongirrigation'],
    minAge: 15,
    maxAge: 54,
    maxYear: 1949,
    title: '秋播前夕良种麦价突涨三成',
    prompt: '秋分将至，集口粮贩联手囤积抗锈病红麦种哄抬价格，好几户穷乡邻凑不够现钱买种，急得团团转。',
    options: [
      {
        id: 'group-buy-county',
        label: '拉上高顺来的骡车凑齐十几户散钱直奔三十里外县农会平价团购良种，打破粮贩垄断',
        hint: '既省下自家种钱又帮全村破局，人脉声望双收',
        economyDelta: { grain: 1.8, cash: 0.8 },
        delta: { network: 5, fame: 5, relation: 5 },
        outcome: '满满一车饱满红麦种拉回村时，集口黑心粮贩傻了眼，被迫乖乖把麦种降回原价。',
      },
      {
        id: 'select-own-ears',
        label: '带家人灯下细细穗选自家去岁留存的最饱满陈麦做种，省钱又踏实',
        hint: '自力更生、磨炼精细农艺',
        delta: { craft: 3, mind: 3 },
        outcome: '精挑细选出的麦种出苗齐整茁壮，省下一大笔买种现钱。',
      },
    ],
  },
  {
    id: 'kn-gzirr-wei-yongnian',
    tier: 'knock',
    badge: '故人叩门 · 魏永年',
    families: ['guanzhongirrigation'],
    preferredContactIds: ['f17_wei_yongnian'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 54,
    title: '渠口老管水魏永年抱病托付秋灌水账',
    prompt: (s, ctx) => `秋风萧瑟，管水记账的老乡邻${ctx.contact?.label || '魏永年'}裹着旧羊皮袄咳嗽着登门：他寒腿老病犯得下不了炕，而明起七天正是东原三百亩冬麦最关键的秋灌期，他信不过爱偏向亲戚的生手，特把枣木水牌和历年水账册捧来求你代管七天！`,
    options: [
      {
        id: 'manage-fairly-week',
        label: '郑重接过水牌日夜守在渠口按时辰公道放水，分毫未徇私情并替他抓两服祛寒药',
        hint: '七天辛苦换来全东原敬服与老管水倾囊相授水利秘诀',
        minCash: 0.6,
        economyDelta: { cash: -0.6 },
        delta: { fame: 6, relation: 6, mind: 3 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 3,
          title: '魏永年赠予的《东原地下泉脉与旧渠图》与丰收谢礼',
          text: '老管水魏永年病愈后念你铁面公道，把祖传一张绘着东原古井暗渠方位的手绘图赠予你，助你家旱地年年抢浇头水、谷满粮仓！',
          economyDelta: { grain: 3.5, cash: 2.0 },
          delta: { knowledge: 4, position: 4 },
          fact: '代抱病老管水魏永年公道执掌秋灌水牌，获赠东原古渠泉脉秘图。',
        },
        outcome: '七天七夜三百亩冬麦全部喝饱水，没闹出半句口角。魏永年握着你的手连说没看错接班人。',
      },
      {
        id: 'help-tally-only',
        label: '帮他把每户亩数时辰抄清贴上村口石碑由大伙互相监督，自己只负责夜间核对',
        hint: '省力巧妙、公开透明不偏不倚',
        delta: { knowledge: 3, mind: 4, relation: 4 },
        contactRelationDelta: 10,
        outcome: '时辰水榜一贴出来，各户清清楚楚按点引水，既没累垮你又把秋灌办得顺顺当当。',
      },
    ],
  },
  {
    id: 'mir-gzirr-artesian-channel',
    tier: 'miracle',
    badge: '奇遇 · 秦川古渠重通',
    families: ['guanzhongirrigation'],
    minAge: 18,
    maxAge: 62,
    title: '清淤老沟意外掘通唐宋青砖古暗渠',
    prompt: '冬闲修整自家坡下塌陷土沟时，铁锹竟磕出一道深埋黄土下的唐宋青砖券顶古暗渠！撬开堵口的淤泥石板，上游积蓄百年的地下伏流竟然顺着保存完好的砖拱缓缓涌来，足以白白多浇活东原几十亩旱坡！',
    options: [
      {
        id: 'restore-ancient-canal',
        label: '联合乡邻出工修通古暗渠并在村口设公用分水闸，使东原荒坡一夜变水浇良田',
        hint: '全村受益、自家田产升值且名载关中水利佳话',
        economyDelta: { property: 4.0, grain: 3.5, cash: 2.0 },
        delta: { fame: 9, relation: 9, position: 6, knowledge: 3 },
        outcome: '清冽古渠水流过干涸百年的高坡，当年秋麦亩产翻了一番，县水利志专门记下了你重通古暗渠的奇功！',
        fact: '冬闲清淤意外重通唐宋青砖古暗渠，润泽东原几十亩旱坡，名载县志。',
        endingFact: true,
      },
      {
        id: 'orchard-and-wheat',
        label: '先用古渠活水把自家与亲族周边荒坡改造成高产棉麦与石榴果园，稳健致富',
        hint: '家产收益极为丰厚，彻底迈入关中殷实门庭',
        economyDelta: { property: 5.0, cash: 4.5, grain: 2.5 },
        delta: { craft: 4, position: 6, mind: 4 },
        outcome: '三年后坡上麦浪连绵、红玛瑙般的石榴挂满枝头，运到西安城里抢购一空，家底愈发殷实。',
        fact: '重通黄土古暗渠引水育出麦园果林，彻底改换关中家业门庭。',
        endingFact: true,
      },
    ],
  },

  // === xianartisans (4 桩) ===
  {
    id: 'tw-xianart-longhai-rush',
    tier: 'twist',
    badge: '城南突发 · 车马急修',
    families: ['xianartisans'],
    minAge: 14,
    maxAge: 55,
    maxYear: 1949,
    title: '陇海线暴雨塌方引发城南客商爆满',
    prompt: '连日大雨冲毁潼关以东一段铁轨，数百名赴川赴兰商客与货车滞留西安城南！修车铺与小客店一夜之间被挤得水泄不通，有人出双倍价求插队，也有拖家带口的流亡教员没地方落脚。',
    options: [
      {
        id: 'fair-queue-shelter',
        label: '坚持按先来后到公道报价修车，把自家后院腾出铺上干草低价收留拖家带口的难客',
        hint: '既赚足正财又结下四海文商善缘',
        economyDelta: { cash: 2.4 },
        delta: { fame: 6, relation: 6, network: 4 },
        outcome: '三天后铁路抢通，那些住过你家后院的流亡教员和外省客商个个留名致谢，声名传到陇海沿线数省。',
      },
      {
        id: 'rush-freight-repair',
        label: '连轴转两昼夜专攻重型大货车轴簧抢修，趁这波罕见急单挣回一大笔工钱',
        hint: '现钞极为丰厚，耗些精神体魄',
        economyDelta: { cash: 3.8 },
        delta: { craft: 3, health: -2, position: 2 },
        outcome: '火炉两夜没熄，你抢修好七辆大货车，叮当作响的现洋把账柜抽屉塞得满满当当。',
      },
    ],
  },
  {
    id: 'tw-xianart-spare-part',
    tier: 'twist',
    badge: '城南突发 · 巧配孤件',
    families: ['xianartisans'],
    minAge: 16,
    maxAge: 56,
    title: '省立医院手摇灭菌锅铜阀爆裂',
    prompt: '城内诊所急用的进口高压蒸汽灭菌锅黄铜安全阀爆裂，外科手术全卡了壳！买进口原件远水不解近渴，大夫捧着断阀跑遍三条街最后找到你家修配铺。',
    options: [
      {
        id: 'lathe-brass-valve',
        label: '找来上等老紫铜料细细车削打磨并反复试压校表，半日便配出丝毫不漏的新安全阀',
        hint: '救死扶伤立奇功，城中医界皆成挚友',
        economyDelta: { cash: 2.2 },
        delta: { craft: 5, fame: 6, network: 5 },
        outcome: '高压表指针稳稳顶住红线分毫不漏！医院大夫紧握你手说这颗铜阀救了明天手术台上三条人命，往后全家看病诊所全按亲友照应。',
        fact: '半日巧手配制出医院急缺高压灭菌铜阀，赢得西安医界厚重敬意。',
      },
      {
        id: 'silver-braze-temp',
        label: '用银焊古法先将旧铜阀焊牢救急并标明承压上限，分文不取急诊修费',
        hint: '省料稳妥、清誉满街',
        delta: { craft: 3, fame: 5, relation: 5 },
        outcome: '旧阀焊补如新稳撑过急症高峰，医院院长特意送来一面锦旗挂在老街铺面。',
      },
    ],
  },
  {
    id: 'kn-xianart-bai-xiuzhen',
    tier: 'knock',
    badge: '故人叩门 · 白秀珍',
    families: ['xianartisans'],
    preferredContactIds: ['f18_bai_xiuzhen'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 54,
    title: '客店掌柜白秀珍深夜求助核查可疑包房客',
    prompt: (s, ctx) => `夜过二更，小客店掌柜${ctx.contact?.label || '白秀珍'}神色紧张地敲开你家侧门：店里来了两名神秘客商连包三日上房，却总拿不实单据想赊换店里压箱底的紧俏电料杂货，还言语威逼不许声张，她孤身女子心里发毛，特请你帮忙拿主意稳住场面。`,
    options: [
      {
        id: 'check-and-deter',
        label: '提着老铁锤陪她上楼以查验水火炉灶为由沉稳核验商号保单，礼貌却强硬逼退骗子',
        hint: '仗义护邻，城南商界从此引你为铁杆靠山',
        delta: { mind: 4, fame: 5, relation: 6, network: 4 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 3,
          title: '白秀珍引荐的甘陕长途车队常年修配大单',
          text: '当年你深夜相助逼退赊货骗子的白秀珍感念不已，特意把投宿客店的甘陕大车队常年修配业务全揽到了你铺里，净赚一笔大进账！',
          economyDelta: { cash: 4.5 },
          delta: { network: 5, relation: 4 },
          fact: '深夜仗义相助城南客店掌柜白秀珍识破赊货骗局，日后获其引荐车队大单。',
        },
        outcome: '那两人见你神色镇定、又熟知西安各大商号底细，知道碰上硬茬，次日天未亮便结清房钱灰溜溜溜走了。',
      },
      {
        id: 'call-guild-watch',
        label: '拉上赵文淑与城南街坊巡夜队结伴去店里喝茶坐镇，不露声色让骗子知难而退',
        hint: '零风险借势保平安，邻里更团结',
        delta: { mind: 3, relation: 5, network: 3 },
        contactRelationDelta: 10,
        outcome: '院里灯火通明人声鼎沸，骗子根本找不到可乘之机，乖乖现结离店。',
      },
    ],
  },
  {
    id: 'mir-xianart-clockwork-repair',
    tier: 'miracle',
    badge: '奇遇 · 古城妙手回春',
    families: ['xianartisans'],
    minAge: 18,
    maxAge: 62,
    title: '妙手修活百岁西洋自鸣大摆钟震动西安城',
    prompt: '一位旅居西北的藏家捧来一座清末留存至今的西洋八音自鸣铜塔钟，走时停摆三十年、游丝发条尽断，西安几家大钟表行都说绝无配料可修。你拆开三百多个微细齿轮苦研七夜，竟手工车出发条、重校擒纵机构，让清越钟声与八音盒重新响彻古城！',
    options: [
      {
        id: 'accept-gold-fame',
        label: '坦然收下藏家奉上的厚重润酬金条，城南“神手修匠”招牌从此名扬西北',
        hint: '财富、手艺与声望三丰收',
        economyDelta: { cash: 5.5, goldOrFx: 2.5 },
        delta: { craft: 9, fame: 9, mind: 5, position: 5 },
        outcome: '钟楼旁的老商号老板与达官雅士慕名而来，连平津沪上客商路过西安都要绕道城南请你校准名表！',
        fact: '七夜苦研手工复原停摆三十年的百岁西洋八音铜塔钟，以“城南神手”闻名西北。',
        endingFact: true,
      },
      {
        id: 'trade-for-machinery',
        label: '婉辞浮金，请藏家帮忙从外埠代购一台小型精密脚踏车床运回城南武装工坊',
        hint: '鸟枪换炮拥有近代精密母机，长远收益无可限量',
        economyDelta: { toolsAndStock: 5.0, cash: 3.0 },
        delta: { craft: 10, knowledge: 5, position: 6 },
        outcome: '精密车床稳稳落户城南老街，从此无论钟表零件还是汽车轴套皆能精度如丝，一间小铺长成了古城传奇工坊！',
        fact: '复原百岁自鸣塔钟后换购精密脚踏车床，令西安城南工坊步入近代精工之列。',
        endingFact: true,
      },
    ],
  },
];

// 其余 4 家（24 人）+ 广东侨乡余下 2 位父母（2 人）= 26 名核心熟人的角色润色与跨年代 lifeBeats
export const FRONTIER_CONTACT_UPDATES = {
  // 补齐广东侨乡余下 2 位父母（f13_liang_zhicheng / f13_chen_yuehao），让 18/18 家庭 6/6 核心熟人 100% 满配！
  guangdongqiaoxiang: {
    f13_liang_zhicheng: {
      role: '远在南洋商埠谋生寄信的父亲',
      born: 1881,
      lifeBeats: [
        { minYear: 1924, text: '在南洋锡矿商埠省吃俭用攒下银信，逢中秋春节必托批局寄回侨批与叮嘱。', quote: '“漂洋过海吃尽苦头，就盼家里老人有药吃、孩子有书读。”' },
        { minYear: 1938, text: '太平洋战火渐近南洋汇路吃紧，他仍想方设法托熟水客捎回一笔压箱港币保家安稳。', quote: '“海路难通，莫挂念我，先把侨乡的田屋与老母护好！”' },
        { minYear: 1949, text: '半生漂泊终在南洋老会馆退休，每晚听着故乡粤曲盼着儿孙写信报平安。', roleUpdate: '旅居南洋退休老华侨父亲', quote: '“唐山一草一木都在梦里，你们平平安安就是我最大的福。”' },
      ],
    },
    f13_chen_yuehao: {
      role: '掌管侨乡小铺与田地的母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1925, text: '外理河埠杂货小铺、内奉年迈婆婆，把远方寄回的每一分侨汇都花在刀刃上。', quote: '“丈夫在外挣的是血汗钱，我在家里必须把门户守得铁桶一般。”' },
        { minYear: 1942, text: '南洋沦陷断了三年侨汇，她硬靠种菜织席与守好小铺撑着全家熬过最苦岁月。', quote: '“断了汇款断不了骨气，咱侨乡女人一样顶得住天！”' },
        { minYear: 1955, text: '晚年把小铺与旧批信盒交给儿女，每天摇着蒲扇在青砖廊下看孙辈嬉戏。', quote: '“苦日子熬穿了，往后只盼隔海亲人常通音信。”' },
      ],
    },
  },

  northeastrailworkers: {
    f10_han_jingfu: {
      role: '长春铁北货场老杂工父亲',
      born: 1882,
      lifeBeats: [
        { minYear: 1925, text: '顶着关东朔风在货场清扫煤渣、搬运枕木二十年，一身硬骨头撑起全家热炕。', quote: '“大铁车轰隆隆跑着，咱干的虽是杂活，心里也透着亮堂。”' },
        { minYear: 1937, text: '旧伤渐重退下货场重活，改在工区门房看守工具棚、替工友烧开水暖手。', roleUpdate: '工区看棚老父亲', quote: '“老胳膊拧不动道钉，给弟兄们烧壶滚烫开水照样管用！”' },
        { minYear: 1952, text: '领上新式铁路养老劳保补贴，逢人便拍着胸脯夸新岁月里老工人有了体面。', quote: '“苦了半辈子，临老还能按月领养老粮钱，值了！”' },
      ],
    },
    f10_jin_guifen: {
      role: '铁北宿舍区操持饭食缝补的母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1926, text: '替单身铁路工缝棉手套、蒸大锅高粱窝头，热心肠在铁北宿舍区无人不知。', quote: '“零下三十度上夜班，肚里没口热乎饭怎么扛得住！”' },
        { minYear: 1940, text: '配给吃紧的严冬里巧手做豆腐渣菜团，硬是没让一家老小冻饿生大病。', quote: '“天冷人心暖，一家人抱紧火炕就扛过去了。”' },
        { minYear: 1955, text: '晚年儿孙围在暖气屋里包酸菜饺子，再不用半夜起来添煤球通烟囱。', quote: '“如今铁北工人住上暖气楼，从前做梦都想不到的好光景！”' },
      ],
    },
    f10_han_qiusheng: {
      role: '志在钻研机修与铁路技术的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1928, text: '白天下车间擦机车、夜里借着站台微光死啃机械力学图册，悟性惊人。', quote: '“光出力气一辈子当小工，弄懂蒸汽锅炉的门道咱也能当大工程师！”' },
        { minYear: 1939, text: '考取铁路高级机务技师资格，凭一身过硬技术替全家改善了冬日用度。', roleUpdate: '铁路高级机务技师（自家手足）', quote: '“往后铁北家里看病买煤，有我一份大薪俸顶着！”', relationDelta: 4 },
        { minYear: 1958, text: '调任东北大型机车车辆厂总装主任技师，参与试制国产大马力蒸汽与内燃机车。', roleUpdate: '机车厂主任技师（自家手足）', quote: '“哥姐，咱中国自己造的大火车头今天开出厂门喽！”' },
      ],
    },
    f10_zhao_wanshun: {
      role: '严厉又护短的铁北线路老工头',
      born: 1884,
      lifeBeats: [
        { minYear: 1926, text: '管着铁北三十多名养路与检修汉子，骂人嗓门响如汽笛，遇上工伤却头一个垫钱。', quote: '“钢轨差一分就翻车，我骂你们狠是为了让你们晚上都能全须全尾回家吃热饭！”' },
        { minYear: 1941, text: '暗中掩护了几名险被抓去苦役的年轻中国学徒，在工区留下铁骨铮铮的口碑。', quote: '“手底下这帮孩子都是东北老乡，谁想白白糟践他们先过我老赵这关！”', relationDelta: 4 },
        { minYear: 1955, text: '光荣退休后常背着手逛铁北站台，见了旧徒弟总要摸摸钢轨接缝查查手艺。', roleUpdate: '退休铁北老工长', quote: '“老了干不动喽，可这耳朵一听车轮响就知道道岔平不平！”' },
      ],
    },
    f10_anna_petrova: {
      role: '精通多语票货文书的车站俄侨女翻译',
      born: 1898,
      lifeBeats: [
        { minYear: 1926, text: '流落东北以翻译俄英法货运单据维生，教过不少铁北中国年轻人认外文标码。', quote: '“铁路把不同语言的人连在一起，只要彼此诚实守信就能成为好朋友。”' },
        { minYear: 1938, text: '动荡岁月里坚持公正核验中俄工友劳保单据，深受铁北中国工人敬重。', quote: '“公道不分国籍，工人们的汗水每一滴都应该被写清。”', relationDelta: 4 },
        { minYear: 1950, text: '随侨民潮移居海外，临行前仍珍藏着铁北老友送的一对景泰蓝茶杯，多年后还托邮路致意。', roleUpdate: '旅居海外的旧日车站翻译', locationUpdate: '海外侨居地', quote: '“漫天大雪里的长春铁北和热腾腾的饺子，我一辈子都不会忘记。”' },
      ],
    },
    f10_sun_ruiqin: {
      role: '沉稳热心的工区诊所老护理',
      born: 1896,
      lifeBeats: [
        { minYear: 1927, text: '在铁北工区简陋医疗点独当一面，冻伤烫伤砸伤经她手无不妥帖包扎。', quote: '“铁路工人命硬可身子不是铁打的，伤了不歇好早晚落下终身病根！”' },
        { minYear: 1942, text: '缺医少药时期自己研配防冻裂膏药免费分发给夜班扳道工，救护无数双手。', quote: '“能省工友几块药钱、少落两个残废，比升啥官都强！”', relationDelta: 4 },
        { minYear: 1957, text: '出任长春铁路职工医院资深护理老督导，晚年仍热心叮嘱老工友按时量血压。', roleUpdate: '铁路医院资深老护士长', quote: '“看你们一个个硬硬朗朗退休抱孙子，我这辈子白衣没白穿！”' },
      ],
    },
  },

  southwestwarworkers: {
    f15_guo_mingde: {
      role: '汉口迁川工厂仓务老技工父亲',
      born: 1902,
      lifeBeats: [
        { minYear: 1938, text: '亲手拆装箱笼护送汉口老厂十余台母机逆长江险滩入川，在重庆江北重新支起厂棚。', quote: '“只要这批机床还在转，咱中国的实业脊梁就断不了！”' },
        { minYear: 1952, text: '评为新厂建厂元老技师，把从武汉带到巴蜀的一套精密量具保养得光亮如新。', roleUpdate: '重庆老厂元老技师（父亲）', quote: '“两代人守着一台机器，干的就是个踏实靠谱。”' },
        { minYear: 1966, text: '年满退休住在嘉陵江畔宿舍楼，每天下棋听评书，最爱夸儿女接好了班。', quote: '“从汉口到重庆，咱们老郭家总算在两江站稳了脚。”' },
      ],
    },
    f15_ye_xiufang: {
      role: '在江北厂区经营饭食缝补的母亲',
      born: 1905,
      lifeBeats: [
        { minYear: 1940, text: '把湖北莲藕汤与重庆麻辣小面融在一锅，成了江北迁厂工友最解乡愁的暖灶。', quote: '“离家千里打仗建厂都不容易，吃口热饭心里才不空落。”' },
        { minYear: 1954, text: '被厂工会请去帮管职工食堂面点班，手艺利索为人厚道。', roleUpdate: '厂职工食堂面点老阿姨（母亲）', quote: '“给干重活的工人添满一大勺菜，看着他们吃香我才高兴！”' },
        { minYear: 1972, text: '晚年安坐阳台看嘉陵江轮船来往，替孙辈织出一件件暖和毛衣。', quote: '“平安走过半辈子炮火和清苦，如今家和万事兴最难得。”' },
      ],
    },
    f15_guo_jingyi: {
      role: '聪慧好学的自家妹妹',
      born: 1933,
      lifeBeats: [
        { minYear: 1948, text: '在防空洞微弱煤油灯下苦读完中学，数理成绩名列江北考区前茅。', quote: '“哥姐，等我考上好学校学会真本事，咱们一起把家撑得敞敞亮亮！”' },
        { minYear: 1956, text: '毕业分配至西南设计院担任财务与工程预算工程师，独立能干。', roleUpdate: '西南设计院工程师（自家妹妹）', quote: '“昔日躲警报的小丫头，如今也能画图纸管大项目啦！”', relationDelta: 4 },
        { minYear: 1982, text: '晋升高级工程师并常赴沿海考察交流，每次回重庆必带大包新奇点心来看你。', roleUpdate: '高级工程师（自家妹妹）', quote: '“这辈子最感念小时候你护着我跑防空洞的那份情！”' },
      ],
    },
    f15_zhao_kejian: {
      role: '干练严谨的迁建厂务仓管负责人',
      born: 1898,
      lifeBeats: [
        { minYear: 1942, text: '顶着轰炸和通胀把全厂上万件备品钢材管得一毫不差，从不徇私挪用一根螺丝。', quote: '“后方多省下一磅好钢，前线就能多撑住一寸山河！”' },
        { minYear: 1955, text: '升任扩建后国营重型机械厂供销副厂长，仍保持着每天下库房亲手摸料的习惯。', roleUpdate: '机械厂老副厂长', quote: '“好干部不是坐在屋里听汇报的，得认得每一箱货的成色！”', relationDelta: 4 },
        { minYear: 1978, text: '离休后主动编写《抗战汉口工厂迁川纪实》，把你和父辈的往事也郑重记入书中。', roleUpdate: '离休老厂长', quote: '“咱们这批迁川老人的血汗，不能让后人忘了！”' },
      ],
    },
    f15_zhou_biyun: {
      role: '爽朗热心的重庆山坡老院房东',
      born: 1895,
      lifeBeats: [
        { minYear: 1941, text: '空袭频仍岁月里主动减免迁川工人房租，还把自家地窖让出来给外省娃娃躲雨藏粮。', quote: '“下江人跑大老远来四川建厂抗战，咱们重庆人绝不发国难租财！”' },
        { minYear: 1956, text: '成了江北老街最受敬重的热心街道大妈，谁家婆媳拌嘴找她一劝准笑开颜。', roleUpdate: '江北老街热心大妈', quote: '“住在一个院坝里喝同一口嘉陵江水，川汉早就一家亲喽！”', relationDelta: 4 },
        { minYear: 1975, text: '八十高龄仍精神矍铄，逢你登门必端出自家泡了十年的脆辣泡菜坛。', quote: '“老院坝虽然旧了，可咱这一屋人情味儿越久越香！”' },
      ],
    },
    f15_xiong_ruifang: {
      role: '尽职温厚的厂区诊疗点资深护士',
      born: 1909,
      lifeBeats: [
        { minYear: 1943, text: '一人守着江北厂区小诊所救治过上百名空袭碰伤与暑热晕倒的迁厂职工。', quote: '“工友们背井离乡来重庆干活，生了病诊所就是你们最稳的依靠。”' },
        { minYear: 1958, text: '晋升厂职工医院总护士长，手把手带出两代技术过硬的年轻医护。', roleUpdate: '职工医院总护士长', quote: '“药箱越来越全、条件越来越好，再不用像当年那样省着半卷纱布用啦！”', relationDelta: 4 },
        { minYear: 1980, text: '退休后常义务替老厂宿舍老人测血压讲养生，成了全厂区最亲切的熊大姐。', roleUpdate: '退休老护士长', quote: '“老街坊们都长命百岁，好好享享这太平好年景！”' },
      ],
    },
  },

  guanzhongirrigation: {
    f17_qiao_sane: {
      role: '坚韧能干的邻村寡居农妇兼纺线能手',
      born: 1894,
      lifeBeats: [
        { minYear: 1926, text: '凭一架老木纺车和两亩水浇地硬撑起孤儿寡母的日子，从不向恶霸低半分头。', quote: '“女人的骨头也硬着哩，纺车转不停，灶火就熄不了！”' },
        { minYear: 1938, text: '农闲领着村里七八名妇人一起纺线织粗布支援抗战军衣，手艺传遍东原。', quote: '“上不了潼关前线，多纺两斤好棉纱也是咱关中女人的心意！”', relationDelta: 4 },
        { minYear: 1956, text: '成了公社纺织副业组老带头人，儿子成家立业后终于过上宽心晚年。', roleUpdate: '东原纺织副业老模范', quote: '“熬过了吃糠咽菜的旱年，如今看儿孙穿新衣心里亮堂极了！”' },
      ],
    },
    f17_wei_yongnian: {
      role: '铁面公道的渠口管水记账老乡邻',
      born: 1884,
      lifeBeats: [
        { minYear: 1926, text: '执掌东原支渠轮水牌二十年，一本细水账写得密密麻麻，从不因一壶酒偏私半分。', quote: '“水是关中庄稼人的命，水牌一歪，下游十户就得绝收！”' },
        { minYear: 1940, text: '大旱之年冒暑连守七天水闸防人偷挖渠口，护住整片麦原不绝收。', quote: '“只要我老魏还能走动，这闸口就得按祖宗规矩公公道道放！”', relationDelta: 4 },
        { minYear: 1955, text: '被水利站聘为东原渠系名誉老顾问，拄着枣木拐杖走遍每道新修水泥支渠。', roleUpdate: '东原水利名誉老顾问', quote: '“水泥大渠修到家门口啦，老夫这把水牌总算能放心交班喽！”' },
      ],
    },
    f17_gao_shunlai: {
      role: '脚力扎实、路子灵通的集市运输人',
      born: 1906,
      lifeBeats: [
        { minYear: 1927, text: '从帮粮店扛麻袋做起，三年攒出自己的骡车跑遍关中东原与西安城郊。', roleUpdate: '关中古道骡车脚夫', quote: '“庄稼人想不困死在旱坡上，就得把脚伸出去看外头行市！”' },
        { minYear: 1939, text: '战时赶着马车帮运盐茶棉花，路见遭难老乡总免费顺路捎一段。', quote: '“咱秦川汉子跑运输，赚干净脚钱，更交天下实在朋友！”', relationDelta: 4 },
        { minYear: 1957, text: '加入了县交通联运合作社改开大胶轮货车，逢年过节必捎关中老友特产。', roleUpdate: '县运输社老车队长', quote: '“从两轮破骡车开上大卡车，这辈子路越走越宽喽！”' },
      ],
    },
    f17_ma_xiumei: {
      role: '机灵能干、精通水账与家计的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1928, text: '跟着魏永年认全了亩数折算与水账算法，成了全村头一个能算清渠费的聪明姑娘。', quote: '“会算水账又识字，往后谁也别想拿糊涂数蒙咱家里人！”' },
        { minYear: 1939, text: '嫁或自立至县城合作供销站担任记账会计，年年给东原老家捎来良种与新布。', roleUpdate: '县供销站会计（自家手足）', quote: '“手足同心，东原老屋永远有我一份牵挂！”', relationDelta: 4 },
        { minYear: 1959, text: '评为县农水财会先进标兵，晚年常回老原头与你共吃热腾腾的油泼面。', roleUpdate: '县农水资深会计（自家手足）', quote: '“想起小时候咱们在渠埂上拿树枝写算式，真是恍如昨日啊。”' },
      ],
    },
    f17_tian_sao: {
      role: '厚道热心的亲族大嫂',
      born: 1892,
      lifeBeats: [
        { minYear: 1925, text: '丰年换种、荒年借糠，几十年如一日同你家互通有无，情同亲姊妹。', quote: '“亲戚邻里原本就是互相搭把手的，哪能只图眼前占便宜。”' },
        { minYear: 1941, text: '兵荒马乱时主动照料家中老小，让你们能安心外出谋生避险。', quote: '“只管放心去闯，家里老人孩子我替你盯紧着！”', relationDelta: 4 },
        { minYear: 1956, text: '晚年身板硬朗，爱拉着两家孙辈在打谷场晒红枣嗑瓜子。', quote: '“亲戚走动了一辈子没红过一回脸，这就是顶好家风。”' },
      ],
    },
    f17_liu_zhanggui: {
      role: '精明守信的集市老粮店东家',
      born: 1883,
      minAge: 15,
      lifeBeats: [
        { minYear: 1927, text: '在东原集口开粮行二十余年，精于囤放却从不卖发霉变质陈粮糊弄乡民。', quote: '“粮行赚的是丰歉时差钱，掺砂发霉那是断子绝孙的买卖，老夫不干！”' },
        { minYear: 1942, text: '中原饥荒年景冒着亏本风险按平价赊出半仓救命麦种，在关中留下一世清名。', quote: '“饿死了种地人，来年我粮行去哪儿收新麦？”', relationDelta: 4 },
        { minYear: 1955, text: '粮行公私合营后受聘任国营粮站验粮老技师，一捏麦粒便知几成干湿。', roleUpdate: '国营粮站老验粮师', quote: '“守了一辈子粮仓，老了看见囤满仓实最舒坦。”' },
      ],
    },
  },

  xianartisans: {
    f18_sun_shaoting: {
      role: '技艺精湛的城南修理铺老东家',
      born: 1880,
      lifeBeats: [
        { minYear: 1926, text: '从前清铜匠出身一路自学修洋车、缝纫机与煤油灯，人称西安城南“百巧老孙”。', quote: '“时代换新器，手艺人的脑子和手也要跟着换新！”' },
        { minYear: 1938, text: '不藏私把全套精工修配家当与秘诀悉数传给门下诚实徒弟。', quote: '“手艺捂在棺材里不值一文，传给后生才能在古城活百年！”', relationDelta: 4 },
        { minYear: 1951, text: '高龄隐退城南小院，每日提壶浇花听秦腔，满怀欣慰看铺子兴旺。', roleUpdate: '退隐城南老匠师', quote: '“城南老铺的锤声没停，我这老头子走也走得安生。”' },
      ],
    },
    f18_feng_baoyi: {
      role: '爽直干练的车站货房理货老手',
      born: 1892,
      lifeBeats: [
        { minYear: 1927, text: '陇海线通车西安后头一批进驻货房，凭极好记性与公平称重赢得四方货商信赖。', quote: '“火车拉的是九省客商的血汗，咱理货人眼得亮、心更得正！”' },
        { minYear: 1941, text: '抗战物资过境最紧时日夜值守货场，没出过一起重大丢件延误。', quote: '“西安是大后方命脉，咱守好一座货房就等于守好一道关口！”', relationDelta: 4 },
        { minYear: 1957, text: '获评西安铁路货运老模范，退休后常约你去南门城墙根下棋喝酽茶。', roleUpdate: '退休铁路货房老模范', quote: '“一辈子在汽笛声里摸爬滚打，结交下你这位铁哥们最值！”' },
      ],
    },
    f18_bai_xiuzhen: {
      role: '精明仗义的城南小客店兼杂货女掌柜',
      born: 1900,
      lifeBeats: [
        { minYear: 1927, text: '把城南悦来小客店打理得洁净暖和，热面茶汤随叫随到，成了甘陕客商首选驿站。', quote: '“开店最忌势利眼，今日落魄的赶路客说不定明日就是大主顾！”' },
        { minYear: 1939, text: '战时收留过不少流亡西北的青年学生，减免房费还帮打听谋生差事。', quote: '“都是逃难的娃娃，能给人家一间遮风挡雨的屋子就是积善。”', relationDelta: 4 },
        { minYear: 1956, text: '客店并入区国营招待所后出任老经理，几十年里把半条城南老街当自家人照应。', roleUpdate: '城南招待所老经理', quote: '“老街坊老伙计，有空常来我这儿喝碗热茯茶！”' },
      ],
    },
    f18_du_yueqin: {
      role: '聪慧细心、好学记账与手艺的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1928, text: '白天跟着铺子学修钟表收音机、晚上练复式簿记，动手动脑两不误。', quote: '“手艺和账本攥在同一双手里，这铺子才永远倒不了！”' },
        { minYear: 1939, text: '受聘为西安新式国货百货公司专职账房兼机电售后主管，独当一面。', roleUpdate: '西安国货公司主管（自家手足）', quote: '“家里若有周转难处随时开口，咱兄妹合力没过不去的坎！”', relationDelta: 4 },
        { minYear: 1959, text: '成长为市百货工业公司资深技财骨干，逢年必请全家去老字号聚餐团圆。', roleUpdate: '市百货公司资深骨干（自家手足）', quote: '“从城南小铺走到今天，咱们对得起父母当年那份辛苦。”' },
      ],
    },
    f18_luo_ke: {
      role: '重情讲理的城南铁铺老主顾',
      born: 1894,
      minAge: 15,
      lifeBeats: [
        { minYear: 1928, text: '常年往返陕甘做车马铁器贸易，认准你家修配铺手艺扎实，每次必带大批客单上门。', quote: '“西北路远戈壁多，唯有你们修过的车轴铁件让我敢放心走千里！”' },
        { minYear: 1941, text: '战乱丝路商队遇险之际仍坚持结清城南所有尾账，留下西北商客最硬信用。', quote: '“做生意人可以亏钱，绝不能亏了老工匠的血汗工钱！”', relationDelta: 4 },
        { minYear: 1955, text: '安居西安老城，闲时爱提着两瓶西凤老酒来铺里找你叙古道奇闻。', roleUpdate: '退隐西北老商客', quote: '“走遍陕甘宁青，还是西安城南这碗老友茶最对味！”' },
      ],
    },
    f18_zhao_wenshu: {
      role: '字迹端秀的城南代书与文墨熟人',
      born: 1896,
      lifeBeats: [
        { minYear: 1926, text: '在城南书摊替不识字的客商工人代写家书货票，从不窥私且总细心补漏。', quote: '“一支小笔杆连着千里骨肉情，替人写信得用心替人家着想。”' },
        { minYear: 1939, text: '义务在老街办起识字扫盲角，教了上百名学徒、车夫和妇人认全常用字。', quote: '“识了字，看合同读报纸就再不用求着别人念喽！”', relationDelta: 4 },
        { minYear: 1956, text: '受聘为街道文化站老图书管理员，晚年整理出厚厚一册《城南老街风物志》。', roleUpdate: '街道文化站老管理员', quote: '“把咱们这代人在古城墙下活过的日子写进书里，百年后也有人记得。”' },
      ],
    },
  },
};

export function applyAllFamilyParityContacts(C, extraMaps) {
  const allMaps = [FRONTIER_CONTACT_UPDATES, ...(extraMaps || [])];
  allMaps.forEach((group) => {
    Object.entries(group || {}).forEach(([fk, cmap]) => {
      const fam = C.families?.[fk];
      if (!fam || !fam.contacts) return;
      Object.entries(cmap || {}).forEach(([cid, patch]) => {
        const c = fam.contacts[cid];
        if (!c) return;
        if (patch.role) c.role = patch.role;
        if (patch.born != null) c.born = patch.born;
        if (patch.minAge != null) c.minAge = patch.minAge;
        if (Array.isArray(patch.lifeBeats) && patch.lifeBeats.length) {
          c.lifeBeats = patch.lifeBeats.map((b) => Object.assign({}, b));
        }
      });
    });
  });
}
