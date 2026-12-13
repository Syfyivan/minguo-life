// 六大 4 幕连续羁绊剧情线剧本库（共 24 幕深度分支，前幕抉择直接改变后幕人物命运、对白与结局）
// 严守民国至近现代写实叙事美学：零第四面墙说明书腔、零免责公文词、每幕皆有具体场景、人物对话与情感张力。

function pickRegionalFriend(state) {
  const fk = state.familyKey || '';
  const male = state.identity?.gender === '男';
  if (/shanghai/.test(fk)) return male ? { name: '陆阿铭', tag: '弄堂旧友' } : { name: '陆阿青', tag: '夜校姐妹' };
  if (/jiangnan/.test(fk)) return male ? { name: '沈阿砚', tag: '同窗旧友' } : { name: '沈秋棠', tag: '手帕交' };
  if (/guangdong/.test(fk)) return male ? { name: '梁阿明', tag: '同乡发小' } : { name: '梁佩兰', tag: '同乡旧友' };
  if (/southwest|sichuan/.test(fk)) return male ? { name: '唐阿川', tag: '江岸发小' } : { name: '唐玉蓉', tag: '厂区挚友' };
  if (/hankou/.test(fk)) return male ? { name: '程二水', tag: '码头兄弟' } : { name: '程秀英', tag: '河街旧友' };
  if (/northeast|tianjin|northchina/.test(fk)) return male ? { name: '赵二柱', tag: '同屯发小' } : { name: '赵巧云', tag: '邻院旧友' };
  if (/guanzhong|xian/.test(fk)) return male ? { name: '马守根', tag: '关中发小' } : { name: '马秀梅', tag: '旧巷挚友' };
  return male ? { name: '陈阿福', tag: '同乡发小' } : { name: '陈秀莲', tag: '旧邻姐妹' };
}

function pickLover(state) {
  const existing = state.lived?.relationship?.spouse;
  if (existing && existing.status !== 'dead' && ['married', 'partnered-separate-homes'].includes(state.lived?.relationship?.status)) {
    return { name: existing.name, role: existing.occupation || '你的伴侣', isSpouse: true };
  }
  const male = state.identity?.gender === '男';
  const fk = state.familyKey || '';
  if (/shanghai|tianjin|hankoucommerce/.test(fk)) {
    return male
      ? { name: '林婉秋', role: '报馆排字女工', isSpouse: false }
      : { name: '周景行', role: '钱庄小账房', isSpouse: false };
  }
  if (/jiangnanshen|sichuan|xian/.test(fk)) {
    return male
      ? { name: '苏清韵', role: '书局女校对', isSpouse: false }
      : { name: '许文清', role: '中学国文教员', isSpouse: false };
  }
  if (/guangdong/.test(fk)) {
    return male
      ? { name: '何阿莲', role: '茶楼女账房', isSpouse: false }
      : { name: '郑启帆', role: '船行小伙计', isSpouse: false };
  }
  return male
    ? { name: '叶青梅', role: '街口成衣铺裁缝', isSpouse: false }
    : { name: '宋长青', role: '木作铺年轻匠人', isSpouse: false };
}

function post49Branch(state) {
  const ch = state.post1949Choice || 'mainland';
  if (ch === 'mainland') return 'mainland';
  if (['hong-kong', 'taiwan', 'macau'].includes(ch)) return 'hktwmo';
  return 'overseas';
}

