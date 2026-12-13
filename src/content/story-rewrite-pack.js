// 主线抉择文学化重塑包 + 前十核心家庭专属本土剧情抉择 + 时代锚点去说明书化修缮
// 严守兼容：保留全部既有 decision.id / option.id 与状态钩子，仅升级玩家可见文案并补入 10 桩原生家庭专属戏。

const CORE_DECISION_REWRITES = {
  education: {
    title: '六岁开蒙 · 灯下的那张书桌',
    prompt: '六岁开春，煤油灯下桌上摊着一沓粗草纸、半块松烟墨和几枚攒了一冬的铜元。{father}和{mother}低声商量着家里的嚼用，转头问你：往后这几年，你是想跟着老先生读古书、进新学堂认新字，还是早早跟着家里学一门实打实的营生手艺？',
  },
  'adolescent-direction': {
    title: '十一岁 · 少年的第一道岔口',
    prompt: '转眼十一岁，衣袖短了一截，家里柴米账本上的紧巴你也开始看得真切。街口学堂钟声正响，铺里灶上也缺一双跑腿的好手——往后这几年，你最想把少年的气力先押在哪一头？',
  },
  marriage: {
    title: '十八岁 · 堂前红帖与心事',
    prompt: '刚满十八，媒婆或族中长辈提着红帖踏进院门，满口夸着那户人家勤快殷实。{mother}在灯下替你理着衣领轻声问你的主意——这门亲事，是当面谈清家用与志向后喜结连理，还是先把眼前的生计立稳再说？',
  },
  'family-future': {
    title: '成家之后 · 屋檐下的烟火',
    prompt: '成家安顿下来，邻里长辈见了面总笑着打趣什么时候添丁进口。深夜你算着手里余粮、房租与医药开销，心里掂量着是抚育一个孩子承接烟火、贴补家中年幼晚辈，还是先把精力留给眼前的二人日子。',
  },
  'adult-partnership': {
    title: '二十六岁 · 人海里的知心人',
    prompt: '这些年独身在外打拼，日子倒也练得利索。偏偏在往来同业与街坊之间，出现了一位谈得来、脾性也合拍的知心人，彼此试探了大半年，今夜对方终于挑明心意——你是愿携手同居过日子、各自保留住处相伴，还是洒脱守住清净独身？',
  },
  'marriage-conflict': {
    title: '煤油灯下的深夜争执',
    prompt: '月底算完家账，盒子里只够接住一桩紧事：你想寄钱接济老家或补一笔生意窟窿，{spouse}却早已指着这笔钱交房租、抓药或照应自家老人。争执声在夜深时分格外刺耳，气话脱口而出之前，你怎么收住这一晚？',
  },
  'household-reserve': {
    title: '而立之前 · 压箱底的一份底气',
    prompt: '快到三十岁，世道冷暖也尝过几回。手里头好不容易攒下一点余量，却远远不够样样周全——你是宁可添些实在家底银钱、保住身子骨少熬夜，还是拿去走动关键人情结交靠山？',
  },
  'midlife-responsibility': {
    title: '三十五岁 · 压在肩上的几副担子',
    prompt: '人到三十五，头顶上是日渐苍老的双亲，身旁是柴米油盐的小家，外头还有同行旧友的托付。一天拢共十二个时辰，精力实在劈不开两半，这几年你打算先倾力接住哪一头？',
  },
  'experience-handover': {
    title: '三十八岁 · 半生心血留给谁',
    prompt: '摸爬滚打近四十载，你在行当里攒下的诀窍、吃过的暗亏和摸清的门道，早已是拿银钱换不来的真本事。灯下回首，你打算带出一个信得过的徒弟晚辈、整理成自家传家手记，还是写出来惠及更多同路人？',
  },
  'midlife-health-response': {
    title: '四十六岁 · 身子骨头一回敲响警钟',
    prompt: '近几个月夜里总醒、胸口发闷，白日干活也比往年喘得厉害。以前咬牙熬两宿便过去的小毛病，这回竟拖了大半年还不见轻——是痛快花钱请好大夫细看减班休养，还是咬牙硬撑着把账挣完？',
  },
  'public-life-contact': {
    title: '1925 · 街头的传单与呐喊',
    prompt: '五卅风潮席卷全城，街头贴满白底黑字标语，学生演讲、工人罢工与商界筹款救济闹得沸沸扬扬。一位熟识的同辈急匆匆跑来邀你一道搭把手——面对这股扑面而来的时代热浪，你迈不迈出这一步？',
  },
  'political-organization-application': {
    title: '1928 · 暗灯下的入社之邀',
    prompt: '几年来一起办识字班、搞救济、帮工友核账，你同地方公益社团与行业互助会的几名骨干早已处成知己。这晚散会后，经手人关上门低声问你：愿不愿意正式递交名帖成为社团骨干，从此担起更重的日常责任与风声风险？',
  },
  'political-organization-answer': {
    title: '1930 · 社团覆信到了',
    prompt: '等了近两载，经手人终于带着地方社团的正式覆信找上门来，把往后的职责、联络规矩与进退分寸一一说透。窗外夜色沉沉，你是要郑重接下这份担子、仍做外围帮手，还是就此婉拒抽身？',
  },
  'wartime-public-role': {
    title: '1937 · 烽火既起，何处安身立命',
    prompt: '炮声震碎了旧日平静，救济难民、转运伤员、传递消息桩桩十万火急。昔日同行的社团伙伴聚在昏暗茶室里商议分工——公开救济会被盯上，暗线传信更是刀尖舔血，也有人打算先护好自家老小。你怎么表态？',
  },
  'public-family-boundary': {
    title: '1940 · 迟归夜里的那场家谈',
    prompt: '近来屡屡半夜迟归、偶尔还有神色紧张的生面孔敲门，家里人眼里的担忧早就藏不住了。今晚饭桌上谁都没动几筷子，与其让亲人整夜提心吊胆猜疑，你打算把底细交待到哪一步？',
  },
  'public-detention-pressure': {
    title: '1943 · 审讯室里的刺眼灯光',
    prompt: '终究还是走漏了风声，两个便衣在巷口拦住你的去路，把你带进阴冷潮湿的问话室。炭盆烧得啪啪作响，对面的人拍着你的旧履历一字一句逼问同伙下落——这一夜的每一句话，都将改变你与身边人的后半生。',
  },
  'postwar-settlement': {
    title: '1946 · 烽烟散尽后的重整旗鼓',
    prompt: '八年抗战终于熬到了尽头，爆竹声落下去，满城却仍是物价飞涨、屋舍残破、故人半数失散的烂摊子。手头盘缠与心力有限，眼下最先要抓紧办成哪一件事，才能把散了架的日子重新拢起来？',
  },
  'post49-arrival': {
    title: '1950 · 换了天地的头一年',
    prompt: '翻过 1949 这道大坎，无论留在故土还是踏上新埠，眼前都摆着最实打实的难题：一张落脚的床铺、一份糊口的工钱、还有天各一方迟迟未归的亲友音讯。新年头一件事，你先从哪头下手？',
  },
  'public-past-after-1949': {
    title: '1951 · 旧日履历重新核对',
    prompt: '新秩序渐渐铺开，无论留居内地还是移居港台海外，都要重新填报早年经历。昔日参加过的社团、经手过的救济账与战时风波如今各有各的问法，面对桌上那张空白登记表，你打算怎么落笔？',
  },
  'later-life-livelihood': {
    title: '知天命之年 · 五十岁后的谋生盘算',
    prompt: '转眼年过半百，两鬓早已染白。早年摸熟的行当在战火与世变里改头换面了好几轮，眼下筋骨虽还硬朗，却也经不起年轻时那般拼命熬夜——这后半截光阴，你想怎样继续安稳谋生？',
  },
  'later-life-relationships': {
    title: '花甲之年 · 珍重眼前人与远方信',
    prompt: '迈入六十岁，通讯录里旧识的名字渐渐划掉了一半，有些远方地址寄去十封信也不见回音，倒是身旁的街坊与晚辈日日照面。有限的脚力与心神，往后最想多留给谁？',
  },
  'late-life-care': {
    title: '古稀之年 · 晚境照料的体面安排',
    prompt: '七十岁后明显觉得腿脚发沉、夜里怕冷，一场小风寒也要躺上半个月。趁着如今耳聪目明、还能自己拿主意，你把老伴、晚辈或熟识街坊请到跟前，打算把往后的照料与体面规矩先说个明白。',
  },
  'late-life-record': {
    title: '耄耋回望 · 留给后世的一页墨痕',
    prompt: '活到八十岁，清末的灯笼、民国的车铃、抗战的警报与新世纪的广播全走过了一遍。桌上的老铁盒里躺满一辈子攒下的契纸、书信与旧照——趁手还握得稳笔，你想怎样把这一生留给后来人？',
  },
  'business-customer-terms': {
    title: '半路变卦的老主顾',
    prompt: '原料早已买齐、作坊里活也干了一大半，老主顾却忽然登门要求大改尺寸规格，还笑嘻嘻地想照原价结算。身后是等着发薪的伙计和催款的料行，这笔烫手生意你怎么回？',
  },
  'route-d21-1941': {
    title: '纸贵如金的半张版面',
    prompt: '战时新闻纸断供，价钱涨得比米还狠，明早的报纸硬生生被砍掉了一半版面。社里广告、战讯、民生告示和穷作者盼着糊口的副刊稿全挤在排字架上——主笔把红铅笔递到你手里，你删哪一块？',
  },
  'southwest-housing-ration-1937': {
    title: '1937 · 迁川前后的安家三难',
    prompt: '江风带着焦味吹过汉口与重庆的石梯。房东周碧云按人头水电重谈租约，厂里宿舍床位还在排长队，母亲叶秀芳又舍不得丢下刚攒熟的一批老食客。一家人眼下精力有限，你先去帮衬哪一头？',
  },
  'southwest-air-raid-1939': {
    title: '1939 · 警报拉响后的茫茫人海',
    prompt: '尖厉的防空警报撕破重庆上空，满街人潮往防空洞狂奔。父亲还在江北仓区点货，母亲和房东守在院里，妹妹静宜去了学堂——烟尘刚落、消息混乱，你提着灯笼先往哪一处寻人？',
  },
  'southwest-warworker-path': {
    title: '1943 · 山城迁厂的第一份正经差事',
    prompt: '嘉陵江岸机器轰鸣不断，你在重庆江北渐渐长大，厂务仓管、机修车间、诊所病案室、后方伤病转运与地方防空救济处同时贴出了学徒与试工告示。每一处工钱、辛苦与风险都大不相同，你打算挑哪一份作为人生头一桩正经差事？',
  },
  'route-southwest-wartime-warehouse-supply-1944': {
    title: '1944 · 领料单上凭空少了一箱',
    prompt: '前线催着赶工，仓房盘点却偏偏短了一只编号机件箱。你经手了入库，父亲核过出库，管事赵克俭满头大汗限你天黑前给个明白交代——怎么把这笔糊涂账查个水落石出？',
  },
  'southwest-transition-1948': {
    title: '1948 · 留川还是回汉口的十字路口',
    prompt: '战后迁建厂面临缩编与回迁，码头的轮船票一票难求。父母念着故土老屋，静宜在重庆有了牵挂，你手里的岗位工龄与租约眼看年底到期——进退之间，你替自己先定哪一步？',
  },
  'f15-public-contact-1945': {
    title: '1945 · 胜利前夜的住区互助站',
    prompt: '战火将熄，住区里却涌来大批失所难民与欠薪工人，识字代写、核对寻人名单、照料伤病桩桩缺人。熟识的厂区干事请你抽空搭把手——你是投身热闹的公开互助，还是先守稳自家饭碗？',
  },
  'f15-public-family-boundary-1946': {
    title: '1946 · 晚归后的家门深谈',
    prompt: '连着几个礼拜奔波在厂区互助站和街面请愿之间，回家时桌上饭菜早就凉透。父母、妹妹静宜各有各的差事与安稳日子，面对家人欲言又止的眼神，你打算把外头的风声说到几分？',
  },
  'f15-political-application-1947': {
    title: '1947 · 厂区互助会的入社请帖',
    prompt: '在厂区奔走了两年，几位同甘共苦的工友骨干正式邀你加入地方互助社团，把往后的常年事务与风声风险摊在桌上讲透。门外江雾弥漫，你递不递这份入社帖？',
  },
  'f15-public-role-1948': {
    title: '1948 · 风雨欲来时的去留担当',
    prompt: '金圆券崩盘、工厂裁员、街面盘查一日紧似一日。有人劝你挑起高风险的暗线联络，有人拉着你继续做公开难民救济，也有人悄悄收拾行李打算退出风波。这关口你站在哪一边？',
  },
  'f15-political-answer-1949': {
    title: '1949 · 迟来的社团覆信',
    prompt: '大变局前夕，旧日经手人冒雨送来迟到的正式覆信。世道眼看就要换天，你是接过这份沉甸甸的社团职责迎着浪头走，还是婉拒转身顾好小家？',
  },
};

