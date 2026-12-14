// 全 18 家庭内容平权（批次一 · 都会与商埠 5 家）：
// 覆盖 shanghailabor / tianjinclerks / hankouport / hankoucommerce / guangdongcoastal
// 每家均配备：1 部专属 4 幕家族列传（20 幕）+ 4 桩专属突发/叩门/奇迹（20 桩）+ 全部 6 位核心熟人跨年代 lifeBeats（30 人）

function isFemale(state) {
  return state.identity?.gender === '女';
}

function post49Zone(state) {
  const ch = state.post1949Choice || 'mainland';
  if (ch === 'mainland') return 'mainland';
  if (['hong-kong', 'taiwan', 'macau'].includes(ch)) return 'hktwmo';
  return 'overseas';
}

export const URBAN_FAMILY_ARCS = [
  // =========================================================================
  // 1. 上海城市劳工与棚户家（shanghailabor）：《沪东弄堂 · 车铃与灶烟》
  // =========================================================================
  {
    id: 'arc-fam-shanghailabor',
    title: '沪东弄堂 · 车铃与灶烟',
    category: 'family-saga',
    families: ['shanghailabor'],
    summary: '沪东棚户与石库门灶披间里，一辆黄包车租牌、一张涨价房租条，牵动着两代沪上苦力人家几十年的浮沉。',
    initCast: () => ({
      landlady: '顾三娘',
      broker: '曹福昌',
      peer: '赵银娣',
      sibling: '李小满',
    }),
    startCondition: (state) => state.familyKey === 'shanghailabor' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 亭子间加租与黄包车牌照',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => {
          const angle = isFemale(s)
            ? `弄堂姐妹${arc.cast.peer}悄悄拉住你衣角：“洋商丝袜厂这周招临时剪线女工，咱们俩去试两天，好歹先把大洋押金凑齐。”`
            : `车行管事${arc.cast.broker}晃着铜牌冷笑：“你爹腰伤躺了半月，这副车牌要是今晚续不上租钱，明早我就转包给闸北来的生手！”`;
          return `梅雨连下七日，沪东石库门灶披间潮得滴水。二房东${arc.cast.landlady}一早拍着木楼梯，说大房东要加两成顶费，不补齐就得连夜搬回更漏雨的草棚。${angle}`;
        },
        options: [
          {
            id: 'haggle-tenants',
            label: '联合同院七户房客核清原租约，请顾三娘在弄堂口公议分摊顶费',
            hint: '讲理抱团守住住处，赢得弄堂上下敬重',
            delta: { mind: 3, network: 4, fame: 4, relation: 2 },
            setFlags: { act1: 'union' },
            recap: () => '梅雨加租风波中你联合石库门众房客公开核账，逼退了无理顶费。',
            outcome: (s, arc) => `你把各户历月收据一字排开，请弄堂老茶客作证。${arc.cast.landlady}嘴上仍不饶人，见整条弄堂都齐声替你说话，只得把顶费压回半数、答应分两季结清。`,
            fact: () => '年少时联合沪东弄堂房客据理核账，迫使二房东收回过半加租顶费。',
          },
          {
            id: 'hustle-cash',
            label: (s) => (isFemale(s)
              ? '拉着赵银娣连熬几班零工把现钱拍在桌上，顺手替车行补齐押金'
              : '替父亲拉上五夜夜车，靠双腿汗水硬把车牌租钱与房租一起挣回来'),
            hint: '耗损些体力健康，却挣回现银与行内硬气',
            delta: { body: 2, health: -2, craft: 3, position: 2 },
            economyDelta: { cash: 2.2 },
            setFlags: { act1: 'hustle' },
            recap: () => '你咬牙连熬夜班挣出现银，硬生生守住了家里的住处与生计牌照。',
            outcome: (s, arc) => `天蒙蒙亮时，你把攥得发潮的铜板与银角拍在桌上。${arc.cast.broker}挑了挑眉：“看不出年纪轻轻倒有股子狠劲，往后修车换胎给你留个熟客价。”`,
            fact: () => '沪东加租危急时靠自己连日苦工挣出现银，替家守住亭子间与车牌。',
          },
          {
            id: 'move-hut',
            label: '忍痛退掉石库门厢房搬回便宜平房，把省下的现钱给小满交夜校学费',
            hint: '住处局促些，却护住现金流与手足前程',
            economyDelta: { cash: 1.5, debt: -1 },
            delta: { mind: 3, relation: 4 },
            setFlags: { act1: 'retreat' },
            recap: () => '你果断退掉昂贵厢房节流，把省下的现钞贴补了家里债务与手足读书。',
            outcome: (s, arc) => `搬家那晚雨点砸在油毛毡屋顶上叮当作响，${arc.cast.sibling}抱着新买的两本识字课本红了眼眶：“哥姐，等我学会打算盘一定让咱家重新住上亮堂砖房！”`,
            fact: () => '为减轻房租压迫果断节流迁居，护住手足识字读书的机会。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 车行改制与工友互助会',
        minAge: 21,
        maxAge: 34,
        minGapYears: 4,
        prompt: (s, arc) => {
          const prev = arc.flags.act1 === 'union'
            ? `街坊还记得当年你替大伙出头核房租的硬气，这一回又把目光投向了你。`
            : `经过前几年的风霜，你早已摸透了沪东车行与厂区的明暗规矩。`;
          return `沪东几家大车行与周边作坊忽然联合压低工价、提高车份押金，老实拉车与做短工的弟兄眼看连每日两碗糙米都保不住。${arc.cast.broker}私下透风说若肯替车行管账看场，给你免去押金；另一边${arc.cast.peer}正招呼大伙凑份子办个互助钱会。${prev}`;
        },
        options: [
          {
            id: 'join-mutual',
            label: '婉拒车行独食，同赵银娣一起把工友互助钱会与夜校识字班办起来',
            hint: '立住人望与深厚同乡人脉，但车行对你多有忌惮',
            delta: { fame: 5, network: 5, relation: 3, mind: 2 },
            channels: ['conversation', 'newspaper'],
            setFlags: { act2: 'mutual' },
            recap: () => '你拒绝车行拉拢，与赵银娣一道撑起沪东工友互助钱会，惠及数十户苦力人家。',
            outcome: (s, arc) => `互助会头个月就帮两户病倒的车夫垫上了药钱。${arc.cast.peer}笑着递来一碗热豆浆：“有你坐镇记账，大伙谁也不怕被黑心工头蒙混。”`,
            fact: () => '在沪东参与创办工友互助钱会，帮数十户棚户人家渡过工伤急难。',
            endingFact: true,
          },
          {
            id: 'broker-truce',
            label: '以中间人身份去跟曹福昌谈判，定下“按雨晴分档收车份”的折中章程',
            hint: '两边都卖你面子，既涨收入又得体面名声',
            delta: { network: 4, position: 3, mind: 3 },
            economyDelta: { cash: 2.5 },
            setFlags: { act2: 'truce' },
            recap: () => '你出面与曹福昌议定晴雨分档车份，平息了沪东一场剑拔弩张的工潮。',
            outcome: (s, arc) => `你拿出半年车行收支细账摆明利害：逼死熟手车行也收不上租。${arc.cast.broker}沉吟半晌终于松口签了折中贴告，雨天车份直降三成，大伙与东家都服你公道。`,
            fact: () => '出面斡旋沪东车行晴雨分档车份，以公道办法护住老街坊生计。',
          },
          {
            id: 'learn-repair',
            label: '趁乱离了卖苦力的旧摊，拜修车师傅专攻机修与电工手艺谋长远',
            hint: '舍去眼前热闹，换来一门乱世里饿不死的技术',
            delta: { craft: 6, knowledge: 3, position: 3 },
            setFlags: { act2: 'tech' },
            recap: () => '你趁机告别纯卖力气，一头扎进机修工棚练出一手过硬技工手艺。',
            outcome: () => '满手黑油熬了整整一年，从补内胎到修马达样样拿得起。往后无论哪家工厂招技工，工钱都比苦力高出一大截。',
            fact: () => '主动转型苦学机修手艺，彻底摆脱纯靠力气吃饭的被动处境。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 孤岛寒冬与一袋平价米',
        minAge: 30,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `沪东棚户区启动首批工人新村登记与弄堂改水电工程，昔日精明泼辣的${arc.cast.landlady}如今也成了老住户，连同${arc.cast.peer}一起找你商量弄堂里几户孤老的搬迁与修屋次序。`;
          }
          const relationTone = arc.flags.act2 === 'mutual'
            ? `当年互助会的老街坊们第一时间涌进你家窄院，眼巴巴盼你牵头去南市米行团购平价糙米。`
            : `连一向精明的二房东${arc.cast.landlady}都冻得发抖，低声下气托你帮忙搭路买两斗救命米。`;
          return `战火把沪东与租界隔成孤岛，米价一夜三跳，弄堂口天没亮就排起长龙，老弱妇孺根本挤不进粮店木栅。${relationTone}你手里正巧有一条通往江北粮船的可靠门路，可本钱和风险都不轻。`;
        },
        options: [
          {
            id: 'bulk-buy-fair',
            label: '凑齐各户碎钱连夜去码头平价拉回一板车糙米，按户照原价分到灶头',
            hint: '自己分文不赚还贴顿脚力，却救活半条弄堂的冬荒',
            delta: { fame: 7, relation: 6, health: -2, mind: 3 },
            economyDelta: { grain: 1.5 },
            setFlags: { act3: 'hero' },
            recap: () => '孤岛米荒寒冬里你牵头平价采运糙米，救活了沪东半条弄堂老小。',
            outcome: (s, arc) => `板车吱呀拐进弄堂那一刻，连一向抠门的${arc.cast.landlady}都红着眼递来一碗姜汤。那一冬，你们整条弄堂没饿倒过一个老人孩子。`,
            fact: () => '孤岛米荒寒冬牵头平价采运救命糙米，护住沪东数十户老幼过冬。',
            endingFact: true,
          },
          {
            id: 'take-small-fee',
            label: '帮着跑腿拉粮但明码实价收一成辛苦脚钱，同时护住自家米缸满仓',
            hint: '公私分明，既帮了街坊又实打实厚实了自家家底',
            economyDelta: { cash: 3.5, grain: 2.0 },
            delta: { network: 3, position: 3, mind: 2 },
            setFlags: { act3: 'fair-trade' },
            recap: () => '你在米荒中明码收一成脚钱替弄堂运粮，公私两清、自家也攒下厚实存粮。',
            outcome: () => '账目贴在弄堂墙上分毫不差，谁也挑不出毛病。自家米缸囤得满满当当，接下来的涨价风潮再没压垮你家灶火。',
            fact: () => '乱世米荒中明账跑运平价粮，既济邻里又稳住自家口粮储备。',
          },
          {
            id: 'guard-family-only',
            label: '时局太险，悄悄替自家与至亲囤足两季干粮与煤球，紧闭院门少揽外事',
            hint: '安稳度过孤岛寒冬，代价是与街坊往来淡了几分',
            economyDelta: { grain: 2.8, goldOrFx: 1.0 },
            delta: { health: 2, relation: -2, mind: 2 },
            setFlags: { act3: 'self-guard' },
            recap: () => '乱世寒冬里你紧守门户优先囤足自家口粮与煤薪，让一家老小平安过冬。',
            outcome: () => '外头风声鹤唳，自家门栓插得严严实实。虽少了些邻里热闹，一家人总算平平安安没挨冻受饿。',
            fact: () => '孤岛寒冬紧守自家灶火与存粮，稳妥护全一家老小平安。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 新村灯火与旧车铃',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1953,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `岁月一晃步入后半生，沪东旧草棚早拆成了亮堂的工人新村砖楼。老街坊${arc.cast.peer}提着两盒老式桃酥登门，手里还拿着一只当年你家黄包车上卸下来的旧铜铃——问你愿不愿意一起给厂里与街道年轻人讲讲老沪东的苦乐旧事。`;
          }
          if (z === 'hktwmo') {
            return `你在彼岸海埠站稳脚跟多年，这日竟在街口茶楼听见一声地道沪东口音——竟是辗转南来的老弄堂熟人带来${arc.cast.peer}与${arc.cast.sibling}的托信，信纸里夹着一张新拍的沪东新村黑白照。`;
          }
          return `远隔重洋多年，一封贴满邮票的航空家书终于转到你手中：当年在沪东石库门一道熬过梅雨与米荒的${arc.cast.peer}和${arc.cast.sibling}联名写信，问你身子骨是否硬朗，老弄堂的旧事他们至今还讲给孙辈听。`;
        },
        options: [
          {
            id: 'pass-torch',
            label: '把老沪东的故事与手艺仔细留给晚辈，托信邀老街坊常聚一壶热茶',
            hint: '半生风霜化作从容人情与厚重家风',
            delta: { mind: 5, fame: 5, relation: 6, health: 2 },
            recap: () => '晚年与沪东老街坊重叙半生旧谊，把那只磨亮的旧铜铃与踏实家风留给了后人。',
            outcome: (s, arc) => `茶烟袅袅里，那只旧铜铃轻轻一晃仍是清亮如昨。${arc.cast.peer}感叹：“从前咱们连一口干饭都愁，如今能安安稳稳喝茶话旧，这辈子算对得起那双跑断的腿喽。”`,
            fact: () => '晚年与沪东旧邻重叙半生情谊，将老弄堂守望相助的家风传予晚辈。',
            endingFact: true,
          },
          {
            id: 'help-young-kin',
            label: '拿出几分积蓄帮衬老弄堂晚辈成家或读书，让旧谊延续到下一代',
            hint: '花去些余钱，却收获一生最踏实的口碑与告慰',
            minCash: 2.5,
            economyDelta: { cash: -2.5 },
            delta: { relation: 8, fame: 6, mind: 4 },
            recap: () => '晚年倾力提携老弄堂故交晚辈成家读书，半生沪东情谊善始善终。',
            outcome: () => '孩子们捧着新书和红喜帖上门道谢，那一刻你望着窗外万家灯火，觉得当年在梅雨亭子间咬牙撑过来的所有夜晚全都值了。',
            fact: () => '晚年出资提携沪东老弄堂故交子弟读书立业，情谊延绵两代。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. 天津手艺铺与基层职员家（tianjinclerks）：《海河印鉴 · 南市里院记》
  // =========================================================================
  {
    id: 'arc-fam-tianjinclerks',
    title: '海河印鉴 · 南市里院记',
    category: 'family-saga',
    families: ['tianjinclerks'],
    summary: '津门南市里院的裁缝剪、商号印鉴与海河邮戳，写就了一户守规矩、重字据的津门小职员人家的半世浮沉。',
    initCast: () => ({
      chief: '冯庆章',
      tailor: '刘桂枝',
      postal: '郝世昌',
      sibling: '许静安',
    }),
    startCondition: (state) => state.familyKey === 'tianjinclerks' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 错印汇票与南市账房风波',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `秋末海河封账前夕，商号账房主管${arc.cast.chief}脸色铁青地冲进南市里院，说你家经手送出的一张大额货单印鉴模糊，洋行柜面扣住货款不放，若查不清经手底根，不仅要赔罚银还要砸掉全家的饭碗。同院的${arc.cast.tailor}与邮局熟人${arc.cast.postal}都赶过来替你想主意。`,
        options: [
          {
            id: 'audit-stubs',
            label: '连夜跑回货栈翻出三联存根与邮局挂号底册，查明是洋行买办私改日期',
            hint: '细心查证立大功，账房主管从此刮目相看',
            delta: { knowledge: 4, mind: 4, fame: 5, position: 3 },
            channels: ['correspondence'],
            setFlags: { act1: 'cleared' },
            recap: () => '南市账房汇票风波中你连夜查清邮局底册洗刷冤屈，赢得津门商界信任。',
            outcome: (s, arc) => `你在${arc.cast.postal}帮助下调出当日戳记底册，铁证如山还了自家清白。${arc.cast.chief}郑重拱手致歉：“津门行当就认细心守信的年轻人，往后账房要紧差事我头一个交给你！”`,
            fact: () => '年少时凭邮局底册查清商号错印汇票真相，保住家门信用与差事。',
          },
          {
            id: 'settle-quiet',
            label: '先凑出赔款押金替商号垫平风声，换回保住岗位再慢慢查账追损',
            hint: '先花小钱息事宁人，守住稳妥营生',
            minCash: 2.0,
            economyDelta: { cash: -2.0 },
            delta: { mind: 3, relation: 3, position: 2 },
            setFlags: { act1: 'settled' },
            recap: () => '账房汇票出岔时你沉着垫款息事，护住了全家安稳饭碗。',
            outcome: (s, arc) => `虽然心疼那两块压箱钱，但风波没闹到东家耳朵里。${arc.cast.chief}记你懂大局，年底发花红时悄悄多添了一份补贴。`,
            fact: () => '商号汇票风波中沉稳垫款平息事端，保住津门里院体面。',
          },
          {
            id: 'pivot-craft',
            label: '趁机摆脱看人脸色的跑单苦差，跟着刘桂枝学精裁缝与考邮务实职',
            hint: '另起炉灶靠真手艺吃饭，不再受账房气',
            delta: { craft: 5, knowledge: 3, mind: 2 },
            setFlags: { act1: 'pivot' },
            recap: () => '你看透账房推诿，转头跟着刘桂枝与郝世昌苦学裁缝和邮务实技。',
            outcome: (s, arc) => `${arc.cast.tailor}拍着裁案笑道：“手里攥着剪刀和真文凭，去哪儿都不用看买办脸色！”你与${arc.cast.sibling}灯下互相抽背英文字母与尺码表，路越走越实。`,
            fact: () => '看透商号推诿，转攻裁缝手艺与邮务招考另辟实路。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 邮局考差与海河货路',
        minAge: 21,
        maxAge: 35,
        minGapYears: 4,
        prompt: (s, arc) => {
          const intro = arc.flags.act1 === 'cleared'
            ? `当年查清错印单据的名声早传遍了南市，`
            : `在津门磨砺数年，你终于等到一次改换门庭的关口——`;
          return `${intro}津门邮局与海河商行同时放出两个实缺：一边是${arc.cast.postal}极力举荐的邮局正式考差（薪水稳当体面但规矩森严）；另一边是${arc.cast.chief}拉你入伙做津沪南北货单中介（赚钱快却要押本担风浪）。${arc.cast.sibling}也在旁问你家里的打算。`;
        },
        options: [
          {
            id: 'take-postal',
            label: '闭门苦读半月参加邮局公开考差，谋一份风吹不倒的体面铁饭碗',
            hint: '大涨学识与处境，往后多年有稳妥薪俸与消息门路',
            delta: { knowledge: 5, position: 5, fame: 4 },
            channels: ['correspondence', 'newspaper'],
            setFlags: { act2: 'postal' },
            recap: () => '你在郝世昌指点下考中津门邮局实缺，换来半生稳当体面的薪俸与消息网。',
            outcome: (s, arc) => `放榜那日红纸贴在紫竹林街口，${arc.cast.postal}笑得合不拢嘴，亲自把一枚铜邮戳交到你手里：“这碗饭靠的是准时与不私拆一封信，咱们津门人端得稳！”`,
            fact: () => '凭真才实学考入天津邮局实职，立住津门体面家业。',
            endingFact: true,
          },
          {
            id: 'join-trade',
            label: '与冯庆章合伙承接津沪货单结算，趁商埠旺季攒一笔厚实家底',
            hint: '收益丰厚、人脉大开，但需提防市面银根起落',
            economyDelta: { cash: 4.5, goldOrFx: 1.0 },
            delta: { network: 5, craft: 2, mind: 2 },
            setFlags: { act2: 'trade' },
            recap: () => '你与冯庆章合伙做起津沪货单结算，两年间替南市家里攒下殷实底气。',
            outcome: () => '海河开冻后货轮云集，你经手的每一笔提单分毫不差，不仅佣金丰厚，连估衣街和法租界银号掌柜都主动递来名片。',
            fact: () => '合伙经营津沪商埠货单结算，在海河商界闯出信用口碑。',
          },
          {
            id: 'workshop-tailor',
            label: '同刘桂枝合租南市临街半间铺面，开起量体裁衣与改制洋装的小工坊',
            hint: '靠一双巧手自立门户，男女街坊皆成常客',
            economyDelta: { cash: 2.2, toolsAndStock: 2.0 },
            delta: { craft: 5, relation: 4, fame: 3 },
            setFlags: { act2: 'tailor' },
            recap: () => '你与刘桂枝合开南市裁缝小工坊，凭精巧手艺挣得自立体面。',
            outcome: (s, arc) => `裁缝铺挂牌当天，里院街坊都来捧场。${arc.cast.tailor}笑说：“咱不靠大东家赏饭，一针一线全写在自己账本上！”`,
            fact: () => '与同院女工刘桂枝合开津门南市裁缝工坊，手艺自立。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 水淹南市与金圆券前夕的里院',
        minAge: 31,
        maxAge: 47,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `津门公私商号改组落地，当年南市里院的老街坊${arc.cast.tailor}与${arc.cast.postal}聚在煤炉边，商量把旧日积存的缝纫机具与信用社存折重新理清，既保住大家生计又不错过新岗位机会。`;
          }
          return `海河连逢水患与战后法币暴贬，南市里院积水没膝、米面一天三个价。房东扬言要按黄金折算房租，否则就把整院八户扫地出门。老邮员${arc.cast.postal}送来一封加急商情密信，${arc.cast.tailor}带着哭闹的孩子站在廊檐下等你拿主意。`;
        },
        options: [
          {
            id: 'pool-gold-buy-house',
            label: '牵头号召全院老住户凑银元与存粮集体抗租议价，守住整座南市里院',
            hint: '耗神耗钱却护住八户人家，津门声望大涨',
            minCash: 2.5,
            economyDelta: { cash: -2.5, property: 2.0 },
            delta: { fame: 6, relation: 6, position: 4 },
            setFlags: { act3: 'kept-courtyard' },
            recap: () => '海河水患与通胀风暴里你牵头护住南市里院产权，保下全院八户栖身之所。',
            outcome: () => '房东见八户同心签了公证租契，不敢再漫天要价。大水退后大伙一起砌高院墙，这座里院成了乱世里最暖和的避风港。',
            fact: () => '战后通胀风潮中牵头护住天津南市里院，使全院街坊免于流离。',
            endingFact: true,
          },
          {
            id: 'hedge-commodities',
            label: '趁邮局内线风声未泄，立刻把家中与亲友余钞换成面粉、棉布与几钱金饰',
            hint: '实打实躲过贬值大劫，保住丰厚家计',
            economyDelta: { grain: 3.0, goldOrFx: 2.0 },
            delta: { mind: 4, position: 3 },
            setFlags: { act3: 'hedged' },
            recap: () => '你抢在法币崩盘前将余钞全换成棉布粮食与金饰，令全家安然躲过大通胀。',
            outcome: () => '不到半月街面纸钞便薄如废纸，而你家柜顶码得整整齐齐的洋面和几枚金戒指，稳稳托住了整整两年的柴米油盐。',
            fact: () => '敏锐察觉货币崩盘前兆提前换囤粮布硬通货，保住全家元气。',
          },
          {
            id: 'help-relocate-south',
            label: '帮着手足许静安与老友办妥南下船票，自己留守津门照看老少与字据',
            hint: '两头留退路，虽有离别却处处有照应',
            delta: { network: 5, relation: 4, mind: 3 },
            channels: ['correspondence'],
            setFlags: { act3: 'split-roots' },
            recap: () => '你送走手足另寻南路、自己留守津门照看长辈，替家族在乱世留出南北双根。',
            outcome: (s, arc) => `塘沽码头笛声长鸣，${arc.cast.sibling}在船舷上不住挥手。后来几十年里，南北两头互通书信，成了彼此最踏实的念想。`,
            fact: () => '乱世中稳妥安顿家人南北分路，独自留守津门照看长辈家业。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 茉莉茶香与泛黄邮册',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1953,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `海河两岸早已换了新桥，这日你在旧书柜底翻出一本保存完好的津门老邮册与里院收据簿。鬓发斑白的${arc.cast.postal}与${arc.cast.tailor}相约登门，提着半斤茉莉花茶，邀你趁秋高气爽去劝业场茶座听段老评书、叙叙半生故交。`;
          }
          return `在异乡安稳度过数十载后，一封贴着新式邮票的家书经熟人辗转寄达——原是当年南市里院的${arc.cast.tailor}托晚辈寻到了你的地址，信里细数海河旧巷如今的模样，还附着一枚当年津门老邮戳拓片。`;
        },
        options: [
          {
            id: 'tea-reunion',
            label: '泡一壶浓香茉莉花茶，把半生守信重诺的账册与老邮册传给后辈细读',
            hint: '平淡见真章，收获一生安宁与敬重',
            delta: { mind: 5, fame: 5, relation: 5, health: 2 },
            recap: () => '晚年重展津门老邮册与故交品茗叙旧，把一辈子守字据重信义的家风留传后人。',
            outcome: () => '茶香氤氲间，半个世纪的津门风雪化作几句淡然笑谈。晚辈捧着泛黄邮册听得入神，津门老街的体面与规矩就这样活了下来。',
            fact: () => '晚年整理津门旧邮册与家计手记，与里院老友淡然叙旧。',
            endingFact: true,
          },
          {
            id: 'sponsor-craft-apprentice',
            label: '把压箱底的老裁缝剪、算盘与一笔盘缠赠予好学晚辈立业',
            hint: '手艺与信义代代相传，门庭余韵绵长',
            minCash: 2.0,
            economyDelta: { cash: -2.0 },
            delta: { relation: 7, fame: 6, craft: 2 },
            recap: () => '晚年将半生手艺器具与积蓄提携后学，让津门匠心后继有人。',
            outcome: () => '年轻人恭恭敬敬行了拜师礼，说一定把字据算清、把活计做精，绝不堕了老津门人的名声。',
            fact: () => '晚年将手艺器具与积蓄赠予后学，延续津门商街踏实匠心。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. 汉口码头、船工与人力车家（hankouport）：《江汉号子 · 栈桥风雨录》
  // =========================================================================
  {
    id: 'arc-fam-hankouport',
    title: '江汉号子 · 栈桥风雨录',
    category: 'family-saga',
    families: ['hankouport'],
    summary: '汉口汉正街的码头号子、江水漫堤与一碗热腾腾的河街米酒茶食，拴着江汉苦力与船帮几代人的义气与生路。',
    initCast: () => ({
      foreman: '贺三槐',
      stall: '魏玉英',
      tally: '林绍坤',
      sibling: '周桂枝',
    }),
    startCondition: (state) => state.familyKey === 'hankouport' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 抢船班与河街赊饭账',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `秋江涨水，一艘川鄂大货轮赶雾靠泊汉口栈桥。码头领班${arc.cast.foreman}拿着竹筹喊价，竟把老班组弟兄的装卸工钱暗扣了二成；河街茶食摊的${arc.cast.stall}悄悄递来一碗热面汤提醒你：“仓栈理货${arc.cast.tally}正缺个手脚麻利又识数的帮手，这碗饭可比死扛麻袋长久！”`,
        options: [
          {
            id: 'count-tallies',
            label: '当着全体脚夫把贺三槐发的竹筹与货轮件数一一核对，逼出被扣的工钱',
            hint: '敢替弟兄出头，立刻在汉口码头立住威望',
            delta: { fame: 5, network: 4, mind: 3, relation: 3 },
            economyDelta: { cash: 1.5 },
            setFlags: { act1: 'stood-up' },
            recap: () => '汉口栈桥抢班时你当众核清竹筹件数，替弟兄追回被克扣的血汗脚钱。',
            outcome: (s, arc) => `${arc.cast.foreman}见你一口报出货舱麻袋数与船行牌价，脸色变了三变，终究不敢犯众怒，老老实实补足了铜板。一众苦力弟兄拍着胸脯认你做自家人。`,
            fact: () => '年少时在汉口码头当众核清竹筹件数，替班组追回被克扣的工钱。',
          },
          {
            id: 'learn-tally',
            label: '拜林绍坤为师学记货号、验破损与算仓单，从苦力栈桥跨进理货房',
            hint: '学识手艺并进，跳出纯卖力气的泥潭',
            delta: { knowledge: 4, craft: 4, position: 3 },
            setFlags: { act1: 'tally-clerk' },
            recap: () => '你抓住机遇拜仓栈理货林绍坤学艺，从扛包脚夫转型为识账理货人。',
            outcome: (s, arc) => `${arc.cast.tally}见你字虽生涩却极肯下苦功，连夜教你辨认九省货栈暗码。半年后你手执毛笔核货单，工钱既稳还不伤腰骨。`,
            fact: () => '抓住机遇随林绍坤苦学仓栈理货，成功跳出纯苦力行当。',
          },
          {
            id: 'help-stall',
            label: '帮魏玉英和家里把河街夜宵茶食摊支大，专做码头夜班工友的热饭生意',
            hint: '现钱回流快，顺带还清家里河街旧赊账',
            economyDelta: { cash: 2.6, debt: -1.0 },
            delta: { relation: 4, craft: 2, network: 2 },
            setFlags: { act1: 'food-stall' },
            recap: () => '你与邻摊魏玉英把河街夜宵茶食摊做得红火，用热汤现钱撑稳了家计。',
            outcome: (s, arc) => `三更江风刺骨，你们的热豆浆和牛肉粉香气飘出半条街。${arc.cast.stall}笑呵呵把分账铜板递到你手里：“靠码头吃饭，不一定非得拿肩膀扛！”`,
            fact: () => '联手邻摊魏玉英兴办汉口河街夜宵茶食，靠实在现钱还债稳家。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 大水漫汉口与高仓抢货',
        minAge: 21,
        maxAge: 34,
        minGapYears: 4,
        prompt: (s, arc) => `长江汛峰压境，汉口江堤告急，浑浊江水漫进汉正街一楼铺面！仓栈里积压着几家湘鄂药材和糙米急待抢运上高坡，${arc.cast.tally}急得满头大汗，另一边河街低洼处还有十来户船工老小困在屋顶等着划子接应。`,
        options: [
          {
            id: 'rescue-people',
            label: '先撑木划子连划六趟把河街老小和魏玉英一家全救上高堤，再回头抢货',
            hint: '少赚一笔赏钱且耗损精力，却赢得江汉两岸过命恩情',
            delta: { fame: 7, relation: 7, health: -2, body: 2 },
            setFlags: { act2: 'rescuer' },
            recap: () => '汉口大水漫街时你舍利救人，撑木划子救出十余户受困河街乡邻。',
            outcome: (s, arc) => `浑水里漂着门板箱笼，你咬紧牙把最后一户老人背上高坡。大水退去后，整条河街提到你的名字无不竖起大拇指，${arc.cast.stall}更是把你当亲弟妹看待。`,
            fact: () => '汉口特大江汛中舍利撑船救出河街受困老幼，威望传遍沿江码头。',
            endingFact: true,
          },
          {
            id: 'salvage-cargo',
            label: '领着精壮船工帮林绍坤抢出整仓紧俏药材糙米，挣一笔厚重救险赏银',
            hint: '实打实进账一大笔现钱与存粮，东家对你另眼相看',
            economyDelta: { cash: 4.5, grain: 2.0 },
            delta: { position: 3, network: 3, body: 1 },
            setFlags: { act2: 'salvager' },
            recap: () => '江汛漫堤之际你带人抢运出高价药材与糙米，获行栈重赏、家底骤厚。',
            outcome: (s, arc) => `江水漫过腰际时，最后一箱当归川贝稳稳扛上了二楼货台。药栈老板当场拆开一封厚赏银，${arc.cast.tally}拍着你肩说往后旺季好活全给你留着。`,
            fact: () => '大水漫街之际带队抢运江汉仓栈贵重货品，赢得厚赏与商号信赖。',
          },
          {
            id: 'coordinate-both',
            label: '拉上贺三槐把人手一分为二：年轻水手救人、老脚夫筑沙袋护仓',
            hint: '统筹全局，两头都立稳了阵脚',
            delta: { mind: 5, network: 5, fame: 4 },
            economyDelta: { cash: 2.0, grain: 1.0 },
            setFlags: { act2: 'commander' },
            recap: () => '江汛危急时你冷静分工救人与护仓，让沿江码头见识了你的统筹手腕。',
            outcome: (s, arc) => `连素来嘴硬的${arc.cast.foreman}也听你调遣排起了沙袋长龙。这一仗下来，人没伤、货保住七成，汉口行会都记住你是个能扛大事的人。`,
            fact: () => '汉口水灾中冷静分工兼顾救人与护仓，展露过人统筹魄力。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 烽火封江与渡船去留',
        minAge: 30,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `武汉码头取消把头制度成立公营搬运站，昔日老领班${arc.cast.foreman}既忐忑又服老，同${arc.cast.tally}和${arc.cast.sibling}聚在茶摊上商量怎样帮大伙稳妥转入新班组、把老手艺带进新江汉码头。`;
          }
          return `炮声震动江汉关，江面轮船纷纷抢运厂矿西迁入川，码头上一票难求！${arc.cast.sibling}劝你趁手里有船行熟人弄两张西行舱位避战火；另一边江岸老街坊和${arc.cast.stall}家老母卧病走不动，留守汉口却要熬过漫长沦陷与空袭岁月。`;
        },
        options: [
          {
            id: 'escort-west',
            label: '帮厂矿押运一批精密机器乘木驳逆江护送，既挣高薪又替家人争到安全舱位',
            hint: '涉险逆江走商，换来丰厚硬通货与广阔大后方人脉',
            economyDelta: { goldOrFx: 2.0, cash: 2.5 },
            delta: { network: 5, body: 2, position: 3 },
            channels: ['correspondence', 'newspaper'],
            setFlags: { act3: 'west-convoy' },
            recap: () => '烽火封江时你接下逆江押运重任，凭胆识护送货船并攒下乱世硬通货。',
            outcome: () => '三峡险滩风急浪高，你和老船工喊着江汉号子闯过层层关卡。抵达后方结清押运酬金，不仅保了周全，也见识了半个中国的山河。',
            fact: () => '战火封江之际接下逆江押运重任，闯过险滩立下口碑与家底。',
            endingFact: true,
          },
          {
            id: 'stay-guard-wharf',
            label: '守在汉口河街照应留守老弱，靠转运民用盐粮熬过战火孤城',
            hint: '患难见真情，人情与口碑刻进半条汉正街',
            delta: { relation: 6, fame: 5, mind: 4 },
            economyDelta: { grain: 2.0 },
            setFlags: { act3: 'stayed-hankou' },
            recap: () => '战火压城时你选择留守汉口河街，靠微薄盐粮生计照应了老邻与病弱家人。',
            outcome: (s, arc) => `${arc.cast.stall}攥着你的手直抹泪：“满江都是跑难的人，肯留下来守着老街坊的才是铁骨头。”艰难年月里你们几户搭伙煮粥，竟真熬到了天明。`,
            fact: () => '烽火岁月留守汉口河街，与街坊老邻搭伙互济熬过沦陷寒冬。',
          },
          {
            id: 'clear-debts-prepare',
            label: '趁封江前夕盘清所有货栈尾账、把家中余钱全换成银元备战荒',
            hint: '冷静止损保住家计底牌，绝不给乱世留烂账',
            economyDelta: { goldOrFx: 2.5, debt: -2.0 },
            delta: { mind: 4, position: 3 },
            setFlags: { act3: 'cleared' },
            recap: () => '封江前夜你冷静结清仓栈尾账并置办银元，让全家在连年战乱中稳住底盘。',
            outcome: () => '别家还在为烂账扯皮时，你早已把欠款收拢、旧债清净。乱世里手里有实打实的硬通货，心里便少了七分慌乱。',
            fact: () => '战火前夕果断结清所有码头尾账并换置硬通货，保住家计稳健。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 铁桥飞架与江畔老号子',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1957,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `武汉长江大桥飞架南北，火车轰隆穿过曾经全靠木驳摆渡的大江。你站在江汉关钟楼下听着整点钟声，鬓染霜雪的${arc.cast.tally}和${arc.cast.stall}提着一坛老米酒走过来：“老伙计，当年咱们扛包划船淌过的江水，如今一脚油门就过去啦，今晚一定喝个痛快！”`;
          }
          return `远在他乡听闻长江天堑修起了钢铁大桥，心头百感交集。正巧一封自汉口寄出的托信送到案头——${arc.cast.sibling}与老友${arc.cast.tally}把江汉关老码头的新照夹在信里，说大伙至今还念着你当年的义气。`;
        },
        options: [
          {
            id: 'toast-river',
            label: '斟满三碗热米酒敬长江、敬故人，把半生码头义气写进家门故事',
            hint: '豪情未减，晚景通透豁达',
            delta: { mind: 6, relation: 6, fame: 5, health: 2 },
            recap: () => '长江大桥通车后你与江汉老伙计把酒听钟，半生码头风云归于从容。',
            outcome: () => '钟楼余音在江面上荡开很远，老弟兄们低低哼起旧年的抬货号子，笑着笑着眼角便湿润了——这一生没白在江汉走一遭。',
            fact: () => '晚年与江汉码头故旧临江把酒，见证大江南北通途新貌。',
            endingFact: true,
          },
          {
            id: 'fund-dock-kids',
            label: '添些盘缠帮当年苦力老弟兄的孙辈添置课本与棉衣，不让旧恩断香火',
            hint: '散财重义，江汉口碑流芳两代',
            minCash: 2.0,
            economyDelta: { cash: -2.0 },
            delta: { relation: 8, fame: 6, mind: 4 },
            recap: () => '晚年资助老码头弟兄子弟念书，把汉口人的江湖义气延续到了新一代。',
            outcome: () => '孩子们喊你一声“老伯/老姑”，背着新书包跑过大桥引道。当年淌过洪水的汗水，在这一刻化成了最明亮的回响。',
            fact: () => '晚年资助汉口老码头工友晚辈求学，将江汉义气传给后人。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 4. 汉口行栈、商号雇员与小商家（hankoucommerce）：《汉正算盘 · 九省货栈记》
  // =========================================================================
  {
    id: 'arc-fam-hankoucommerce',
    title: '汉正算盘 · 九省货栈记',
    category: 'family-saga',
    families: ['hankoucommerce'],
    summary: '九省通衢汉正街的一把乌木算盘、一杆老验货秤，考验着行栈子弟在货潮起落与人心冷暖里的定力与格局。',
    initCast: () => ({
      accountant: '徐立臣',
      inspector: '蔡伯安',
      merchant: '蒋秀英',
      sibling: '罗慧琴',
    }),
    startCondition: (state) => state.familyKey === 'hankoucommerce' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 仓栈盘亏与验货铁尺',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `霜降刚过，汉口老行栈盘点秋冬川湘山货，账房先生${arc.cast.accountant}忽然拍案说账面短了三箱头等木耳与桐油，矛头直指刚入行的你和同班学徒。验货老师傅${arc.cast.inspector}背着手站在货垛旁暗中递了个眼色，门外干货摊女东家${arc.cast.merchant}正等着提货。`,
        options: [
          {
            id: 'check-moisture',
            label: '请蔡伯安当场复秤湿重与核对水运磅单，查出是汉水受潮折耗与外栈漏记',
            hint: '真凭实据服众，行栈上下皆赞你练达',
            delta: { knowledge: 4, craft: 4, fame: 5, mind: 3 },
            setFlags: { act1: 'proved' },
            recap: () => '汉正街行栈盘亏风波中你查出潮耗与漏单真相，赢得老账房与验货师傅双重赏识。',
            outcome: (s, arc) => `${arc.cast.inspector}抚须大笑：“老夫站了一辈子仓库，就服肯俯下身验实货的后生！”${arc.cast.accountant}当场给你涨了月例，还破例让你接触往来外埠的总账。`,
            fact: () => '年少盘库风波中借复秤验货洗清亏空疑云，在汉口行栈崭露头角。',
          },
          {
            id: 'sell-damp-fast',
            label: '果断向蒋秀英低价出清受潮货底止损，当天回笼现银补齐账面窟窿',
            hint: '商界重手腕与变通，立刻赢得女东家赏识',
            economyDelta: { cash: 2.5 },
            delta: { network: 5, mind: 3, position: 2 },
            setFlags: { act1: 'liquidated' },
            recap: () => '你果断借蒋秀英门路迅速折价清出受潮货底，反手帮行栈止住了大亏。',
            outcome: (s, arc) => `${arc.cast.merchant}数完银元爽朗笑道：“汉正街最怕优柔寡断，你这手止损干脆利落，往后有急货头一个找你搭档！”`,
            fact: () => '面对货栈受潮险情迅速折价变现止损，结交干货商界强援。',
          },
          {
            id: 'keep-notes-quiet',
            label: '默默自掏腰包补足零头息事宁人，暗下把九省货路损耗表抄录成册',
            hint: '吃点小亏买回整套行内隐秘门道',
            minCash: 1.5,
            economyDelta: { cash: -1.5 },
            delta: { knowledge: 5, mind: 4 },
            setFlags: { act1: 'studied' },
            recap: () => '你忍亏息事却暗中抄全了九省山货潮耗与行价秘籍，积蓄了深厚商学底子。',
            outcome: () => '夜深灯花爆响，你合上写满批注的小账册。那点小亏不过是学费，往后整个汉正街再没人能在成色与秤头上蒙住你。',
            fact: () => '自费息事同时潜心摸透九省山货行价与验货门道。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 桐油旺市与合伙立字号',
        minAge: 21,
        maxAge: 35,
        minGapYears: 4,
        prompt: (s, arc) => `欧美外销订单涌进汉口，湘西桐油、鄂北芝麻与川茶一时洛阳纸贵！精明能干的${arc.cast.merchant}约你合资租下半间江汉路货栈单干，${arc.cast.sibling}也盼着把家里小摊升级成正经商号；但老账房${arc.cast.accountant}却皱眉提醒外商洋行翻脸极快，不可满仓加杠杆。`,
        options: [
          {
            id: 'partner-steady',
            label: '接受蒋秀英合伙但坚持“现款七成、不借高利押货”的稳妥契约',
            hint: '稳健进军实业商贸，财源与口碑双收',
            economyDelta: { cash: 4.5, toolsAndStock: 2.0 },
            delta: { fame: 4, network: 5, position: 4 },
            setFlags: { act2: 'partner-steady' },
            recap: () => '你与蒋秀英立下稳健契约合伙经营江汉货栈，避开外商押汇陷阱大赚一笔。',
            outcome: (s, arc) => `不到半年外销盘口果然震荡，几家借重利囤货的冒进商号纷纷倒灶，唯独你们现银周转游刃有余，${arc.cast.merchant}直赞你算盘打得极稳。`,
            fact: () => '与汉口同业合伙立栈并坚持低负债稳健经营，安然躲过商潮震荡。',
            endingFact: true,
          },
          {
            id: 'bet-big-oil',
            label: '押上家底抢收两船湘西头等桐油直供江汉洋行，搏一次商界大翻身',
            hint: '高风险高回报，成则一夜跃升汉口富商阶层',
            minCash: 4.0,
            economyDelta: { cash: 6.5, goldOrFx: 2.0 },
            delta: { position: 5, fame: 5, health: -2 },
            setFlags: { act2: 'big-bet' },
            recap: () => '你看准欧美桐油急缺行情果断重仓抢运两船头油，一战跃居汉正街殷实商号。',
            outcome: () => '船泊江汉关那夜行情正冲顶峰，洋行当场现汇结算。你握着沉甸甸的金条与汇票长舒一口气，连熬半个月的红眼圈终于化作笑意。',
            fact: () => '敏锐抓住汉口桐油外销窗口重仓直供，一举奠定殷实家底。',
          },
          {
            id: 'serve-old-house',
            label: '听从徐立臣忠告留守老行栈掌管总账，稳稳领双份干股与体面年薪',
            hint: '零破产风险，人情与商界信誉稳如磐石',
            economyDelta: { cash: 3.0 },
            delta: { knowledge: 3, relation: 5, fame: 4 },
            setFlags: { act2: 'chief-clerk' },
            recap: () => '你听从徐立臣忠告留守老行栈出任总账并获赠干股，稳健度过商界起落。',
            outcome: (s, arc) => `${arc.cast.accountant}笑着把红木总账钥匙交到你手里：“商海里活得最久的，从来不是嗓门最大的，而是账目最干净的。”`,
            fact: () => '出任汉口老行栈总账并获东家干股，以稳健清白立足九省通衢。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 烽烟金圆券与最后三车实货',
        minAge: 31,
        maxAge: 47,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `汉正街迎来公私合营清产核资，老账房${arc.cast.accountant}戴着老花镜逐笔核对旧存货，连同${arc.cast.merchant}问你：过去几十年积攒下的验货簿、旧字号招牌与伙计安置，该怎么体面地交接进新商社？`;
          }
          return `乱世尾声币值如雪崩，银行门前挤满抢兑金圆的市民。你们货栈还压着最后三车布匹盐茶，债主催账、伙计等米下锅，${arc.cast.inspector}劝你赶紧发给伙计抵工钱保义气，${arc.cast.merchant}则提议连夜装船运往粤港换成硬通货。`;
        },
        options: [
          {
            id: 'pay-staff-goods',
            label: '先按人头把一车盐茶米布发给老伙计结清工钱，余货稳妥换金守信誉',
            hint: '少赚些横财，却留下一世清白名声与死忠人脉',
            economyDelta: { grain: 2.0, goldOrFx: 1.5 },
            delta: { fame: 7, relation: 7, mind: 4 },
            setFlags: { act3: 'fair-boss' },
            recap: () => '金圆券狂潮中你宁亏自己也要发实货结清伙计工钱，留下“汉正第一厚道东家”美名。',
            outcome: (s, arc) => `伙计们捧着实打实的盐茶与细布泪流满面。${arc.cast.inspector}拱手叹服：“招牌会旧、钞票会废，只有不亏待伙计的名声能活一百年！”`,
            fact: () => '金圆券剧贬前夕坚持以实货足额结清伙计工钱，留下清白商誉。',
            endingFact: true,
          },
          {
            id: 'ship-south-fx',
            label: '连夜雇驳船把紧俏货底运往粤港口岸结成硬通货，为全家留足长远盘缠',
            hint: '实打实保住丰厚硬通货资产，乱世无忧',
            economyDelta: { goldOrFx: 3.5, cash: 2.0 },
            delta: { network: 4, position: 4 },
            setFlags: { act3: 'south-fx' },
            recap: () => '你在大通胀前夜果断将紧俏实货转运粤港结成硬通货，保住全家厚实家底。',
            outcome: () => '驳船赶在封航前顺利抵埠，换回的港纸与足金成了往后十年安身立命最硬的底牌。',
            fact: () => '敏锐将汉口存货转运粤港变现硬通货，在剧贬潮中保全家产。',
          },
          {
            id: 'keep-local-root',
            label: '把货栈拆分成几处街坊小铺分散避险，带罗慧琴安守汉正老街等天明',
            hint: '化整为零、稳扎稳打，家口平平安安',
            economyDelta: { grain: 2.5, toolsAndStock: 2.0 },
            delta: { mind: 4, health: 2, relation: 3 },
            setFlags: { act3: 'dispersed' },
            recap: () => '你果断将大栈化整为零分成街坊小铺避险，安稳守住了汉正街的烟火。',
            outcome: () => '大目标惹风霜，小铺面却贴着百姓柴米油盐，乱世里反而一天也没断过炊烟。',
            fact: () => '乱世中将商号化整为零守住街坊小铺，保全一家安宁。',
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 汉正新市与乌木老算盘',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1953,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'mainland') {
            return `时光荏苒，汉正街又响起南来北往小商品市场的喧闹。白发苍苍的${arc.cast.merchant}和${arc.cast.sibling}在茶馆里把一把磨得发亮的乌木老算盘推到你手边：“当年九省通衢的验货规矩和算盘心法，年轻一代正想学呢，你肯不肯点拨他们几手？”`;
          }
          return `你在他乡商界沉淀半生，案头仍摆着当年从汉口带出的那把乌木算盘。这日竟有老汉口同乡登门，带来${arc.cast.accountant}一脉后人与${arc.cast.sibling}的家书，问候你安康之余还想请教你商道处世之道。`;
        },
        options: [
          {
            id: 'mentor-new-gen',
            label: '细细讲透“货真价实、账清不欺”八字商训，把老算盘郑重交到后辈手中',
            hint: '半生商道得传人，声望与心境俱臻圆满',
            delta: { mind: 6, fame: 6, relation: 5, knowledge: 2 },
            recap: () => '晚年把半生验货心法与乌木算盘传给新商辈，汉正街老商魂得以薪火相传。',
            outcome: () => '算盘珠噼啪脆响，一如几十年前初入汉正街的那个清晨。钱财有聚有散，唯有干净利落的做人章法留在了时光里。',
            fact: () => '晚年将汉正街验货商训与老算盘传授后辈，商誉善始善终。',
            endingFact: true,
          },
          {
            id: 'donate-school',
            label: '拿出一笔养老盈余替街坊商校添置算盘账册与奖学金，回馈老街烟火',
            hint: '宽裕回馈乡梓，受十里商街敬重',
            minCash: 2.5,
            economyDelta: { cash: -2.5 },
            delta: { fame: 8, relation: 6, mind: 5 },
            recap: () => '晚年捐资添置商校账册资助寒门子弟学算学，受汉正街上下敬重。',
            outcome: () => '新印的记账练习本发到孩子们手里，墨香扑鼻。你合眼听着街市喧哗，心中一片敞亮。',
            fact: () => '晚年捐资助学培养寒门商科子弟，惠泽一方。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 5. 广东沿海水客、航运与跨境小商家（guangdongcoastal）：《前山潮信 · 港澳水客行》
  // =========================================================================
  {
    id: 'arc-fam-guangdongcoastal',
    title: '前山潮信 · 港澳水客行',
    category: 'family-saga',
    families: ['guangdongcoastal'],
    summary: '珠江口咸涩的海风里，一张船票提单、半间骑楼客栈与几代粤港澳水客的信用，连起了大时代的两岸潮起潮落。',
    initCast: () => ({
      agent: '陈启荣',
      helper: '黄绍琼',
      partner: '叶荣庆',
      sibling: '梁燕棠',
    }),
    startCondition: (state) => state.familyKey === 'guangdongcoastal' && state.age >= 14 && state.age <= 24 && state.year <= 1943,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 前山渡口扣货与客栈账单',
        minAge: 14,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `夏末台风擦过珠江口，一艘澳门开来的定期火船误点半日。船行经办${arc.cast.agent}趁乱要对延迟靠岸的托运干货加收双倍栈租，合伙水客${arc.cast.partner}急得团团转；另一头自家客栈帮工${arc.cast.helper}也因连夜迎客累病，要求明确休息日与透明工钱。`,
        options: [
          {
            id: 'settle-both-fair',
            label: '先与黄绍琼定好公平休假与客栈分成，再拿船期气象告示找陈启荣把栈租砍回原价',
            hint: '内外皆讲章法，既得人心又显商埠历练',
            delta: { mind: 4, fame: 5, relation: 5, network: 3 },
            setFlags: { act1: 'fair-captain' },
            recap: () => '前山台风误船风波中你先公道安顿客栈帮工，又据理砍回船行无理栈租。',
            outcome: (s, arc) => `${arc.cast.helper}见你爽快写明工钱休假，病一好便把客栈打理得井井有条；${arc.cast.agent}看着你手里抄来的港口风球告示，只得摆手免了加倍栈租：“小老板识规矩，往后船位给你留优先！”`,
            fact: () => '年少时在珠江口台风误船风波中公道定约并据理砍回栈租，崭露海埠才干。',
          },
          {
            id: 'direct-macau-run',
            label: '跟着叶荣庆连夜雇快艇补交正税把货抢运过海，趁海埠缺货大赚一笔差价',
            hint: '冒风浪赚快钱，手头现钞与硬通货立刻充盈',
            economyDelta: { cash: 3.0, goldOrFx: 1.0 },
            delta: { body: 2, health: -2, network: 4 },
            setFlags: { act1: 'fast-run' },
            recap: () => '你与水客叶荣庆冒着风浪抢运货批赴澳交割，挣回一笔厚实港币现钞。',
            outcome: (s, arc) => `海浪打湿半身衫裤，次日清晨赶在早市开盘前把货稳稳交到新马路字号手里。${arc.cast.partner}竖起拇指：“敢搏又守时，咱们这帮水客最认你这种搭档！”`,
            fact: () => '随水客叶荣庆冒台风余波抢运粤澳货单，挣回创业第一桶金。',
          },
          {
            id: 'study-ledger-lang',
            label: '同手足梁燕棠一起去船行跟班学英文提单与粤港汇兑，先练内功不图快钱',
            hint: '学识与洋务文书功底暴涨，为日后跨境大生意打底',
            delta: { knowledge: 5, craft: 3, mind: 3 },
            channels: ['correspondence', 'newspaper'],
            setFlags: { act1: 'scholar-port' },
            recap: () => '你与梁燕棠潜心研习港澳英文提单与汇兑规矩，为日后纵横海埠埋下伏笔。',
            outcome: () => '不过一年光景，从报关英文单到港葡汇水折算，你与手足全都烂熟于胸，连船行洋买办见了都客气三分。',
            fact: () => '潜心研习港澳英文提单与跨境汇兑文书，具备海埠洋务根基。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 省港航运热与水客合股',
        minAge: 21,
        maxAge: 35,
        minGapYears: 4,
        prompt: (s, arc) => `前山、广州与港澳之间的客货往来日渐兴旺。老水客${arc.cast.partner}拉你与船行${arc.cast.agent}三家合股买下一条定期内河客货火船的班次包舱权；${arc.cast.helper}则劝你稳扎稳打，先把岸上客栈翻修成带货仓的南北行小栈。`,
        options: [
          {
            id: 'buy-ship-share',
            label: '出资入股省港澳定期客货班船包舱，把水客散生意升级成航运联号',
            hint: '高收益且大幅拓宽港澳人脉与去路退路',
            minCash: 4.0,
            economyDelta: { cash: 3.5, goldOrFx: 2.5 },
            delta: { network: 6, fame: 5, position: 4 },
            setFlags: { act2: 'shipping' },
            recap: () => '你入股省港澳定期客货火船包舱，将散水客营生做成了海埠航运字号。',
            outcome: () => '每周两班火船鸣笛往返珠江口，不仅客货两旺，港澳码头上认得你名号的老行家更遍布十余家商号。',
            fact: () => '入股粤港澳客货班船包舱联营，在沿海航运界站稳脚跟。',
            endingFact: true,
          },
          {
            id: 'upgrade-inn',
            label: '把岸上骑楼客栈翻修扩建并增设稳妥寄货仓，旱涝保收赚实在栈租',
            hint: '房产资产厚实，安稳照应全家老小与熟客',
            economyDelta: { property: 3.0, cash: 2.0 },
            delta: { position: 5, relation: 4, craft: 2 },
            setFlags: { act2: 'innkeeper' },
            recap: () => '你扩建前山骑楼客栈兼设寄货仓，成了粤澳行商最信赖的落脚驿站。',
            outcome: (s, arc) => `${arc.cast.helper}带人把骑楼粉刷一新，楼下茶饭飘香、楼上账目分明，过海客商十有八九都认准你家招牌住店。`,
            fact: () => '扩建沿海骑楼客栈兼营寄货仓，积累稳固实业物业。',
          },
          {
            id: 'freight-agency',
            label: '凭信用做零本钱港澳侨批与正货代办，替乡亲带药带信赚清白佣金',
            hint: '零风险且攒下极高乡里口碑与海外通信网',
            economyDelta: { cash: 2.5, goldOrFx: 1.0 },
            delta: { fame: 6, relation: 5, network: 4 },
            channels: ['correspondence'],
            setFlags: { act2: 'agency' },
            recap: () => '你专做公开透明的港澳侨批与急药代办，靠一诺千金赢得两岸乡亲托付。',
            outcome: () => '每一封银信、每一瓶紧俏西药都原封交到苦主手里，绝不克扣半毫汇水，珠江口两岸提起你的字号无不竖拇指。',
            fact: () => '创办守信港澳批信代办营生，以一诺千金闻名珠江口两岸。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 珠江封港与最后两班渡轮',
        minAge: 31,
        maxAge: 47,
        minGapYears: 4,
        prompt: (s, arc) => {
          if (s.year >= 1950) {
            return `珠江口岸新旧制度交替，过去合股跑船的${arc.cast.partner}移居港澳，留守前山的${arc.cast.helper}与${arc.cast.sibling}托人带话，想和你把当年客栈与船份的余账分毫算清，留一份经得起岁月考验的清白交情。`;
          }
          return `战云与时局变幻笼罩珠江口，港币金条一日数涨，码头上挤满抢买过海船票的逃难商旅与乡亲。老船行${arc.cast.agent}悄悄给你留出四张宝贵渡轮舱位，你可以自己高价转卖大赚一笔，也可以原价让给困在码头焦急万分的乡邻与老友${arc.cast.partner}一家。`;
        },
        options: [
          {
            id: 'pass-tickets-fair',
            label: '留足自家应急份额，余下船票照原价让给老友与带老小的乡亲，护送登船',
            hint: '舍横财留大义，日后若赴港澳必有生死照应',
            economyDelta: { goldOrFx: 1.5 },
            delta: { fame: 7, relation: 7, network: 6 },
            setFlags: { act3: 'savior' },
            recap: () => '珠江口封港前夜你拒发国难财，原价让票护送老友与乡邻老小平安过海。',
            outcome: (s, arc) => `${arc.cast.partner}抱着孩子在栈桥上朝你深深一揖：“今日这张平价船票是救命恩情，他日不论你在哪一岸，我叶家永远给你留着一扇门！”`,
            fact: () => '珠江口封港前夕拒抬票价，原价让渡船票护送故旧与乡邻脱险。',
            endingFact: true,
          },
          {
            id: 'secure-gold-passage',
            label: '趁船行还在通航，把自家家产折成足金港币并妥善办理跨境通行凭证',
            hint: '实打实把全家退路与资产护得滴水不漏',
            economyDelta: { goldOrFx: 3.5, cash: 2.0 },
            delta: { position: 5, mind: 3 },
            setFlags: { act3: 'secured' },
            recap: () => '你在封港前果断结清资产置办港币足金，替全家铺好万全退路。',
            outcome: () => '风浪再大，口袋里的足金与清晰路条让一家老小稳住了神色，去留进退全由自己做主。',
            fact: () => '封港前夕果断结产换金并备妥跨境凭证，确保全家进退自如。',
          },
          {
            id: 'bring-supplies-home',
            label: '反向花港币从港澳采运一批西药米粮回前山平价接济乡里',
            hint: '耗去一笔硬通货，换来珠江口两岸最高敬意',
            minGold: 1.5,
            economyDelta: { goldOrFx: -1.5, grain: 3.0 },
            delta: { fame: 8, relation: 8, mind: 4 },
            setFlags: { act3: 'relief-run' },
            recap: () => '你冒着封港风险自港澳运回平价米粮与急药接济前山老街坊，名震乡里。',
            outcome: () => '几箱奎宁与糙米卸上石堤时，整条前山骑楼街鸦雀无声，随即爆出经久不息的喝彩。',
            fact: () => '封港危难中自港澳逆行采运急药平价米接济乡里，广受敬仰。',
            endingFact: true,
          },
        ],
      },
      {
        id: 'act4',
        title: '第四幕 · 两岸潮声与老茶居重逢',
        minAge: 46,
        maxAge: 78,
        minGapYears: 6,
        minYear: 1954,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          if (z === 'hktwmo') {
            return `数十载海风吹白了鬓角，你在港澳海畔老茶居喝着早茶，忽然听见一声熟悉粤韵——原是当年共渡风浪的${arc.cast.partner}领着儿孙寻来，桌上摆开一笼虾饺与当年那张泛黄火船合股契，说要请你做晚辈跨岸贸易的头号顾问。`;
          }
          return `潮起潮落几十年，两岸邮路与往来渐渐重开。昔日客栈老搭档${arc.cast.helper}与从港澳返乡省亲的${arc.cast.partner}约你在骑楼老茶居摆了一桌早茶，一盅两件间细数珠江口半个世纪的沧桑变幻。`;
        },
        options: [
          {
            id: 'tea-cross-straits',
            label: '举杯共饮这壶重逢普洱，替两岸后辈牵线搭桥续上昔日信用商路',
            hint: '半生沿海情谊化作两岸桥梁，晚景圆满体面',
            delta: { mind: 6, fame: 6, network: 6, relation: 6 },
            recap: () => '晚年在老茶居与粤港澳故人重逢，将半生守信商脉化作两岸晚辈的新桥梁。',
            outcome: () => '窗外汽笛清亮，客轮仍如年轻时一般穿梭珠江口。只是这一回，风浪早已化作了眼里从容的波光。',
            fact: () => '晚年重逢粤港澳旧日水客与客栈故交，为后辈续起两岸守信商脉。',
            endingFact: true,
          },
          {
            id: 'retire-to-sea-breeze',
            label: '笑言生意交给年轻人去闯，自己留一笔养老钱守着海风与茶盅安享清福',
            hint: '卸下重担颐养天年，身心安泰',
            delta: { health: 4, mind: 6, relation: 5 },
            recap: () => '晚年谢绝奔波、只留旧谊与海风伴茶，安然颐养天年。',
            outcome: () => '一盅普洱、两件点心、几张旧船票，这辈子走过那么多码头风浪，最后能安安稳稳听着潮声喝茶，便是顶好的福气。',
            fact: () => '晚年卸下商埠奔波，在老友与海风茶香中安享清福。',
            endingFact: true,
          },
        ],
      },
    ],
  },
];

export const URBAN_FAMILY_ENCOUNTERS = [
  // === shanghailabor (4 桩) ===
  {
    id: 'tw-shlabor-rickshaw-rain',
    tier: 'twist',
    badge: '沪东突发 · 暴雨车潮',
    families: ['shanghailabor'],
    minAge: 14,
    maxAge: 52,
    maxYear: 1949,
    title: '暴雨夜霞飞路翻车急客',
    prompt: '夏夜倾盆暴雨把沪东与租界交界淹得没过脚踝，一辆包月黄包车钢圈卡在电车轨缝里，淋成落汤鸡的洋行老先生急着赶去十六铺夜班船，出双倍车资求你帮忙抬车接力送他一程。',
    options: [
      {
        id: 'help-relay',
        label: '冒雨帮车夫把车抬出轨缝再合力跑完最后三里，稳稳把老先生送上栈桥',
        hint: '淋透损些体力，却赚回丰厚赏钱与商界善缘',
        economyDelta: { cash: 2.2 },
        delta: { body: 1, health: -1, fame: 3, network: 3 },
        outcome: '老先生临登船塞给你两块亮闪闪的银元，还留下商号名片说日后若寻正经杂役或学徒差事可去报他名字。',
      },
      {
        id: 'fix-wheel-only',
        label: '只帮着把钢圈撬直、递把借来的油纸伞，不冒大雨硬扛免得染寒病',
        hint: '量力而行，结份善缘又护住身子骨',
        economyDelta: { cash: 0.8 },
        delta: { craft: 2, relation: 3, mind: 1 },
        outcome: '你三两下撬顺钢圈，车夫连声道谢塞来几角谢礼，你也趁雨小前安稳回了亭子间。',
      },
    ],
  },
  {
    id: 'tw-shlabor-alley-fire',
    tier: 'twist',
    badge: '沪东突发 · 弄堂走水',
    families: ['shanghailabor'],
    minAge: 12,
    maxAge: 62,
    title: '石库门灶披间半夜煤油炉走水',
    prompt: '冬夜三更，隔壁灶披间打翻煤油炉窜起半人高火苗，木楼梯烤得噼啪作响，整条弄堂霎时喊声震天！',
    options: [
      {
        id: 'fight-fire-lead',
        label: '抄起浸湿的旧棉被扑上去压火，喊着大伙排成人链端水把火苗摁死在灶间',
        hint: '冒烟呛咳却保住整排老房，成为弄堂公认热心人',
        delta: { health: -1, body: 2, fame: 5, relation: 6 },
        outcome: '幸亏扑救及时，火势没窜上二楼木梁。天亮时整条弄堂凑钱买了两斤桂圆红枣塞到你屋里压惊。',
        fact: '冬夜石库门走水时临危扑救，护住整条弄堂屋舍安全。',
      },
      {
        id: 'evacuate-elders',
        label: '先挨门拍醒孤寡老人与孩子把人带到弄堂空地，护好各家细软账本',
        hint: '冷静避险护人命，不让一家受惊掉队',
        delta: { mind: 4, relation: 5, position: 2 },
        outcome: '救火水龙赶到时全弄堂老小一个未伤，街坊都夸你临危不乱。',
      },
    ],
  },
  {
    id: 'kn-shlabor-zhao-yindi',
    tier: 'knock',
    badge: '故人叩门 · 赵银娣',
    families: ['shanghailabor'],
    preferredContactIds: ['f05_zhao_yindi'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 48,
    title: '赵银娣悄悄送来的厂区招工条',
    prompt: (s, ctx) => `傍晚弄堂刚亮灯，相熟姐妹${ctx.contact?.label || '赵银娣'}提着两块刚蒸热的定胜糕敲开你门，压低嗓门说附近一家老棉纺厂正缺个熟手仓库点货员，薪水稳、不熬夜班，但须提前垫一点制服押金请人担保。`,
    options: [
      {
        id: 'take-tip-thank',
        label: '郑重道谢并塞回一份礼金酬谢，顺着条子把厂区门路走实',
        hint: '厚道往来，几年后会有意想不到的同厂互助回响',
        minCash: 1.5,
        economyDelta: { cash: -1.5 },
        delta: { network: 4, position: 3, relation: 4 },
        contactRelationDelta: 12,
        delayedPayoff: {
          delayYears: 4,
          title: '赵银娣牵线分来的平价厂布与工友帮衬',
          text: '当年你厚道酬谢的赵银娣升作了车间小组长，逢换季特意托人匀来一批紧俏棉布与可靠活计，实打实替你家省下一笔大开销。',
          economyDelta: { cash: 3.2, toolsAndStock: 1.5 },
          delta: { relation: 4, network: 3 },
          fact: '早年与弄堂姐妹赵银娣互通帮衬，数年后得其紧俏物资与门路回报。',
        },
        outcome: '赵银娣笑着收下一点心意，拍胸脯说往后厂里有啥好消息头一个通知你。',
      },
      {
        id: 'chat-only',
        label: '泡碗热茶留她叙旧，坦言眼下另有打算，把这名额让给更缺活的邻家',
        hint: '不花现钱，仍赚下一份厚道口碑',
        delta: { relation: 4, fame: 2, mind: 2 },
        contactRelationDelta: 8,
        outcome: '赵银娣赞你心善不占便宜，两人就着定胜糕聊了半宿弄堂新鲜事。',
      },
    ],
  },
  {
    id: 'mir-shlabor-night-mechanic',
    tier: 'miracle',
    badge: '奇遇 · 沪东巧手缘',
    families: ['shanghailabor'],
    minAge: 18,
    maxAge: 58,
    maxYear: 1949,
    title: '弄堂旧货摊淘出绝版外文机械图册',
    prompt: '周末闲逛虹口旧货地摊，你在一堆废旧报纸底翻出一本洋行倒闭流出的德国机械与电机精装图册，摊主不识洋文只当废纸按斤卖！旁边正巧路过一位苦寻某台进口织机零件图谱的老工程师，眼睛一下亮了。',
    options: [
      {
        id: 'study-and-share',
        label: '花几角买下后先照着临摹一套要点，再把原图借给老工程师解燃眉之急',
        hint: '既得真传技术又收获厂矿高人厚礼提携',
        economyDelta: { cash: 4.0 },
        delta: { craft: 7, knowledge: 5, network: 5, fame: 4 },
        outcome: '老工程师凭这套图册修好了停产半月的进口织机，不仅奉上丰厚酬金，还收你做半个关门弟子，带你看遍了大厂车间核心手艺。',
        fact: '偶在旧货摊慧眼识得绝版机械图册并助老工程师修机，自此技艺与人脉大进。',
        endingFact: true,
      },
      {
        id: 'sell-to-factory',
        label: '爽快以公道实价转让给急用它的华商工厂，换一笔实在安家现钱',
        hint: '现钞丰厚，直接改善全家温饱',
        economyDelta: { cash: 6.5 },
        delta: { position: 3, mind: 2 },
        outcome: '厂长喜出望外当场点出六块多现钞，连声夸你有眼力，一家老小这个冬天再不用愁米面煤球。',
        fact: '旧货摊淘得稀缺进口机器图册转售华商工厂，换得厚实家计资金。',
        endingFact: true,
      },
    ],
  },

  // === tianjinclerks (4 桩) ===
  {
    id: 'tw-tianjin-haihe-flood',
    tier: 'twist',
    badge: '津门突发 · 海河夏汛',
    families: ['tianjinclerks'],
    minAge: 14,
    maxAge: 55,
    maxYear: 1949,
    title: '暴雨倒灌南市低洼里院',
    prompt: '盛夏连降暴雨，海河水位倒灌进南市街道，里院门槛眼看就要进水，屋里还堆着客户送改的绸缎衣料和商号重要账册！',
    options: [
      {
        id: 'save-client-goods',
        label: '先用油布把客户衣物与账册裹严架上高柜，再和街坊合力拿木盆往外淘水',
        hint: '守住津门商街信用，客户口口相传',
        delta: { fame: 5, craft: 2, health: -1, relation: 4 },
        economyDelta: { cash: 1.5 },
        outcome: '水退后每一件绸衣与账簿干爽如新，几家老主顾感动得特意多付了手工赏钱。',
      },
      {
        id: 'build-brick-dam',
        label: '领着全院把煤渣和破砖砌在院门口挡住泥水，齐心护住整座里院',
        hint: '合群巧干，邻里情分愈发深厚',
        delta: { body: 2, network: 3, relation: 5, mind: 2 },
        outcome: '一道齐膝高的砖泥坎愣是挡住了大半雨水，里院几户人家围着煤炉喝姜汤齐夸你机灵。',
      },
    ],
  },
  {
    id: 'tw-tianjin-stamp-audit',
    tier: 'twist',
    badge: '津门突发 · 票据查核',
    families: ['tianjinclerks'],
    minAge: 16,
    maxAge: 56,
    maxYear: 1949,
    title: '洋行柜面突击查验印税贴花',
    prompt: '税务稽查与银号核账人突然登门抽查近半年的票据印花，同行几家铺面手忙脚乱差点吃罚单，你桌上也正堆着厚厚一摞未归档的单据。',
    options: [
      {
        id: 'overnight-sort',
        label: '泡一壶浓茶连夜把每张发票日期与贴花核对归档，顺手替隔壁老铺也理清错漏',
        hint: '熬些精神却一举赢得商街“铁算盘”口碑',
        delta: { knowledge: 3, fame: 5, network: 4, health: -1 },
        economyDelta: { cash: 1.8 },
        outcome: '次日稽查翻完你那本整齐如印书的凭据册赞不绝口，隔壁老掌柜为表谢意硬塞来一笔润笔费。',
      },
      {
        id: 'guard-own-clean',
        label: '严守分寸先把自家经手单据核查无误，早早熄灯休息养足精神',
        hint: '稳健不出错，身心无损',
        delta: { mind: 3, position: 2 },
        outcome: '次日查账安稳过关，丝毫未受牵连。',
      },
    ],
  },
  {
    id: 'kn-tianjin-hao-shichang',
    tier: 'knock',
    badge: '故人叩门 · 郝世昌',
    families: ['tianjinclerks'],
    preferredContactIds: ['f08_hao_shichang'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 55,
    title: '老邮员郝世昌带来的绝密招考讲义',
    prompt: (s, ctx) => `冬夜飘着细雪，邮局老职员${ctx.contact?.label || '郝世昌'}揣着一卷油纸包好的手抄英文地名与邮务算学讲义敲开你门，说下季有场公私文书加试，他特意抄全了历年考题送来给你备考。`,
    options: [
      {
        id: 'copy-and-treat',
        label: '留老先生吃一顿热腾腾的炸酱面，连夜抄全讲义并替他整理邮局旧档案报恩',
        hint: '学识猛进且结下忘年交，日后必有提携回响',
        minCash: 1.0,
        economyDelta: { cash: -1.0 },
        delta: { knowledge: 5, mind: 3, relation: 4 },
        contactRelationDelta: 12,
        delayedPayoff: {
          delayYears: 4,
          title: '郝世昌荣退前举荐的津门文书肥缺',
          text: '老邮员郝世昌退休前念着你勤勉厚道，郑重把你举荐给海河报馆与航运公所兼做英文函电校对，添了一笔细水长流的体面副业收入。',
          economyDelta: { cash: 3.8 },
          delta: { fame: 4, network: 4 },
          fact: '因敬重老邮员郝世昌苦学邮务讲义，数年后获其举荐兼任津门函电校对。',
        },
        outcome: '郝世昌吃得额头冒汗，临走拍着你肩说：“这碗手擀面比大饭店还香，讲义你放心看，不懂随时来柜台问我！”',
      },
      {
        id: 'thank-borrow',
        label: '恭敬借阅三天抄录要点后完壁归赵，省下盘缠留作冬炭钱',
        hint: '零花费仍得宝贵学识',
        delta: { knowledge: 3, mind: 2 },
        contactRelationDelta: 6,
        outcome: '你字迹工整地抄完要点准时奉还，郝世昌连夸你守信稳重。',
      },
    ],
  },
  {
    id: 'mir-tianjin-rare-ledger',
    tier: 'miracle',
    badge: '奇遇 · 估衣街遗珍',
    families: ['tianjinclerks'],
    minAge: 18,
    maxAge: 62,
    title: '劝业场旧书摊拾得清末海河实业老画册与孤本邮票',
    prompt: '你在天津旧书肆淘算学书时，竟从一本破损的清末洋务年鉴夹页里抖出几枚品相完好的大龙实寄旧邮封与海河码头铜版图！懂行的藏家出高价求购，市立图书馆老馆员也盼着能留存影印。',
    options: [
      {
        id: 'copy-then-sell',
        label: '先无偿让图书馆拍照存档留给后人，再将原封公道转让给正派藏家',
        hint: '名利兼收，既留史料又换回厚实置业本钱',
        economyDelta: { cash: 6.0, goldOrFx: 1.5 },
        delta: { fame: 7, knowledge: 4, mind: 4 },
        outcome: '报馆副刊专门登了一段佳话，藏家佩服你君子风度爽快结清厚金，这笔意外之财让你家腰杆硬了十年。',
        fact: '在天津旧书肆偶得清末罕见邮封，先捐馆影印再公道转让，名利兼得。',
        endingFact: true,
      },
      {
        id: 'keep-treasure',
        label: '郑重装裱珍藏于自家书箱，留作南市许家传家雅物',
        hint: '留下一桩传家底气与极高文人清望',
        economyDelta: { goldOrFx: 3.0 },
        delta: { mind: 6, fame: 6, position: 3 },
        outcome: '每逢故交来访展卷细赏，无不叹服你家虽居里院却藏有津门一段活历史。',
        fact: '偶得清末海河旧邮封珍藏传家，成津门一段文化佳话。',
        endingFact: true,
      },
    ],
  },

  // === hankouport (4 桩) ===
  {
    id: 'tw-hkport-yangtze-surge',
    tier: 'twist',
    badge: '江汉突发 · 险滩断缆',
    families: ['hankouport'],
    minAge: 14,
    maxAge: 52,
    maxYear: 1949,
    title: '江汉关栈桥驳船夜半断缆',
    prompt: '深夜狂风掀浪，一艘满载川盐的木驳船首缆崩断，眼看就要横撞上相邻客轮！码头上灯火混乱，船老大嘶哑着嗓子喊人抛副缆抢拉。',
    options: [
      {
        id: 'grab-hawser',
        label: '抄起浸湿麻绳冲上栈桥柱桩，联合五六名老水手死死绞住副缆化险为夷',
        hint: '掌心磨出血泡，换回丰厚谢银与整个码头敬重',
        economyDelta: { cash: 2.4 },
        delta: { body: 2, health: -1, fame: 5, relation: 4 },
        outcome: '木驳堪堪停在离客轮船壳不到三尺处！盐船老板惊魂未定，当场捧出几块现大洋向你深深鞠躬。',
        fact: '深夜抢拉断缆川盐驳船免去撞船惨祸，声震江汉码头。',
      },
      {
        id: 'warn-ferry',
        label: '飞奔去栈桥另一头敲响铜锣喊醒客轮船员撑开竹篙，冷静指挥避险',
        hint: '以智化险不伤筋骨，同样立下大功',
        delta: { mind: 4, network: 4, fame: 3 },
        economyDelta: { cash: 1.0 },
        outcome: '客轮水手及时撑篙错开船头，两船平安无事，领班连夸你反应比老船工还快。',
      },
    ],
  },
  {
    id: 'tw-hkport-cargo-shortage',
    tier: 'twist',
    badge: '江汉突发 · 货号风波',
    families: ['hankouport'],
    minAge: 16,
    maxAge: 54,
    title: '九省货轮卸错两件药材大箱',
    prompt: '天蒙蒙亮卸完夜班轮船，发往上海的两大箱紧俏川贝错堆进了去长沙的货垛，再过半个钟头内河汽船就要拔锚启航！',
    options: [
      {
        id: 'chase-boat',
        label: '背上货单飞奔三道栈桥截停长沙班船，连扛带搬把两箱药材换回原位',
        hint: '救回商行大损失，货主重赏且力保你的工位',
        economyDelta: { cash: 2.5 },
        delta: { body: 1, fame: 4, network: 4, position: 2 },
        outcome: '汽笛拉响前一刻错货顺利调换，药行掌柜抹着冷汗直叹若非你眼尖脚快，整笔生意就得赔个底朝天。',
      },
      {
        id: 'wire-station',
        label: '立刻找林绍坤记清船号发急电通知下一站码头扣转，沉着按规矩善后',
        hint: '省力稳妥，显出理货章法',
        delta: { knowledge: 3, mind: 3, network: 2 },
        outcome: '岳阳码头次日准时截回药箱，虽耽搁两天却分毫不损，账房夸你遇事不慌。',
      },
    ],
  },
  {
    id: 'kn-hkport-wei-yuying',
    tier: 'knock',
    badge: '故人叩门 · 魏玉英',
    families: ['hankouport'],
    preferredContactIds: ['f11_wei_yuying'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 52,
    title: '河街摊主魏玉英求助搬货防雨',
    prompt: (s, ctx) => `午后乌云压江，邻摊${ctx.contact?.label || '魏玉英'}气喘吁吁跑来敲门：她母亲突发急风寒躺在后屋，河街摊子上刚进的两袋芝麻面粉眼看要被暴雨浇透，实在分身乏术求你搭把手。`,
    options: [
      {
        id: 'help-all-out',
        label: '二话不说扛起麻袋帮她抢运进干屋，还垫钱去抓了一副驱寒汤药',
        hint: '雪中送炭，几年后必有厚重情义回报',
        minCash: 1.0,
        economyDelta: { cash: -1.0 },
        delta: { relation: 6, fame: 3, mind: 2 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 4,
          title: '魏玉英扩开茶馆后留出的干股分红',
          text: '当年你暴雨中帮着护货请医的魏玉英把河街摊做成了沿江茶食馆，一直记着这份救命恩，逢年底结算特意送来一笔厚实干股分红与两坛好米酒。',
          economyDelta: { cash: 3.6, grain: 1.0 },
          delta: { relation: 5, network: 4 },
          fact: '暴雨中倾力帮扶邻摊魏玉英护货抓药，数年后获其重礼回馈。',
        },
        outcome: '魏玉英看着完好无损的面粉和热气腾腾的药罐，哽咽着说这份情一辈子不敢忘。',
      },
      {
        id: 'move-flour-only',
        label: '麻利帮她把面粉搬进干燥屋檐并盖严油布，力所能及搭把手',
        hint: '不花现钱，邻里情分依旧暖心',
        delta: { body: 1, relation: 4 },
        contactRelationDelta: 9,
        outcome: '赶在豆大雨点砸下前抢完两袋面，魏玉英连声道谢，硬塞给你一包刚出锅的芝麻酥。',
      },
    ],
  },
  {
    id: 'mir-hkport-salvaged-crate',
    tier: 'miracle',
    badge: '奇遇 · 汉水义缘',
    families: ['hankouport'],
    minAge: 18,
    maxAge: 58,
    title: '江滩拾获无主精密测绘箱完璧归还大工程局',
    prompt: '秋水落槽时，你在汉水鹅卵石滩淤泥里发现一只沉甸甸的铜扣防水木箱，擦净一看竟是修筑大江水文与铁桥急用的全套进口测绘仪器，箱内还留着汉口工程局总工程师的铜牌与悬赏急启！',
    options: [
      {
        id: 'return-instrument',
        label: '原封不动擦净泥水亲送工程局，拒领虚名只收公道酬谢与一份技工荐书',
        hint: '高尚品行换来厚酬与跨入现代工程界的黄金门路',
        economyDelta: { cash: 5.5 },
        delta: { fame: 8, network: 6, position: 5, knowledge: 3 },
        outcome: '总工程师激动得紧紧握住你沾满江泥的手：“这箱仪器失而复得，等于救了全江水文测绘半年工期！”不仅当场奉上厚酬，还写信荐你进入江汉工程局修配班。',
        fact: '在汉水江滩拾获珍贵进口测绘仪完璧归还工程局，获厚酬与名师举荐。',
        endingFact: true,
      },
      {
        id: 'take-cash-reward',
        label: '依告示原物奉还并坦然领下全额悬赏现钞，替全家彻底清掉旧债',
        hint: '现金丰厚，家计瞬间翻身',
        economyDelta: { cash: 7.5, debt: -2.0 },
        delta: { fame: 5, position: 4 },
        outcome: '你揣着沉甸甸的赏银走出工程局，当晚就还清了河街陈账，一家老小头一回吃上了满桌荤腥的团圆饭。',
        fact: '拾获江防测绘箱完璧归还获丰厚赏银，一举清偿家债改善生计。',
        endingFact: true,
      },
    ],
  },

  // === hankoucommerce (4 桩) ===
  {
    id: 'tw-hkcom-tungoil-rush',
    tier: 'twist',
    badge: '汉正突发 · 行情急涨',
    families: ['hankoucommerce'],
    minAge: 15,
    maxAge: 55,
    maxYear: 1949,
    title: '川船晚点引发汉正街药茶骤涨',
    prompt: '上游三峡枯水导致十余艘川货木船耽搁半月，汉正街花椒、川芎与砖茶一日涨价三成，老主顾们围在柜台前催着要货，你仓里正巧压着一批上月低价收的陈货。',
    options: [
      {
        id: 'sell-fair-regulars',
        label: '只微调一成保本优先供足十年老主顾，绝不趁枯水坐地起价',
        hint: '少赚暴利，却赢下汉正街金字招牌与长久客源',
        economyDelta: { cash: 2.2 },
        delta: { fame: 6, network: 5, relation: 4 },
        outcome: '老主顾们拿到平价货无不感念，半月后川船通航行价回落，全街铺面独你家门庭若市。',
      },
      {
        id: 'sell-peak-cash',
        label: '顺应市价高点全数出清，趁机把回笼现银换成两根压箱小黄鱼',
        hint: '商机难逢，实打实厚实硬通货家底',
        economyDelta: { cash: 2.0, goldOrFx: 2.0 },
        delta: { position: 3, mind: 2 },
        outcome: '高抛之后不到十日川船抵埠价格回落，账房算清盈利忍不住连赞你眼光毒辣。',
      },
    ],
  },
  {
    id: 'tw-hkcom-counterfeit-note',
    tier: 'twist',
    badge: '汉正突发 · 假票试探',
    families: ['hankoucommerce'],
    minAge: 16,
    maxAge: 56,
    maxYear: 1949,
    title: '外埠生客夹带两张伪造钱庄庄票',
    prompt: '傍晚收市前，一名操外省口音的生客急匆匆来提十匹细布，递上的钱庄庄票纸质发软、骑缝印微微错位，账房伙计差点就盖章放货了！',
    options: [
      {
        id: 'spot-and-hold',
        label: '不动声色递茶稳住来客，暗差学徒去江汉路钱庄核印拆穿骗局',
        hint: '护住商号大笔货款，在同业中威望陡增',
        delta: { mind: 4, knowledge: 3, fame: 5, position: 3 },
        economyDelta: { cash: 1.5 },
        outcome: '骗子见你眼神如电早已察觉，借口如厕溜之大吉。十匹细布分毫未损，东家欣慰地赏了你一份红封。',
      },
      {
        id: 'refuse-cash-only',
        label: '客气言明生客一律现银现结、不收隔夜庄票，干净利落把风险拒之门外',
        hint: '不树仇敌又滴水不漏',
        delta: { mind: 3, network: 2 },
        outcome: '生客讪讪收起假票转身离去，既没闹乱铺面又免了一场大亏。',
      },
    ],
  },
  {
    id: 'kn-hkcom-jiang-xiuying',
    tier: 'knock',
    badge: '故人叩门 · 蒋秀英',
    families: ['hankoucommerce'],
    preferredContactIds: ['f12_jiang_xiuying'],
    requirePreferredContact: true,
    minAge: 17,
    maxAge: 52,
    maxYear: 1949,
    title: '干货女东家蒋秀英急借过桥周转',
    prompt: (s, ctx) => `年关前夕，素来爽利的干货摊东家${ctx.contact?.label || '蒋秀英'}皱着眉登门：她从鄂西定了一批顶好香菇木耳刚靠江汉码头，下家货款却晚结三日，急缺 2.5 现钞先付船脚提货，否则整批货就要被别人截胡。`,
    options: [
      {
        id: 'lend-bridge',
        label: '念在汉正街同业交情，爽快借出 2.5 现钞助她提货，只写平息字据',
        hint: '雪中送炭，几年后必有丰厚商路回报',
        minCash: 2.5,
        economyDelta: { cash: -2.5 },
        delta: { relation: 5, network: 5, fame: 4 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 3,
          title: '蒋秀英连本带利奉还并引荐鄂西一手山货源',
          text: '蒋秀英如期清还借款，更把鄂西一手香菇药材源头商号介绍给了你，让你的进货本钱直降两成，净赚一笔丰厚利润。',
          economyDelta: { cash: 5.5 },
          delta: { network: 5, fame: 3 },
          fact: '年关急借周转金助汉正街同行蒋秀英提货，日后得其一手货源重报。',
        },
        outcome: '蒋秀英揣着现钞直奔码头，临出门撂下一句：“这笔过桥情我记在心尖上，往后好货咱们有福同享！”',
      },
      {
        id: 'co-guarantee',
        label: '手头紧不便掏现钱，但愿亲自出面去码头货栈替她签字担保缓付三日船脚',
        hint: '以信用相助不花现钞，同样加深情谊',
        delta: { fame: 3, network: 3, relation: 3 },
        contactRelationDelta: 9,
        outcome: '船老大认你汉正街的信用，痛快放了货，蒋秀英事后提来两斤头茬香菇登门致谢。',
      },
    ],
  },
  {
    id: 'mir-hkcom-tea-merchant-trust',
    tier: 'miracle',
    badge: '奇遇 · 汉口茶帮托付',
    families: ['hankoucommerce'],
    minAge: 20,
    maxAge: 60,
    title: '老茶商临退隐托付百年茶号老字号客簿',
    prompt: '一位纵横俄汉茶路半辈子的山西老茶商年迈准备告老还乡，膝下子嗣无意经商。他暗中观察你在汉正街待客公道、验货不掺假整整三年，这日竟请你去茶楼雅座，愿将一本记录着九省三十余家老字号主顾的秘传客簿与一批陈年砖茶托付给你接续！',
    options: [
      {
        id: 'inherit-tea-book',
        label: '恭敬奉茶拜谢，承诺绝不砸了老前辈“童叟无欺”的百年茶誉',
        hint: '人脉声望大跃升，直接获得珍贵商贸资产与客源',
        economyDelta: { cash: 4.5, toolsAndStock: 3.5 },
        delta: { network: 8, fame: 8, knowledge: 4, position: 5 },
        outcome: '老茶商抚须含笑离去。凭着这本沉甸甸的老客簿，九省商路从此对你敞开大门，一年间家业蒸蒸日上。',
        fact: '凭公道清白口碑获退隐老茶商托付百年客簿与陈茶，商路大开。',
        endingFact: true,
      },
      {
        id: 'buy-fairly',
        label: '坚持按市价付清陈茶实钱再受领客簿，干干净净接过这份商界厚谊',
        hint: '现钱换更大清望与长期实惠',
        minCash: 2.0,
        economyDelta: { cash: -2.0, goldOrFx: 3.0, toolsAndStock: 3.0 },
        delta: { fame: 9, mind: 5, network: 6 },
        outcome: '老茶商愈发感叹自己没看错人，临登船还额外把几张汉口老码头优先仓位契也一并过户给了你。',
        fact: '公道折价承接老茶商百年客簿与仓契，成为汉正街一段美谈。',
        endingFact: true,
      },
    ],
  },

  // === guangdongcoastal (4 桩) ===
  {
    id: 'tw-gdcoast-typhoon-ferry',
    tier: 'twist',
    badge: '海埠突发 · 风球抢渡',
    families: ['guangdongcoastal'],
    minAge: 14,
    maxAge: 52,
    maxYear: 1949,
    title: '八号风球高挂前的珠江口险渡',
    prompt: '港台风球刚升起，海面已泛起白头浪。渡口上滞留着一船急着赶回澳门探病的老乡与两担容易变质的鲜海货，船家犹豫要不要冒风开这最后一班渡。',
    options: [
      {
        id: 'shelter-inn-fair',
        label: '劝住大伙切莫拿命赌风浪，敞开骑楼客栈低价煮热姜粥收留滞留客商过夜',
        hint: '保人平安又攒下极佳海埠口碑与客源',
        economyDelta: { cash: 1.6 },
        delta: { fame: 5, relation: 6, mind: 3 },
        outcome: '半夜果然狂风卷走两只强行出海的小舢板。次日风停，满院客商个个念你救命劝留之恩，成了多年回头客。',
        fact: '台风挂球前力劝渡客留宿避险，以热粥口碑赢得珠江口商旅信赖。',
      },
      {
        id: 'salt-seafood-save',
        label: '连夜帮渔贩把鲜海货抢腌成咸鱼干货免得臭烂，分得三成干货工钱',
        hint: '变通巧手救货又赚实惠',
        economyDelta: { cash: 1.4, grain: 1.0 },
        delta: { craft: 3, network: 3 },
        outcome: '风暴过后咸鱼干货反在澳门卖出了好价钱，渔贩直夸你脑子活络。',
      },
    ],
  },
  {
    id: 'tw-gdcoast-customs-manifest',
    tier: 'twist',
    badge: '海埠突发 · 关单稽核',
    families: ['guangdongcoastal'],
    minAge: 16,
    maxAge: 56,
    title: '拱北口岸报关单据斤两不符',
    prompt: '过关验货时，新来的关员把一批药材毛重错看成净重，扬言要按违章扣货重罚，一旁水客急得语无伦次，越解释关员脸色越沉。',
    options: [
      {
        id: 'calm-bilingual-check',
        label: '不卑不亢亮出中英文对照装箱单与原箱皮重，当场过秤算清分毫',
        hint: '靠专业与沉稳化解扣货大险',
        delta: { knowledge: 3, mind: 4, fame: 4, network: 3 },
        economyDelta: { cash: 1.5 },
        outcome: '关员核完皮重无话可说，盖章放行。同船几位客商佩服得五体投地，纷纷把往后的报关单子委托给你经办。',
      },
      {
        id: 'pay-small-duty',
        label: '爽快补交几角皮重税差免误船期，先把紧俏货物准时送进澳门早市',
        hint: '算清时间账，不因小失大',
        economyDelta: { cash: 0.8 },
        delta: { mind: 3, position: 2 },
        outcome: '货物赶上头班火船准时抵埠，省下的违约金远超那点零星税差。',
      },
    ],
  },
  {
    id: 'kn-gdcoast-ye-rongqing',
    tier: 'knock',
    badge: '故人叩门 · 叶荣庆',
    families: ['guangdongcoastal'],
    preferredContactIds: ['f14_ye_rongqing'],
    requirePreferredContact: true,
    minAge: 16,
    maxAge: 52,
    title: '水客老搭档叶荣庆深夜托寄急药',
    prompt: (s, ctx) => `细雨打湿骑楼台阶，老水客${ctx.contact?.label || '叶荣庆'}浑身湿透赶来叩门：他从香港带回一盒替乡下肺病老母买的紧俏盘尼西林，自己却突然发寒热走不动路，恳请你连夜跑一趟或托可靠快艇把救命药按时送到前山乡下。`,
    options: [
      {
        id: 'deliver-medicine',
        label: '二话不说披上雨衣亲跑一趟把药稳稳交到叶母手里，还留老搭档在客栈抓药歇息',
        hint: '过命水客情义，数年后必有港澳大商机回报',
        delta: { body: 1, health: -1, relation: 6, fame: 4 },
        contactRelationDelta: 15,
        delayedPayoff: {
          delayYears: 4,
          title: '叶荣庆从港澳寄来的高利合批洋货份额',
          text: '当年你冒雨替他送救命药的叶荣庆在澳门内港做成了南北行管事，特意给你留出一笔稳赚不赔的港澳急需日用品配额，实打实分回厚利。',
          economyDelta: { cash: 3.5, goldOrFx: 2.0 },
          delta: { network: 5, relation: 4 },
          fact: '冒雨替水客叶荣庆送救命西药，日后获其港澳商路厚利相报。',
        },
        outcome: '叶母喝上退烧药化险为夷，叶荣庆退烧后紧紧握住你的手：“珠江口这么大，以后我叶某人的船舱永远有你一半！”',
      },
      {
        id: 'hire-trusted-runner',
        label: '花点脚钱雇最可靠的脚夫连夜专送，自己留在客栈熬姜汤照看叶荣庆',
        hint: '花小钱两全其美，不伤自身健康',
        minCash: 1.0,
        economyDelta: { cash: -1.0 },
        delta: { mind: 3, relation: 5 },
        contactRelationDelta: 10,
        outcome: '药盒准时送达，叶荣庆次日也退了烧，感叹你做事既周全又讲究。',
      },
    ],
  },
  {
    id: 'mir-gdcoast-macau-route',
    tier: 'miracle',
    badge: '奇遇 · 港澳商埠贵人',
    families: ['guangdongcoastal'],
    minAge: 19,
    maxAge: 60,
    title: '澳门船王赏识信用特许省港客货代理权',
    prompt: '一位常年往返省港澳的大船东因账房贪墨急需重整前山与内港代办点。他微服住进你家骑楼客栈三日，亲眼见你核账丝毫不差、对穷苦渡客同样客气有礼，临离店亮明身份，愿将整条前山—澳门客货代理招牌交你主持！',
    options: [
      {
        id: 'accept-agency',
        label: '爽快接下代理权，立誓账目月清、童叟无欺，借大航线做强自家基业',
        hint: '声望、人脉与硬通货收益全面飞跃',
        economyDelta: { cash: 5.0, goldOrFx: 2.5 },
        delta: { fame: 8, network: 8, position: 6 },
        outcome: '次月新铜牌挂上前山骑楼，往来客商蜂拥而至，你家的字号从此响彻珠江口两岸。',
        fact: '因客栈诚信待客获港澳船东微服赏识，受托主持省港澳客货代理。',
        endingFact: true,
      },
      {
        id: 'negotiate-partner-share',
        label: '提议带上老水客叶荣庆与客栈帮工共占干股，把代理点办成众人齐心的联号',
        hint: '聚人心立百年商帮根基，人情与声望拉满',
        economyDelta: { cash: 3.5, goldOrFx: 2.0 },
        delta: { relation: 9, fame: 8, network: 6, mind: 4 },
        outcome: '船东哈哈大笑：“懂得散财聚人的掌柜才能做得长久！”联号开张后上下齐心，风吹雨打十年不倒。',
        fact: '获港澳船东赏识后邀旧友帮工共享代理干股，铸就沿海诚信联号。',
        endingFact: true,
      },
    ],
  },
];

// 5 家都会/商埠家庭 30 名核心熟人的角色润色与跨年代 lifeBeats（纯数据，自动烘焙进 base-content.json）
export const URBAN_CONTACT_UPDATES = {
  shanghailabor: {
    f05_li_qingyuan: {
      role: '拉包月黄包车兼扛短途货的父亲',
      born: 1882,
      lifeBeats: [
        { minYear: 1924, text: '靠着二十年摸熟的租界捷径攒下几名稳当包月老主顾，雨雪天也绝不误点。', quote: '“两条腿跑得踏实，一家老小嘴里就不缺米。”' },
        { minYear: 1934, text: '腰腿旧伤复发慢慢退下长途车，改在沪东弄堂口替人修补车胎看车摊。', roleUpdate: '弄堂口修车老父亲', quote: '“车拉不动了，手还能打气补胎，绝不闲吃干饭。”' },
        { minYear: 1946, text: '熬过孤岛岁月，晚年爱坐在石库门竹椅上听无线电评弹、看儿孙奔前程。', quote: '“咱们苦了一辈子，盼的就是你们坐进亮堂屋里头。”' },
      ],
    },
    f05_wu_abao: {
      role: '浆洗缝补撑起半边天的母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1925, text: '替洋行太太浆洗熨烫衣裳从不烫坏一粒纽扣，靠巧手每月多贴补两斗好米。', quote: '“手里勤快些，灶膛里就总有热饭菜等你回家。”' },
        { minYear: 1938, text: '孤岛米贵时把每一把青菜帮子都腌得喷香下饭，硬是撑着一家没饿瘦。', quote: '“世道再紧，锅里得有热汤，人心里才不发慌。”' },
        { minYear: 1954, text: '搬进干净工人新村后成了弄堂里最爱照看邻家娃的热心老奶奶。', quote: '“如今拧开龙头就有自来水，从前拎井水的苦总算熬出头喽！”' },
      ],
    },
    f05_li_xiaoman: {
      role: '屋檐下一起长大的年幼手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1927, text: '白天在五金店做学徒、夜里蹭夜校练珠算，字写得比弄堂里谁都周正。', quote: '“多认两个字，往后绝不再让账房拿咱们当糊涂蛋！”' },
        { minYear: 1937, text: '考进沪东电车厂机修班成了正式技术工人，每月按时寄钱贴补家里。', roleUpdate: '沪东电车厂机修技工（自家手足）', quote: '“哥姐，往后家里的煤球米面也有我一半！”', relationDelta: 4 },
        { minYear: 1956, text: '成了国营机械厂里的老班长，分到了两间朝南的工人新村砖房。', roleUpdate: '国营机械厂老班长（自家手足）', quote: '“得空常来新村吃顿红烧肉，咱们兄妹好好喝一杯。”' },
      ],
    },
    f05_gu_sanniang: {
      role: '精明泼辣的石库门二房东',
      born: 1884,
      lifeBeats: [
        { minYear: 1926, text: '嘴上催租分毫不让，背地里却悄悄借过炭盆给坐月子的穷房客。', quote: '“账归账、情归情，房租差一毛我也要找你要！”' },
        { minYear: 1941, text: '孤岛封锁时期自己积蓄也被涨价掏空，脾气软了不少，靠和房客搭伙买煤度日。', quote: '“闹到这份上，大房东二房东全是一条绳上的蚂蚱。”' },
        { minYear: 1955, text: '房租改归房管所统一经办后成了街道热心居委老阿姨，管起弄堂卫生依然嗓门洪亮。', roleUpdate: '石库门街道居委老阿姨', quote: '“如今不催租了，可谁要是乱倒煤灰我还得管！”' },
      ],
    },
    f05_cao_fuchang: {
      role: '沪东车行经办人兼修车师傅',
      born: 1889,
      lifeBeats: [
        { minYear: 1928, text: '把老式木轮车全换成充气胶轮车，生意在沪东数一数二。', quote: '“肯花本钱换好车，脚夫跑得快我才收得稳车份。”' },
        { minYear: 1940, text: '战时汽油断档，改行专做三轮客车修配，撑过了最难的孤岛五年。', roleUpdate: '沪东三轮车修配铺老板', quote: '“只要上海滩还有人出门，车轮子就停不了。”' },
        { minYear: 1957, text: '带着全套修车工具并入区交通修配合作社，成了受人尊敬的老技师。', roleUpdate: '交通修配合作社老师傅', quote: '“老家伙干了一辈子车行，能安安稳稳领退休金也知足了。”' },
      ],
    },
    f05_zhao_yindi: {
      role: '弄堂口相熟的同龄姐妹',
      born: 1910,
      lifeBeats: [
        { minYear: 1926, text: '进沪东纱厂做细纱挡车女工，凭手快心细三年便不用再看工头脸色。', roleUpdate: '沪东纱厂细纱熟手（弄堂旧友）', quote: '“姑娘家靠自己双手挣工钱，买块花布都挺直腰杆！”' },
        { minYear: 1938, text: '带着一帮女工在沦陷岁月里互相帮带孩子、凑份子买平价米。', quote: '“越是难熬的年景，姐妹们越得抱成一团。”', relationDelta: 3 },
        { minYear: 1955, text: '评上国营棉纺厂先进班组长，戴着红花上过厂区黑板报。', roleUpdate: '国营棉纺厂先进班组长', quote: '“咱俩小时候挤在一个灶披间写字，哪想到今天能有这光景！”' },
        { minYear: 1974, text: '退休后常在弄堂口织毛衣带外孙，逢年过节必拎着年糕来看你。', quote: '“老姐妹老朋友，活着能常串门就是福气。”' },
      ],
    },
  },

  tianjinclerks: {
    f08_xu_wenshun: {
      role: '南市商号文书父亲，讲究字据清白',
      born: 1882,
      lifeBeats: [
        { minYear: 1925, text: '练得一手俊秀馆阁小楷，替南市三家商号誊抄年结总账从无涂改。', quote: '“落笔签字千斤重，宁慢三分不错一毫。”' },
        { minYear: 1938, text: '战乱商号裁员后在里院支起代写书信与家谱的小案桌贴补家用。', roleUpdate: '南市里院代书老先生（父亲）', quote: '“手里一支毛笔，世道再乱也饿不死读书人。”' },
        { minYear: 1951, text: '晚年眼花不再伏案，每日提着鸟笼逛海河堤岸、看孙辈念书识字。', quote: '“字据守了一辈子，清清白白最安心。”' },
      ],
    },
    f08_cui_xiuyun: {
      role: '手艺精湛的里院裁缝母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1926, text: '不仅会做中式棉袍，还偷偷琢磨出改良旗袍与西式马甲剪裁，主顾踏破门槛。', quote: '“衣裳穿在人身上见体面，一针一线半点马虎不得。”' },
        { minYear: 1940, text: '战时布贵，她把旧大衣翻面改裁成合身冬袄的绝活救活了满院街坊的冬天。', quote: '“穷有穷的体面，旧料子改好了照样暖和齐整。”' },
        { minYear: 1954, text: '把用了三十年的剪刀和铜尺传给晚辈，闲来替街道居委缝红袖章。', quote: '“手艺传下去了，这辈子没白熬灯。”' },
      ],
    },
    f08_xu_jingan: {
      role: '勤勉好学、常备考文书与邮务的手足',
      born: 1912,
      lifeBeats: [
        { minYear: 1928, text: '考入津门商业补习夜校，白天帮衬缝补、夜里背诵英文邮电代码。', quote: '“趁年轻多考两张凭据，将来进退都有路！”' },
        { minYear: 1937, text: '经公开招考进入平津邮电汇兑处任职，站稳津门中层文职。', roleUpdate: '邮电汇兑文员（自家手足）', quote: '“家里再也不用单靠老父一份微薄薪俸硬撑了。”', relationDelta: 4 },
        { minYear: 1958, text: '调任北方大埠邮电总局会计科资深科员，逢年必寄津门麻花与家书。', roleUpdate: '邮电局资深会计（自家手足）', quote: '“老里院的情分不管走多远都不敢忘。”' },
      ],
    },
    f08_feng_qingzhang: {
      role: '南市商号老账房主管',
      born: 1880,
      lifeBeats: [
        { minYear: 1927, text: '凭滴水不漏的复式记账替商号躲过一桩银号倒账风波，在法租界商界声名鹊起。', quote: '“银根越紧，账目越要像镜子一样照得见人影。”' },
        { minYear: 1942, text: '不愿给敌伪商社做假账，干脆托病辞职闭门在家教几个诚实学徒珠算。', roleUpdate: '闭门授徒的老账房先生', quote: '“宁可吃窝头，也不替昧良心的买卖盖私章。”' },
        { minYear: 1955, text: '被返聘为公私合营百货公司清产核资顾问，一生清白得善终。', quote: '“一辈子拨烂三把算盘，没亏过一文公私账。”' },
      ],
    },
    f08_liu_guizhi: {
      role: '手艺独立、抚养幼女的同院裁缝女工',
      born: 1898,
      lifeBeats: [
        { minYear: 1927, text: '硬靠一台二手脚踏缝纫机供女儿念完小学，从不欠邻里半分情债。', quote: '“女人手里有门真手艺，照样能撑起一个家门。”' },
        { minYear: 1939, text: '海河大水时抢出缝纫机头，灾后在避难所替大伙改衣换粮度过荒年。', quote: '“人在手艺在，大水冲不垮咱们。”', relationDelta: 3 },
        { minYear: 1956, text: '率领南市十几名家庭妇女组建服装生产合作社，成了远近闻名的刘大姐。', roleUpdate: '南市服装合作社主任', quote: '“当年独守油灯熬夜赶活，如今带着几十个姐妹一起挣工钱！”' },
      ],
    },
    f08_hao_shichang: {
      role: '天津邮局窗口老职员',
      born: 1886,
      lifeBeats: [
        { minYear: 1928, text: '在天津东站邮务分局经手过数万封挂号家书，熟记华北大小城镇邮路。', quote: '“一封家书抵万金，咱手里慢一天，收信人就多悬一天心。”' },
        { minYear: 1944, text: '乱世邮路阻隔时总想方设法替战乱亲人转寄夹带口信，救过无数断联家庭。', quote: '“只要还有一班火车通着，这邮戳就绝不轻言退件。”' },
        { minYear: 1955, text: '戴着一枚老邮局纪念章光荣退休，闲时常去南市茶馆评点新邮票。', roleUpdate: '退休津门老邮员', quote: '“送了一辈子别人的团圆信，晚年能喝杯清茶再好不过。”' },
      ],
    },
  },

  hankouport: {
    f11_zhou_fashui: {
      role: '江汉码头老船工与装卸班父亲',
      born: 1882,
      lifeBeats: [
        { minYear: 1925, text: '熟知长江枯水汛期每一处暗礁栈桥，带徒弟从不藏私。', quote: '“江水欺生不欺熟，脚下踩实了才扛得起百斤重担。”' },
        { minYear: 1936, text: '常年淌水落了风湿腿疾，退下跳板改在河街码头替货船看守缆绳。', roleUpdate: '江汉码头看缆老父亲', quote: '“扛不动麻袋就替弟兄看着船缆，照样吃江汉这碗饭。”' },
        { minYear: 1950, text: '听说码头彻底废除把头抽头规矩，老汉坐在江堤上笑着抹了一把老泪。', quote: '“盼了一辈子，终于盼到凭力气拿全薪的日子！”' },
      ],
    },
    f11_he_chunmei: {
      role: '操持河街热饭摊与缝补的母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1926, text: '一锅热腾腾的排骨莲藕汤和油条成了汉口码头夜班工友最恋的暖胃去处。', quote: '“江风硬，让干活人喝口热汤才对得起这身汗。”' },
        { minYear: 1939, text: '空袭频仍的岁月里仍挑着煤炉在防空洞口煮热稀饭，救济过不少逃难客。', quote: '“兵荒马乱里，能匀半勺热粥也是积德。”' },
        { minYear: 1954, text: '安享晚年不再熬夜守灶，每天早起去菜场挑最嫩的洪山菜薹等儿女回来吃饭。', quote: '“一家人平平安安围一桌，比啥都金贵。”' },
      ],
    },
    f11_zhou_guizhi: {
      role: '好学货号记账、志在跳出苦力的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1928, text: '跟着仓栈文书认全了九省药材货号，白天帮忙卖茶食、夜里练珠算。', quote: '“咱不光要认得码头路，还要认得账本上的每一笔数！”' },
        { minYear: 1938, text: '随迁建单位考入轮船公司票务房，成了一家头一个吃上文职薪俸的人。', roleUpdate: '江轮公司票务文员（自家手足）', quote: '“往后家里看病买粮，我也能顶上半边天！”', relationDelta: 4 },
        { minYear: 1958, text: '调入武汉港务局统计科担任老干事，住进了江边新修的职工宿舍。', roleUpdate: '武汉港务局资深干事（自家手足）', quote: '“从前站在栈桥下仰头看大船，如今全港吞吐数都在我笔下。”' },
      ],
    },
    f11_he_sanhuai: {
      role: '重规矩又护班组的汉口码头领班',
      born: 1887,
      lifeBeats: [
        { minYear: 1927, text: '在江汉关几座码头排班十余年，嘴硬心热，遇上外帮欺负本地脚夫必出头顶回去。', quote: '“码头的规矩是靠拳头和信用挣出来的，绝不能乱！”' },
        { minYear: 1938, text: '大撤退时组织百余名老脚夫连夜抢装军民急需物资，三天三夜没合眼。', quote: '“国难当头，咱们码头汉子少收半文脚钱也得把货送出去！”' },
        { minYear: 1953, text: '码头民主改革后主动上交旧班规，凭老经验留任港务搬运队安全指导员。', roleUpdate: '港务搬运队安全老指导', quote: '“旧规矩该翻篇，可装船配平不翻船的老手艺还得教给后生。”' },
      ],
    },
    f11_wei_yuying: {
      role: '自立精干的河街茶食摊女东家',
      born: 1906,
      lifeBeats: [
        { minYear: 1927, text: '凭一锅香酥面窝与桂花糊米酒在河街闯出名堂，一边奉养病母一边攒下私房本钱。', quote: '“靠手艺摆摊一分钱一分货，绝不看人脸色过活。”' },
        { minYear: 1937, text: '盘下河街一间砖木小门面开起“玉英早点馆”，成了沿江工友聚脚的暖窝。', roleUpdate: '汉口河街早点馆女东家', quote: '“刮风下雨总算不用掀油布遮摊子喽！”', relationDelta: 4 },
        { minYear: 1956, text: '并入国营江汉饮食服务社出任面点老师傅，带出二十多个手艺利索的年轻姑娘。', roleUpdate: '江汉饮食社面点老师傅', quote: '“老街早点的香味儿，咱一定传下去！”' },
      ],
    },
    f11_lin_shaokun: {
      role: '细心公道的江边仓栈理货文书',
      born: 1892,
      lifeBeats: [
        { minYear: 1926, text: '凭一手极快的心算与验货眼力在江边大仓站稳脚跟，货主从不担心少件错箱。', quote: '“货单多对一遍，脚夫和东家都能少吃一场冤枉官司。”' },
        { minYear: 1941, text: '乱世仓栈几度易主，各家东家却都点名留用这位清白老理货。', quote: '“不贪公家一根线，去哪家货栈腰杆都是直的。”' },
        { minYear: 1957, text: '进武汉商业储运站编成《长江百货储运损耗手册》，成为业内珍贵教材。', roleUpdate: '商业储运站资深理货师', quote: '“一辈子同货箱打交道，写下这点经验算给后人省点弯路。”' },
      ],
    },
  },

  hankoucommerce: {
    f12_luo_qisheng: {
      role: '汉口行栈里跑单核账的父亲',
      born: 1882,
      lifeBeats: [
        { minYear: 1926, text: '跑遍汉正街与江汉路三十余家商号，凭一张铁嘴和准时结账撑起全家衣食。', quote: '“做买卖讲究回头客，一锤子买卖在汉口活不过三个月。”' },
        { minYear: 1939, text: '战乱行栈歇业后，转帮几家留守小药铺做兼职清账先生维持家用。', roleUpdate: '兼职清账老先生（父亲）', quote: '“大栈散了，小铺还得记账，咱照样能挣口体面饭。”' },
        { minYear: 1953, text: '晚年爱在汉口老茶馆下象棋，逢人便夸自家子女比自己当年更有出息。', quote: '“算盘珠拨了一辈子，最划得来的账就是一家平安。”' },
      ],
    },
    f12_feng_yuee: {
      role: '精明持家的街口干货小摊母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1925, text: '把香菇木耳分出三六九等明码标价，童叟无欺，街坊主妇都认准她的秤。', quote: '“秤杆平、人心稳，细水长流才攒得下家底。”' },
        { minYear: 1943, text: '通胀最凶时坚持以货易货换米面，硬是替家里保住了干货底仓。', quote: '“纸票子靠不住，柜里那几袋好货才是真金白银。”' },
        { minYear: 1956, text: '安享清福不再守摊，每日煲汤炖肉把全家的胃口照料得妥妥帖帖。', quote: '“往后享你们的福，我也歇歇这双站酸的腿。”' },
      ],
    },
    f12_luo_huiqin: {
      role: '精于珠算与商信文书的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1929, text: '练得一手快如飞梭的盲打算盘，替汉正街几家姐妹铺面核账颇有名气。', quote: '“谁说姑娘家进不了大账房？咱拿真本事说话！”' },
        { minYear: 1940, text: '考入大后方商业银行做复核会计，凭严谨细致赢得上下敬重。', roleUpdate: '商业银行会计（自家手足）', quote: '“不管世道多乱，把账算清就抓住了自己的命脉。”', relationDelta: 4 },
        { minYear: 1960, text: '出任地方供销合作总社资深财务科长，晚年还替社区义务教财会课。', roleUpdate: '供销总社财务科长（自家手足）', quote: '“咱们罗家的好算盘，一辈子都没生锈！”' },
      ],
    },
    f12_xu_lichen: {
      role: '汉口老行栈资深账房先生',
      born: 1879,
      lifeBeats: [
        { minYear: 1927, text: '执掌汉口百年大栈总账二十年，账册密不透风，连洋行审计都服气。', quote: '“商界浮华皆如过眼云烟，唯独年底盈亏表最说真话。”' },
        { minYear: 1941, text: '战乱中冒死抢出老行栈历年债券与伙计存折，保住几十家血汗积蓄。', quote: '“东家可以逃，账房手里的凭据绝不能烧成灰。”', relationDelta: 4 },
        { minYear: 1954, text: '受邀指导新商业会计建账，晚年常写信嘱你切莫忘稳健二字。', roleUpdate: '退隐老商业会计顾问', quote: '“老夫教过的徒弟里，你最沉得住气。”' },
      ],
    },
    f12_cai_boan: {
      role: '江边仓栈验货老把式',
      born: 1883,
      lifeBeats: [
        { minYear: 1926, text: '抓一把茶叶闻一闻、捻一粒芝麻看一看便知产地成色，人称“汉正铁眼”。', quote: '“假货能骗一时，骗不过老夫这双摸了三十年山货的手。”' },
        { minYear: 1942, text: '世道艰险山货掺假横行，他坚持宁缺毋滥，保住了一批老字号的清誉。', quote: '“乱世更不能掺砂子，毁了招牌往后吃什么？”' },
        { minYear: 1956, text: '在土产收购站当起老质检顾问，收了好几位肯吃苦的年轻徒弟。', roleUpdate: '土产收购站老质检员', quote: '“老祖宗传下的验货功夫，可算没断在我手里。”' },
      ],
    },
    f12_jiang_xiuying: {
      role: '精明爽利的干货商号女东家',
      born: 1904,
      lifeBeats: [
        { minYear: 1928, text: '从半张街口竹摊起步，靠现钱快结把干货生意做成汉正街响当当的门面。', roleUpdate: '汉正街蒋记干货号女东家', quote: '“生意场上不问男女，只问你货好不好、信誉硬不硬！”' },
        { minYear: 1939, text: '战时亲自带船往返湘鄂采办紧俏干货，几度闯过关卡竟全须全尾归来。', quote: '“越是怕风浪越挣不到安身钱，看准路子就得敢走！”', relationDelta: 4 },
        { minYear: 1956, text: '合营后任副食品商店经理，八十年代初又热心帮晚辈重拾个体山货经销。', roleUpdate: '资深商号经理（故交）', quote: '“汉正街的灯火重亮了，老伙计咱们又能看一回热闹！”' },
      ],
    },
  },

  guangdongcoastal: {
    f14_liang_haisheng: {
      role: '按船期奔波粤澳的水客父亲',
      born: 1882,
      lifeBeats: [
        { minYear: 1925, text: '熟记珠江口每一班火船潮汐与客商名录，跑单二十年从未丢失过一封托件。', quote: '“水客两字全靠信用撑着，丢一回件就再别想上船。”' },
        { minYear: 1938, text: '战事阻断航线后退居岸上帮着打理客栈采买，把大半海上门路悉数传给了你。', roleUpdate: '退居岸上照料客栈的父亲', quote: '“往后珠江口的风浪，轮到你们年轻人去闯了。”' },
        { minYear: 1952, text: '晚年每天傍晚搬条藤椅坐骑楼下听收音机粤曲，静望远处海面帆影。', quote: '“一辈子漂在水上，最后能守着老伴喝杯功夫茶便圆满了。”' },
      ],
    },
    f14_cai_yulian: {
      role: '掌管港口骑楼客栈的能干母亲',
      born: 1885,
      lifeBeats: [
        { minYear: 1926, text: '一锅老火靓汤配干净凉席，让前山渡口的过路客商总把你家客栈当半个家。', quote: '“出门在外谁都想睡口安稳觉、喝口热汤，待客厚道财路自来。”' },
        { minYear: 1941, text: '米贵柴紧的年景里仍把账本打理得一清二楚，保住整栋骑楼未被典押。', quote: '“只要屋檐还在，咱家就还有东山再起的本钱。”' },
        { minYear: 1955, text: '退下柜台后常教孙辈煲广式老火汤，笑声爽朗依旧。', quote: '“孩子们不管走去省港还是海外，别忘回家喝碗汤。”' },
      ],
    },
    f14_liang_yantang: {
      role: '专攻外语、票据与航运文书的自家手足',
      born: 1913,
      lifeBeats: [
        { minYear: 1929, text: '在粤澳两地补习英文与葡文商函，练就一手极漂亮的票据洋文。', quote: '“多懂一门海埠语言，谈买卖就多三分底气！”' },
        { minYear: 1939, text: '获聘进香港与澳门联营航运公司任报关文书，寄回的港币稳住了全家底气。', roleUpdate: '港澳航运报关文书（自家手足）', quote: '“海那头风浪大却机会多，咱家两头照应着走！”', relationDelta: 4 },
        { minYear: 1962, text: '晋升维港海运贸易行资深经理，几十年坚持逢节必寄家书与急需药品。', roleUpdate: '港澳海运贸易行经理（自家手足）', quote: '“不管隔着多少海里，咱骨子里还是前山出来的兄妹。”' },
      ],
    },
    f14_chen_qirong: {
      role: '粤澳定期船行老经办人',
      born: 1886,
      lifeBeats: [
        { minYear: 1927, text: '掌管前山与澳门内港客货配舱十余年，规矩严明但对守信老客一向讲情面。', quote: '“潮水不等人，货单清楚、守时登船的客我陈某人永远留舱位。”' },
        { minYear: 1942, text: '战乱停航期苦守船行旧册与客商押金，战后复航头一个按原数退还货主。', quote: '“乱世最验人品，押金一分不动，复航那天客户全自己找回来。”' },
        { minYear: 1956, text: '告老定居澳门老街，闲时爱在茶居给后辈讲民国珠江口火船轶事。', roleUpdate: '退隐老船行经办人', quote: '“一辈子看惯了大船离岸靠岸，人情冷暖都在这潮水里了。”' },
      ],
    },
    f14_huang_shaoqiong: {
      role: '勤勉守则的港口客栈老帮工',
      born: 1903,
      lifeBeats: [
        { minYear: 1926, text: '手脚利落且账目清白，把客栈二十间客房与采购杂务打理得一尘不染。', quote: '“工钱明算、休假讲清，我做事自然尽心尽力。”' },
        { minYear: 1938, text: '攒下多年工钱在街尾盘起一间自家广式糖水小铺，仍与你家常来常往。', roleUpdate: '前山老街糖水铺东家', quote: '“多亏当年在客栈攒下本钱和口碑，如今我也算自立门户喽！”', relationDelta: 4 },
        { minYear: 1958, text: '糖水铺并入国营茶室后当起老甜品师傅，逢你路过必免费端上一碗热莲子羹。', roleUpdate: '茶室资深甜品师傅', quote: '“旧东家变老街坊，这碗糖水永远给你多放两勺桂圆！”' },
      ],
    },
    f14_ye_rongqing: {
      role: '重诺守时的粤澳水客老搭档',
      born: 1907,
      lifeBeats: [
        { minYear: 1928, text: '往返前山、澳门与香港百余趟，熟悉每一条合法货路与海埠紧俏行市。', quote: '“水客求财不求险，正货明税、按期交割才能跑一辈子。”' },
        { minYear: 1941, text: '战时改跑紧俏西药与侨批急件，凭着一副热心肠救过两岸不少孤寡人家。', quote: '“有些货挣的是银钱，有些药挣的是心安。”', relationDelta: 4 },
        { minYear: 1955, text: '在澳门内港盘下一间稳当南北干货行，晚年最盼两岸重开直航与老友叙旧。', roleUpdate: '澳门内港南北行东家', quote: '“风浪过尽，还是当年一道踩湿码头的老搭档最亲切！”' },
      ],
    },
  },
};
