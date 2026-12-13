// 六大重大危机时间缩放（Crisis Zoom）4 步微距连环剧本
// 1. 1931 江淮大水溃堤七日  2. 1937 炮火骤临三十日  3. 1948 金圆券百日崩盘
// 4. 1949 离岸前夕告别与筹措  5. 字号挤兑生死百日  6. 1961 澳门公开竞投九十日
// 所有正文严守自然民国写实笔法，零免责声明/出戏元词。

const FLOOD_FAMILIES = new Set(['subeipoor', 'subeiartisans', 'jiangnansilkwater', 'jiangnanshen', 'hankouport', 'hankoucommerce']);

export const CRISIS_SCENARIOS = [
  // =========================================================================
  // 1. 1931 夏 · 江淮长江溃堤七日求生（苏北 / 江南 / 汉口）
  // =========================================================================
  {
    id: 'crisis-zoom-1931-flood',
    title: '江淮大水 · 溃堤七日求生',
    subtitle: '1931 年夏，连月豪雨冲垮干堤，洪水正漫过街巷与农田，七日内的每一步决断都关乎一家性命与家底。',
    eraBadge: '号外 · 1931 夏 · 水灾微距',
    year: 1931,
    season: 1,
    minAge: 12,
    condition: (state) => FLOOD_FAMILIES.has(state.familyKey),
    closingFact: (state, crisis) => crisis.flags.helpedNeighbors
      ? '1931 年夏江淮大水期间，你在溃堤七日里死守口粮并与街坊守望相助，终保全家脱险。'
      : '1931 年夏江淮大水漫堤，你带着家口在七日惊涛中辗转求生，亲历了大灾后的满目疮痍。',
    steps: [
      {
        timeLabel: '第一日 · 堤警夜鸣',
        headline: '锣声响彻雨夜，浑水已漫到门阶',
        prompt: (state) => `暴雨倾盆三昼夜，上游传来的溃堤锣声刺破黑夜。院门外积水已齐膝深，屋里只来得及带走最紧要的家当（眼下存粮 ${state.economyLedger?.holdings?.grain || 0}、现钞 ${state.economyLedger?.holdings?.cash || 0}）。`,
        options: [
          {
            id: 'grab-grain',
            label: '先扛干粮与油布包，顾不上笨重家具',
            hint: '保住最要命的口粮，丢下部分家什器物',
            delta: { body: -1, mind: 2 },
            economyDelta: { grain: 1.5, toolsAndStock: -1 },
            setFlag: 'hasDryGrain',
            outcome: '你咬牙把糙米装进双层油布袋扛上肩头，回头只见木桌板凳已在浑水里打转。',
          },
          {
            id: 'save-tools-deeds',
            label: '抢出营生工具、房契与细软现洋',
            hint: '保住灾后复业的根本，但路上吃食紧缺',
            delta: { mind: 1, position: 1 },
            economyDelta: { cash: 1, grain: -0.8 },
            setFlag: 'savedDeeds',
            outcome: '你把房契印章与吃饭家伙紧紧裹在油纸里贴身藏好，浑身湿透冲出院门。',
          },
          {
            id: 'help-elders-first',
            label: '先扶老幼邻人上高墙，再顺手拎些干粮',
            hint: '耗尽体力却赢得了乡邻死心塌地的信任',
            delta: { body: -2, health: -2, relation: 4, fame: 3 },
            economyDelta: { toolsAndStock: -0.8 },
            setFlag: 'helpedNeighbors',
            outcome: '你在齐腰深的水里往返三趟背出老人稚童，浑身冻得发紫，左邻右舍把这份恩情刻在心里。',
          },
        ],
      },
      {
        timeLabel: '第三日 · 渡口争渡',
        headline: '高地已挤满难民，渡船开出天价',
        prompt: '浑浊江水淹没了低洼街市，通往高阜堤坝的木船寥寥无几。船夫扯着嗓子要银元才肯放跳板，另一头土堤泥泞难行。',
        options: [
          {
            id: 'pay-boat',
            label: '咬牙掏现钞买下渡船舱位，护家人早登高岸',
            hint: '花去一笔现钞，但免受涉水风寒与踩踏',
            minCash: 2.5,
            delta: { health: 2, position: 2 },
            economyDelta: { cash: -2.5 },
            outcome: '银元落进船夫掌心，你们挤上摇晃的木船，在风浪中平安靠上北面高堤。',
          },
          {
            id: 'wade-with-crowd',
            label: '结绳互搀沿浅滩徒步涉水去高地',
            hint: '省下盘缠，但极耗体魄与健康',
            delta: { body: 1, health: -4, mind: 2 },
            outcome: '众人用麻绳系住彼此腰身，一步一滑涉过冰凉浊流，爬上土坡时两腿已不听使唤。',
          },
          {
            id: 'barter-passage',
            label: '拿出一份存粮或手艺承诺换取同乡渔船搭渡',
            hint: '靠人情与实物渡江，不伤现钞',
            minGrain: 1,
            delta: { network: 2, relation: 1 },
            economyDelta: { grain: -1 },
            outcome: '识得的渔户见你实在，收下一小袋干粮便摇橹把你们送过急流。',
          },
        ],
      },
      {
        timeLabel: '第五日 · 灾棚防疫',
        headline: '席棚潮湿，痢疾与热病悄悄蔓延',
        prompt: '堤上搭满草席窝棚，饮水浑浊不堪，夜里到处是咳嗽与呻吟。救济粥厂前排起长龙，有人偷偷兜售不明来路的退烧粉。',
        options: [
          {
            id: 'boil-water-clinic',
            label: '死守只喝烧开的水，花钱请义诊大夫看诊备药',
            hint: '耗钱保命，大幅降低染疫风险',
            minCash: 1.5,
            delta: { health: 4, knowledge: 1 },
            economyDelta: { cash: -1.5 },
            outcome: '你捡来湿柴硬生生把浑水澄净煮沸，又从义诊站领回藿香正气散，一家人竟躲过了这波痢疾。',
          },
          {
            id: 'share-porridge',
            label: '拿出一半干粮与邻棚合熬热粥，彼此轮班照看',
            hint: '损粮积德，危难中换来守望相助',
            minGrain: 1,
            delta: { relation: 3, fame: 3, health: 1 },
            economyDelta: { grain: -1 },
            setFlag: 'helpedNeighbors',
            outcome: '一锅热腾腾的糙米粥驱散了席棚寒气，邻棚铁匠与妇人轮流替你家守夜照应。',
          },
          {
            id: 'endure-quietly',
            label: '省吃俭用缩在棚角硬熬，不沾陌生药粉',
            hint: '保住微薄家底，但身心饱受湿寒折磨',
            delta: { health: -3, mind: 1 },
            outcome: '你在漏雨的席棚里裹着半干棉袄苦熬三夜，饿得发昏却死死护住了最后一点家底。',
          },
        ],
      },
      {
        timeLabel: '第七日 · 水退抉择',
        headline: '水位终于见缓，脚下仍是厚厚淤泥',
        prompt: '七日煎熬过去，洪水总算不再上涨，远处露出了半截房檐与坍塌的泥墙。接下来如何落脚，决定未来数年的缓气速度。',
        options: [
          {
            id: 'rebuild-home',
            label: '趁早回乡清淤修屋，凭双手重起炉灶',
            hint: '辛苦劳顿但守住故土根基',
            delta: { body: 1, craft: 2, position: 2 },
            economyDelta: { toolsAndStock: 1 },
            fact: '1931 年江淮大水退去后，第一时间返乡清淤修墙，硬生生守住了旧地根基。',
            outcome: '你挽起裤脚踏进没踝淤泥，一铲一铲把院门清了出来，砖瓦虽残，人还在家就在。',
          },
          {
            id: 'join-dike-relief',
            label: '报名以工代赈修堤挑土，挣口现粮度荒',
            hint: '靠苦力换回实实在在的救济粮与工钱',
            delta: { body: 2, health: -2, fame: 1 },
            economyDelta: { grain: 2, cash: 1.5 },
            fact: '1931 年大水后参加以工代赈修筑干堤，靠肩挑手扛挣回度荒口粮。',
            outcome: '工地上号子连天，肩膀磨出血泡，换回的两袋官粮却救活了一冬口腹。',
          },
          {
            id: 'seek-port-work',
            label: '暂托乡邻看顾旧院，出门往大埠寻找活路',
            hint: '见识更广、拓开人脉，却要承受离乡颠沛',
            delta: { network: 3, mind: 2, relation: -1 },
            channels: ['conversation', 'market'],
            fact: '1931 年水灾后暂别淹毁旧乡，沿水陆码口出门另寻营生门路。',
            outcome: '你回头望了一眼浸在残水里的老村，背起布包踏上了去往大埠的轮船跳板。',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. 1937 秋 · 炮火骤临三十日抉择（全 18 家庭）
  // =========================================================================
  {
    id: 'crisis-zoom-1937-war-outbreak',
    title: '炮火骤临 · 战时三十日抉择',
    subtitle: '1937 年秋，卢沟桥与淞沪炮声相继震动全国。短短三十日内，银根抽紧、车船一票难求，每家都必须立下战时活法。',
    eraBadge: '号外 · 1937 秋 · 战局微距',
    year: 1937,
    season: 2,
    minAge: 12,
    closingFact: (state, crisis) => crisis.flags.movedInland
      ? '1937 年秋全面战事骤起，你在三十日风声鹤唳中果断筹备转移，踏上战时流离与谋生之路。'
      : '1937 年秋全面战事骤起，你在三十日动荡里迅速换粮稳账，为一家人撑起了战时第一个寒冬。',
    steps: [
      {
        timeLabel: '第一周 · 号外满街',
        headline: '报童撕声呐喊，街口粮店与钱庄排起长龙',
        prompt: (state) => `战讯号外铺满街头，电报电话时断时续，钱庄开始限制提现。你清点手头（现钞 ${state.economyLedger?.holdings?.cash || 0}、存粮 ${state.economyLedger?.holdings?.grain || 0}），必须在市面彻底封冻前先落一子。`,
        options: [
          {
            id: 'hoard-grain-now',
            label: '趁米铺尚未关门，先把现钞换成糙米盐油',
            hint: '手有余粮心中不慌，最能抵御战时封锁与涨价',
            minCash: 2,
            delta: { mind: 2 },
            economyDelta: { cash: -2.5, grain: 2.8 },
            setFlag: 'stockedGrain',
            outcome: '你赶在粮行落闸前半个时辰扛回几袋糙米和粗盐，次日街头米价便翻了一番。',
          },
          {
            id: 'convert-hard-currency',
            label: '托钱庄熟人把纸钞换成金饰或银元贴身藏好',
            hint: '轻便易携，若要逃难或远行最能救命',
            minCash: 3,
            delta: { mind: 1, position: 1 },
            economyDelta: { cash: -3.5, goldOrFx: 2.5 },
            setFlag: 'hasHardMoney',
            outcome: '几枚小金锞子和银元缝进贴身暗袋，沉甸甸的重量让你在警报声中多了几分底气。',
          },
          {
            id: 'hold-workplace',
            label: '照常守在岗位或字号里抢着结清工钱与货款',
            hint: '先讨回该得的血汗钱，哪怕外面人心惶惶',
            delta: { fame: 2, craft: 1 },
            economyDelta: { cash: 2.2 },
            outcome: '别人都乱作一团时，你硬着头皮找账房把积欠的工薪货款结清落袋。',
          },
        ],
      },
      {
        timeLabel: '第二周 · 家口商议',
        headline: '灯下摊开地图，亲人与故旧各有顾虑',
        prompt: '防空警报隔三差五响起。家里老人舍不得祖屋坟茔，伴侣或熟人又各有工职牵绊，走还是留，不可能你一个人说了算。',
        options: [
          {
            id: 'propose-move-together',
            label: '郑重劝说亲友收拾细软，一起往后方或安全租界暂避',
            hint: '当面与家人商议去留——对方可能点头同行、提出折中条件，也可能执意留守',
            delta: { relation: 2, mind: 1 },
            negotiateWith: 'spouse-or-parent',
            negotiateAlign: 6,
            negotiateBurden: true,
            setFlag: 'proposedMove',
            outcome: '你在昏黄灯火下逐条摆明战火利害，盼着一家人齐齐整整避开兵锋。',
          },
          {
            id: 'split-strategy',
            label: '商定分头照应：青壮留步探路，老弱先往乡下亲戚处暂避',
            hint: '稳妥折中，但往后多年要忍受异地牵挂',
            delta: { mind: 2, position: 2 },
            economyDelta: { cash: -1 },
            negotiateWith: 'spouse-or-parent',
            negotiateAlign: 12,
            outcome: '众人红着眼眶定下联络暗址与转信人，约定每月只要邮路未断必报平安。',
          },
          {
            id: 'stay-together',
            label: '决定一家人守在一处不分散，共渡难关',
            hint: '人情紧密，但要共同面对原地战时风险',
            delta: { relation: 3, health: -1 },
            outcome: '老人长叹一口气握住你的手：「只要一家人在一处，喝稀粥心里也是热的。」',
          },
        ],
      },
      {
        timeLabel: '第三周 · 通道紧缩',
        headline: '车站码头挤满逃难人群，车船票价飙升',
        prompt: '铁路随时军管，江轮舱位抢破头。无论走与留，这七日决定了你是否能保住体面通道与消息来源。',
        options: [
          {
            id: 'book-inland-route',
            label: '花硬通货或托熟人买妥内迁/避险车船票',
            hint: '代价高昂，但避开了最惨烈的战区封锁',
            minCash: 2.5,
            delta: { position: 3, network: 1 },
            economyDelta: { cash: -2.5 },
            setFlag: 'movedInland',
            channels: ['correspondence'],
            outcome: '挤过人山人海的检票口，你们总算握住了那几张盖着蓝印的通行票据。',
          },
          {
            id: 'join-local-relief',
            label: '留在本地参与街坊防空、伤兵救护或义仓搬运',
            hint: '冒一定风险，却结识一众肝胆相照的同行与医护',
            delta: { fame: 4, network: 3, health: -2 },
            channels: ['conversation', 'newspaper'],
            outcome: '你在警报间隙帮着抬担架、分发干粮，浑身灰土却在危难里结下了最硬的交情。',
          },
          {
            id: 'lay-low-preserve',
            label: '关紧门窗低调自保，只在清晨出门打听菜价与报纸',
            hint: '避开锋芒，最大限度减少身体与钱财损耗',
            delta: { health: 2, mind: 1 },
            channels: ['newspaper'],
            outcome: '你避开混乱的码头与是非路口，凭着克制与警觉安稳度过了最混乱的十几天。',
          },
        ],
      },
      {
        timeLabel: '第四周 · 乱世初冬',
        headline: '三十日惊魂略定，漫长战时生活拉开帷幕',
        prompt: '人人都明白这场战事绝非三月五月能了结。站在 1937 年深秋的冷风里，你为接下来数年的乱世立下哪一条安身原则？',
        options: [
          {
            id: 'vow-craft-survival',
            label: '守住一门硬手艺与实物账本，绝不轻信纸钞虚名',
            hint: '增强手艺与心智，应对漫长战时通胀',
            delta: { craft: 3, mind: 2 },
            fact: '1937 年战事全面爆发后的三十日危局中，立定“以手艺和实物度乱世”的家计准绳。',
            outcome: '你擦拭好吃饭的家伙，在账本扉页写下日期——只要手艺在身，走到哪步都饿不死。',
          },
          {
            id: 'vow-network-mutual',
            label: '把亲友、同乡与可靠消息网牢牢维系起来',
            hint: '拓展人脉与信息渠道，乱世消息胜黄金',
            delta: { network: 3, relation: 2 },
            channels: ['correspondence', 'conversation'],
            fact: '1937 年秋乱世初起，精心维系同乡亲友联络网，成为此后多年避险谋生的凭仗。',
            outcome: '你把十来位可靠亲友的备用地址抄成两份分处收好，乱世里一条准信往往能救一家命。',
          },
          {
            id: 'vow-public-conscience',
            label: '在不丢家口的前提下，尽己所能帮扶流离乡邻',
            hint: '声望与心智并增，为公共生活埋下伏笔',
            delta: { fame: 3, mind: 2, knowledge: 1 },
            fact: '1937 年秋战乱骤临之际，于自保之外仍尽力襄助流离乡邻，赢得街坊敬重。',
            outcome: '你在难民粥棚前递出一碗热汤，明白大时代里守住一点人心体面本身就是力量。',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. 1948 秋 · 金圆券百日崩盘博弈（全 18 家庭，替代旧版单一弹卡！）
  // =========================================================================
  {
    id: 'crisis-zoom-1948-gold-yuan',
    title: '金圆券百日 · 限价、抢购与兑钞博弈',
    subtitle: '1948 年 8 月颁布金圆券令，强制收兑民间金银外币并限价；短短百日内限价崩溃、物价一日三跳，全城家计面临最凶险的洗牌。',
    eraBadge: '号外 · 1948 秋 · 金圆券百日',
    year: 1948,
    season: 2,
    minAge: 14,
    closingFact: (state, crisis) => crisis.flags.keptGoldSecret
      ? '1948 年秋金圆券百日崩盘期间，你冒着查抄风险暗留硬通货并抢购实物，保住了大半家底。'
      : '1948 年秋金圆券百日风潮席卷街市，你在限价崩盘与抢购潮中咬牙周旋，亲历了纸钞一夜成废纸的剧痛。',
    steps: [
      {
        timeLabel: '八月下旬 · 颁令收兑',
        headline: '银行门前挂起收兑公告，限期上交金银外币',
        prompt: (state) => {
          const h = state.economyLedger?.holdings || {};
          return `布告贴满墙头：凡持有黄金、银元、美钞者须按官价兑换金圆券，违者以扰乱金融论处。你低头盘点箱底（硬通货 ${h.goldOrFx || 0}、现钞 ${h.cash || 0}、存粮 ${h.grain || 0}），这一刻怎么选？`;
        },
        options: [
          {
            id: 'obey-exchange',
            label: '怕惹查抄祸端，老老实实拿部分金银去银行换金圆券',
            hint: '规避查抄风险，但一旦币制崩盘损失惨重',
            minGold: 0.5,
            delta: { position: 2, mind: -1 },
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              const turned = Math.min(h.goldOrFx, Math.max(0.5, Math.round(h.goldOrFx * 0.6 * 10) / 10));
              h.goldOrFx = Math.max(0, Math.round((h.goldOrFx - turned) * 10) / 10);
              h.cash = Math.round((h.cash + turned * 1.1) * 10) / 10;
              return `你排了半日队交出 ${turned} 份硬通货，换回一叠油墨刺鼻的崭新金圆券。`;
            },
            setFlag: 'obeyedExchange',
            outcome: '柜员在收据上啪地盖下红章，你攥着这叠新钞，心里却隐隐发慌。',
          },
          {
            id: 'hide-hard-assets',
            label: '暗暗藏起金银外币与旧银元，嘴上绝不露半点口风',
            hint: '冒查缉风声风险，却守住未来最救命的硬通货',
            delta: { mind: 2, position: -2 },
            setFlag: 'keptGoldSecret',
            outcome: '夜深人静时你撬开墙砖或拆开旧棉被衬里，把仅有的硬通货藏得严严实实。',
          },
          {
            id: 'no-gold-buy-goods',
            label: '本无多少金银，干脆把手里法币全换成肥皂、棉布与糙米',
            hint: '小户人家最实在的自保法：纸钞绝不过夜',
            delta: { craft: 1, mind: 2 },
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              const spend = Math.min(h.cash, Math.max(1, Math.round(h.cash * 0.5 * 10) / 10));
              if (spend > 0) {
                h.cash = Math.round((h.cash - spend) * 10) / 10;
                h.grain = Math.round((h.grain + spend * 0.75) * 10) / 10;
              }
              return `趁铺面还按限价开门，你抢回一批日用米面布匹堆满床底。`;
            },
            setFlag: 'hoardedGoods',
            outcome: '街坊笑你囤了半屋子粗布和咸菜，不到一月便无人再笑得出来。',
          },
        ],
      },
      {
        timeLabel: '九月中旬 · 限价暗涌',
        headline: '商铺柜台空荡，黑市米价悄悄跳涨',
        prompt: '限价令下商号宁愿闭门称“无货”也不肯赔本卖米卖布，发下来的金圆券薪水上午还能买两斗米，下午就只够一斗。',
        options: [
          {
            id: 'queue-rush-buy',
            label: '天未亮就去米店百货门口排长队抢购实物',
            hint: '筋疲力尽，但能把发毛的纸钞抢换成真口粮',
            minCash: 1.5,
            delta: { health: -2, body: -1 },
            economyDelta: { cash: -2.2, grain: 2.0 },
            setFlag: 'rushedMarket',
            outcome: '你在推搡的人群里挤掉了半只鞋，总算抢回两袋糙米和两匹洋布，纸钞总算没烂在手里。',
          },
          {
            id: 'barter-with-acquaintance',
            label: '绕开空柜台，托熟人直接以物易物或用工薪折抵粮食',
            hint: '动用人脉换得公道实惠，不吃黑市大亏',
            delta: { network: 2, mind: 1 },
            economyDelta: { cash: -1.2, grain: 1.5 },
            outcome: '老主顾与同业彼此照应，不用金圆券计价，直接按米谷和布匹折算互换，保住了彼此体面。',
          },
          {
            id: 'keep-working-capital',
            label: '咬牙把现钞留在手里周转营生或发伙计工钱',
            hint: '守住招牌信用，却要承担纸钞暴贬的直击',
            delta: { fame: 3, relation: 2 },
            economyDelta: { cash: -1.8 },
            outcome: '你没忍心克扣伙计与家人日常用度，眼睁睁看着账上现钞一日薄似一日。',
          },
        ],
      },
      {
        timeLabel: '十月下旬 · 限价崩溃',
        headline: '限价正式放弃，物价一日三跳，街头满是抢米人潮',
        prompt: '十月底限价令彻底破产，粮价一夜间暴涨数倍，麻袋装着成捆金圆券买不到几斤米。此时一位熟人或远亲急匆匆敲门，求你匀出点口粮或硬通货救命。',
        options: [
          {
            id: 'help-kin-in-storm',
            label: '匀出一份存粮救济熟人，大风大浪里留份雪中送炭的情',
            hint: '损耗自家余粮，换来极深的人情与日后退路',
            minGrain: 1.2,
            delta: { relation: 4, fame: 3, network: 2 },
            economyDelta: { grain: -1.2 },
            setFlag: 'lentInCrisis',
            outcome: '对方接过半袋糙米眼圈通红，赌咒发誓往后无论迁去哪埠都绝不相忘。',
          },
          {
            id: 'black-market-fx',
            label: '趁最后窗口把残余纸钞连夜换回少量港币/银元',
            hint: '哪怕折价惨重，也比明天彻底变成废纸强',
            minCash: 1.5,
            delta: { mind: 2 },
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              const dump = Math.round(h.cash * 0.75 * 10) / 10;
              const got = Math.max(0.5, Math.round(dump * 0.38 * 10) / 10);
              h.cash = Math.max(0, Math.round((h.cash - dump) * 10) / 10);
              h.goldOrFx = Math.round((h.goldOrFx + got) * 10) / 10;
              return `你把 ${dump} 纸钞折价甩出，勉强换回 ${got} 份硬通货，长舒一口浊气。`;
            },
            outcome: '黄牛摊边油灯摇晃，价格虽黑得扎心，却总算在彻底归零前抢出了一把真银子。',
          },
          {
            id: 'guard-own-larder',
            label: '婉言谢绝外借，死死守住自家粮缸熬过这波狂潮',
            hint: '不丢自家性命口粮，但人情难免受点寒意',
            delta: { relation: -2, mind: 1 },
            outcome: '你隔着门板叹了口气：「家里老小也只剩这半缸米，实在挪不出了。」',
          },
        ],
      },
      {
        timeLabel: '十一月末 · 劫后清账',
        headline: '百日风潮落定，街市改用银元与大米计价',
        prompt: (state) => {
          const h = state.economyLedger?.holdings || {};
          return `短短百日仿佛隔世，金圆券已沦为街头笑柄，未及时换物的纸钞蒸发七成以上。灯下复盘劫后残局（存粮 ${h.grain || 0}、硬通货 ${h.goldOrFx || 0}、现钞 ${h.cash || 0}），1949 年的惊涛已在眼前。`;
        },
        options: [
          {
            id: 'prepare-1949-exit',
            label: '把劫后余财全部归拢成轻便硬通货，为明年远行留足后手',
            hint: '大幅增强 1949 年迁移与选择去向的从容度',
            delta: { mind: 2, position: 3 },
            channels: ['correspondence', 'market'],
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              if (h.cash > 2) h.cash = Math.round(h.cash * 0.35 * 10) / 10;
              return '你把未及花掉的残钞一笔划去，将仅存的银元与路条分袋封好。';
            },
            fact: '1948 年金圆券百日风潮后彻底看清局势，将余财收拢为硬通货以备 1949 年剧变。',
            endingFact: true,
            outcome: '这一百天比过去十年还教人清醒——你默默擦亮皮箱锁扣，准备迎接 1949。',
          },
          {
            id: 'anchor-local-livelihood',
            label: '用存粮与工具稳住本地铺面和街坊生计，以不变应万变',
            hint: '保住地方口碑与实业根基，无论来年谁主沉浮皆能立足',
            delta: { craft: 2, fame: 3, relation: 2 },
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              if (h.cash > 2) h.cash = Math.round(h.cash * 0.35 * 10) / 10;
              return '账上纸钞虽缩水大半，好在工坊工具与老主顾全还在。';
            },
            fact: '1948 年金圆券百日动荡后坚持以实业与手艺守住本地街坊生计。',
            endingFact: true,
            outcome: '你把账本合上：纸钞会烂，铺子里的家伙和街坊的信任不会烂。',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. 1949 春 · 离岸前夕的告别与筹措（全 18 家庭，衔接 final-1949！）
  // =========================================================================
  {
    id: 'crisis-zoom-1949-eve',
    title: '1949 离岸前夕 · 家当、亲情与船票',
    subtitle: '1949 年春，长江北岸炮声已近，码头船票以金条计价，每一户人家都在灯下经历此生最沉重的一次告别与盘算。',
    eraBadge: '号外 · 1949 春 · 分水岭前夜',
    year: 1949,
    season: 0,
    minAge: 15,
    closingFact: (state, crisis) => crisis.flags.bookedTicket
      ? '1949 年春分水岭前夜，你变卖部分家产并核实了离岸船票，在亲情拉扯中迎向下半生。'
      : '1949 年春分水岭前夜，你在灯下理清家底与亲人嘱托，决定以沉着之心面对时代更迭。',
    steps: [
      {
        timeLabel: '第一幕 · 深夜盘点',
        headline: '箱笼摊满一地，哪些带得走，哪些必须放下',
        prompt: (state) => {
          const h = state.economyLedger?.holdings || {};
          return `夜已深，远处隐约传来江轮汽笛与卡车轰鸣。屋里堆着十几年攒下的物件（房产估值 ${h.property || 0}、工具存货 ${h.toolsAndStock || 0}、硬通货 ${h.goldOrFx || 0}、存粮 ${h.grain || 0}）。不动产带不上船，急售则价折大半。`;
        },
        options: [
          {
            id: 'liquidate-for-gold',
            label: '忍痛折价变卖部分田房货底，换成便携金条港币',
            hint: '若打算赴港澳台或海外，这笔硬通货至关重要',
            delta: { mind: 1, position: 2 },
            onResolve: (C, state) => {
              const h = state.economyLedger.holdings;
              const sellP = Math.min(h.property || 0, 4);
              const sellT = Math.min(h.toolsAndStock || 0, 2);
              const gain = Math.max(1.5, Math.round((sellP * 0.65 + sellT * 0.6) * 10) / 10);
              h.property = Math.max(0, Math.round(((h.property || 0) - sellP) * 10) / 10);
              h.toolsAndStock = Math.max(0, Math.round(((h.toolsAndStock || 0) - sellT) * 10) / 10);
              h.goldOrFx = Math.round(((h.goldOrFx || 0) + gain) * 10) / 10;
              return `虽心疼价折过半，仍换回 ${gain} 份硬通货缝进夹衣。`;
            },
            setFlag: 'liquidatedAssets',
            outcome: '房契交到买主手里那一刻，你忽然明白半生旧业也许再也回不来了。',
          },
          {
            id: 'preserve-local-property',
            label: '保留田房铺面与手艺家伙，不趁乱贱卖祖业',
            hint: '适合打算留守故土，守住家业与账簿完整',
            delta: { fame: 2, relation: 1 },
            economyDelta: { grain: 1.2 },
            setFlag: 'keptHomeBase',
            outcome: '你把契纸和账簿一一包好锁回樟木箱：「乱世急卖最吃亏，留着总有根基。」',
          },
          {
            id: 'split-half-assets',
            label: '留一半家产给留守家人，自己只携轻便细软与证件',
            hint: '走留两头都有照应，不把话说死',
            delta: { mind: 2, relation: 2 },
            economyDelta: { goldOrFx: 1 },
            outcome: '你把家底仔细分作两份写清明细，无论谁走谁留都不致陷入绝境。',
          },
        ],
      },
      {
        timeLabel: '第二幕 · 亲情摊牌',
        headline: '灯下相对无言，至亲也有自己的去留主张',
        prompt: '你把远行或留守的念头摆上桌面。然而父母年迈恋土、伴侣牵挂娘家或差事，他们不是随你装进行李箱的物件，而有各自沉甸甸的牵绊。',
        options: [
          {
            id: 'persuade-leave',
            label: '恳切劝说家人同赴港澳台或海外另起炉灶',
            hint: '当面与亲人商议南下或远行——对方可能同行、缓行，也可能执意留守',
            delta: { relation: 1, mind: 1 },
            negotiateWith: 'spouse-or-parent',
            negotiateAlign: 4,
            negotiateBurden: true,
            setFlag: 'talkedLeave',
            outcome: '话一出口，屋里静得只听见灯芯噼啪轻响。',
          },
          {
            id: 'persuade-stay',
            label: '与家人坦诚商议留在故土，静观新世道安身立命',
            hint: '当面与家人推心置腹——或凝成留守共识，或各自坦白难处',
            delta: { relation: 2 },
            negotiateWith: 'spouse-or-parent',
            negotiateAlign: 14,
            setFlag: 'talkedStay',
            outcome: '你握紧亲人的手细细盘算留下后的生计、旧屋与街坊照应。',
          },
          {
            id: 'respect-each-choice',
            label: '言明尊重各自意愿，约定即便天各一方也要借邮路报平安',
            hint: '最克制也最体面的告别方式，不强求、不怨怼',
            delta: { mind: 3, relation: 3 },
            channels: ['correspondence'],
            outcome: '没有人再互相指责。你们默默抄下彼此可能落脚的香港转信地址，藏进贴身衣袋。',
          },
        ],
      },
      {
        timeLabel: '第三幕 · 码头与路条',
        headline: '江岸挤满求票人潮，每一张舱单都在涨价',
        prompt: '走去码头与车站一看，南下海轮舱位已炒至天价，公路关卡查验愈严。此刻必须敲定你手里的实打实通道。',
        options: [
          {
            id: 'secure-ship-ticket',
            label: '付出硬通货或人脉，买妥一张南下港澳台/海外的船票凭证',
            hint: '真正掌握离岸退路，届时无论走不走都有主动权',
            minGold: 1,
            delta: { position: 4, network: 1 },
            economyDelta: { goldOrFx: -1 },
            setFlag: 'bookedTicket',
            credentialGrant: 'passage-ticket-1949',
            outcome: '那张薄薄的蓝印船票烫手一般揣进胸口——它意味着大海另一边敞开了一道门。',
          },
          {
            id: 'obtain-local-papers',
            label: '办妥本地户籍证明、履历保结与街坊联保，准备坦然迎接更迭',
            hint: '留在本地少吃盘查与无根之苦',
            delta: { position: 3, fame: 2 },
            setFlag: 'localPapersReady',
            outcome: '你把历年工作证明、学徒契纸与户籍底册归拢成卷，心底踏实了许多。',
          },
          {
            id: 'trade-rumor-wait',
            label: '先不花冤枉钱抢票，去茶馆与同乡会打听最稳妥的陆路水路',
            hint: '保留财力，静待临门一刻再作决断',
            delta: { knowledge: 2, network: 2 },
            channels: ['conversation', 'correspondence'],
            outcome: '你记下三条备用路线与两位老船夫的落脚客栈，把最后一步留到真正非决不可之时。',
          },
        ],
      },
      {
        timeLabel: '第四幕 · 临别信物',
        headline: '窗外天色泛白，这页民国即将翻过',
        prompt: '无论今年冬天你是登上南下海轮，还是推开故乡院门迎接新日出，总有一件心爱旧物或一句嘱托要留给这一段走过的半生。',
        options: [
          {
            id: 'keep-family-ledger',
            label: '带上一本记满半生收支与亲友地址的旧账簿',
            hint: '留住记忆与人脉线索，此后数十年寻亲写信皆有凭据',
            delta: { mind: 2, relation: 2, network: 2 },
            fact: '1949 年春离岸前夜，将记满半生亲友地址与家计收支的旧账簿贴身珍藏。',
            outcome: '翻黄的宣纸上满是旧年墨迹，纵然世事沧桑，这些名字永远不会被大水冲散。',
          },
          {
            id: 'leave-heirloom-home',
            label: '把祖传物件或老照片留给家里留守的长辈晚辈作念想',
            hint: '割舍私物换一份跨海长存的念想',
            delta: { relation: 4, fame: 2 },
            fact: '1949 年春前夕，将珍藏旧物留给留守亲人作念想，约定来日山海重逢。',
            outcome: '接过旧物时谁也没哭出声，只在门廊下互相整了整衣领。',
          },
          {
            id: 'carry-tools-books',
            label: '只带最顺手的谋生工具、执业凭据与几本旧书',
            hint: '轻装上阵，靠真本事在任何天地都能重启人生',
            delta: { craft: 2, knowledge: 2, position: 2 },
            fact: '1949 年春前夕，整理执业凭据与谋生工具，做好在任何新天地从头立业的准备。',
            outcome: '提箱并不算重，但里面装着你前半生全部的底气——今年冬天，命运分水岭即将落笔。',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. 经营危机 · 字号挤兑生死百日（动态触发：任意在营企业陷入亏损吃紧）
  // =========================================================================
  {
    id: 'crisis-zoom-biz-run',
    title: '字号风波 · 挤兑与救亡百日',
    subtitle: '市面银根骤紧，应收货款拖欠、供货商堵门催账，辛苦立起的字号正站在倒闭与翻身的悬崖边。',
    eraBadge: '号外 · 商海危机 · 救亡百日',
    minAge: 18,
    condition: (state) => {
      const ents = state.economicLife?.enterprises || [];
      return ents.some((e) => e.status === 'operating' && ((e.distressYears || 0) >= 1 || (e.cash != null && e.cash < 0)));
    },
    closingFact: (state, crisis) => crisis.flags.closedCleanly
      ? '在字号挤兑风波中，你拒绝卷款逃债，变卖存货结清伙计工钱后体面收摊，保住了商界一生信誉。'
      : '在字号挤兑生死百日中，你顶住催债与流言多方筹措周转，生生替字号续住了一线生机。',
    steps: [
      {
        timeLabel: '第一旬 · 债主堵门',
        headline: '供货商拿着货单拍柜台，门外围满看热闹的街坊',
        prompt: '风声一夜传遍整条街，三家供货行栈同时派账房上门催结尾款，如果不当场表态，明天连老主顾也会吓跑。',
        options: [
          {
            id: 'open-books-honestly',
            label: '请债主进后堂摊开真实账本，签下分期清偿字据',
            hint: '以诚相待稳住局面，但须承压兑现后续还款',
            delta: { fame: 3, mind: 2 },
            setFlag: 'openedBooks',
            outcome: '对方见你没躲没骗、底货与应收账清清楚楚，怒气消了大半，勉强同意宽限两个月。',
          },
          {
            id: 'pay-cash-immediately',
            label: '掏出自家箱底现钞先垫付头一批急款，把门面撑住',
            hint: '立刻平息流言，但个人家底随之大伤',
            minCash: 3,
            delta: { fame: 4, position: 2 },
            economyDelta: { cash: -3 },
            outcome: '白花花的款子点清交割，堵门的账房拱手告辞，街面上“字号要倒”的谣言顿时矮了半截。',
          },
          {
            id: 'close-shutter-audit',
            label: '干脆落下一半门板停业盘账，拒绝被趁火打劫',
            hint: '保住现钱不被挤光，但主顾信心受损',
            delta: { fame: -2, mind: 1 },
            outcome: '门板落下一半，催账人拍门骂了几句只得散去，可熟客路过时纷纷摇头叹息。',
          },
        ],
      },
      {
        timeLabel: '第四旬 · 筹措周转',
        headline: '货款仍未回笼，必须从别处找来救命活水',
        prompt: '眼下库房还有半批存货，却缺一笔现钱周转原料与房租。钱庄、熟人与折价抛货，哪条路能走通？',
        options: [
          {
            id: 'discount-clearance',
            label: '咬牙七折清仓变现旧货，先换回救命现钞',
            hint: '割肉止血，不背高利贷',
            delta: { mind: 2 },
            economyDelta: { toolsAndStock: -1.5, cash: 2.5 },
            outcome: '忍痛低价出清积压货底，虽然利润化为乌有，但柜台里总算重新有了活钱。',
          },
          {
            id: 'seek-partner-loan',
            label: '登门恳请旧交或合伙人出面拆借渡关',
            hint: '直连三态主体回应——未必人人肯在此时雪中送炭',
            delta: { network: 1 },
            negotiateWith: 'any-contact',
            negotiateAlign: 5,
            negotiateBurden: true,
            onResolve: (C, state, crisis) => {
              const dec = crisis.flags.neg_1;
              if (dec === 'accept') {
                state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 3) * 10) / 10;
                state.economyLedger.holdings.debt = Math.round((state.economyLedger.holdings.debt + 3) * 10) / 10;
                return '对方念及往日信誉，爽快签票拆借了 3.0 活水。';
              }
              if (dec === 'conditional') {
                state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 1.5) * 10) / 10;
                state.economyLedger.holdings.debt = Math.round((state.economyLedger.holdings.debt + 1.8) * 10) / 10;
                return '对方只肯先借 1.5，并要求以货底作保。';
              }
              return '你空手走在冷风里，终于切身体会到商海世态炎凉。';
            },
            outcome: '你提着账本敲开旧识大门，把字号的难处与前景一五一十摆上台面。',
          },
          {
            id: 'mortgage-personal-property',
            label: '典押自家房契或硬通货给钱庄换取过桥款',
            hint: '换来充沛现金，但债务压力大幅抬升',
            delta: { position: -2 },
            economyDelta: { cash: 4, debt: 4.5 },
            outcome: '钱庄掌柜验罢押契放出四成现款，月息虽重，却总算替字号争取到了喘息窗口。',
          },
        ],
      },
      {
        timeLabel: '第七旬 · 伙计人心',
        headline: '月底发薪日将至，铺里伙计个个神色不安',
        prompt: '几个跟了你多年的老师傅与学徒默默干活不吭声，大家都知道账上紧巴。发薪日怎么处理，决定这班人散不散。',
        options: [
          {
            id: 'pay-workers-first',
            label: '宁可自己少拿，也要优先把伙计工钱一分不少发清',
            hint: '现钞吃紧，却赢得全铺死心塌地共克时艰',
            minCash: 2,
            delta: { fame: 4, relation: 3 },
            economyDelta: { cash: -2 },
            setFlag: 'loyalCrew',
            outcome: '工钱袋递到每个人手里时，老掌柜红了眼眶：「东家讲义气，下个月我们不要加班钱也把货赶出来！」',
          },
          {
            id: 'reduce-shifts-honestly',
            label: '当众坦白账目，商量暂行半班半薪、熬过淡季再补',
            hint: '保住现金流，有伙计留也有人另谋出路',
            delta: { mind: 2, fame: 1 },
            outcome: '两名年轻伙计道谢辞去，留下的几位老熟手则咬牙陪你继续撑着铺面。',
          },
          {
            id: 'defer-wages',
            label: '先打欠条拖延薪水，把钱全压进新一批原料里搏一把',
            hint: '风险极高，劳资信任明显受损',
            delta: { fame: -3, relation: -2 },
            economyDelta: { toolsAndStock: 1.5 },
            outcome: '货架虽然补齐了货，伙计们手里的活却明显慢了下来，铺里气氛冷得像冰窖。',
          },
        ],
      },
      {
        timeLabel: '百日终局 · 字号定运',
        headline: '百日煎熬见分晓，是扛过重生还是体面收摊',
        prompt: '一百天里白了半鬓头发。今夜核罢总账，你为这家心血字号签下最终决断。',
        options: [
          {
            id: 'rescue-and-continue',
            label: '压缩开支、专注拳头主顾，硬扛着把字号续下去',
            hint: '挽救在营字号，免于来年直接清算',
            delta: { mind: 3, fame: 2, health: -2 },
            onResolve: (C, state) => {
              const ent = (state.economicLife?.enterprises || []).find((e) => e.status === 'operating');
              if (ent) {
                ent.cash = Math.max(2, (ent.cash || 0) + 4);
                ent.distressYears = 0;
              }
              return '字号账面终于转正，最凶险的一道坎迈过去了。';
            },
            fact: '经历字号百日挤兑风波后缩减开支、守住核心主顾，硬生生救活了招牌。',
            endingFact: true,
            outcome: '清晨重新卸下全部门板，金字招牌在阳光下依旧醒目。',
          },
          {
            id: 'clean-liquidation',
            label: '趁资不抵债前主动清盘，发清尾薪还清主债，体面收摊',
            hint: '卸下沉重亏损包袱，保住人品信誉与个人余生健康',
            delta: { health: 3, mind: 2, fame: 3 },
            setFlag: 'closedCleanly',
            onResolve: (C, state) => {
              const ent = (state.economicLife?.enterprises || []).find((e) => e.status === 'operating');
              if (ent) {
                ent.status = 'liquidated';
                ent.closedYear = state.year;
                ent.closureReason = '挤兑风波中主动体面清盘，结清工薪与主债';
              }
              state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 2) * 10) / 10;
              return '清理完货底归还尾款后，竟还落回 2.0 残值现金，一身债务警报彻底解除。';
            },
            fact: '在字号陷入经营危局时果断体面清盘，结清雇员工钱与货款，保住了商界清名。',
            endingFact: true,
            outcome: '摘下招牌那一刻心里空落落的，可走在街上谁见了你依然拱手称一声体面东家。',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 6. 1961 · 澳门公开竞投决战九十日（澳门去向 + 持财团筹备凭据或 D48）
  // =========================================================================
  {
    id: 'crisis-zoom-1961-macau-bid',
    title: '1961 澳门公开竞投 · 决战九十日',
    subtitle: '1961 年澳门政府发布旅游娱乐专营公开竞投公告。短短九十日内，资本联手、海港航运与公益条款的每一步落子，都将改写南湾版图。',
    eraBadge: '号外 · 1961 · 澳门竞投微距',
    year: 1961,
    season: 0,
    minAge: 25,
    condition: (state) => state.post1949Choice === 'macau' && (
      (state.credentials || []).includes('macau-consortium-ready')
      || state.routeDomainKey === 'D48'
      || (state.projects || []).some((p) => p.kind === 'concession')
    ),
    closingFact: (state, crisis) => crisis.flags.wonConcession
      ? '1961 年澳门公开竞投九十日决战中，你以独立联营财团合伙人身份递交合规标书并成功中标，开启持牌旅业与航运承批经营。'
      : '1961 年澳门公开竞投九十日博弈后，你审慎评估资本边界，选择以实业与旅馆配套稳步立足濠江。',
    steps: [
      {
        timeLabel: '第一月 · 财团结盟',
        headline: '标书截期迫近，出资人与保证金必须真金白银落位',
        prompt: '公开竞投绝非个人孤注一掷，标书要求雄厚保证金与明晰股本契约。香港与本地几路资本正在茶楼密商联营条件。',
        options: [
          {
            id: 'lead-transparent-syndicate',
            label: '以书面股本与透明分红条款联合三方实业家组成联营财团',
            hint: '出资扎实、权责清楚，为中标打下最硬基础',
            delta: { fame: 3, network: 3, mind: 2 },
            economyDelta: { cash: -2, goldOrFx: -1 },
            setFlag: 'syndicateSolid',
            outcome: '三方合伙人在律师见证下签妥联合出资协议，保证金顺利存入指定银行专户。',
          },
          {
            id: 'join-as-minority',
            label: '不争控股席位，以海埠管理专长与少量资金出任实务合伙人',
            hint: '规避巨额负债风险，稳步分享旅业红利',
            delta: { mind: 2, position: 2 },
            setFlag: 'minorityPartner',
            outcome: '大股东看重你熟稔澳门街情与账务管理，将实务筹建全权托付于你。',
          },
        ],
      },
      {
        timeLabel: '第二月 · 航运破局',
        headline: '客流命脉在港澳海路，旧轮慢船难撑大局',
        prompt: '对手财团把持旧有客轮航线。标书评审最看重的不仅是标金，更是能否把香港游客稳稳接进澳门内港与外港。',
        options: [
          {
            id: 'propose-fast-ferry',
            label: '在标书中写明筹购新型高速客轮并疏浚外港航道',
            hint: '大手笔投入，却直击评审核心关切',
            delta: { knowledge: 3, fame: 3 },
            setFlag: 'fastFerryPlan',
            outcome: '高速水翼船与疏浚码头方案一经递出，连港澳两地报章都连篇称道目光长远。',
          },
          {
            id: 'propose-hotel-package',
            label: '主打稳妥的旅社码头联票与内港客栈整修方案',
            hint: '成本可控，胜在落地扎实稳健',
            delta: { craft: 2, position: 2 },
            outcome: '方案步步为营，虽不算惊世骇俗，却让中小商户与渔民都觉得踏实可信。',
          },
        ],
      },
      {
        timeLabel: '第三月 · 公益条款',
        headline: '政府要求承批方长期回馈地方建设与慈善公益',
        prompt: '专营权附带沉重的公共义务：资助医院学校、修筑海堤道路、安置街坊就业。合伙人内部对让利比例争论不休。',
        options: [
          {
            id: 'commit-public-welfare',
            label: '力排众议写明高比例盈利反哺本地慈善、医疗与港口基建',
            hint: '压缩短期分红，大幅提升中标胜算与全澳声望',
            delta: { fame: 5, relation: 3, mind: 2 },
            setFlag: 'highWelfare',
            outcome: '条款公之于众后，全澳商界与街坊舆论明显倒向你们的联营标书。',
          },
          {
            id: 'balance-margin',
            label: '坚持按法定底线承诺公益投入，为合伙人守住稳健回报',
            hint: '稳住内部股东，但标书亮点略显平庸',
            delta: { mind: 2, network: 1 },
            outcome: '股东们点头签字通过，却也暗自担心标书在终审时不够出挑。',
          },
        ],
      },
      {
        timeLabel: '开标之日 · 南湾落锤',
        headline: '市政厅外人头攒动，公开标箱当众启封',
        prompt: '九十日奔波尘埃落定。面对正式宣读的开标结果与后续承批合约，你迈出决定后半生格局的一步。',
        options: [
          {
            id: 'sign-concession-contract',
            label: '代表联营财团签署合法承批合约，正式启航旅业与海运新局',
            hint: '创立持牌 B5 旅业娱乐联营字号，写进终局传奇章节',
            delta: { fame: 5, position: 5 },
            setFlag: 'wonConcession',
            onResolve: (C, state) => {
              state.credentials = state.credentials || [];
              if (!state.credentials.includes('macau-concession-holder')) {
                state.credentials.push('macau-concession-holder');
              }
              state.economyLedger.holdings.cash = Math.round((state.economyLedger.holdings.cash + 6) * 10) / 10;
              return '联营财团正式取得特许经营资格，南湾码头与新旅社随即破土动工。';
            },
            fact: '1961 年澳门公开竞投九十日决战中，代表联营财团依公开合约中标并开启持牌旅业与航运经营。',
            endingFact: true,
            outcome: '礼炮与快门声在南湾上空齐鸣，你清楚真正的考验——守约、治账与回馈桑梓——此刻才刚开场。',
          },
          {
            id: 'pivot-supporting-business',
            label: '见好就收，退出前台承批改做稳健的旅馆配套与航运供应',
            hint: '零政策与巨债风险，安享澳门黄金年代红利',
            delta: { health: 3, mind: 3, position: 3 },
            economyDelta: { cash: 4, property: 3 },
            fact: '1961 年澳门公开竞投后选择退居旅业配套与地产供应，安稳分享濠江繁荣红利。',
            endingFact: true,
            outcome: '你不恋风口浪尖，将精力收归两间生意红火的码头旅社与货栈，往后数十年进退自如。',
          },
        ],
      },
    ],
  },
];