// 为前 10 个原本只有 2 桩家庭抉择的核心家庭，各补入 1 桩极具本土色香味的原生家庭大戏！
const EXTRA_FAMILY_STORY_DECISIONS = [
  {
    id: 'fam-story-subeipoor-1925',
    families: ['subeipoor'],
    year: 1925,
    maxYear: 1949,
    title: '秋收暴涨的田租与河埠船契',
    prompt: '秋风刚黄了稻穗，管租人赵有德便带着算盘来田头宣称今年田主加收两成“水捐”。{father}蹲在田埂上抽旱烟一声不吭，船娘冯三姐则悄悄告诉你，河埠刚空出一个跑短途运杂粮的帮工位，只是得凑半袋粮做押金。',
    options: [
      {
        id: 'petition-rent-together',
        label: '联合邻户丁友顺等五家佃户一起找田主讲理，凭历年收成账把水捐压回一半',
        delta: { fame: 4, network: 3, mind: 2, relation: 2 },
        economyDelta: { grain: 1.5 },
        fact: '1925 年联合乡邻凭历年田账与田主据理力争，替村里压下了苛捐。',
      },
      {
        id: 'take-boat-side-gig',
        label: '趁农闲押半袋粮跟冯三姐跑河埠运货，先把今年欠租的窟窿挣平',
        delta: { craft: 3, body: 2, network: 2 },
        economyDelta: { cash: 2.5, grain: -0.5 },
        channels: ['market', 'conversation'],
        fact: '1925 年农闲随河埠船娘运粮贴补家用，头一回见识了运河两岸市面。',
      },
      {
        id: 'endure-and-save-seed',
        label: '不惹田主翻脸，省吃俭用交清租粮，死死护住明年开春的留种麦',
        delta: { mind: 2, position: 1, health: -1 },
        economyDelta: { grain: 1 },
        fact: '1925 年忍痛交清加租，死守住开春留种粮没让田地断根。',
      },
    ],
  },
  {
    id: 'fam-story-jiangnanshen-1926',
    families: ['jiangnanshen'],
    year: 1926,
    maxYear: 1949,
    title: '沈家藏书楼的典籍与新学经费',
    prompt: '连年兵乱加上田租拖欠，沈家老宅屋漏偏逢连夜雨。上海一家大书局派人登门，愿出高价收走祖上传下的三箱宋元刻本善本；可{father}摸着泛黄书脊彻夜难眠，而县里明德女学正缺一笔冬日修缮与助学款。',
    options: [
      {
        id: 'keep-books-tighten-belt',
        label: '婉拒书商高价，自己省衣缩食兼职抄稿，替沈家守住这三箱百年藏书',
        delta: { knowledge: 4, fame: 4, relation: 3 },
        economyDelta: { cash: -1.5 },
        fact: '1926 年家计艰难之际力保祖传善本不散佚，守住江南书香家风。',
      },
      {
        id: 'sell-duplicates-fund-school',
        label: '只挑出有复本的几套典籍售予书局，一半贴补家用、一半捐作寒门学子助学金',
        delta: { fame: 5, network: 3, mind: 3 },
        economyDelta: { cash: 4 },
        fact: '1926 年变卖藏书复本既解家计之急，又资助了县里寒门女学子。',
      },
      {
        id: 'donate-to-public-library',
        label: '说服父亲将残本造册寄存县立藏书楼，留名题跋让满城读书人共读',
        delta: { fame: 6, knowledge: 3, network: 4 },
        channels: ['books', 'newspaper'],
        fact: '1926 年将家藏古籍复本寄存县立藏书楼供众阅览，赢得学界敬重。',
      },
    ],
  },
  {
    id: 'fam-story-shanghaigongshang-1927',
    families: ['shanghaigongshang'],
    year: 1927,
    maxYear: 1949,
    title: '租界风潮里的洋纱期货与女工工潮',
    prompt: '1927 年春上海滩风云骤变，黄浦江面汽笛凄厉。恒丰货栈抛来一批价格低得反常的急售洋纱，账房孙立根直呼百年难遇；同一天，后院织造作场女工徐云带着几位姐妹来敲账房门，求厂里在物价飞涨时先补发半个月米贴。',
    options: [
      {
        id: 'pay-workers-first',
        label: '先拿现钱给作场工友发足米贴稳住人心，宁可错过那批低价洋纱',
        delta: { fame: 5, relation: 5, mind: 2 },
        economyDelta: { cash: -3 },
        fact: '1927 年上海滩动荡之际先发工友米贴稳住厂心，赢得极厚人望。',
      },
      {
        id: 'buy-yarn-promise-bonus',
        label: '借钱庄短拆吃下这批急售洋纱，同时与徐云立下书面字据承诺月底加发红利',
        delta: { network: 3, position: 3, mind: 2 },
        economyDelta: { toolsAndStock: 4, cash: -2, debt: 2 },
        fact: '1927 年大胆吃下急售洋纱并立约分润工友，在乱市里杀出一条商路。',
      },
      {
        id: 'hold-gold-wait-storm',
        label: '看不准时局绝不冒进，把现钞换成金条汇票压箱底，只维持作场半班运转',
        delta: { mind: 3, position: 2 },
        economyDelta: { cash: -3, goldOrFx: 2 },
        fact: '1927 年时局未明之际收缩盘口、改持硬通货，稳稳避过商战暗礁。',
      },
    ],
  },
  {
    id: 'fam-story-sichuanmedicine-1926',
    families: ['sichuanmedicine'],
    year: 1926,
    maxYear: 1949,
    title: '川西瘟热与老药铺的真伪川贝',
    prompt: '入夏川西坝子闷热多雨，邻乡突发时令暑疫，清热药材一夜涨价三倍。药材行送来一批成色掺假的次等川贝，开价便宜一半；与此同时，城外十余户穷苦病家正捧着铜板在药铺门口苦苦排着长队。',
    options: [
      {
        id: 'reject-fake-open-free-tea',
        label: '当众退回掺假川贝，支起大锅熬凉茶平价施药，宁亏本钱绝不砸百年招牌',
        delta: { fame: 6, relation: 5, craft: 2 },
        economyDelta: { cash: -2.5 },
        fact: '1926 年川西暑疫时怒退伪药并平价施茶救治乡邻，口碑传遍坝子。',
      },
      {
        id: 'compound-affordable-formula',
        label: '连夜请教老坐堂改配平价对症草药方，既保疗效又让穷街坊抓得起药',
        delta: { craft: 4, knowledge: 3, fame: 4 },
        economyDelta: { cash: 1.5 },
        fact: '1926 年暑疫中改配平价对症验方，救人无数且保住药铺元气。',
      },
    ],
  },
  {
    id: 'fam-story-guanzhong-1928',
    families: ['guanzhongirrigation'],
    year: 1928,
    maxYear: 1949,
    title: '大旱前夜的闸口争水',
    prompt: '1928 年关中天旱少雨，河渠见底，上下游两个村子为争两炷香的浇地水时扛着铁锹在闸口剑拔弩张。渠首何老成嗓子喊哑了也压不住场，人群里有人高喊砸开上游木闸抢水。',
    options: [
      {
        id: 'mediate-water-schedule',
        label: '跳上石坝亮出历年刻字水牌，力主两村按保苗急缓轮流夜浇，硬把械斗压了下去',
        delta: { fame: 5, mind: 4, network: 3, relation: 3 },
        fact: '1928 年关中大旱前夕凭水牌公议化解两村闸口械斗，保住渠坝完好。',
      },
      {
        id: 'dig-emergency-well',
        label: '不等官府也不抢别人水，连夜带自家和亲邻在低洼处打土井自救并囤粮',
        delta: { body: 3, craft: 3, position: 2 },
        economyDelta: { grain: 2, cash: -1 },
        fact: '1928 年关中大旱前抢打应急水井、提前囤粮，为全家熬过荒年攒下生机。',
      },
    ],
  },
  {
    id: 'fam-story-xianartisans-1926',
    families: ['xianartisans'],
    year: 1926,
    maxYear: 1949,
    title: '围城阴影下的城门修车急活',
    prompt: '1926 年西安城外风声骤紧、粮煤渐断。一位赶着骡车的商队掌柜摸黑敲开德顺修理铺，车轴断成了两截，愿出双倍现洋求连夜打铁焊修以便天亮前出城；可城防巡兵刚贴出告示严禁夜里生炉敲打。',
    options: [
      {
        id: 'repair-quietly-for-grain',
        label: '用湿麻袋捂住风箱减声，连夜帮商队修好车轴，不要虚钞只要两袋实在麦粉',
        delta: { craft: 4, mind: 3 },
        economyDelta: { grain: 3 },
        fact: '1926 年西安危局前夕连夜抢修商队断轴，换回救命麦粉帮全家熬过围城。',
      },
      {
        id: 'refuse-risk-keep-safe',
        label: '不冒夜犯宵禁之险，留商队在后院避风，天亮开市后再按公道价钱细修',
        delta: { mind: 2, relation: 3, position: 2 },
        economyDelta: { cash: 1.5 },
        fact: '1926 年围城风声里稳妥避险、善待困城商客，安然守住铺面。',
      },
    ],
  },
  {
    id: 'fam-story-shanghailabor-1926',
    families: ['shanghailabor'],
    year: 1926,
    maxYear: 1949,
    title: '棚户夜雨与工友互助储金会',
    prompt: '沪东棚户区连下三天暴雨，屋顶油毛毡漏成水帘，同车间一位挡车大姐摔断了腿面临被工头开除。工友们凑在昏暗煤球炉旁商量办一个每月每人出一角钱的互助储金会，大家齐刷刷看向识字又公道的你。',
    options: [
      {
        id: 'run-mutual-fund',
        label: '接下账本义务替工友管好互助储金，一分一厘当众挂墙公示',
        delta: { network: 5, fame: 4, relation: 4, mind: 2 },
        economyDelta: { cash: -0.5 },
        fact: '1926 年在沪东棚户牵头管起工友互助储金账，急难之际救活多户同班姐妹弟兄。',
      },
      {
        id: 'night-school-upgrade',
        label: '捐出一份心意，其余精力咬牙去补习机修算账，盼早日跳出最苦的挡车班',
        delta: { knowledge: 4, craft: 3, mind: 2 },
        economyDelta: { cash: -0.5 },
        fact: '1926 年棚户困苦之际坚持夜校苦读，蓄力寻求脱贫翻身之机。',
      },
    ],
  },
  {
    id: 'fam-story-northeastrail-1928',
    families: ['northeastrailworkers'],
    year: 1928,
    maxYear: 1949,
    title: '大雪封道夜的机车检修令',
    prompt: '关外零下三十度暴雪夜，一列运煤专列在宽城子站外熄火卡死。外籍监工裹着貂皮大衣站在暖室里下死令，限工段两小时内顶着白毛风爬车底修好连杆，修不好全班扣发半月工钱。',
    options: [
      {
        id: 'lead-repair-safely',
        label: '带老工友先垫木楔锁死车轮防溜车，顶着严寒联手修通机车保住全班饭碗',
        delta: { craft: 5, fame: 5, relation: 4, health: -2 },
        economyDelta: { cash: 2.5 },
        fact: '1928 年关外暴雪夜严守安全规程抢通熄火机车，保住全班工友工钱。',
      },
      {
        id: 'demand-safety-gear',
        label: '联合领工周连山据理力争：不发棉手套和热姜汤绝不让弟兄贸然钻车底',
        delta: { mind: 4, network: 4, position: -1, health: 2 },
        fact: '1928 年暴雪抢修夜联合工友争得防寒保护，免去了冻伤惨剧。',
      },
    ],
  },
  {
    id: 'fam-story-qiaoxiang-1927',
    families: ['guangdongqiaoxiang'],
    year: 1927,
    maxYear: 1949,
    title: '一封迟到半年的南洋银信',
    prompt: '秋雨打湿骑楼石阶，盼了整整半年的南洋侨批终于由水客送到镇上——汇款比往年少了一半，信纸背面用极小的字写着南洋橡胶价暴跌、海外谋生同样艰辛，而家里正打算起新屋还是送你去省城读书。',
    options: [
      {
        id: 'invest-education-trade',
        label: '劝住家里停建新屋面子工程，把宝贵侨汇拿去省城读书或学一门实业本领',
        delta: { knowledge: 5, mind: 3, position: 2 },
        economyDelta: { cash: -1 },
        fact: '1927 年南洋侨汇缩水时劝家停建虚面工程，改将银钱投于读书立业。',
      },
      {
        id: 'save-gold-for-kin',
        label: '把这笔血汗汇款换成实打实的金银存下应急，并写一封报喜不报忧的宽心回批',
        delta: { relation: 4, mind: 3 },
        economyDelta: { goldOrFx: 1.5 },
        fact: '1927 年深体海外亲人艰辛，妥存侨汇并寄出宽心家书。',
      },
    ],
  },
  {
    id: 'fam-story-coastal-1927',
    families: ['guangdongcoastal'],
    year: 1927,
    maxYear: 1949,
    title: '台风前夜的最后一班省港澳客轮',
    prompt: '天文台挂起风球，海面翻起白浪。一船准备赶往香港的绸缎药材急货压在码头，货主急得团团转，愿加三成水脚请熟悉的沿海客货班帮忙押船抢渡；可老舵公盯着乌云密布的天色直摇头。',
    options: [
      {
        id: 'store-safely-wait-storm',
        label: '听老舵公劝绝不拿命赌风浪，连夜帮货主把货搬进高地干仓防潮，台风过后再发船',
        delta: { fame: 5, mind: 4, network: 3 },
        economyDelta: { cash: 2 },
        fact: '1927 年台风前夜力劝停航并妥善护货入仓，凭老成信用赢得港商常年托付。',
      },
      {
        id: 'take-inland-river-route',
        label: '巧改内河小驳船绕道避风抢运半批急药，既避海险又解了香港药行燃眉之急',
        delta: { craft: 4, network: 4, health: -1 },
        economyDelta: { cash: 4 },
        fact: '1927 年台风天巧走内河驳船抢运急药抵港，赚得厚利与商界赞誉。',
      },
    ],
  },
];

