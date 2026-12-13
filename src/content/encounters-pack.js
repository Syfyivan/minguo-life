// 突发波澜（14 桩）、熟人主动叩门（6 桩）与罕见写实奇迹（8 桩）= 28 桩动态人生遭遇剧本
// 全部严守民国与近现代写实美学，零玄幻、零免责公文腔、零策划术语，每项选择均有真实代价、人情与跨年因果回响。

export const ENCOUNTERS_PACK = [
  // =========================================================================
  // 第一部：市井突发波澜（14 桩 twist）
  // =========================================================================
  {
    id: 'tw-child-stray-silver',
    tier: 'twist',
    minAge: 6,
    maxAge: 13,
    title: '青石缝里的绣花荷包',
    prompt: (s, ctx) => `散学路过${ctx.place}集口石阶，你在墙根青石缝里瞧见一只沾了泥点的蓝布绣花荷包，捏着沉甸甸的，里头竟裹着几枚亮晃晃的银角子和一张药方。`,
    options: [
      {
        id: 'wait-owner',
        label: '站在原地等失主回来，把荷包原封不动交还',
        hint: '费了一下午工夫，却挣下顶好的乡邻名声',
        delta: { fame: 4, mind: 2, relation: 2 },
        outcome: '不多时一位急得满头汗的妇人一路寻回来，接过救命药钱连连道谢，还抓了把炒花生塞进你衣兜。',
        fact: '年少时在集口拾得他人救命药钱与银角子，守候半日原物奉还。',
      },
      {
        id: 'give-parents',
        label: '悄悄拾起带回家交到父母手里贴补家用',
        hint: '家里一时宽裕了些，心里却总隐隐记挂着那张药方',
        economyDelta: { cash: 2.2 },
        delta: { mind: -1 },
        outcome: '父母看着银角子沉默良久，终究没多问，只拿去替家里添了两斗糙米。',
      },
    ],
  },

  {
    id: 'tw-child-traveling-artisan',
    tier: 'twist',
    minAge: 7,
    maxAge: 14,
    title: '屋檐避雨的老手艺人',
    prompt: '一场急雨把一位挑着木箱走乡串镇的老匠人困在你们家屋檐下。见你盯着他箱里的鲁班尺、雕刀和泛黄图样出神，老人笑着问你要不要趁雨未停学两手真本事。',
    options: [
      {
        id: 'serve-tea-learn',
        label: '端碗热茶请老人进廊下，认认真真跟着学了一晌',
        hint: '增长手艺与学识，日后或许还能撞见这份缘分',
        delta: { craft: 4, knowledge: 2, mind: 1 },
        delayedPayoff: {
          delayYears: 6,
          title: '老匠人托人捎来的工具箱',
          text: '当年在你家屋檐下避雨的老匠人年纪大了收山，竟记得你那双好眼睛，托同乡把一套顺手的旧尺凿捎给了你。',
          delta: { craft: 3 },
          economyDelta: { toolsAndStock: 2 },
          fact: '早年结缘的走乡老匠人收山后将随身工具相赠。',
          endingFact: true,
        },
        outcome: '老人手把手教你辨认木纹、榫卯和算尺诀窍，雨停临走时摸着你的头赞了句“是个肯沉心学的材料”。',
      },
      {
        id: 'listen-tales',
        label: '拉着老人讲遍南北大埠的奇闻轶事',
        hint: '大开眼界，早早攒下外头世道的见闻',
        delta: { knowledge: 3, network: 2 },
        channels: ['storytelling', 'conversation'],
        outcome: '从上海十六铺说到汉口江汉关，老人一口气讲了三个时辰，你头一回晓得山外头有那么大的天地。',
      },
    ],
  },

  {
    id: 'tw-midnight-fire',
    tier: 'twist',
    minAge: 15,
    maxAge: 72,
    title: '三更走水 · 铜锣惊夜',
    prompt: (s, ctx) => `三更天街口突然响起急促铜锣声与喊救声——${ctx.place}隔壁两间货栈起了大火，火星顺着夜风往你们院墙飘来，浓烟呛得人睁不开眼！`,
    options: [
      {
        id: 'help-put-out',
        label: '拎起水桶冲上前帮街坊泼水救人，硬生生把火头压住',
        hint: '冒呛烟灼伤之险，但保住整条巷子赢得极重声望',
        delta: { body: -1, health: -3, fame: 6, relation: 4 },
        delayedPayoff: {
          delayYears: 3,
          title: '受救街坊的厚谢',
          text: '当年三更走水被你抢先扑灭后院火头的邻铺掌柜一直念着这份救命救产之恩，如今特意送来一笔酬谢与熟客照应。',
          economyDelta: { cash: 3.5 },
          delta: { network: 3 },
          fact: '曾于三更火场奋力救火护巷，数年后仍得街坊厚报。',
        },
        outcome: '你满脸黑灰在热浪里递了整整一个时辰水桶，火势终于在拂晓前被压熄，满巷街坊见你无不拱手致敬。',
      },
      {
        id: 'guard-own-assets',
        label: '先把自家细软、账簿与存粮抢搬到空地看守',
        hint: '稳妥保住身家，不冒多余皮肉之险',
        delta: { mind: 2, position: 1 },
        outcome: '你沉着地把契纸、存粮和衣箱搬到上风口空场，火势虽烧毁了邻墙一角，自家家底却毫发无损。',
      },
      {
        id: 'salvage-goods',
        label: '趁火势未蔓延，帮惊慌的铺东抢搬出一批货箱换酬金',
        hint: '冒点险挣回一笔实打实的现钱与工具',
        delta: { health: -2, craft: 1 },
        economyDelta: { cash: 2.8 },
        outcome: '你顶着浓烟两进两出抢出三只绸布木箱，铺东惊魂未定，当场数出一笔厚赏塞进你手里。',
      },
    ],
  },

  {
    id: 'tw-counterfeit-scam',
    tier: 'twist',
    minAge: 16,
    maxAge: 68,
    maxYear: 1949,
    title: '假银元与伪借据风波',
    prompt: '两个油头粉面的外地汉子忽然上门，拍着一张模模糊糊的旧借据和几枚铅心假银元，一口咬定是你或家里人前月短了货款，引得门外街坊纷纷探头看热闹。',
    options: [
      {
        id: 'expose-calmly',
        label: '当众敲听银元哑音、核对笔迹日期，逐条拆穿骗局',
        hint: '需要足够学识或心智，拆穿后大涨声望',
        minAttr: { mind: 32 },
        delta: { fame: 5, mind: 3, position: 2 },
        outcome: '你拿铜板一磕，那枚银元发出沉闷死响；再指着借据上错漏百出的日期与印泥，骗子顿时脸色发白，在街坊嘘声中灰溜溜逃走。',
        fact: '曾当众识破假银元与伪借据讹诈，令满街街坊刮目相看。',
      },
      {
        id: 'call-neighbors-witness',
        label: '稳住阵脚请出同业老掌柜与保甲/街坊公议作证',
        hint: '借人脉化解是非，不吃哑巴亏',
        minAttr: { network: 26 },
        delta: { network: 2, relation: 2 },
        outcome: '几位体面老街坊出面一压场，对方见讨不到便宜又怕闹到巡捕房，丢下几句狠话便溜了。',
      },
      {
        id: 'pay-small-peace',
        label: '不想把事情闹大耽误生计，破点小财打发了事',
        hint: '破财免纠缠，但心里憋了口气',
        economyDelta: { cash: -2 },
        delta: { mind: -1, position: -1 },
        outcome: '你咬牙拿出一点现钞息事宁人，事后暗暗发誓往后凡事立字据、留底账，再不吃这等闷亏。',
      },
    ],
  },

  {
    id: 'tw-pier-stray-crate',
    tier: 'twist',
    minAge: 16,
    maxAge: 58,
    condition: (state) => state.year <= 1949 || state.post1949Choice !== 'mainland' || state.year >= 1980,
    title: '码头角落的无主木箱',
    prompt: '暮色收工时分，你在码头栈桥暗角发现一只从货车颠落、未盖火漆封条的木箱，撬缝一看竟是紧俏的舶来西药与细布，四周空无一人。',
    options: [
      {
        id: 'report-to-clerk',
        label: '守在箱旁寻来货栈老账房原样交还登记',
        hint: '不取不义之财，换来商界极硬的信用口碑',
        delta: { fame: 5, network: 3, position: 2 },
        economyDelta: { cash: 1.5 },
        delayedPayoff: {
          delayYears: 3,
          title: '货栈东家的举荐信',
          text: '当年失而复得那箱西药的货栈东家一直记着你的清白人品，如今特意托人送来一封商号信用保举与一笔厚礼。',
          economyDelta: { cash: 4 },
          delta: { fame: 3, network: 3 },
          fact: '曾于码头拾得无主西药货箱原物奉还，赢得货栈东家终身信重。',
          endingFact: true,
        },
        outcome: '老账房急得正要写辞呈，见整箱贵重货完好无损，激动得连连作揖，硬塞给你一笔谢仪。',
      },
      {
        id: 'take-half-quietly',
        label: '趁天黑顺手拿走几盒紧俏药与一匹布带回家',
        hint: '立刻得一笔实惠，但若走漏风声会损声望',
        economyDelta: { toolsAndStock: 2.5, cash: 2 },
        delta: { fame: -2, position: -1 },
        outcome: '货品换来的钱解了眼前的紧巴，只是此后路过码头栈房，你总下意识绕着墙根走。',
      },
      {
        id: 'walk-away-clean',
        label: '多一事不如少一事，不动分毫径直回家',
        hint: '明哲保身，零风险也零风波',
        delta: { mind: 1 },
        outcome: '乱世码头是非多，你拍了拍衣袖转身离开，夜里睡得安安稳稳。',
      },
    ],
  },

  {
    id: 'tw-rain-eave-stranger',
    tier: 'twist',
    minAge: 17,
    maxAge: 46,
    title: '夏雨屋檐下的长谈',
    prompt: '午后骤雨倾盆，你与一位提着藤箱、浑身湿透的外乡读书人同躲在茶铺檐下。一壶粗茶下肚，两人竟从南北物价聊到时局出路，颇有相见恨晚之感。',
    options: [
      {
        id: 'exchange-letters',
        label: '请对方吃碗热面并郑重互留通信地址',
        hint: '花一点小钱，结下一位见识不凡的远方挚友',
        minCash: 0.8,
        economyDelta: { cash: -0.8 },
        delta: { knowledge: 3, network: 3, relation: 2 },
        channels: ['correspondence', 'books'],
        delayedPayoff: {
          delayYears: 4,
          title: '雨檐故人的远方来信',
          text: '当年茶铺屋檐下共避大雨的那位外乡读书人如今已在新埠站稳脚跟，寄来一封长信并附上一叠新书与行情内参。',
          delta: { knowledge: 4, network: 3 },
          channels: ['newspaper', 'correspondence'],
          fact: '雨檐偶遇的外乡读书人成为多年笔友，屡次捎来远方见闻与门路。',
        },
        outcome: '雨停时对方在你的旧笔记本上工整题下名号与转信铺址，拱手道：“山高水长，必有重逢之日。”',
      },
      {
        id: 'ask-trade-tips',
        label: '趁机细细讨教外埠商情与谋生门道',
        hint: '当场增长见识与处境判断力',
        delta: { knowledge: 2, mind: 3, position: 1 },
        channels: ['conversation'],
        outcome: '对方讲起外埠各行工价与汇兑窍门头头是道，听完这一席话，你对眼下的活计顿觉敞亮许多。',
      },
    ],
  },

  {
    id: 'tw-tax-patrol-extort',
    tier: 'twist',
    minAge: 18,
    maxAge: 60,
    pre1949Only: true,
    title: '街口苛捐与茶水钱',
    prompt: '两名背着旧枪的捐税稽查拦在街口，盯着你手里的包袱或摊位横挑鼻子竖挑眼，话里话外暗示只要塞点“茶水钱”便立刻放行。',
    options: [
      {
        id: 'pay-tea-money',
        label: '好汉不吃眼前亏，塞一点小钱息事宁人',
        hint: '花钱买平安，免得耽误正事或挨无妄之灾',
        minCash: 1.5,
        economyDelta: { cash: -1.5 },
        delta: { position: 1, mind: -1 },
        outcome: '对方掂了掂银钱冷笑一声摆手放行。你回头吐了口闷气，只盼世道早日清明。',
      },
      {
        id: 'argue-with-receipts',
        label: '亮出正经税票/同业保单，不卑不亢讲清章程',
        hint: '凭胆识与口碑硬顶回去，免破财且涨声望',
        minAttr: { fame: 25 },
        delta: { fame: 3, mind: 3, position: 1 },
        outcome: '见你单据齐整、围观熟人又多，稽查自知理亏不敢闹大，嘟囔着“下回查仔细点”扭头走了。',
      },
      {
        id: 'detour-lose-time',
        label: '不给一文钱，宁可绕远路背货耗着力气走小巷',
        hint: '保住钱财，但累得筋疲力尽',
        delta: { body: -1, health: -2, mind: 2 },
        outcome: '你挑着担子多绕了六里泥路才避开关卡，虽累得腰酸背痛，兜里的血汗钱却一分没落进贪吏手里。',
      },
    ],
  },

  {
    id: 'tw-urgent-family-telegram',
    tier: 'twist',
    minAge: 18,
    maxAge: 65,
    title: '一纸加急求助口信',
    prompt: '一名远房表亲急匆匆托人递来口信：老家屋顶被大风掀翻、老人摔伤急等现钱请医买瓦，盼着你无论如何先匀一笔救急钱。',
    options: [
      {
        id: 'send-generous-aid',
        label: '咬牙寄出一笔厚实救急钱，亲戚落难不能见死不救',
        hint: '手头顿时紧巴，却攒下极厚族亲情义与福报',
        minCash: 3,
        economyDelta: { cash: -3 },
        delta: { relation: 5, fame: 4, mind: 1 },
        delayedPayoff: {
          delayYears: 4,
          title: '远亲登门奉还旧情',
          text: '当年承你雪中送炭的远房表亲家景缓过气来，连本带谢意送回一笔钱粮，并把当地最牢靠的商客引荐给了你。',
          economyDelta: { cash: 4.5, grain: 1.5 },
          delta: { relation: 3, network: 2 },
          fact: '曾倾力接济遇灾远亲，数年后得其重情回报。',
        },
        outcome: '汇票寄出那天你紧了紧裤腰带，但想到远方屋檐总算能遮风挡雨，心里反倒踏实。',
      },
      {
        id: 'send-modest-help',
        label: '量力而行匀出一点现钞，并附信说明自家也并不宽裕',
        hint: '既顾情分也不拖垮自家账本',
        minCash: 1.2,
        economyDelta: { cash: -1.2 },
        delta: { relation: 2, mind: 2 },
        outcome: '表亲回信谢了你的心意，也体谅你在外谋生不易，往来情分依旧稳当。',
      },
      {
        id: 'decline-firmly',
        label: '实话实说自家尚难周转，婉拒这笔外借',
        hint: '守住家底，但亲族间难免生出几分冷淡',
        delta: { relation: -3, mind: 1 },
        outcome: '信寄出去后好些年那边再没来过消息。世道艰难，先保自家锅灶有时也是无奈之举。',
      },
    ],
  },

  {
    id: 'tw-risky-commodity-tip',
    tier: 'twist',
    minAge: 18,
    maxAge: 62,
    condition: (state) => state.year <= 1949 || state.post1949Choice !== 'mainland' || state.year >= 1980,
    title: '码头急抛的冷门货盘',
    prompt: '一位熟识的行栈跑街拉住你低声道：有艘货轮急着离港，船东愿以市价六折抛出一批棉纱与五金件。接下转手可能大赚一笔，也可能砸在手里压死现钱。',
    options: [
      {
        id: 'bet-on-cargo',
        label: '掏出本钱吃下这批货，凭眼力赌一把行市',
        hint: '高风险高回报：手艺/学识/心智越厚，赚头越稳',
        minCash: 4,
        economyDelta: { cash: -4 },
        onResolve: (C, state) => {
          const skill = (state.attrs.mind || 20) + (state.attrs.network || 20) + (state.attrs.knowledge || 20);
          const win = skill >= 95 || ((state.seed + state.year) % 3 !== 0);
          if (win) {
            state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 7.5) * 10) / 10;
            state.attrs.mind = Math.min(100, (state.attrs.mind || 20) + 2);
            return '不出半月市面果然缺货涨价，你顺手转卖净赚回 3.5 现钞，连行栈老掌柜都竖起大拇指！';
          }
          state.economyLedger.holdings.toolsAndStock = Math.round((state.economyLedger.holdings.toolsAndStock + 2.2) * 10) / 10;
          return '不料半月后外埠大批新货涌入，市价骤跌，你只得折本压进库房慢慢消化，吃了一记商海教训。';
        },
        outcome: '银钱点清入仓，接下来十几天你日日盯着街面货价起落。',
      },
      {
        id: 'broker-for-commission',
        label: '不自己押本，顺手牵线介绍给大买主赚笔稳当佣金',
        hint: '零亏本风险，小赚一笔外快并拓宽商路',
        delta: { network: 3, fame: 1 },
        economyDelta: { cash: 1.8 },
        outcome: '买卖双方一拍即合，你稳稳落袋一笔中人佣金，还多结识了两家老主顾。',
      },
      {
        id: 'pass-safely',
        label: '看不透水深，坚决不碰来路仓促的便宜货',
        hint: '守住现钞稳如泰山',
        delta: { mind: 1 },
        outcome: '你摆手谢绝：“不懂的行当不贪便宜。”稳稳守住了自家血汗本钱。',
      },
    ],
  },

  {
    id: 'tw-street-injustice',
    tier: 'twist',
    minAge: 16,
    maxAge: 62,
    title: '巷口强抢粮袋',
    prompt: '黄昏归家途中，两名地痞在窄巷里推倒一位卖菜老妇，伸手就去夺她怀里那半袋糙米与零钱，周围几个路人急忙低头快步走开。',
    options: [
      {
        id: 'step-forward',
        label: '大喝一声上前拦住，号召街坊一同把地痞喝退',
        hint: '可能挨几下推搡，却守住人心公道、大涨声望',
        delta: { body: 1, health: -2, fame: 5, relation: 3 },
        fact: '曾在窄巷挺身喝退强抢老妇口粮的地痞，赢得街坊赞许。',
        outcome: '你一声断喝引得巷口铺子掌柜纷纷抄起扁担围上来，地痞见势不妙骂骂咧咧逃了。老妇拉着你的衣袖泪眼婆娑。',
      },
      {
        id: 'fetch-help-smart',
        label: '高喊巡街/保卫队来了虚张声势，同时扶起老妇脱身',
        hint: '智取解围，不吃皮肉亏',
        delta: { mind: 3, fame: 2, relation: 2 },
        outcome: '地痞闻声心虚回头张望，你趁隙一把拉起老妇退进明亮大路，半袋糙米总算保住了。',
      },
      {
        id: 'avoid-trouble',
        label: '顾及身上尚有家口重担，低头快步绕开是非地',
        hint: '平安脱身，但心头沉甸甸的',
        delta: { mind: -1 },
        outcome: '你攥紧拳头终究没迈出那一步，回到家门口久久说不出话来。',
      },
    ],
  },

  {
    id: 'tw-wartime-shelter',
    tier: 'twist',
    minAge: 14,
    minYear: 1937,
    maxYear: 1945,
    title: '防空洞里的突发惊魂',
    prompt: '空袭警报凄厉划破长空，众人拥进潮湿的防空洞。闷雷般的爆炸声震落洞顶泥灰，身旁一位老人忽然胸口发紧喘不上气，家属急得浑身发抖。',
    options: [
      {
        id: 'give-water-space',
        label: '让出靠洞口通风位置，递上随身凉水并帮着顺气急救',
        hint: '在乱世绝境中救人一命，结下极深善缘',
        delta: { fame: 4, relation: 4, health: -1 },
        delayedPayoff: {
          delayYears: 3,
          title: '防空洞故人来寻',
          text: '当年在防空洞里承你让出通风口与救命水的那户人家四处打听找到你，竟是一位老商号掌柜的至亲，登门奉上重谢。',
          economyDelta: { goldOrFx: 1.5, cash: 2 },
          delta: { network: 4 },
          fact: '抗战空袭防空洞内施援病危老者，战后获其家门重情相报。',
          endingFact: true,
        },
        outcome: '半个时辰后警报解除，老人缓过气来紧握你的手不放，连连问下你的名姓与住处。',
      },
      {
        id: 'calm-the-crowd',
        label: '沉声安抚慌乱人群、维持洞内秩序免生踩踏',
        hint: '稳住大局，彰显沉着担当',
        delta: { mind: 3, fame: 3, network: 2 },
        outcome: '黑暗里你的沉稳声音稳住了慌张的人群，没人挤成一团，整洞老小平平安安撑过这轮空袭。',
      },
    ],
  },

  {
    id: 'tw-post49-housing-chance',
    tier: 'twist',
    minAge: 22,
    post1949Only: true,
    minYear: 1953,
    maxYear: 1990,
    title: '朝阳好屋的难得空缺',
    prompt: (s, ctx) => `${ctx.place}街坊里突然空出一间通风向阳、租金公道的好住处，几户人家同时盯着，房东/管房人念你平日守规矩，先问你愿不愿意优先接下。`,
    options: [
      {
        id: 'take-good-room',
        label: '凑齐押金搬进去，让一家人住得敞亮安稳些',
        hint: '花一笔现钞，明显改善长期处境、房产底气与健康',
        minCash: 3.5,
        economyDelta: { cash: -3.5, property: 3 },
        delta: { health: 3, position: 4, relation: 2 },
        fact: '在异地或新时期果断拿下向阳好住处，一家人从此安居舒心许多。',
        outcome: '搬进新屋那天推开窗，久违的阳光洒满整张饭桌，连咳嗽老毛病都觉轻快了三分。',
      },
      {
        id: 'recommend-friend',
        label: '自己暂不挪窝，把这桩好消息顺手让给正愁住处的熟人',
        hint: '省下积蓄，赢得一份极厚的人情',
        delta: { relation: 4, network: 3, fame: 2 },
        outcome: '熟人搬进新屋那日提着烧鹅点心登门道谢，直说这份情义够记半辈子。',
      },
    ],
  },

  {
    id: 'tw-post49-gray-cargo',
    tier: 'twist',
    minAge: 20,
    post1949Only: true,
    minYear: 1951,
    maxYear: 1982,
    title: '暗巷里的紧俏紧缺货',
    prompt: '一位跑船的老熟面孔压低嗓门问你：手头有一批未走明账的紧俏西药/手表，利润翻倍，只要借你屋角暂放两晚便分你一大笔红利。',
    options: [
      {
        id: 'refuse-cleanly',
        label: '断然摇头拒绝：“来路不明的险财，一文不沾。”',
        hint: '守住清白安稳，远离查抄与牢狱之险',
        delta: { mind: 2, fame: 2, position: 2 },
        outcome: '不到半月听说码头果然查获了一批暗货，你摸着茶杯暗自庆幸当时没被贪念蒙了眼。',
      },
      {
        id: 'take-gray-cut',
        label: '心一横借出屋角暂存两晚，搏这一笔横财',
        hint: '可能暴赚一笔，也可能引来盘查折损处境',
        onResolve: (C, state) => {
          if ((state.seed + state.year) % 3 !== 0) {
            state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 5.5) * 10) / 10;
            state.res.position = Math.max(0, (state.res.position || 20) - 2);
            return '两夜提心吊胆熬过去，对方如约点给你 5.5 现钞，只是此后夜半听见脚步声总免不了心惊。';
          }
          state.economyLedger.holdings.cash = Math.max(0, Math.round((state.economyLedger.holdings.cash - 2) * 10) / 10);
          state.res.position = Math.max(0, (state.res.position || 20) - 8);
          state.attrs.fame = Math.max(0, (state.attrs.fame || 20) - 4);
          return '不料次夜巡查上门追货，你虽未被牵连下狱，却罚了款、留了话柄，好一阵抬不起头来。';
        },
        outcome: '木箱搬进床底那一刻，屋里空气仿佛都冷了几度。',
      },
    ],
  },

  {
    id: 'tw-late-heirloom-letter',
    tier: 'twist',
    minAge: 56,
    title: '老樟木箱底的旧物件',
    prompt: '岁暮整理旧樟木箱，你在衬布底下翻出几张泛黄老照片、一本半生旧账与一只老银镯。家中晚辈与旧邻见了，各有各的念想。',
    options: [
      {
        id: 'write-memoir-notes',
        label: '花几夜工夫给每张旧照背面写清人名年月，留给后人当家史',
        hint: '不值千金，却把几代普通人的姓名留了下来',
        delta: { mind: 4, relation: 4, fame: 3 },
        fact: '晚年整理樟木箱旧物，逐一为泛黄照片与账册补写人名年月留传后人。',
        endingFact: true,
        outcome: '台灯下笔尖沙沙，那些隔着数十年烟云的故人音容，仿佛又重新活在眼前。',
      },
      {
        id: 'gift-to-kin',
        label: '把老银镯与实用旧物分赠给身边最尽心的晚辈或老友',
        hint: '物尽其用，换来晚年满堂暖意',
        delta: { relation: 5, health: 2 },
        outcome: '晚辈接过老物件时红了眼眶，此后逢年过节来得比往年更勤了。',
      },
    ],
  },

  // =========================================================================
  // 第二部：熟人主动叩门（6 桩 knock，动态绑定你通讯录里的真实在世人物！）
  // =========================================================================
  {
    id: 'kn-midnight-loan',
    tier: 'knock',
    minAge: 16,
    maxAge: 70,
    title: (s, ctx) => `雨夜叩门 · ${ctx.contact?.label || '故人'}急求周转`,
    prompt: (s, ctx) => `深夜细雨打窗，门外忽然传来急促敲门声。开门一看竟是${ctx.contact?.label || '旧识'}（${ctx.contact?.role || '相识'}）浑身湿透站在廊下，满面难色：“实在走投无路才半夜惊动你——家里急需一笔现钱渡关，眼下就惦记着「${ctx.contact?.agenda || '保住生计'}」，你可否匀一点救急？”`,
    options: [
      {
        id: 'lend-generously',
        label: '二话不说拿出 3.0 现钞相借，不立重息字据',
        hint: '此刻手头变紧，但极可能换来对方数年后倾力相报',
        minCash: 3,
        economyDelta: { cash: -3 },
        contactRelationDelta: 14,
        delta: { relation: 4, fame: 3 },
        delayedPayoff: (s, ctx) => ({
          delayYears: 3,
          title: `${ctx.contact?.label || '故人'}连本带利涌泉相报`,
          text: `三年前雨夜承你解囊相助的${ctx.contact?.label || '故人'}如今翻了身，亲自提着重礼登门，不仅连本带谢奉还 5.2 现钞，还替你引荐了一路稳当人脉！`,
          economyDelta: { cash: 5.2 },
          delta: { network: 4, relation: 3 },
          contactRelationDelta: 10,
          fact: `曾于雨夜借钱救济${ctx.contact?.label || '故人'}，数年后得其重情厚报。`,
          endingFact: true,
        }),
        outcome: (s, ctx) => `${ctx.contact?.label || '对方'}接过沉甸甸的现钞眼眶发红，连鞠两躬：“此恩记在骨头里，缓过气来必加倍奉还！”`,
      },
      {
        id: 'lend-half',
        label: '匀出 1.2 现钞救急，言明自家也紧巴、有余力再还',
        hint: '量力帮衬，兼顾情分与自身账本',
        minCash: 1.2,
        economyDelta: { cash: -1.2 },
        contactRelationDelta: 6,
        delta: { relation: 2, mind: 1 },
        delayedPayoff: (s, ctx) => ({
          delayYears: 3,
          title: `${ctx.contact?.label || '故人'}如约还钱`,
          text: `${ctx.contact?.label || '故人'}记挂着那年雨夜的一点救急钱，今日原数奉还并捎来两斤点心道谢。`,
          economyDelta: { cash: 1.5 },
          contactRelationDelta: 4,
        }),
        outcome: '对方感激地收下现钞，体谅你也不宽裕，道了谢便匆匆融进雨幕。',
      },
      {
        id: 'refuse-gently',
        label: '递上把干伞，实话婉拒：“家里账面也见底，实在爱莫能助。”',
        hint: '保住现钱，但彼此情谊难免淡上几分',
        contactRelationDelta: -6,
        delta: { relation: -1, mind: 1 },
        outcome: '对方默然接过油纸伞，叹了口气道声“打扰了”，背影在雨夜里显得格外单薄。',
      },
    ],
  },

  {
    id: 'kn-shelter-crate',
    tier: 'knock',
    minAge: 18,
    maxAge: 62,
    title: (s, ctx) => `急托寄存 · ${ctx.contact?.label || '熟人'}的沉重木匣`,
    prompt: (s, ctx) => `傍晚时分，${ctx.contact?.label || '熟人'}（${ctx.contact?.role || '旧识'}）神色紧张地抱着一只上锁的樟木小匣登门，恳请你帮忙在床底暂存十日：“外头风声紧，放我那儿怕遭殃，等风头一过我立刻来取，绝不白连累你。”`,
    options: [
      {
        id: 'shelter-it',
        label: '念在旧交冒险收下，藏在屋里最稳妥处',
        hint: '承担些许风声风险，换来过命交情与日后厚谢',
        contactRelationDelta: 12,
        delta: { relation: 3, position: -2, fame: 2 },
        delayedPayoff: (s, ctx) => ({
          delayYears: 2,
          title: `${ctx.contact?.label || '熟人'}平安取回木匣并重谢`,
          text: `风波平息后，${ctx.contact?.label || '熟人'}平安来取回那只木匣，感激你临危不惧、守口如瓶，硬留下一份硬通货与可靠人脉门路作谢。`,
          economyDelta: { goldOrFx: 1.2, cash: 1.5 },
          delta: { network: 3, position: 2 },
          channels: ['correspondence'],
          fact: `曾冒风声替${ctx.contact?.label || '熟人'}妥善保管紧要木匣，赢得过命信任。`,
        }),
        outcome: '你把木匣沉进米缸后头暗格，拍拍对方肩头：“十日内我半个字不向外露。”',
      },
      {
        id: 'ask-contents-first',
        label: '先问明里头是不是违禁或招祸物件，查清再定',
        hint: '谨慎守底线，避免糊里糊涂惹上大祸',
        contactRelationDelta: 3,
        delta: { mind: 3, position: 1 },
        outcome: '对方见你做事有章法，索性打开看了一眼——不过是几本旧契与家传账册。你这才放心替其妥存十日，平安交还。',
      },
      {
        id: 'decline-risk',
        label: '直言家中老小担不起未知风波，请对方另觅妥处',
        hint: '零风险自保，对方虽失望也明白你的顾虑',
        contactRelationDelta: -4,
        delta: { position: 1 },
        outcome: (s, ctx) => `${ctx.contact?.label || '对方'}想起你平日也是个稳当人，苦笑一声抱起木匣匆匆离去。`,
      },
    ],
  },

  {
    id: 'kn-joint-venture',
    tier: 'knock',
    minAge: 20,
    maxAge: 62,
    condition: (state) => state.year <= 1955 || state.post1949Choice !== 'mainland' || state.year >= 1980,
    title: (s, ctx) => `登门拉伙 · ${ctx.contact?.label || '同行'}邀你合做一单`,
    prompt: (s, ctx) => `${ctx.contact?.label || '同行'}（${ctx.contact?.role || '熟人'}）提着两包点心笑吟吟登门：“我新接了一笔应季好活计，利润实在，只差一位信得过的合伙人一起出点本钱搭把手，做完三七分账，你干不干？”`,
    options: [
      {
        id: 'invest-together',
        label: '出资 3.0 现钞并搭把手一起干，白纸黑字写清分账',
        hint: '成则大赚并增进情谊，若遇行情差则小有波折',
        minCash: 3,
        economyDelta: { cash: -3 },
        contactRelationDelta: 8,
        delta: { network: 2, craft: 1 },
        delayedPayoff: (s, ctx) => {
          const good = (s.seed + s.year) % 4 !== 0;
          return good
            ? {
                delayYears: 2,
                title: `与${ctx.contact?.label || '同行'}合单圆满分红`,
                text: `你与${ctx.contact?.label || '同行'}合伙做的那笔单子顺利收官，按约分回本利共 5.6 现钞，两人合作愈发默契。`,
                economyDelta: { cash: 5.6 },
                delta: { fame: 2, network: 2 },
                fact: `曾与${ctx.contact?.label || '同行'}立约合办商单并圆满分红。`,
              }
            : {
                delayYears: 2,
                title: `合单遇冷勉强保本`,
                text: `市面忽然转淡，你与${ctx.contact?.label || '同行'}合伙的那笔单子只勉强收回 2.4 现钞，好在当初白纸黑字分明，两家没伤和气。`,
                economyDelta: { cash: 2.4 },
                delta: { mind: 2 },
                tone: 'info',
              };
        },
        outcome: '你们在饭桌上写清本金、工钱与分红字据，按了指印，热火朝天地干了起来。',
      },
      {
        id: 'help-with-skill',
        label: '不出大钱，只出主意与手艺帮衬，按劳拿点辛苦费',
        hint: '稳赚不赔，既帮了熟人又练了手艺',
        economyDelta: { cash: 1.5 },
        contactRelationDelta: 5,
        delta: { craft: 2, fame: 1 },
        outcome: '你替对方把关料头和账目，单子顺顺利利出货，对方爽快奉上一笔实在的谢酬。',
      },
      {
        id: 'decline-politely',
        label: '留对方喝完茶，婉言当下精力都押在本职与企划上',
        hint: '不被旁事分心，礼数周全',
        contactRelationDelta: 1,
        delta: { mind: 1 },
        outcome: '对方哈哈一笑表示理解，喝完一壶热茶宾主尽欢而散。',
      },
    ],
  },

  {
    id: 'kn-misunderstanding-clash',
    tier: 'knock',
    minAge: 17,
    maxAge: 68,
    title: (s, ctx) => `门前对质 · 与${ctx.contact?.label || '故交'}生了嫌隙`,
    prompt: (s, ctx) => `不知哪张碎嘴在街坊里传了闲话，说你在背后议论${ctx.contact?.label || '故交'}（${ctx.contact?.role || '熟人'}）的短处。今日对方沉着脸找上门来，进门便冷冷问你这话究竟是怎么传出去的。`,
    options: [
      {
        id: 'clear-air-openly',
        label: '请进屋奉上热茶，当面把来龙去脉摊开讲透',
        hint: '坦荡化解误会，反而让彼此交情更深一层',
        contactRelationDelta: 8,
        delta: { mind: 2, relation: 3, fame: 1 },
        outcome: '三言两语对上时间地点，误会冰释。对方拍案叹息差点中了小人离间，临走硬拉你下月一起喝酒。',
      },
      {
        id: 'stand-proud-cold',
        label: '问心无愧也懒得多费口舌：“信不信由你，我行得正坐得端。”',
        hint: '守住傲骨，但这场误会恐怕一时难消',
        contactRelationDelta: -10,
        delta: { mind: 2, relation: -2 },
        outcome: '对方脸色铁青拂袖而去。此后好几年在街口碰见，两人都只微微颔首擦肩而过。',
      },
    ],
  },

  {
    id: 'kn-unexpected-gift',
    tier: 'knock',
    minAge: 18,
    maxAge: 76,
    title: (s, ctx) => `雪中温情 · ${ctx.contact?.label || '旧友'}提礼登门`,
    prompt: (s, ctx) => `天色微凉，${ctx.contact?.label || '旧友'}（${ctx.contact?.role || '熟人'}）笑盈盈拎着一袋新米和一包点心敲门：“近日我那头刚结了笔顺心账，想起平日多亏你照应，顺路送些新鲜口粮过来，顺便给你捎条好消息！”`,
    options: [
      {
        id: 'accept-and-feast',
        label: '欢喜收下新米，顺手添两个热菜留老友小酌半晌',
        hint: '实得存粮、人情与最新门路消息',
        economyDelta: { grain: 1.5, cash: -0.4 },
        contactRelationDelta: 8,
        delta: { relation: 3, network: 2, health: 1 },
        channels: ['conversation', 'market'],
        outcome: '两盏温酒下肚，老友把近日市面招工与物价风声倾囊相告，满屋子暖融融的。',
      },
      {
        id: 'return-favor-note',
        label: '只收点心谢绝厚粮，并回赠一点自家拿手物事',
        hint: '君子之交清淡长久，大涨声望与心智',
        contactRelationDelta: 6,
        delta: { fame: 3, mind: 2, relation: 2 },
        channels: ['conversation'],
        outcome: '老友赞你历来懂分寸、不贪便宜，临别把一条极准的城中消息悄悄叮嘱于你。',
      },
    ],
  },

  {
    id: 'kn-mentor-intro',
    tier: 'knock',
    minAge: 19,
    maxAge: 52,
    title: (s, ctx) => `贵客引荐 · ${ctx.contact?.label || '熟人'}替你牵线`,
    prompt: (s, ctx) => `${ctx.contact?.label || '熟人'}（${ctx.contact?.role || '旧识'}）兴冲冲上门报信：“城里一位极有眼界的老前辈正想找个踏实肯干的年轻人帮着整理账册/打理事务，我第一时间把你荐了上去，明日茶楼一见！”`,
    options: [
      {
        id: 'attend-prepared',
        label: '连夜理清履历、换上整洁长衫/衣裙准时赴约',
        hint: '大幅拓展人脉、学识与声望，说不定就此打开新局面',
        contactRelationDelta: 6,
        delta: { network: 4, knowledge: 2, fame: 3, position: 2 },
        channels: ['conversation', 'correspondence'],
        fact: (s, ctx) => `经${ctx.contact?.label || '熟人'}牵线拜会城中前辈，眼界与门路随之拓宽一截。`,
        outcome: '茶楼半席长谈，老前辈见你对答诚恳不浮躁，当场留下名片并指点了几处实打实的进身门路。',
      },
      {
        id: 'thank-stay-focused',
        label: '谢过美意，坦言眼下想先把手里这摊活干透',
        hint: '稳固本职手艺，老友亦敬你沉得住气',
        contactRelationDelta: 3,
        delta: { craft: 3, mind: 2 },
        outcome: '熟人拍拍你胳膊笑道：“沉得住气的人走得更远，回头再有好机会我还记着你！”',
      },
    ],
  },

  // =========================================================================
  // 第三部：罕见写实奇迹（8 桩 miracle，每局严格控于 1–3 次，稀缺珍贵！）
  // =========================================================================
  {
    id: 'mir-rare-book-box',
    tier: 'miracle',
    badge: '奇遇 · 难逢之机',
    minAge: 16,
    maxAge: 70,
    title: '废匣遗珍 · 旧书摊里的暗格孤本',
    prompt: (s, ctx) => `你在${ctx.place}帮老东家清库（或逛旧货摊）时，花几角零钱收下一只虫蛀破旧的楠木书匣。夜里擦洗时木底暗格“咔嗒”弹开——里头竟整整齐齐躺着两册品相完好的前清刻本善本，还有两枚裹在红绸里的旧金戒与一张原主藏书印！`,
    options: [
      {
        id: 'return-to-descendant',
        label: '按藏书印多方打听，将孤本与金戒完璧归赵给落难原主后人',
        hint: '舍去眼下横财，却可能结下一生难求的贵人奇缘',
        delta: { fame: 8, mind: 4, network: 6, relation: 4 },
        delayedPayoff: {
          delayYears: 3,
          title: '藏书世家贵人重恩相报',
          text: '当年接过你完璧归赵孤本与金戒的旧世家后人如今重振门楣，感念乱世中竟有如此高洁之人，亲自登门奉上重金酬谢并力荐你进入高阶商学圈层！',
          economyDelta: { goldOrFx: 2, cash: 3.5 },
          delta: { fame: 5, network: 6, position: 5 },
          fact: '曾将旧匣暗格所得孤本金戒完璧归赵，数年后获藏书世家倾力相报。',
          endingFact: true,
        },
        fact: '偶得旧木匣暗格所藏前清孤本与金戒，毅然寻访原主后人完璧归赵，传为坊间佳话。',
        outcome: '那位白发老先生捧着失传二十年的家藏刻本老泪纵横，当场执晚辈礼拜谢，称此生必铭记高义。',
      },
      {
        id: 'sell-discreetly',
        label: '既属合法买下的无主旧货，择良机典卖孤本金戒彻底改善家计',
        hint: '一举获得丰厚硬通货与现金，足以改写一家十年的经济格局',
        economyDelta: { goldOrFx: 2.5, cash: 4 },
        delta: { position: 3, knowledge: 2 },
        fact: '偶从旧货木匣暗格觅得前清刻本与旧金戒，变现后一举厚实了多年家底。',
        outcome: '琉璃厂/老书局掌柜戴着眼镜端详半晌，连叹“稀世品相”，当场点出一笔沉甸甸的金银与现钞。',
      },
      {
        id: 'keep-book-sell-gold',
        label: '变现一枚金戒解家计燃眉之急，留下孤本细读珍藏',
        hint: '财识兼得，既添底气又开眼界',
        economyDelta: { goldOrFx: 1.5, cash: 3 },
        delta: { knowledge: 6, mind: 3 },
        channels: ['books'],
        fact: '从旧书匣暗格得前清善本与金戒，变现救急之余珍藏善本研读半生。',
        outcome: '家里紧绷多年的账面一下子松快下来，灯下捧读那部古卷，竟令你眼界心胸大开。',
      },
    ],
  },

  {
    id: 'mir-missed-doomed-ship',
    tier: 'miracle',
    badge: '奇遇 · 劫后余生',
    minAge: 18,
    maxAge: 62,
    minYear: 1924,
    maxYear: 1956,
    title: '擦肩险途 · 误船死里逃生',
    prompt: '你赶到码头正欲登上一班客轮，忽见一位抱着婴孩的妇人在人潮里哭着寻找被撞掉的包袱与船票。你帮着找回递到她手中时，身后的跳板已轰然收起，客轮鸣笛远去——可次日清晨报童满街高喊号外：昨夜那班客轮在江口浓雾中触礁遇险，生还寥寥！',
    options: [
      {
        id: 'cherish-new-life',
        label: '手攥号外久久难言，与同遭误船的那对母子结为生死至交',
        hint: '大难不死心境豁然开朗，获极厚善缘与福报',
        delta: { mind: 6, health: 4, relation: 5, fame: 3 },
        delayedPayoff: {
          delayYears: 4,
          title: '同劫故人万里寄厚礼',
          text: '当年在码头因你帮忙找包袱而一同错过遇险客轮的那户人家，如今在商埠站稳脚跟，每逢忌日便寄来厚礼感念救命之恩。',
          economyDelta: { goldOrFx: 2, cash: 3 },
          delta: { network: 4 },
          fact: '曾因援手素昧平生的母子而双双避过客轮沉没大劫，从此结为世交。',
          endingFact: true,
        },
        fact: '码头援手陌生母子因而错失遇险客轮，与对方双双死里逃生，令此生心境大变。',
        outcome: '江风吹过耳畔，你望着那张头版黑字深吸一口气——这一善念竟阴差阳错救下了两条命。',
      },
      {
        id: 'donate-to-victims',
        label: '感念侥幸余生，向码头遇难家属义捐箱投下一份心意',
        hint: '散财积德，声望与内心宁静大幅升华',
        minCash: 1.5,
        economyDelta: { cash: -1.5 },
        delta: { fame: 7, mind: 6, health: 3 },
        fact: '死里逃生错过遇险客轮后，慷慨向遇难乘客家属义捐，从此看淡浮华。',
        outcome: '铜钱落进义捐箱发出清响，劫后余生的你对往后岁月多了一份从容与悲悯。',
      },
    ],
  },

  {
    id: 'mir-patron-recognition',
    tier: 'miracle',
    badge: '奇遇 · 贵人赏识',
    minAge: 18,
    maxAge: 58,
    title: '灯下绝活 · 大掌柜破格赏识',
    prompt: '今日你照常闷头做事——或理清一笔旁人束手无策的十年烂账，或修好一件洋技师都摇头的精密机件，或写出一篇切中时弊的短评。不料恰好被微服路过的一位商界/学界名宿从头看到尾，对方拍案叫绝，当场抛出橄榄枝！',
    options: [
      {
        id: 'accept-mentorship-grant',
        label: '恭敬行礼接下赏识，接受对方的一笔创业/进修资助与亲笔荐书',
        hint: '大幅提升硬通货/资金、声望与高阶人脉',
        economyDelta: { cash: 3.5, goldOrFx: 1 },
        delta: { fame: 6, network: 6, position: 5, knowledge: 3 },
        channels: ['newspaper', 'correspondence'],
        fact: '凭一手真功夫获业界名宿微服偶遇破格赏识，得其资财扶持与亲笔荐举，人生格局骤宽。',
        outcome: '那位老先生笑着摆手：“不是我提拔你，是你自己熬了这么多年没把真本事丢下。”',
      },
      {
        id: 'ask-for-rare-craft',
        label: '不图厚资，恳请对方传授独门技艺或签发行业认可凭据',
        hint: '极大提升手艺、学识与心智，成为立身一世的硬招牌',
        delta: { craft: 8, knowledge: 6, mind: 4, fame: 5 },
        credentialGrant: 'patron-master-endorsement',
        fact: '获名宿赏识时辞金求艺，得授独门诀窍与行业认可凭据，从此凭真功夫自立门户。',
        outcome: '老先生眼中亮光一闪，赞你格局长远，破例倾囊相授并亲手写下一纸极具分量的行业保举。',
      },
    ],
  },

  {
    id: 'mir-wandering-doctor',
    tier: 'miracle',
    badge: '奇遇 · 杏林回春',
    minAge: 18,
    condition: (state) => (state.res?.health || 80) <= 46 || (state.lived?.health?.current?.status === 'active' && (state.res?.health || 80) <= 56),
    highPriority: (state) => (state.res?.health || 80) <= 36,
    title: '鬼门关回春 · 流寓名医施针',
    prompt: '你正被病痛与体虚折磨得夜不能寐、以为这一关怕是难熬过去，不料巷口客栈里竟巧遇一位避乱流落至此的杏林圣手（或教会外科名医）。老人替你搭完脉微微一笑：“旁人开反了方子，幸好今日撞见我，这病还救得回来！”',
    options: [
      {
        id: 'full-miracle-cure',
        label: '倾尽信任遵从医嘱，连服七帖奇方并静养调息',
        hint: '彻底拔除当下急病、大幅拉回健康与体魄，简直重获新生！',
        delta: { health: 22, body: 5, mind: 4 },
        onResolve: (C, state) => {
          if (state.lived?.health?.current?.status === 'active') {
            const cond = state.lived.health.current.condition;
            state.lived.health.current = null;
            state.lived.health.treatedCount = (state.lived.health.treatedCount || 0) + 1;
            state.lived.health.history.push({ type: 'treatment', year: state.year, condition: cond, text: `${state.year} 年巧遇流寓名医妙手施治，顽疾「${cond}」竟得彻底拔除。` });
            return `缠身多时的「${cond}」竟然药到病除，大夫临行只收了一碗清茶钱便飘然远去！`;
          }
          return '七日后你竟能下床稳步走到院中晒太阳，枯槁多时的精气神仿佛枯木逢春！';
        },
        fact: '病势危重之际奇遇流寓杏林名医妙手回春，硬生生从鬼门关捡回一命。',
        outcome: '大夫挥毫写罢方子，笑着婉拒重金：“医者遇难不救岂非枉读圣贤书？往后爱惜身子便是报答。”',
      },
      {
        id: 'learn-health-habit',
        label: '受治康复之余，虚心抄下养生调理诀窍与药理常识',
        hint: '既治愈大病又添学识，受益终生',
        delta: { health: 16, body: 3, knowledge: 5, mind: 3 },
        onResolve: (C, state) => {
          if (state.lived?.health?.current?.status === 'active') {
            state.lived.health.current = null;
            state.lived.health.treatedCount = (state.lived.health.treatedCount || 0) + 1;
          }
          return '你把名医口授的起居调养与常见药性工整抄进小册，此后数十年少走了许多弯路。';
        },
        fact: '重病时巧遇流寓名医获救，并抄得一生受用的养生医理心得。',
        outcome: '这一场鬼门关前的奇遇，不仅救了你的命，更教会你如何在乱世里护住一家老小的身子骨。',
      },
    ],
  },

  {
    id: 'mir-contrarian-windfall',
    tier: 'miracle',
    badge: '奇遇 · 慧眼翻盘',
    minAge: 20,
    maxAge: 62,
    condition: (state) => state.year <= 1949 || state.post1949Choice !== 'mainland' || state.year >= 1980,
    title: '逆风抄底 · 一朝翻身的稀缺行情',
    prompt: '市面谣言四起，人人恐慌抛售一批极耐存放的冷门原料/旧织机/紧缺五金，价格砸到了平日三成。你结合近来读报与跑街的见闻，隐约看出三个月后南北商路一通，这批货必成抢手香饽饽！',
    options: [
      {
        id: 'go-bold-contrarian',
        label: '相信自己多年磨出的眼光，果断筹款吃下整批货',
        hint: '需现钞至少 3.0；三个月后行情反转，一举赚回多年家底！',
        minCash: 3,
        economyDelta: { cash: 4.5, goldOrFx: 1.5 },
        delta: { mind: 4, fame: 5, position: 4 },
        fact: '在市面恐慌抛售之际独具慧眼逆势接盘，三个月后行情大涨一举实现家业翻盘。',
        outcome: '不过一季，外埠商队抢货潮涌而至，当年笑你疯了的同行如今争相捧着现洋求你匀出半车货！',
      },
      {
        id: 'take-half-safe',
        label: '见好就收只吃半仓，另留一半现钞守住退路',
        hint: '稳健大赚一笔，零心理负担',
        economyDelta: { cash: 2.8, grain: 1.5 },
        delta: { mind: 3, fame: 2, position: 2 },
        fact: '于市面恐慌低谷稳健吃进冷门货源，行情回暖后收获一笔丰厚积蓄。',
        outcome: '你拿捏得恰到好处，行情回暖时从容出清，家里粮缸和钱匣一下子鼓了起来。',
      },
    ],
  },

  {
    id: 'mir-rain-alley-virtuoso',
    tier: 'miracle',
    badge: '奇遇 · 风雪知音',
    minAge: 18,
    maxAge: 55,
    title: '风雪夜一饭之恩 · 落魄奇才',
    prompt: '寒冬腊月，一名衣衫单薄却怀抱破旧胡琴/精密图纸的年轻人冻倒在巷口茶摊旁。众人只当是寻常乞丐，你上前细看却发现对方谈吐惊人、手艺绝伦，只是一时遭难落魄异乡。',
    options: [
      {
        id: 'host-and-help',
        label: '请进屋吃顿热汤面、赠件旧棉袄再匀一点盘缠送行',
        hint: '今日微薄善举，数年后对方成名发达将迎来惊人回响！',
        minCash: 1,
        economyDelta: { cash: -1 },
        delta: { relation: 4, fame: 3, mind: 2 },
        delayedPayoff: {
          delayYears: 5,
          title: '当年风雪奇才扬名回访',
          text: '五年前寒冬夜里承你一碗热面与盘缠的那位落魄奇才，如今已在省港大戏院/大实业扬名立万！对方亲自登门重谢，不仅奉上厚礼，更把你奉为终身座上宾！',
          economyDelta: { goldOrFx: 2.5, cash: 4 },
          delta: { fame: 7, network: 7, position: 4 },
          fact: '风雪夜曾以一饭一衣接济落魄奇才，五年后对方成名回访，结成一生美谈。',
          endingFact: true,
        },
        fact: '寒冬夜里倾心接济一位落魄异乡的奇才，只问本心不求回报。',
        outcome: '年轻人喝完热汤深深一揖，记下你的姓名住址，踏着残雪大步远去。',
      },
      {
        id: 'buy-work-fairly',
        label: '以公道价钱买下对方一幅手稿/乐谱，体面地帮他渡过难关',
        hint: '顾全对方尊严，自己也得一份珍贵见识',
        minCash: 1.5,
        economyDelta: { cash: -1.5 },
        delta: { knowledge: 5, craft: 3, fame: 4 },
        fact: '以公道润笔买下落魄才俊手稿助其渡关，既全对方风骨又增自身学养。',
        outcome: '对方眼含热泪道：“阁下懂我风骨，胜过万金施舍。”那份手稿日后更成了你的案头珍藏。',
      },
    ],
  },

  {
    id: 'mir-1980s-reunion-letter',
    tier: 'miracle',
    badge: '奇遇 · 跨海重逢',
    minAge: 45,
    post1949Only: true,
    minYear: 1979,
    maxYear: 1998,
    highPriority: (state) => state.year >= 1980 && state.post1949Choice && state.post1949Choice !== 'unsettled',
    title: '失散三十载 · 门缝落进一封跨海家书',
    prompt: (s, ctx) => `1949 年山海一别，转眼三十余载过去，你早已以为旧地的亲人故交此生再无音讯。今日傍晚邮差竟喊着你的老乳名递进一封贴满转寄邮戳的厚厚航空信——经过香港红十字会与老批局伙计数年接力核查，失散半生的亲族/挚友终于寻到了你在${ctx.place}的住址！`,
    options: [
      {
        id: 'reply-and-reunite',
        label: '连夜含泪写就十页回信，筹措盘缠约定跨海/返乡重逢',
        hint: '了却半生最大心结，健康、心智与人情焕然回暖',
        delta: { mind: 8, health: 6, relation: 10, fame: 3 },
        economyDelta: { cash: -1.5 },
        channels: ['correspondence'],
        fact: '1980 年代奇迹般收到失散三十余载的跨海家书，含泪复信并约定半生重逢，了却平生最大牵挂。',
        outcome: '信纸上滴落几滴老泪，窗外夜色如水——原来纵使山河阻隔三十载，惦记你的人一直没停下寻你的脚步。',
      },
      {
        id: 'send-photos-and-gifts',
        label: '先寄去一家近照与一笔心意包裹，细细把半生经历写清',
        hint: '稳妥温暖，从此恢复跨越海峡的常年书信往来',
        delta: { mind: 6, health: 4, relation: 8 },
        channels: ['correspondence'],
        fact: '晚年经红十字会与旧邮路奇迹般重接失散三十年的亲故音讯，互寄近照重续半生亲情。',
        outcome: '两月后彼岸回寄来一张笑盈盈的全家福，你把它端端正正压在了书桌玻璃板底下。',
      },
    ],
  },

  {
    id: 'mir-old-debt-repaid-late',
    tier: 'miracle',
    badge: '奇遇 · 晚岁遗泽',
    minAge: 56,
    title: '暮年意外归帆 · 半生旧诺终兑现',
    prompt: '某日午后，一位西装笔挺（或衣着朴实）的中年人手捧红纸包与泛黄借据找上门来——原来是你二三十年前早已不抱指望的一笔善意借贷、一笔老字号清盘遗留股息，或是当年受你资助念书的晚辈功成名就后寻来报恩！',
    options: [
      {
        id: 'accept-with-grace',
        label: '感慨万千收下这份迟来数十年的厚重回报，安稳养老',
        hint: '晚年忽然多出一笔丰厚积蓄与暖心尊荣',
        economyDelta: { cash: 4, goldOrFx: 1.5 },
        delta: { health: 4, mind: 5, relation: 5, fame: 4 },
        fact: '晚年忽得数十年前善缘与旧诺意外兑现，暮年生活顿添宽裕与宽慰。',
        outcome: '原来人生走过的每一步好心，岁月都悄悄替你记在暗账里，总会在意想不到的傍晚还给你。',
      },
      {
        id: 'fund-local-school',
        label: '只留一点作纪念，其余托对方以双方名义捐给街坊义学或诊所',
        hint: '名留乡里，内心盈满无憾清辉',
        economyDelta: { cash: 1.5 },
        delta: { fame: 10, mind: 8, health: 4, relation: 6 },
        fact: '晚年意外收回半生前旧诺厚报，转手大半捐助街坊义学诊所，赢得全城敬仰。',
        outcome: '石碑/芳名录落成那日，满巷孩童琅琅读书声传进院来，你端着热茶觉得这一生真是值了。',
      },
    ],
  },
  // =========================================================================
  // 第四部：赤贫与债台高筑底层求生波澜（2 桩，补齐破产窘境真实出路，总遭遇 30 桩）
  // =========================================================================
  {
    id: 'tw-destitute-relief-shed',
    tier: 'twist',
    minAge: 15,
    repeatable: true,
    condition: (state) => (state.economyLedger?.holdings?.cash || 0) <= 0.6 && (state.economyLedger?.holdings?.grain || 0) <= 0.6,
    title: '寒冬断炊 · 街口义粥棚与短工活',
    prompt: (s, ctx) => `米缸见了底、衣袋里连几枚铜板都摸不出来，寒风刮得人骨头缝发凉。${ctx.place}街口善堂支起热气腾腾的义粥棚，隔壁煤栈也正招连夜卸煤的急工，工钱当晚现结。`,
    options: [
      {
        id: 'work-coal-yard',
        label: '咬紧牙关去煤栈扛一夜煤袋，凭自己力气挣口饭吃',
        hint: '伤些体力，但挣回急需的现钞与存粮并保住颜面',
        delta: { body: 1, health: -3, fame: 2, mind: 2 },
        economyDelta: { cash: 2.4, grain: 1 },
        outcome: '一夜下来浑身黑灰、肩膀磨破了皮，可攥着刚发到手的热乎工钱称回一袋糙米，灶火总算重新冒起了烟。',
        fact: '寒冬断炊之际宁肯连夜扛煤也不低头，靠双手硬撑过了最难一关。',
      },
      {
        id: 'take-relief-porridge',
        label: '拉下脸面端碗去义粥棚领两勺热粥，先把身子骨保住再图来日',
        hint: '保住健康与性命，留得青山在不怕没柴烧',
        delta: { health: 4, mind: 1, position: -1 },
        economyDelta: { grain: 0.8 },
        outcome: '滚烫的杂粮粥顺喉而下，冻僵的手脚渐渐回了暖。善堂老人宽慰你：“谁家都有个坎儿，活下去才对得起往后的日子。”',
      },
    ],
  },

  {
    id: 'tw-debt-collector-door',
    tier: 'twist',
    minAge: 18,
    repeatable: true,
    condition: (state) => (state.economyLedger?.holdings?.debt || 0) >= 15,
    title: '岁末债主堵门 · 立约展期或变产清账',
    prompt: (s, ctx) => `眼看年关逼近，账上背着的 ${s.economyLedger?.holdings?.debt || 15} 单位旧债再也拖不下去了。债主带着账房先生堵在${ctx.place}家门口，敲着桌角要你今晚拿出一个实在办法。`,
    options: [
      {
        id: 'sell-assets-cut-debt',
        label: '狠心变卖部分家产/器具折抵，一次砍掉一大截高息本金',
        hint: '忍痛割肉大幅减债，彻底止住利滚利恶循环',
        delta: { mind: 3, position: -1 },
        onResolve: (C, state) => {
          const h = state.economyLedger.holdings;
          const propCut = Math.min(h.property || 0, 3);
          const stockCut = Math.min(h.toolsAndStock || 0, 2);
          h.property = Math.max(0, Math.round(((h.property || 0) - propCut) * 10) / 10);
          h.toolsAndStock = Math.max(0, Math.round(((h.toolsAndStock || 0) - stockCut) * 10) / 10);
          const debtOff = Math.max(4, Math.round((propCut * 1.8 + stockCut * 1.5 + 3) * 10) / 10);
          h.debt = Math.max(0, Math.round(((h.debt || 0) - debtOff) * 10) / 10);
          return `折抵变产后，账面旧债一口气削去了 ${debtOff}，债主收了契据终于肯画押放人。`;
        },
        outcome: '虽然屋里空了一半，看着借据上划掉的红叉，你长出一口气——往后总算能睡个安稳觉了。',
        fact: '债台高筑之际果断变产折抵削减重债，止住了利滚利绝境。',
      },
      {
        id: 'labor-repay-pledge',
        label: '请街坊体面人作保，立约用往后劳作抵息换取一年展期',
        hint: '暂保家当不散，但耗费人情与精力',
        delta: { relation: -2, health: -2, mind: 2 },
        economyDelta: { debt: -2.5 },
        outcome: '托尽老街坊的脸面说合半宿，债主才勉强同意停收本季罚息、准你分期做工清还。',
      },
    ],
  },
];