export const STORY_ARCS_PACK = [
  // =========================================================================
  // 剧目一：《旧巷故人 · 半生分途》（4 幕，跨越青年至晚年）
  // =========================================================================
  {
    id: 'arc-childhood-oath',
    title: '旧巷故人 · 半生分途',
    category: 'personal',
    summary: '年少时同吃一碗阳春面的发小，在乱世里与你走上截然不同的险路。',
    initCast: (state) => {
      const f = pickRegionalFriend(state);
      return { friendName: f.name, friendTag: f.tag };
    },
    startCondition: (state) => state.age >= 15 && state.age <= 24 && state.year <= 1945,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 巷口急难',
        minAge: 15,
        maxAge: 25,
        minGapYears: 0,
        prompt: (s, arc) => {
          const place = s.post1949?.place || s.identity.place;
          const fn = arc.cast.friendName;
          return `暮色刚落，${place}巷口灯笼还没点亮，自小与你一道长大的${arc.cast.friendTag}${fn}忽然浑身是泥地撞进门来。${fn}喘着粗气说替人担保的一笔急账翻了船，放债的恶棍已经堵到家门口，若今晚凑不出两块银钱打点，明早便要被押去抵工。${fn}攥着你的袖口，眼眶通红却强忍着没掉泪。`;
        },
        options: [
          {
            id: 'bail-out',
            label: '翻出压箱底的零钱凑给对方，连夜陪着去把字据赎回来',
            hint: '耗去一笔现钱，但结下过命的交情',
            minCash: 2,
            economyDelta: { cash: -2 },
            delta: { relation: 5, fame: 2, mind: 1 },
            setFlags: { bond: 'deep', act1: 'bail-out' },
            recap: (s, arc) => `年少时你倾囊替${arc.cast.friendName}赎回急债字据，两人结下过命交情。`,
            outcome: (s, arc) => `你咬牙凑出 2 份现钞，连夜陪${arc.cast.friendName}把那张按着红指印的借据当面撕成碎纸。走出当铺暗巷时，${arc.cast.friendName}郑重对你拱手：“这笔情我记一辈子，往后但凡用得着我，刀山火海不推辞。”`,
            fact: (s, arc) => `年轻时倾囊替旧友${arc.cast.friendName}赎清急债，结下生死之交。`,
          },
          {
            id: 'teach-way',
            label: '帮对方找街坊老掌柜说情展期，拉着他一起学门正经手艺还账',
            hint: '不白给银钱，用人脉与正路拉对方一把',
            delta: { network: 2, mind: 3, relation: 3 },
            setFlags: { bond: 'mentor', act1: 'teach-way' },
            recap: (s, arc) => `你没白给银钱，而是替${arc.cast.friendName}说情展期，带对方走上正经谋生路。`,
            outcome: (s, arc) => `你拉着${arc.cast.friendName}去求了铺里老掌柜作保，把债拆成半年分期。${arc.cast.friendName}起初嫌你太过较真，可三个月后头一回靠自己挣出工钱还清头期，特意买了两包桂花糕塞在你门缝里。`,
            fact: (s, arc) => `替旧友${arc.cast.friendName}说情展期并引其走上正路谋生。`,
          },
          {
            id: 'draw-line',
            label: '狠下心拒绝垫钱，直言各家过各家的难关，劝对方自己扛下',
            hint: '保住自家微薄家底，但昔日情分自此生出一道裂痕',
            delta: { mind: 2, position: 1, relation: -2 },
            setFlags: { bond: 'estranged', act1: 'draw-line' },
            recap: (s, arc) => `面对${arc.cast.friendName}的急难，你守住自家底钱没有出手，两人情分从此冷了下去。`,
            outcome: (s, arc) => `${arc.cast.friendName}盯着你沉默了足足半盏茶工夫，嘴角挤出一声苦笑：“倒是我糊涂，忘了如今人人自顾不暇。”话落转身扎进夜雨里，此后整整几年没再登过你家门槛。`,
            fact: (s, arc) => `年少旧友${arc.cast.friendName}遇债求助时守住家计底线，两人自此渐行渐远。`,
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 雾夜分途',
        minAge: 23,
        maxAge: 38,
        minGapYears: 4,
        prompt: (s, arc) => {
          const fn = arc.cast.friendName;
          const prev = arc.flags.bond === 'deep'
            ? `多年不见，${fn}提着两瓶陈年花雕敲开你的院门，身上换了件挺括呢子大衣，眉眼间却多了一层风霜与戒备。酒过三巡，${fn}压低声音说自己如今跟着外埠商帮跑偏门紧俏货，利润厚得吓人，却也随时可能被关卡查扣——他念着你当年替他赎债的恩情，诚心邀你搭伙分一成暗股。`
            : arc.flags.bond === 'mentor'
              ? `秋雨连绵的傍晚，${fn}打着油纸伞在路口等你。自从当年听你劝稳下心性，${fn}在码头行栈越做越熟，如今却因不肯帮掌柜克扣脚夫工钱闹翻了脸，打算带几个弟兄去外埠闯一闯。临走前，${fn}问你愿不愿借一笔小本钱入伙，或是替他照看留在本地的老母。`
              : `数年后你在茶馆拐角意外撞见${fn}。对方如今已是走南闯北的跑单帮老手，袖口别着铜怀表，眼神比当年凉了许多。寒暄两句后，${fn}半开玩笑半试探地递来一张紧俏货单：“当年你不肯借我两块现钱，如今这笔稳赚不赔的顺水买卖，你敢不敢接？”`;
          return prev;
        },
        options: [
          {
            id: 'partner-risk',
            label: '拍板拿出一笔现钱搭伙，赌这一回时运与旧情',
            hint: '先垫出 3 现钞，未来回报或风波全系于此人',
            minCash: 3,
            economyDelta: { cash: -3 },
            delta: { network: 4, mind: 1, relation: 3 },
            setFlags: { act2: 'partnered' },
            recap: (s, arc) => `雾夜重逢，你押上本钱与${arc.cast.friendName}搭伙共闯一程。`,
            outcome: (s, arc) => `${arc.cast.friendName}接过你递去的钱袋，指节微微发紧：“行，账目我都写明在折子里。倘若成了，咱们一起买几亩好地；倘若折了，我绝不连累你家门。”`,
          },
          {
            id: 'help-quietly',
            label: '不沾高风险买卖，但答应替对方照看家眷、留一盏歇脚的灯',
            hint: '守住自己清白营生，也留住这份人情余温',
            delta: { relation: 4, fame: 2, mind: 2 },
            setFlags: { act2: 'haven' },
            recap: (s, arc) => `你谢绝了险财，但承诺替${arc.cast.friendName}守住后方家眷与一盏歇脚灯。`,
            outcome: (s, arc) => `${arc.cast.friendName}长叹一声，眼中冷硬反而化开几分：“还是你心里有杆秤。外头风高浪急，家里有你照应，我走得踏实。”`,
          },
          {
            id: 'argue-part',
            label: '当面劝阻无果，话不投机拍案而散，彻底划清往来',
            hint: '免受日后牵连，但旧日情义几近断绝',
            delta: { mind: 2, position: 2, relation: -3 },
            setFlags: { act2: 'split', bond: 'estranged' },
            recap: (s, arc) => `两人在险路与安稳之间激烈争执，拍案而散。`,
            outcome: (s, arc) => `两碗凉透的粗茶摆在桌上谁也没再动。${arc.cast.friendName}起身扣好衣襟，丢下一句“道不同不相为谋”，推开木门消失在浓雾里。`,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 烽火托孤',
        minAge: 28,
        maxAge: 52,
        minGapYears: 5,
        prompt: (s, arc) => {
          const fn = arc.cast.friendName;
          const isPostWar = s.year >= 1946;
          const timeScene = isPostWar
            ? `时局动荡、码头宵禁的深夜`
            : `警报刚歇、满街焦烟味未散的深夜`;
          const intro = arc.flags.act2 === 'partnered'
            ? `${timeScene}，后门忽然响起三短一长的急促叩门声。你拉开门栓，${fn}肩头渗着血渍扑进屋里，反手塞给你一只沉甸甸的油布包——里头竟是当年搭伙攒下的两根小黄鱼、一叠汇票，还有一封写给乡下老母的绝笔信。“码头盘查太紧，我走不脱了，这包东西连同我老娘，只能托付给你！”`
            : arc.flags.act2 === 'split'
              ? `${timeScene}，多年不曾往来的${fn}竟蓬头垢面地倒在你家后院墙根下。对方脸色惨白，哑着嗓子说自己遭人出卖、盘缠被抢了个精光，只想借你柴房躲过今夜搜查，天亮前便自寻生路——“我知道当年伤了你的心，除了这扇门，满城我再信不过旁人。”`
              : `${timeScene}，${fn}背着一只旧藤箱匆匆扣响你家大门。对方说外埠风声骤紧、必须连夜乘小火轮南下避祸，走前将半箱珍藏的账本、一只铜壳怀表与几块银元交到你手里：“若三年后我没回来，你就拿着变卖贴补家用，替我去老家祠堂上炷香。”`;
          return intro;
        },
        options: [
          {
            id: 'shelter-and-vow',
            label: '冒着牵连风险藏人藏物、替对方包扎筹路费，连夜送出暗巷',
            hint: '担极大风险与健康耗损，换取对方一生不忘的性命之托',
            delta: { health: -3, fame: 5, relation: 6, mind: 3 },
            economyDelta: { cash: -1.5, goldOrFx: 1.5 },
            setFlags: { act3: 'saved', friendAlive: true },
            recap: (s, arc) => `乱世深夜，你冒死庇护${arc.cast.friendName}并护送脱险，收下对方托付的铜怀表与信物。`,
            outcome: (s, arc) => `你吹灭油灯，把${arc.cast.friendName}藏进堆满柴草的后间，五更天趁换岗空隙亲手将人送过河桥。分别前对方把那只贴身铜怀表按进你掌心，沙哑道：“只要我还有一口气，一定回来找你。”`,
            fact: (s, arc) => `乱世暗夜冒险庇护旧友${arc.cast.friendName}脱险，收下其托付的信物。`,
            endingFact: true,
          },
          {
            id: 'keep-parcel-safe',
            label: '不敢留人在家招祸，但郑重收下信物与家书，答应一定替他办妥',
            hint: '稳妥护住一家老小，同时守住做人最后的信义',
            delta: { mind: 3, relation: 2, position: 1 },
            economyDelta: { goldOrFx: 0.8 },
            setFlags: { act3: 'parcel', friendAlive: true },
            recap: (s, arc) => `你未敢留宿招祸，却郑重收下${arc.cast.friendName}的托付信物并恪守诺言。`,
            outcome: (s, arc) => `你给对方塞了件干棉袄和几个冷馒头，把油布包严严实实缝进自家床板夹层。${arc.cast.friendName}在门外深鞠一躬，趁夜色悄无声息地隐入巷尾。`,
            fact: (s, arc) => `乱世深夜收下故人${arc.cast.friendName}托付的信物与家书，守信珍藏多年。`,
          },
          {
            id: 'turn-away',
            label: '想到满屋老小不敢沾惹这等杀身是非，隔门塞点干粮狠心谢绝',
            hint: '彻底避开大祸，但那道消失在夜雨里的背影成了心口长久的刺',
            delta: { mind: -3, position: 2, relation: -4 },
            setFlags: { act3: 'refused', friendAlive: false },
            recap: (s, arc) => `为保一家老小平安，你含泪隔门谢绝了${arc.cast.friendName}最后的求助。`,
            outcome: (s, arc) => `门外静了片刻，只听见一声极轻的叹息和渐渐远去的踉跄脚步声。那一夜你坐在漆黑的屋里直到天亮，再没听过半点关于${arc.cast.friendName}的音讯。`,
            fact: (s, arc) => `乱世夜里顾全一家安危，无奈拒绝了旧友${arc.cast.friendName}的最后求助。`,
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 怀表重逢',
        minAge: 52,
        maxAge: 95,
        minGapYears: 10,
        prompt: (s, arc) => {
          const fn = arc.cast.friendName;
          if (arc.flags.act3 === 'saved') {
            return `冬日午后，暖阳斜斜照在窗台。门外忽然停下一辆风尘仆仆的小车，一位鬓发如雪、戴着老花镜的老人拄杖推门而入，站在院中凝视你良久，声音发颤地唤出你年少时的小名——正是当年被你五更天送过河桥的${fn}！几十年天各一方，对方辗转南洋港台打拼出一份家业，如今回来头一件事，便是寻遍旧街旧巷来还当年那半条命的恩情。`;
          }
          if (arc.flags.act3 === 'parcel') {
            return `深秋傍晚，一位三十来岁、眉眼极似故人的年轻人捧着一封泛黄家书敲响你家门。他自称是${fn}的幼子，说父亲临终前反复念叨当年乱世你冒着干系替他守住了家书与老母，嘱托儿女无论隔着多少山海，定要亲自登门奉上谢礼、取回那只刻着旧年号的铜怀表。`;
          }
          return `暮年整理旧物时，一位当年同巷的老街坊顺路过来喝茶，闲谈间忽然提起${fn}——说那年乱世分手后，${fn}漂泊半生终究没能熬过异乡寒冬，临终前却托人带回一句话：“当年谁家都有老小要顾，叫老伙计千万别往心里去。”听罢这一句，你攥着温热的茶杯，半生郁结忽然化作两行清泪。`;
        },
        options: [
          {
            id: 'warm-closure',
            label: (s, arc) => arc.flags.act3 === 'refused'
              ? '摆上一双旧筷子、斟满两杯浊酒，向着远方敬故人一程'
              : '拉进屋里煮两碗滚烫的阳春面，取出珍藏多年的旧物叙完半生沧桑',
            hint: '半生恩怨与思念，终在这一刻落下圆满句点',
            delta: { mind: 6, relation: 6, fame: 4, health: 2 },
            economyDelta: (s, arc) => arc.flags.act3 === 'saved' ? { cash: 5, goldOrFx: 2 } : (arc.flags.act3 === 'parcel' ? { cash: 3 } : {}),
            recap: (s, arc) => `历经数十年浮沉，与${arc.cast.friendName}的半生情义终得圆满回响。`,
            outcome: (s, arc) => arc.flags.act3 === 'refused'
              ? `青烟袅袅散在夕阳里。漫长一生走过来，你终于懂得乱世里没有人能永远两全，能记住彼此年轻时的好，便已足够。`
              : `两碗热腾腾的面端上桌，热气模糊了彼此爬满皱纹的眼角。从少年巷口说到霜染双鬓，那一晚的灯火一直亮到很晚很晚。`,
            fact: (s, arc) => arc.flags.act3 === 'refused'
              ? `晚年得闻故友${arc.cast.friendName}临终宽慰之言，半生心结终得释怀。`
              : `暮年与当年冒险相救的旧友${arc.cast.friendName}（或其后人）跨越数十载重逢，两碗清面了却半生牵挂。`,
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 剧目二：《风月与柴米 · 民国情缘录》（4 幕，动态兼容未婚心上人与在婚伴侣）
  // =========================================================================
  {
    id: 'arc-love-and-hearth',
    title: '风月与柴米 · 民国情缘录',
    category: 'romance',
    summary: '青石雨巷里的怦然心动，或柴米灯火下的生死相守，终要经受家门与乱世的考验。',
    initCast: (state) => {
      const lv = pickLover(state);
      return { loverName: lv.name, loverRole: lv.role, isSpouse: lv.isSpouse };
    },
    startCondition: (state) => state.age >= 19 && state.age <= 29 && state.year <= 1948,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 檐下初逢',
        minAge: 19,
        maxAge: 30,
        minGapYears: 0,
        prompt: (s, arc) => {
          const place = s.post1949?.place || s.identity.place;
          const lv = arc.cast;
          if (lv.isSpouse) {
            return `成家后头一个梅雨季，屋檐水滴了一整夜。你的伴侣${lv.loverName}（${lv.loverRole}）忙完白日活计，灯下替你补着磨破的袖口，却忽然放下针线红着眼圈问你：“外面风声一年紧似一年，咱们俩凑在一处过日子，你是图个安稳搭伙，还是真打算无论穷富都把后背交给我？”`;
          }
          return `梅雨斜织的黄昏，你在${place}旧书摊/巷口茶棚躲雨，恰逢${lv.loverRole}${lv.loverName}抱着一摞怕淋湿的纸包急匆匆跑进檐下。你顺手递过一方干帕子，两人从雨脚聊到各自在城里讨生活的酸甜苦辣，竟不知不觉说到天黑雨歇。临别时，${lv.loverName}回头望你一眼，轻声问下月初一还能不能在此处再见一面。`;
        },
        options: [
          {
            id: 'commit-heart',
            label: (s, arc) => arc.cast.isSpouse
              ? '握住对方的手摊开自家全部底细，发誓此生甘苦与共绝不相负'
              : '郑重应下邀约，从此书信往来、认真相知相守',
            hint: '倾心相付，这段情缘将成为你半生最深的羁绊',
            delta: { relation: 6, mind: 3 },
            setFlags: { love: 'devoted', act1: 'commit' },
            recap: (s, arc) => `梅雨黄昏里，你向${arc.cast.loverName}许下了此生认真的心意。`,
            outcome: (s, arc) => arc.cast.isSpouse
              ? `${arc.cast.loverName}眼里的泪珠落下来，反手把你的手攥得紧紧的。窗外雨声依旧，屋里那盏煤油灯却忽然暖得像过年。`
              : `自那以后，每隔半月巷口茶棚总有两个并肩说话的身影。漫长而奔波的民国日子里，头一回有人让你盼着天黑收工。`,
            fact: (s, arc) => `青年时与${arc.cast.loverName}在雨檐灯火间倾心相知。`,
          },
          {
            id: 'cautious-bond',
            label: '珍惜这份情分，却也坦白眼下家计沉重、不敢轻易许诺未来',
            hint: '克制而清醒，彼此保持体面与留白',
            delta: { mind: 3, relation: 2 },
            setFlags: { love: 'restrained', act1: 'cautious' },
            recap: (s, arc) => `你虽对${arc.cast.loverName}心生欢喜，却因家计顾虑选择了克制与留白。`,
            outcome: (s, arc) => `${arc.cast.loverName}听完静静点了点头：“你肯讲实话，比那些满嘴甜言蜜语的人强得多。”两人此后如知己般偶尔通信问安，把心动藏在字里行间。`,
          },
          {
            id: 'step-back',
            label: '自忖身世漂泊给不起安稳，礼貌道别把这份心动留在雨夜',
            hint: '专注事业前程，不让儿女情长牵绊脚步',
            delta: { mind: 2, knowledge: 2, craft: 1, relation: -1 },
            setFlags: { love: 'missed', act1: 'step-back' },
            recap: (s, arc) => `你顾忌身世漂泊，亲手把与${arc.cast.loverName}的缘分留在了那个雨夜。`,
            outcome: (s, arc) => `${arc.cast.loverName}微微一怔，旋即笑着把干帕子叠好还给你：“也好，山高路远，各自珍重。”可此后每逢梅雨，你总会想起那双清亮的眼睛。`,
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 门第与远调',
        minAge: 25,
        maxAge: 39,
        minGapYears: 4,
        prompt: (s, arc) => {
          const lv = arc.cast;
          if (arc.flags.love === 'missed') {
            return `几年过去，你在街面偶遇${lv.loverName}——对方眉宇间添了几分干练，身边却多了一位家境殷实的媒人正替其说亲。四目相对，${lv.loverName}停下脚步，低声问你：“这些年你心里……可曾有一回后悔过？”`;
          }
          return `情深之时偏逢风浪。${lv.loverName}家中长辈（或旧东家）忽然施压，一边嫌你门第家计不够体面，一边替${lv.loverName}安排了外埠的一门体面差事/亲事，逼着两人在月底前给个决断。深夜江边长堤上，${lv.loverName}吹着冷风问你：是咬牙冲破阻力在一起，还是各自妥协？`;
        },
        options: [
          {
            id: 'stand-together',
            label: '不再犹豫，当众表明心迹——愿凭双手挣出体面、共筑一个小家',
            hint: '若你尚未成婚，此举将与对方正式结为伴侣！',
            economyDelta: { cash: -2 },
            delta: { relation: 7, mind: 4, position: -1 },
            setFlags: { love: 'united', act2: 'stand-together' },
            onResolve: (C, state, arc) => {
              const rel = state.lived?.relationship;
              if (rel && !['married', 'partnered-separate-homes'].includes(rel.status)) {
                rel.status = 'married';
                rel.startedYear = state.year;
                rel.spouse = {
                  name: arc.cast.loverName,
                  born: state.identity.born + 1,
                  occupation: arc.cast.loverRole,
                  values: '风雨同舟、彼此敬重',
                  status: 'alive',
                };
                rel.lastInteraction = `${state.year} 年顶住世俗压力，与心上人${arc.cast.loverName}正式结为连理。`;
                rel.lastInteractionYear = state.year;
                rel.history.push({ year: state.year, kind: 'married', text: rel.lastInteraction });
                if (state.subjects?.spouse) {
                  state.subjects.spouse.name = arc.cast.loverName;
                  state.subjects.spouse.status = 'married-with-terms';
                }
                return `你们在亲友见证下简朴成婚，从此${arc.cast.loverName}正式成为你携手一生的伴侣！`;
              }
              return '';
            },
            recap: (s, arc) => `面对阻力与闲言，你坚定握住${arc.cast.loverName}的手，选择风雨同舟。`,
            outcome: (s, arc) => `${arc.cast.loverName}眼底骤然亮了起来，顶着江风笑出声：“好！哪怕住亭子间喝稀粥，我也认了！”`,
            fact: (s, arc) => `冲破家门与世俗阻力，与${arc.cast.loverName}坚定携手同行。`,
            endingFact: true,
          },
          {
            id: 'wait-in-letters',
            label: '先各自在外埠立足攒底气，约定以书信相守、待时局转稳再聚',
            hint: '顾全两头体面与前途，却要熬过漫长异地相思',
            delta: { mind: 3, network: 2, relation: 2 },
            channels: ['correspondence'],
            setFlags: { love: 'long-distance', act2: 'letters' },
            recap: (s, arc) => `你们暂别各自打拼，约定以书信守候重逢。`,
            outcome: (s, arc) => `临别车站汽笛长鸣，${arc.cast.loverName}把一本抄满诗句与地址的旧本子塞给你。此后每封贴着邮票的薄信，都成了你熬过苦日子的光。`,
          },
          {
            id: 'let-go-gracefully',
            label: '不愿拖累对方前程，强笑祝福对方去过更好的日子',
            hint: '成全对方安稳，从此天涯各自安好',
            delta: { mind: 4, fame: 2, relation: -2 },
            setFlags: { love: 'parted', act2: 'let-go' },
            recap: (s, arc) => `你怕耽误${arc.cast.loverName}前程，含笑放手成全。`,
            outcome: (s, arc) => `${arc.cast.loverName}红着眼眶看了你很久，终究转身登上了远行的客车。江风吹散汽笛声，你独自走回寂静的灯火里。`,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 乱世站台',
        minAge: 30,
        maxAge: 52,
        minGapYears: 5,
        prompt: (s, arc) => {
          const lv = arc.cast;
          if (arc.flags.love === 'parted') {
            return `乱世逃难的人潮挤满车站与码头。在漫天煤烟和哭喊声中，你竟隔着铁栅栏一眼看见了${lv.loverName}——对方家道中落，正抱着一只破皮箱焦急地挤不进闸口。汽笛已经拉响第二声，你手里恰好捏着一张多余的通行路条或半块救命银饼。`;
          }
          return `战火与币制崩溃夹击而来，渡口人山人海。你与${lv.loverName}好不容易挤到栈桥前，船老大却冷着脸说只剩最后一个安全舱位，或者留守城中还能守住家中老迈双亲。寒风卷着江浪拍打木桩，这是半生最残酷的一次取舍。`;
        },
        options: [
          {
            id: 'give-ticket',
            label: (s, arc) => arc.flags.love === 'parted'
              ? '挤过人群把路条与银钱隔栏塞进对方手里，护送对方先上车船'
              : '咬牙把仅有的安全舱位让给对方先走，自己留下安顿老小约定重逢',
            hint: '把生机留给最牵挂的人，自己承担留守的风霜',
            economyDelta: { cash: -2 },
            delta: { fame: 5, relation: 6, mind: 4, health: -2 },
            setFlags: { act3: 'sacrificed' },
            recap: (s, arc) => `乱世站台上，你把最珍贵的生机让给了${arc.cast.loverName}。`,
            outcome: (s, arc) => `客轮缓缓离岸，${arc.cast.loverName}伏在栏杆上朝你拼命挥手，泪水混着江雾看不真切。那一幕像刀刻一样印在你余生的记忆里。`,
            fact: (s, arc) => `乱世站台危急时刻，把难得的脱险路条与生机让给了${arc.cast.loverName}。`,
            endingFact: true,
          },
          {
            id: 'stay-side-by-side',
            label: '死活不肯分开，退回人群并肩找寻下一条活路',
            hint: '同生共死，不留天各一方的终身遗憾',
            delta: { relation: 7, mind: 3, health: -1 },
            setFlags: { act3: 'together' },
            recap: (s, arc) => `乱世人潮里，你与${arc.cast.loverName}拒绝拆散，十指紧扣共赴前程。`,
            outcome: (s, arc) => `你们退开喧嚣的栈桥，坐在冰凉的石阶上分吃最后一块烧饼。${arc.cast.loverName}靠在你肩上轻声说：“只要俩人在一块，天塌下来也不算绝路。”`,
            fact: (s, arc) => `乱世仓皇之际拒绝离散，与${arc.cast.loverName}十指紧扣共渡危局。`,
            endingFact: true,
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 霜雪一盏茶',
        minAge: 55,
        maxAge: 95,
        minGapYears: 10,
        prompt: (s, arc) => {
          const lv = arc.cast;
          if (arc.flags.act3 === 'together') {
            return `数十年后的一个秋夜，灯下茶烟袅袅。${lv.loverName}翻出压在樟木箱底的那方早已泛黄的旧手帕，笑着指着上面褪色的针脚打趣你当年在雨檐下局促的模样。窗外早已换了人间，万家灯火安静温柔，你们竟真的一步步走到了白头。`;
          }
          return `暮年邮差送来一只贴满几道转信邮戳的厚信封，拆开竟是${lv.loverName}亲笔写就的长信，里头夹着一帧眉目慈祥的近照与当年那方洗得发白的旧手帕。信末只写着寥寥两行：“山河隔断三十载，知你尚安，此生便无遗憾。愿你添衣加饭，长命百岁。”`;
        },
        options: [
          {
            id: 'cherish-lifetime',
            label: (s, arc) => arc.flags.act3 === 'together'
              ? '替对方披上厚外套，慢慢斟满这杯走过半世纪的热茶'
              : '提笔工工整整回一封平安长信，把泛黄旧帕收进贴身衣袋',
            hint: '情深不寿是戏文，平平安安走到最后才是最难得的圆满',
            delta: { mind: 6, relation: 6, health: 3 },
            recap: (s, arc) => `半世纪风云落定，与${arc.cast.loverName}的民国情缘温柔收束。`,
            outcome: (s, arc) => `灯影摇曳，昔日雨巷的青石板仿佛就在眼前。大时代把无数人吹散，而你心里这盏温热的灯，到底护了一辈子。`,
            fact: (s, arc) => arc.flags.act3 === 'together'
              ? `与${arc.cast.loverName}历经半世纪风雨白头相守，灯下共品清茶。`
              : `暮年收到${arc.cast.loverName}跨越山河的平安长信与旧帕，半生深情终得回响。`,
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 剧目三：《商海沉浮 · 字号兴衰记》（4 幕，城镇营生/商号/手艺大戏）
  // =========================================================================
  {
    id: 'arc-guild-and-signboard',
    title: '商海沉浮 · 字号兴衰记',
    category: 'career',
    summary: '同行倾轧、诱人险单与徒弟出走——一块招牌背后，全是人心与算盘的较量。',
    initCast: () => ({ rivalName: '沈万源', apprenticeName: '陈宝生' }),
    startCondition: (state) => state.age >= 21 && state.age <= 40 && state.year <= 1946
      && ['shanghaigongshang', 'shanghailabor', 'hankoucommerce', 'hankouport', 'tianjinclerks', 'guangdongcoastal', 'xianartisans', 'sichuanmedicine', 'southwestwarworkers', 'northeastrailworkers'].includes(state.familyKey),
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 压价围剿',
        minAge: 21,
        maxAge: 42,
        minGapYears: 0,
        prompt: (s, arc) => {
          const place = s.post1949?.place || s.identity.place;
          return `开市旺季刚到，${place}老牌大商号东家${arc.cast.rivalName}突然联合三家同业暗中压价两成，还在茶馆里放风说你经手的货成色掺假。不到十天，两家常年老主顾打来退单口信，连你手下机灵肯干的小徒弟${arc.cast.apprenticeName}都急得直搓手，问你这口气咽不咽得下。`;
        },
        options: [
          {
            id: 'hold-quality',
            label: '当街拆箱公开验货立军令状：宁亏三个月利钱，绝不降一分成色',
            hint: '短期失血，但打响一块金字口碑',
            economyDelta: { cash: -2 },
            delta: { fame: 6, craft: 3, mind: 2 },
            setFlags: { act1: 'quality' },
            recap: () => '面对大号恶意压价，你当街验货死守成色，硬生生拼出了硬口碑。',
            outcome: (s, arc) => `你当着整条街老主顾的面把货拆箱摆在长凳上任人查验。月底对手资金吃紧悄悄涨回原价，反而把三家挑剔的大客全逼到了你这边，${arc.cast.apprenticeName}看你的眼神满是佩服。`,
            fact: () => '面对同行恶意压价围剿，当街验货守住成色赢得商界硬口碑。',
          },
          {
            id: 'ally-small-shops',
            label: '连夜串联四家受气的小铺主联手拼货降本，以小搏大反将一军',
            hint: '借人脉与格局破局，结交一批同业盟友',
            delta: { network: 6, mind: 3, position: 2 },
            setFlags: { act1: 'alliance' },
            recap: () => '你串联多家小铺主拼货联营，破了大号的围剿。',
            outcome: (s, arc) => `五家小铺联手直接跳过中间行栈拿源头货，价钱反比${arc.cast.rivalName}低了半成。${arc.cast.rivalName}在商会茶叙上脸色铁青，头一回把你当成了真正的对手。`,
          },
          {
            id: 'pivot-niche',
            label: '不跟大号硬碰硬，连夜改做对方瞧不上的冷门细活与零散急单',
            hint: '以巧破力，零亏损活出自己的缝隙',
            delta: { craft: 4, mind: 3 },
            economyDelta: { cash: 2 },
            setFlags: { act1: 'niche' },
            recap: () => '你避开大号正面锋芒，靠冷门细活站稳脚跟。',
            outcome: () => `大号只顾着吞大单，反把城里最急最碎的修配与小批急货漏了个干净。你带着人连轴赶工，反倒赚出一笔清清净净的现钱。`,
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 暗扣大单',
        minAge: 26,
        maxAge: 48,
        minGapYears: 4,
        prompt: (s, arc) => `一笔抵得上平日两年进项的大单忽然落到桌上——某大商行/官办采买处的经办人亲自登门，笑眯眯地表示只要你在报价单上多写两成虚数、私下返他一成半“茶水费”，这单立刻画押预付定金。${arc.cast.apprenticeName}在一旁眼睛发亮：“师傅，接了这一票，咱们就能盘下临街大铺面！”`,
        options: [
          {
            id: 'refuse-kickback',
            label: '把空白回扣条推回去：明码实价做生意，这碗昧心饭不吃',
            hint: '丢掉眼前横财，守住清白底气，也给徒弟立下规矩',
            delta: { fame: 6, mind: 4, position: 2 },
            setFlags: { act2: 'clean' },
            recap: () => '你当面推回暗扣大单，守住明码实价的商德底线。',
            outcome: (s, arc) => `经办人冷笑拂袖而去。${arc.cast.apprenticeName}起初惋惜了半个月，直到次年听说接了那单的铺子因账目东窗事发被查封抄家，才惊出一身冷汗。`,
            fact: () => '面对高额回扣大单严词拒绝，事后避过查账风波。',
          },
          {
            id: 'take-deal-carefully',
            label: '市道艰难先活命要紧，咬牙接单但暗留全部实价底账防身',
            hint: '立刻进账厚利，但心头悬着一把随时落下的剑',
            economyDelta: { cash: 6 },
            delta: { position: 2, fame: -3, mind: -2 },
            setFlags: { act2: 'compromised' },
            recap: () => '为求扩张，你咬牙接下了带暗扣的大单并暗留底账。',
            outcome: () => `滚烫的定金确实让账面宽裕了一大截，只是此后每逢巡查或报上登出查账风声，你夜里总要惊醒两次去摸床底那本暗账。`,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 徒弟自立',
        minAge: 31,
        maxAge: 55,
        minGapYears: 5,
        prompt: (s, arc) => {
          const ap = arc.cast.apprenticeName;
          return `你倾囊相授带了七八年的得力助手${ap}忽然提出辞行。原来老对头${arc.cast.rivalName}私下许了干股，怂恿${ap}带走你手里最熟的三家老客另起炉灶。这晚收铺后，${ap}低着头不敢看你，桌上摆着那把你亲手送给他的铜算盘。`;
        },
        options: [
          {
            id: 'bless-and-share',
            label: '把铜算盘推回他手里：真想自立我送你两家熟客，别去做人家的刀',
            hint: '以宽广胸襟化怨为恩，损失眼前客源却赢得一生挚友',
            economyDelta: { cash: -2 },
            delta: { fame: 7, relation: 6, mind: 5 },
            setFlags: { act3: 'forgave' },
            recap: (s, arc) => `面对徒弟${arc.cast.apprenticeName}欲自立，你大度相送客源与算盘，化怨为恩。`,
            outcome: (s, arc) => `${arc.cast.apprenticeName}扑通一声跪在青砖地上红了眼圈，当场撕了${arc.cast.rivalName}的干股字据，发誓自立后绝不抢你一单老客，逢年过节永尊你为师。`,
            fact: (s, arc) => `得力助手${arc.cast.apprenticeName}自立门户时大度赠予算盘与客路，传为同业美谈。`,
            endingFact: true,
          },
          {
            id: 'offer-partnership',
            label: '摊开总账重订东伙契约，给他二成实在红股留作自家合伙人',
            hint: '花钱留住核心能人，把生意做大一格',
            economyDelta: { cash: -1.5, toolsAndStock: 2 },
            delta: { network: 4, position: 3, relation: 3 },
            setFlags: { act3: 'partner' },
            recap: (s, arc) => `你重订分红契约，将${arc.cast.apprenticeName}留作自家二成股合伙人。`,
            outcome: (s, arc) => `${arc.cast.apprenticeName}看着崭新的分红红契愣了半晌，抬头重重点头：“师傅待我如此实诚，我哪还有脸去给外人当马前卒！”`,
          },
          {
            id: 'cut-clean',
            label: '当众清账收回账本与客簿，按行规发清尾薪永不再用',
            hint: '保住老客与威严，但师徒情分就此一刀两断',
            delta: { position: 2, mind: 1, relation: -4 },
            setFlags: { act3: 'expelled' },
            recap: (s, arc) => `你按行规清账收回客簿，与${arc.cast.apprenticeName}彻底断绝师徒往来。`,
            outcome: (s, arc) => `${arc.cast.apprenticeName}咬着嘴唇领了尾薪转身出门，次月便在隔街挂起了新招牌，往后几年与你针锋相对。`,
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 最后一块招牌',
        minAge: 46,
        maxAge: 88,
        minGapYears: 7,
        prompt: (s, arc) => {
          const ap = arc.cast.apprenticeName;
          const eraCtx = s.year >= 1950 && s.post1949Choice === 'mainland'
            ? `公私合营与新时期风起云涌，旧日商街早已换了招牌`
            : `战后商海洗牌，几家风光一时的老牌大号相继倒闭`;
          if (arc.flags.act3 === 'expelled') {
            return `${eraCtx}。昔年高傲一世的${arc.cast.rivalName}早已破产远走，而当年与你翻脸自立的${ap}竟拎着一盒老字号茶点推门进来，两鬓也已染霜：“师傅，这么多年跑遍南北，最后救了我字号一命的，还是您早年教我的那句‘货真价实、账清心明’。”`;
          }
          return `${eraCtx}。当年受你大度相待的${ap}如今已成商界/行业里响当当的领头人，特意带着新收的小徒弟登门拜望，双手奉上一笔厚重的股息谢礼，并请你在新字号或行业志的头一页亲笔落款。`;
        },
        options: [
          {
            id: 'sign-legacy',
            label: '提笔写下“货真价实、童叟无欺”八个字，笑着把商海旧事翻篇',
            hint: '半生奔波，招牌会旧，留在人心里的信用永不褪色',
            delta: { fame: 7, mind: 6, relation: 5 },
            economyDelta: (s, arc) => arc.flags.act3 === 'expelled' ? { cash: 2 } : { cash: 5, goldOrFx: 1 },
            recap: (s, arc) => `商海浮沉数十载，与${arc.cast.apprenticeName}的师徒恩义终成佳话。`,
            outcome: () => `墨迹干透，满屋茶香。世道变过几轮，钱聚了又散，唯有这块干干净净的口碑，陪你体体面面走完了后半生。`,
            fact: (s, arc) => `历经数十年商海浮沉，旧徒${arc.cast.apprenticeName}携礼拜谢，亲笔题留家风商训。`,
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 剧目四：《樟木箱底 · 两代旧契》（4 幕，中国式家族隐秘与两代和解）
  // =========================================================================
  {
    id: 'arc-family-secret',
    title: '樟木箱底 · 两代旧契',
    category: 'family',
    summary: '晒衣时翻出的一张光绪年残契与断绝书，牵出父辈隐瞒二十年的家族心结。',
    initCast: (state) => {
      const fatherName = state.lived?.parents?.father?.name || '父亲';
      const motherName = state.lived?.parents?.mother?.name || '母亲';
      return { fatherName, motherName, visitorName: '周敬山' };
    },
    startCondition: (state) => state.age >= 15 && state.age <= 25 && state.year <= 1945
      && ['subeipoor', 'subeiartisans', 'jiangnansilkwater', 'jiangnanshen', 'northchinadroughtfarm', 'northeastsettlers', 'guangdongqiaoxiang', 'guanzhongirrigation', 'sichuanmedicine'].includes(state.familyKey),
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 夹层残契',
        minAge: 15,
        maxAge: 26,
        minGapYears: 0,
        prompt: (s, arc) => `立夏晒霉，你帮家里翻检旧樟木箱底时，从破旧棉絮夹层里抖落出半张光绪末年的泛黄红契、一枚断成两截的银锁，还有一封写着“永不相认”的残信，落款竟是${arc.cast.fatherName}年轻时的笔迹。父母平日从不提这桩旧事，见你拿着纸片发愣，灶房里正传来长辈低低的咳嗽声。`,
        options: [
          {
            id: 'ask-parents',
            label: '当晚点起油灯，轻声捧着残契去向父母问个明白',
            hint: '直面家门隐痛，或许会惹长辈动怒，也能早早知晓底细',
            delta: { mind: 3, relation: 2 },
            setFlags: { act1: 'asked' },
            recap: () => '你捧着箱底残契当面询问父母，揭开了清末分家旧事的一角。',
            outcome: (s, arc) => `${arc.cast.fatherName}盯着那半张红契半晌没作声，旱烟锅在鞋底磕了三下才低声道：“那是光绪三十二年旱荒，咱们家和远房周氏分产时结下的死账……往后若有人找上门，你心里好歹有个底。”`,
          },
          {
            id: 'investigate-quietly',
            label: '悄悄抄下红契上的地名与落款，私下向村里族老打听来龙去脉',
            hint: '不惊动年迈父母，自己把线索摸清楚',
            delta: { knowledge: 3, network: 2, mind: 2 },
            setFlags: { act1: 'investigated' },
            recap: () => '你没惊动父母，私下从老辈人口中打听出清末分产旧怨的端倪。',
            outcome: () => `茶棚里一位须发皆白的族叔压低嗓门告诉你：当年你父辈为了保住家里唯一一口活命粮仓，曾欠下远房表亲一笔救命银，后来灾荒失散，这笔账二十年来始终像块石头压在家里心头。`,
          },
          {
            id: 'hide-it-back',
            label: '长辈不提必有苦衷，悄悄把残契原样藏回棉絮里装作从未见过',
            hint: '维持眼下家庭平静，但隐忧仍埋在暗处',
            delta: { relation: 2, mind: 1 },
            setFlags: { act1: 'hidden' },
            recap: () => '你体谅父母苦衷，把残契悄悄放回原处未加追问。',
            outcome: () => `箱盖轻轻合上，木锁咔嗒一声扣严。你暗想陈年旧事就让它沉在箱底吧，却没料到几年后这半张纸终究自己找上了门。`,
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 不速之客',
        minAge: 24,
        maxAge: 40,
        minGapYears: 5,
        prompt: (s, arc) => `秋收刚过，一位背着蓝布包袱、面容清癯的中年远客找上门来，自称是外省来的${arc.cast.visitorName}。进门坐定后，对方从贴身布兜里取出另外半张锯齿完全吻合的光绪旧契：“老辈人临终前交待，当年灾荒借与贵府的那笔救命银两，如今我家遭了兵祸断了炊烟，特来请贵府给个说法。”${arc.flags.act1 === 'hidden' ? '你从未见过此物，一时如坠云雾。' : '你瞬间想起当年樟木箱底那半张残纸。'}`,
        options: [
          {
            id: 'repay-honorably',
            label: '认下父辈旧恩，凑出一笔现钞与存粮郑重归还，并请客吃顿热饭',
            hint: '花去实打实家财，彻底了却两代心病、赢回远亲情谊',
            minCash: 3,
            economyDelta: { cash: -3 },
            delta: { fame: 6, relation: 5, mind: 4 },
            setFlags: { act2: 'repaid' },
            recap: (s, arc) => `远客${arc.cast.visitorName}持半张旧契登门，你认账清偿两代旧恩，冰释前嫌。`,
            outcome: (s, arc) => `${arc.cast.visitorName}捧着钱粮热泪盈眶，当场把两半红契拼齐烧在院中火盆里：“都说乱世人心凉薄，今日见了贵府门风，我爹九泉之下也能瞑目了！”`,
            fact: (s, arc) => `远亲${arc.cast.visitorName}持清末旧契登门时认账清偿，两代旧怨就此冰释。`,
            endingFact: true,
          },
          {
            id: 'negotiate-installment',
            label: '摊开自家眼下账本实话实说：先给些盘缠，余下分三年秋后慢慢还清',
            hint: '不打肿脸充胖子，也不赖祖宗旧账',
            economyDelta: { cash: -1.2 },
            delta: { mind: 3, fame: 3, relation: 2 },
            setFlags: { act2: 'settled' },
            recap: (s, arc) => `你以诚相待，与${arc.cast.visitorName}商妥分年清偿父辈旧恩。`,
            outcome: (s, arc) => `${arc.cast.visitorName}见你家里也并不宽裕却肯担责，态度立刻软了下来，收下盘缠重立了一纸体面字据，临走还留下了外省落脚的地址。`,
          },
          {
            id: 'reject-old-deed',
            label: '冷颜指出世道早换、清末残纸无凭无据，给点路费把人打发走',
            hint: '保住家里现钱，但从此心里总觉欠了一笔说不清的账',
            economyDelta: { cash: -0.5 },
            delta: { position: 1, mind: -2, fame: -3 },
            setFlags: { act2: 'rejected' },
            recap: (s, arc) => `你以时过境迁为由，给点路费打发走了持契登门的${arc.cast.visitorName}。`,
            outcome: (s, arc) => `${arc.cast.visitorName}冷笑一声，没接你递去的零钱，小心折好那半张红契转身离去。背影走远后，院子里安静得让人心里发沉。`,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 病榻心愿',
        minAge: 34,
        maxAge: 55,
        minGapYears: 6,
        prompt: (s, arc) => {
          const parentName = arc.cast.motherName || arc.cast.fatherName;
          return `寒冬深宵，油灯结出灯花。年迈的${parentName}（或家中老辈）拉着你的手，声音轻得像风里的枯叶，说起那只旧樟木箱里藏着的最后半截银锁——当年分家逃荒时，其实还有一个刚满三岁的远房幼妹托付给了外乡周家抚养。${arc.flags.act2 === 'repaid' ? '如今幸亏你当年善待了周家后人，线索重新接上了；' : '老人哽咽着说，一辈子最怕死前没个音讯，'}只盼你能留心帮衬着寻一寻这份骨肉下落。`;
        },
        options: [
          {
            id: 'promise-search',
            label: '郑重收好那半截银锁，发誓哪怕辗转半生也要打听这份亲人下落',
            hint: '背上一份温柔的长辈遗愿，日后必有跨年回响',
            delta: { relation: 5, mind: 4, network: 2 },
            channels: ['correspondence'],
            setFlags: { act3: 'searched' },
            recap: () => '你在长辈床前收下那半截银锁，应承替两代人寻回失散亲眷下落。',
            outcome: () => `老人听见你肯定的答复，长长舒出一口气，紧锁了半辈子的眉头终于松展开来。`,
          },
          {
            id: 'comfort-realistically',
            label: '温言宽慰老人安心休养：战乱兵荒尽力留心，不让长辈带着愧疚离去',
            hint: '平实尽孝，既安抚老人心神也不给自己立死誓',
            delta: { relation: 3, mind: 3, health: 1 },
            setFlags: { act3: 'comforted' },
            recap: () => '你温言宽慰老辈放下愧疚，把银锁小心收进家谱册里。',
            outcome: () => `你握着老人冰凉的手背坐到天亮。很多上一代人的亏欠，未必真能一一补齐，但肯坐下来听完、记下，便已是最好的孝心。`,
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 银锁合璧',
        minAge: 54,
        maxAge: 95,
        minGapYears: 10,
        prompt: (s, arc) => {
          if (arc.flags.act2 === 'repaid' || arc.flags.act3 === 'searched') {
            return `清明前后，细雨润湿屋檐。经多年托信与${arc.cast.visitorName}一脉的辗转查访，一封来自远方城镇的回信终于落到你案头——信里画着另外半截严丝合缝的银锁图样！那位当年逃荒失散的远房亲眷早已平安长大成家，儿孙满堂，并诚邀你或晚辈日后常通音问。你把那封信摆在祖辈牌位前，轻轻点起三炷清香。`;
          }
          return `年过花甲整理老宅时，你重新打开那只旧樟木箱，把当年那半截银锁与残契的故事一五一十讲给了身旁的晚辈/老街坊听。窗外风和日丽，跨越清末、民国与新世纪的两代恩怨，终究在你的口述里化作了一段平和厚重的家史。`;
        },
        options: [
          {
            id: 'close-family-knot',
            label: '合上泛黄的家史册页，让两代人的挂念在清香里尘埃落定',
            hint: '家族记忆得以完整留存',
            delta: { mind: 6, relation: 6, fame: 3 },
            recap: () => '跨越清末民初的两代家族旧契与银锁故事，终在晚年尘埃落定。',
            outcome: () => `一缕青烟缓缓升起。你忽然明白，所谓家族，并不是永远富贵显赫，而是一代人替上一代人把没说完的歉意与惦念，妥妥帖帖地接住。`,
            fact: () => '晚年终于解开樟木箱底跨越两代的清末旧契与银锁身世之谜，了却先人心愿。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 剧目五：《乱世微光 · 一盏不灭的灯》（4 幕，1931–1988 时代良知弧光）
  // =========================================================================
  {
    id: 'arc-wartime-lantern',
    title: '乱世微光 · 一盏不灭的灯',
    category: 'era',
    summary: '荒年墙角的一碗稀粥、黑夜门后的一盏暗灯，会在几十年后照回你自己身上。',
    initCast: () => ({ orphanName: '小菊', doctorName: '顾明远大夫' }),
    startCondition: (state) => state.year >= 1931 && state.year <= 1938 && state.age >= 16 && state.age <= 36,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 荒年墙角',
        minAge: 16,
        maxAge: 38,
        minGapYears: 0,
        prompt: (s, arc) => {
          const place = s.post1949?.place || s.identity.place;
          return `深冬大雪封了${place}的街巷。你清晨推开院门扫雪，却见墙根下缩着一个嘴唇发紫、怀里死死抱着半个破陶碗的十岁孤童（后来知道叫${arc.cast.orphanName}），高烧得直说胡话。街口粥棚早已关门，家里存粮也并不充裕，街坊都劝你别沾这等无父无母的累赘。`;
        },
        options: [
          {
            id: 'take-in-winter',
            label: '抱进屋里熬姜汤请大夫，留着过完这个最冷的冬天再托付慈幼院',
            hint: '耗些米粮与现钞，但亲手从鬼门关拉回一条小命',
            economyDelta: { cash: -1.5, grain: -1 },
            delta: { fame: 5, relation: 4, mind: 4 },
            setFlags: { act1: 'saved-orphan' },
            recap: (s, arc) => `寒冬雪夜，你从鬼门关救下冻昏在墙角的孤童${arc.cast.orphanName}并留养过冬。`,
            outcome: (s, arc) => `三剂退烧草药灌下去，${arc.cast.orphanName}终于睁开了眼。开春送去义学慈幼院那天，孩子回头磕了三个响头，把你缝在衣襟上的那枚旧铜扣紧紧攥在手心。`,
            fact: (s, arc) => `寒冬大雪救起垂危孤童${arc.cast.orphanName}，悉心照料过冬后送入义学。`,
            endingFact: true,
          },
          {
            id: 'feed-and-escort',
            label: '端一碗滚烫稀粥喂饱，连夜背着送去镇上善堂登记收容',
            hint: '量力而行施以援手，不压垮自家家计',
            economyDelta: { grain: -0.5 },
            delta: { fame: 3, mind: 3, relation: 2 },
            setFlags: { act1: 'escorted-orphan' },
            recap: (s, arc) => `雪夜里你喂饱孤童${arc.cast.orphanName}并亲自背送善堂安顿。`,
            outcome: (s, arc) => `善堂老管事记下孩子的姓名，拍着你的肩膀说：“这雪夜若是晚半个时辰，孩子就冻透了。”`,
          },
          {
            id: 'leave-buns',
            label: '自家锅里也快见底，悄悄塞了两个热窝头和一件破棉袄便关上门',
            hint: '乱世自保亦无可厚非，只叹人力有穷',
            delta: { mind: -1 },
            setFlags: { act1: 'buns-only' },
            recap: () => '雪夜里你塞了两个热窝头与破棉袄，无奈自顾尚且艰难。',
            outcome: () => `次日雪停推门，墙角已经空了，只剩雪地里一串歪歪扭扭走向城南的小脚印。`,
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 黑夜叩窗',
        minAge: 22,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => `抗战最暗的冬夜，灯火管制严厉，街面巡逻靴声阵阵。后窗忽然传来极轻的三声叩响——竟是平日替穷苦街坊义诊的${arc.cast.doctorName}，额角带伤、怀里紧紧捂着一箱盘尼西林和急救纱布，低声求你让他在柴房避过今晚搜查：“这箱药天明前要送到城外伤兵救护点，落进敌手便全完了。”`,
        options: [
          {
            id: 'hide-doctor',
            label: '吹灭灯火把大夫与药箱藏进地窖/柴垛，五更天帮着望风送走',
            hint: '冒极大风险，却可能救下几十条抗战伤员性命',
            delta: { mind: 5, fame: 6, health: -2, position: -1 },
            setFlags: { act2: 'hid-doctor' },
            recap: (s, arc) => `战时暗夜，你冒死藏匿义诊大夫${arc.cast.doctorName}与一箱救命西药。`,
            outcome: (s, arc) => `那一夜巡逻手电从窗缝扫过三次，你全家屏住呼吸动也不敢动。黎明前${arc.cast.doctorName}顺利脱身，临走塞给你一张写着暗号的旧处方笺。`,
            fact: (s, arc) => `抗战暗夜冒死庇护${arc.cast.doctorName}与一箱前线急救西药安全转移。`,
            endingFact: true,
          },
          {
            id: 'point-back-alley',
            label: '不敢留人在家连累老小，迅速递上一件便衣指明一条偏僻河沟暗路',
            hint: '尽己所能相助，同时护住一家老小周全',
            delta: { mind: 3, network: 2 },
            setFlags: { act2: 'guided-doctor' },
            recap: (s, arc) => `黑夜里你替${arc.cast.doctorName}换上便衣、指明偏僻河沟脱身。`,
            outcome: (s, arc) => `${arc.cast.doctorName}披上你的旧长衫，拱手道了声谢，迅速翻过矮墙消失在暗巷尽头。`,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 黎明前夕的暗信',
        minAge: 28,
        maxAge: 54,
        minGapYears: 4,
        prompt: (s, arc) => {
          const helped = arc.flags.act2 === 'hid-doctor';
          return helped
            ? `战后局势剧变、物价飞涨的雨夜，一名穿着邮差制服的年轻人悄悄从你门缝塞进一封没贴邮票的急信，信封右下角画着当年${arc.cast.doctorName}留下的那枚草药记号。拆开一看，里头竟附着两张紧俏的救命西药券、一份提前预警下月市面大动荡的密报，外加一笔沉甸甸的硬通货酬谢！`
            : `战后时局剧变、街面人心惶惶之际，你在药铺偶遇当年那位${arc.cast.doctorName}的助手。对方认出你当年指过路的情分，压低声音提醒你下月纸钞恐将暴贬，顺手按原价匀给你两盒极紧俏的退烧西药。`;
        },
        options: [
          {
            id: 'accept-warning',
            label: '收下这份雪中送炭的预警与物资，悄悄替一家老小做好周全准备',
            hint: '昔日善因今日结出救命善果',
            economyDelta: (s, arc) => arc.flags.act2 === 'hid-doctor' ? { goldOrFx: 2, grain: 2 } : { grain: 1.5 },
            delta: { health: 4, mind: 4, position: 3 },
            channels: ['correspondence', 'newspaper'],
            setFlags: { act3: 'saved-back' },
            recap: () => '战后大乱前夕，当年你帮过的人悄悄送来救命预警与物资。',
            outcome: () => `你握着那张字迹潦草的暗信，眼眶微热——乱世茫茫，原来你在黑夜里点过的每一盏小灯，老天真的一点没忘。`,
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 归来的铜扣',
        minAge: 52,
        maxAge: 95,
        minGapYears: 12,
        prompt: (s, arc) => {
          const saved = arc.flags.act1 === 'saved-orphan' || arc.flags.act1 === 'escorted-orphan';
          if (saved) {
            return `三十余年过去，你早已忘了那个大雪封门的清晨。直到这天午后，一位穿着整洁中山装、戴着眼镜的中年医生/工程师提着点心找遍半条老街敲响你的门，从胸前衣袋里珍而重之地取出一枚磨得发亮的旧铜扣——“您还认得${arc.cast.orphanName}吗？若不是当年您那一碗姜汤和那件棉袄，世上早就没我这个人了！”`;
          }
          return `晚年某日去医院看诊，替你细细把脉开方的中年大夫忽然盯着你的籍贯和旧住址愣住，轻声问你是不是当年大雪清晨在墙角塞过两个热窝头的那户好心人。“当年我就靠那两个窝头撑到了南门善堂，”大夫红着眼眶替你免了全部诊费，“一辈子没敢忘。”`;
        },
        options: [
          {
            id: 'smile-at-fate',
            label: '扶起眼前已成栋梁的故人，笑着摆手说“活着就好，活着就好”',
            hint: '一盏不灭的微光，照亮了彼此一整段人生',
            delta: { mind: 7, health: 4, fame: 6, relation: 6 },
            economyDelta: { cash: 3 },
            recap: (s, arc) => `数十年后，当年荒年救下的孤童${arc.cast.orphanName}长大成才登门报恩。`,
            outcome: () => `那一刻你忽然觉得，这一生纵然没做过惊天动地的大人物，可曾在这人世最冷的夜里护住过一星火种，便已值回万千风霜。`,
            fact: (s, arc) => `数十年后，当年荒年雪夜救下的孤童${arc.cast.orphanName}已成栋梁，携旧铜扣登门报恩。`,
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 剧目六：《山海新天 · 半生重塑记》（4 幕，1952–1989 彻底填补后半生剧情荒漠，三线地域定制！）
  // =========================================================================
  {
    id: 'arc-new-era-horizon',
    title: '山海新天 · 半生重塑记',
    category: 'post1949',
    summary: '1949 之后换了人间，无论留在故土、落脚港澳台还是远渡重洋，都要在新时代里重新立身。',
    initCast: (state) => {
      const b = post49Branch(state);
      if (b === 'mainland') return { branch: 'mainland', partnerName: '老赵师傅' };
      if (b === 'hktwmo') return { branch: 'hktwmo', partnerName: '阿强哥' };
      return { branch: 'overseas', partnerName: '陈老伯' };
    },
    startCondition: (state) => state.year >= 1953 && state.year <= 1962 && Boolean(state.post1949Choice),
    acts: [
      {
        id: 'act1',
        title: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') return '第一幕 · 红绸新匾下';
          if (b === 'hktwmo') return '第一幕 · 木屋铁皮雨';
          return '第一幕 · 异乡招牌与旧口音';
        },
        minAge: 20,
        maxAge: 72,
        minYear: 1953,
        maxYear: 1962,
        minGapYears: 0,
        prompt: (s) => {
          const b = post49Branch(s);
          const place = s.post1949?.place || s.identity.place;
          if (b === 'mainland') {
            return `五十年代中期，${place}街面敲锣打鼓，合作社与公私合营的新牌子挂上了每一排旧门脸。清点交接前夜，老同事老赵师傅蹲在柜台后抽闷烟，问你是趁早把压箱底的看家本事整理成册亮出来争个技术骨干位置，还是低调退后一步只求平安领月薪？`;
          }
          if (b === 'hktwmo') {
            return `初到${place}的头几个台风夜，铁皮木屋顶被狂风掀得咣当作响，全家挤在几尺床位里听雨漏进脸盆。同楼的阿强哥邀你凑个“标会”，把仅剩的积蓄押去盘一台二手缝纫机/小货摊自己做外贸代工；房东婆则在门外催着下月顶手费。`;
          }
          return `落脚${place}的异国街头，招牌上全是陌生的洋文，连买袋盐都得比划半天。唐人街侨领陈老伯介绍了一份包吃住却工时极长的苦差事；同时夜校贴出告示招收免费学外语的成人学员，只是每晚下工去读书势必熬坏身子。`;
        },
        options: [
          {
            id: 'step-up-new-era',
            label: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return '把半生手艺与账务心得毫无保留写出来，凭真本事挑起公家技术班子';
              if (b === 'hktwmo') return '咬牙凑会买机器/盘摊子，靠熬夜接单杀出第一条生路';
              return '白天咬牙做工、晚上风雨无阻去夜校啃外语，绝不困死在狭小后厨';
            },
            hint: '先苦后甜，为往后二十年打下最硬底气',
            delta: { craft: 4, knowledge: 3, health: -2, position: 3 },
            economyDelta: { cash: -1.5 },
            setFlags: { act1: 'strive' },
            recap: () => '新天地起步之时，你咬紧牙关靠真本事拼出了立身位置。',
            outcome: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return `你理出的那套操作法与账目清清爽爽，厂长/社里当众赞你有真功夫，把你定进了老师傅技术档。`;
              if (b === 'hktwmo') return `缝纫机踏板踩到凌晨三点，灯影下你头一回攥住了靠自己双手在新埠挣回来的港币/台币钞票。`;
              return `半年苦读后，你头一回不用旁人翻译便独自去银行办妥了汇款单，陈老伯朝你竖起大拇指。`;
            },
            fact: () => '1950 年代初入新时期，靠苦学手艺与熬夜打拼在当地站稳脚跟。',
          },
          {
            id: 'stay-low-steady',
            label: '不争风头不冒大险，守住眼前稳当工薪，把精气神全留给一家老小',
            hint: '安稳少波折，细水长流护住家人平安',
            delta: { health: 2, relation: 4, mind: 3 },
            setFlags: { act1: 'steady' },
            recap: () => '新时期起步之时，你选择韬光养晦、以家人平安为重。',
            outcome: () => `日子虽然紧巴，却少了几分提心吊胆。每晚一家人围着小桌吃一碗热饭，听着窗外风声渐渐平息。`,
          },
        ],
      },
      {
        id: 'act2',
        title: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') return '第二幕 · 半缸糙米与粮票';
          if (b === 'hktwmo') return '第二幕 · 赶船期的黄金夜';
          return '第二幕 · 断信与母语';
        },
        minAge: 26,
        maxAge: 78,
        minYear: 1960,
        maxYear: 1969,
        minGapYears: 5,
        prompt: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') {
            return `六十年代初青黄不接，菜市空空荡荡，家家户户掐着粮票过日子。这晚刚下班，同车间的老赵师傅红着老脸敲门，说家里小孙子浮肿得下不了床，求匀三斤救命粮票；可你掀开米缸一看，自家也只剩半缸掺着地瓜干的糙米。`;
          }
          if (b === 'hktwmo') {
            return `六十年代出口加工业骤然腾飞，洋行买办拿着一张利润丰厚的急单找上门——只要半个月内赶完两千打货送上货轮，就能净赚一笔翻身钱！可工人连轴加班已快撑不住，若赶不完船期还要倒赔违约金。`;
          }
          return `离乡十余载，寄回故土的家书石沉大海。你在异乡渐渐攒下薄产，却发现身边的晚辈已满口洋文、连祖宗牌位上的汉字都认不全，甚至劝你趁早卖掉唐人街旧铺迁去远郊。`;
        },
        options: [
          {
            id: 'share-and-hold',
            label: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return '咬牙舀出三碗糙米连同两张细粮票递过去：大家匀一口，熬过这一关';
              if (b === 'hktwmo') return '加倍发足夜班加班费、亲自上阵同工友连轴拼下这单急货';
              return '在铺里辟出半张桌，每晚亲自教晚辈写方块字、讲故乡旧事，绝不断了根';
            },
            hint: '付出辛苦或代价，却守住最宝贵的情义与传承',
            economyDelta: (s) => post49Branch(s) === 'mainland' ? { grain: -1.5 } : (post49Branch(s) === 'hktwmo' ? { cash: 5 } : {}),
            delta: { relation: 5, fame: 5, mind: 4, health: -2 },
            setFlags: { act2: 'generous' },
            recap: () => '六十年代的风浪里，你宁肯自己吃点苦，也要守住情义与根脉。',
            outcome: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return `老赵师傅捧着粗布米袋哽咽难言。后来困难年份过去，这户人家把你当亲骨肉般照应了整整二十年。`;
              if (b === 'hktwmo') return `赶在货轮拉响汽笛前两小时，最后一箱货稳稳吊进船舱！工友们捧着厚厚的红包欢呼起来，你的名声自此在行里彻底打响。`;
              return `灯下稚嫩的毛笔字虽然歪歪扭扭，可听着孩子头一回用乡音念出故乡地名，你眼眶一下子湿了。`;
            },
            fact: (s) => post49Branch(s) === 'mainland'
              ? '困难年份匀出自家口粮救助邻里病童，结下数十年守望情谊。'
              : post49Branch(s) === 'hktwmo'
                ? '六十年代工业起飞期率伙计拼下加急外贸大单，赢得厚利与口碑。'
                : '异乡漂泊十余年仍坚持灯下教导晚辈母语与故土记忆。',
          },
          {
            id: 'guard-own-house',
            label: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return '只匀出一小把干菜，先保住自家老小不断顿';
              if (b === 'hktwmo') return '不冒违约破产之险，只接力所能及的稳妥半单';
              return '顺其自然随年轻人在异乡扎根，只把旧家谱锁进箱底留念';
            },
            hint: '理性克制，把风险降到最低',
            delta: { mind: 3, health: 2, position: 1 },
            economyDelta: (s) => post49Branch(s) === 'hktwmo' ? { cash: 2 } : {},
            setFlags: { act2: 'prudent' },
            recap: () => '六十年代紧要关头，你选择稳妥为上、护住自家安稳。',
            outcome: () => `世道难测，先把自家小船稳住不翻，便已是对一家老小最大的交代。`,
          },
        ],
      },
      {
        id: 'act3',
        title: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') return '第三幕 · 霜降旧档案';
          if (b === 'hktwmo') return '第三幕 · 股灾抄底夜';
          return '第三幕 · 辗转而来的家信';
        },
        minAge: 34,
        maxAge: 84,
        minYear: 1971,
        maxYear: 1978,
        minGapYears: 6,
        prompt: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') {
            return `七十年代初风雪未尽，单位里有人翻出你早年民国时期的旧履历或亲友通信地址反复盘问，家里晚辈也正卡在进厂/升学政审的节骨眼上。昔日受过你恩惠的街坊悄悄递来口风，叫你早做应对。`;
          }
          if (b === 'hktwmo') {
            return `1973–1974 年世界石油危机引发股灾与楼市骤跌，街头茶楼里人人垂头丧气，许多小铺急着贱卖铺面和旧宅套现。你看着手里攥了一辈子的稳妥积蓄，犹豫着要不要逆市买下一间实在物业。`;
          }
          return `七十年代中期，一封盖满香港中转邮戳、信封磨出毛边的家书终于辗转递到你异乡的铺面上！信里老家晚辈颤抖着字迹报了平安，说起故乡老屋已破败，只盼有生之年还能再见一面或寄回一点急用医药钱。`;
        },
        options: [
          {
            id: 'stand-firm-act3',
            label: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return '不编谎、不攀咬旁人，逐件摆出清白履历与老街坊联名实证硬扛过去';
              if (b === 'hktwmo') return '别人恐慌时看准地段，动用积蓄果断购置一处实在房产/铺面';
              return '立刻去银行办妥汇款寄回救命药钱，并附上一张全家福回信报安';
            },
            hint: '关键一招，改写晚年安稳与家计格局',
            economyDelta: (s) => {
              const b = post49Branch(s);
              if (b === 'hktwmo') return { cash: -4, property: 4 };
              if (b === 'overseas') return { cash: -2 };
              return {};
            },
            delta: { mind: 5, fame: 4, relation: 4, position: 3 },
            setFlags: { act3: 'bold' },
            recap: () => '七十年代的风波里，你沉着定夺，为晚年攒下了最厚实的底气。',
            outcome: (s) => {
              const b = post49Branch(s);
              if (b === 'mainland') return `几个老同事和街坊挺身而出替你作证清白，风波终究慢慢平息，一家人没在这场寒冬里散架。`;
              if (b === 'hktwmo') return `不过三年光景，市道骤然回暖、地价翻倍，当年那间顶着压力盘下的老屋成了你安享晚年的铁靠山。`;
              return `两个月后老家寄来回执，说那笔药钱救回了病重老亲，全村老小传看着你的照片落了泪。`;
            },
            fact: (s) => post49Branch(s) === 'mainland'
              ? '七十年代旧履历风波中守住清白底线，得老街坊联名作证安然渡关。'
              : post49Branch(s) === 'hktwmo'
                ? '七十年代中期逆市置下实在物业，奠定晚年殷实根基。'
                : '七十年代中期终通故乡家书，汇款救济故土病亲重续血脉。',
          },
          {
            id: 'play-safe-act3',
            label: '谨慎自保，把现金与证件握在手里，静候风头彻底过去',
            hint: '不搏大运，安稳守拙',
            delta: { mind: 3, health: 2 },
            setFlags: { act3: 'safe' },
            recap: () => '七十年代风云变幻之际，你守拙自保，安稳熬过了寒冬。',
            outcome: () => `任外头潮起潮落，你把日子收得简简单单，反倒躲过了几桩猝不及防的大亏。`,
          },
        ],
      },
      {
        id: 'act4',
        title: (s) => post49Branch(s) === 'mainland' ? '终幕 · 春风满老街' : '终幕 · 归乡月台',
        minAge: 46,
        maxAge: 98,
        minYear: 1980,
        maxYear: 2005,
        minGapYears: 5,
        prompt: (s) => {
          const b = post49Branch(s);
          if (b === 'mainland') {
            return `八十年代春风吹遍城乡，街口喇叭放起欢快曲子，集市上重新支起一个个红火摊位，年轻一辈纷纷议论着下海经商或南下深圳特区闯荡。你抚摸着手里磨出包浆的老工具/旧算盘，看着眼前充满生机的新天地，心里百感交集。`;
          }
          return `八十年代两岸与海内外探亲的大门缓缓开启。你攥着崭新的回乡证/探亲函，提着给亲友备下的点心、药油和布料，踏上了阔别三十余年的故土火车月台。当第一声带着泥土味的熟悉乡音撞进耳膜，你站在人海里久久挪不动步子。`;
        },
        options: [
          {
            id: 'embrace-spring',
            label: (s) => post49Branch(s) === 'mainland'
              ? '拿出半生手艺与积蓄帮衬晚辈开张新局，笑着看新时代接过接力棒'
              : '沿着记忆走回老屋巷口，祭拜先人、把三十载离散的思念倾诉给故土亲人',
            hint: '跨越近一个世纪的沧桑，终见山河春暖',
            delta: { mind: 7, relation: 7, fame: 5, health: 3 },
            economyDelta: (s) => post49Branch(s) === 'mainland' ? { cash: 3 } : {},
            recap: () => '八十年代春风拂面，半生漂泊与坚守终迎来温柔新篇。',
            outcome: (s) => post49Branch(s) === 'mainland'
              ? `新招牌挂起来那天鞭炮震天响。你坐在藤椅上晒着暖阳，想起民国年间的风雪战火，忍不住轻叹：好日子到底还是赶上了。`
              : `老巷口那棵槐树比记忆里粗了一大圈，故乡亲人拉着你的手哭了又笑。隔海半生，你终于真真切切地回家了。`,
            fact: (s) => post49Branch(s) === 'mainland'
              ? '八十年代春风之际以半生手艺扶助晚辈重开新局，欣见世道回暖。'
              : '八十年代阔别三十余载踏上故土归乡探亲，圆了半生思乡旧梦。',
            endingFact: true,
          },
        ],
      },
    ],
  },
];