// 时代锚点中残余的第四面墙吐槽句修缮
const ERA_ANCHOR_REWRITES = {
  'ccp-founding-1921': {
    knownText: '你从几份晚到的报刊与学堂师友低语里，模糊听闻上海与嘉兴一带新成立了一个主张救国改制的新兴政党。彼时你尚年少，并不知这场静悄悄的聚会将在往后数十年里翻覆整个中国。',
    fact: '1921 年中国共产党成立的消息经报刊零星传入坊间，当时你尚在年少。',
  },
  'may-fourth-1919': {
    fact: '1919 年五四风潮席卷南北，罢课罢市与街头传单头一回闯入年少的视野。',
  },
  'land-change-1949': {
    fact: '1949 年政权更替，旧日租契与田亩秩序随之迎来剧变。',
  },
};

export function applyStoryRewrites(C) {
  // 1. 文学化重写核心主线抉择与旧合规体抉择
  (C.decisions || []).forEach((dec) => {
    const rw = CORE_DECISION_REWRITES[dec.id];
    if (rw) {
      if (rw.title) dec.title = rw.title;
      if (rw.prompt) dec.prompt = rw.prompt;
    }
    // 清理选项里残留的说教括号/冷漠句
    (dec.options || []).forEach((opt) => {
      if (typeof opt.label === 'string') {
        opt.label = opt.label
          .replace(/，不进入机构、不取得额外权限/g, '，仅守在分内帮手而不涉深水')
          .replace(/，并把已经掌握的联系边界说清/g, '，把往来事务交代清楚体面抽身')
          .replace(/，把未知和他人指控分开/g, '，绝不胡乱攀扯旁人');
      }
      if (typeof opt.fact === 'string') {
        opt.fact = opt.fact
          .replace(/，未知与他人指控没有被写成事实/g, '，实事求是未攀扯旁人')
          .replace(/，申请与正式接收被分开记录/g, '，静候社团覆信')
          .replace(/；后果只按后来能够确认的事实记录/g, '，终未出卖任何故人')
          .replace(/，并保留拒绝、失败与退出边界/g, '，始终守住做人分寸');
      }
    });
  });

  // 2. 注入 10 桩前十核心家庭原生专属抉择（幂等防重）
  const existingIds = new Set((C.decisions || []).map((d) => d.id));
  EXTRA_FAMILY_STORY_DECISIONS.forEach((dec) => {
    if (!existingIds.has(dec.id)) {
      C.decisions.push(dec);
      existingIds.add(dec.id);
    }
  });

  // 3. 修复时代锚点中的第四面墙句子
  (C.events || []).forEach((ev) => {
    const rw = ERA_ANCHOR_REWRITES[ev.id];
    if (!rw) return;
    if (rw.knownText) ev.knownText = rw.knownText;
    if (rw.unknownText) ev.unknownText = rw.unknownText;
    if (rw.fact) ev.fact = rw.fact;
  });

  // 4. 清理 dyn-dec-marriage-autonomy：标记 requiresSingle: true，杜绝已婚后再弹催婚！
  const marAuto = (C.decisions || []).find((d) => d.id === 'dyn-dec-marriage-autonomy');
  if (marAuto) {
    marAuto.requiresSingle = true;
  }

  // 5. 修复 dyn-ev-enterprise-boom / payroll：1956-1978 大陆公私合营后不再弹私营字号老客加单，并拉长冷却防重复
  (C.ordinaryEvents || []).forEach((ev) => {
    if (ev.id === 'dyn-ev-enterprise-boom' || ev.id === 'dyn-ev-enterprise-payroll') {
      ev.excludeMainlandPlannedEra = true;
      ev.repeatCooldown = 10;
    }
  });
}
