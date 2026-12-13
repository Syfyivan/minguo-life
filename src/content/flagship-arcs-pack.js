// 四大样板家庭专属 4 幕家族列传 + 民国男女专属 4 幕身世线（共 6 大新剧目 24 幕深度分支）
// 严守民国至近现代写实文学质感：零第四面墙、零公文免责腔、深度响应前幕抉择、男女处境差异与 1949 后去向。

function post49Zone(state) {
  const ch = state.post1949Choice || 'mainland';
  if (ch === 'mainland') return 'mainland';
  if (['hong-kong', 'taiwan', 'macau'].includes(ch)) return 'hktwmo';
  return 'overseas';
}

function isFemale(state) {
  return state.identity?.gender === '女';
}

function isUrbanFamily(state) {
  return ['shanghaigongshang', 'shanghailabor', 'tianjinclerks', 'hankoucommerce', 'hankouport', 'xianartisans', 'southwestwarworkers', 'sichuanmedicine'].includes(state.familyKey);
}

export const FLAGSHIP_STORY_ARCS = [
  // =========================================================================
  // 家族列传一（苏北贫农家专属）：《清河租契 · 运河田埂记》
  // =========================================================================
  {
    id: 'arc-fam-subeipoor',
    title: '清河租契 · 运河田埂记',
    category: 'family-saga',
    families: ['subeipoor'],
    summary: '一张沾着运河泥印的红字租契，拴住了清河埠几户佃农三代人的口粮、尊严与去留。',
    initCast: () => ({
      steward: '赵有德',
      peer: '丁友顺',
      boatman: '李德旺',
      matchmaker: '孙二妈',
    }),
    startCondition: (state) => state.familyKey === 'subeipoor' && state.age >= 14 && state.age <= 23 && state.year <= 1942,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 青苗春荒与红印租契',
        minAge: 14,
        maxAge: 23,
        minGapYears: 0,
        prompt: (s, arc) => {
          const girlAngle = isFemale(s)
            ? `${arc.cast.steward}斜睨了你一眼，阴阳怪气地对父母说：“要不把丫头签进城里东家纺厂做三年包身工，抵掉这季春租也省得家里多张嘴。”门外${arc.cast.matchmaker}正巧路过，急忙在窗根下向你使眼色。`
            : `${arc.cast.steward}把算盘珠子拨得噼啪响，逼着你和父亲在“秋收加收三成水捐”的红契上按手印；院外运河挑货短工${arc.cast.boatman}蹲在磨盘边，低声说河埠夜里缺力夫，拼十天就能挣出半袋糙米。`;
          return `开春青黄不接，缸底只剩两碗红薯干。清河埠管租人${arc.cast.steward}带着两个打手踏进土坯院，拍出一张加息的新租契，说是去年水涝的旧欠今年要利滚利。同龄乡邻${arc.cast.peer}躲在篱笆外替你捏着一把汗。${girlAngle}`;
        },
        options: [
          {
            id: 'rally-tenants',
            label: '翻出历年交租木筹，联合丁友顺等几户佃户当众算清旧账顶回加息红契',
            hint: '硬碰管租人风险不小，但能在村里立住骨气与乡邻威望',
            delta: { fame: 5, network: 3, mind: 3, relation: 2 },
            setFlags: { act1: 'rally', stewardGrudge: true },
            recap: () => '春荒时你联合清河埠几户佃户亮出旧租筹，硬生生顶回了管租人赵有德的加息红契。',
            outcome: (s, arc) => `你大声念出近三年丰歉收成和已交的斤两，引来半个村子围在场院帮腔。${arc.cast.steward}见众怒难犯，铁青着脸收起红契冷哼一声：“好个嘴利的后生，咱们秋后再慢慢算！”乡邻们纷纷拍着你的肩，从此都拿你当能拿主意的人。`,
            fact: () => '年少春荒之际联合清河埠佃户核对旧租筹，当众顶回管租人加收的三成横租。',
          },
          {
            id: 'earn-outside',
            label: (s) => (isFemale(s)
              ? '拒绝包身卖契，托孙二妈引荐去正规纱厂做活契女工挣现钱赎租'
              : '跟着李德旺去运河码头连扛十夜麻袋，拿血汗现钱堵住赵有德的嘴'),
            hint: '吃尽苦头伤些筋骨，却靠自己挣出现银和外头眼界',
            delta: { body: 2, health: -2, craft: 3, position: 2 },
            economyDelta: { cash: 1.8 },
            channels: ['conversation', 'market'],
            setFlags: { act1: 'outside', stewardGrudge: false },
            recap: (s) => (isFemale(s)
              ? '你拒签包身卖契，靠自己做活契女工挣回现银替家补上春租。'
              : '你跟着运河短工李德旺连熬十夜扛麻袋，硬靠血汗现钱堵住了管租人的嘴。'),
            outcome: (s, arc) => (isFemale(s)
              ? `你在${arc.cast.matchmaker}见证下只签按月结薪的活契，咬牙熬过头两个月夜班，把亮闪闪的银角子拍在灶台上。父母红着眼眶再没提过“卖身抵租”四个字，你也头一回尝到自己挣钱的底气。`
              : `十夜下来你肩头磨破两层皮，却实打实把现钞拍在${arc.cast.steward}算盘上。${arc.cast.boatman}递来一碗烧酒笑道：“小子有种，往后运河埠头有活头一个叫你。”`),
            fact: () => '春荒之年宁吃苦力之劳也不签卖身红契，靠外出挣现银保住家门体面。',
          },
          {
            id: 'sign-defer',
            label: '先忍气签下秋后分期缓契，换得今春两斗救命种子粮度过青荒',
            hint: '眼下保住全家不挨饿，但欠下管租人一份沉重字据',
            economyDelta: { grain: 2.0, debt: 2.5 },
            delta: { mind: 2, health: 2 },
            setFlags: { act1: 'defer', stewardGrudge: false },
            recap: () => '为了保住一家老小熬过春荒，你忍辱签下秋后分期缓契换回两斗救命粮。',
            outcome: (s, arc) => `按下红指印那一刻，你心里像压了块磨盘石。${arc.cast.steward}得意地吹干印泥丢下两斗糙米，可夜里看着灶锅重新冒出热气，你暗暗发誓这笔旧债早晚要一笔笔连本带利挣回来。`,
            fact: () => '春荒断顿时权衡轻重签下分期缓契，先救全家老小度过饥荒。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 大水退后的鱼鳞新册',
        minAge: 21,
        maxAge: 35,
        minGapYears: 4,
        prompt: (s, arc) => {
          const prev = arc.flags.act1 === 'rally'
            ? `自从上次你领头顶回加息红契，${arc.cast.steward}一直怀恨在心。`
            : (arc.flags.act1 === 'outside'
              ? `你在外头见了世面，一眼便看出${arc.cast.steward}手里那本所谓新册的猫腻。`
              : `${arc.cast.steward}晃着当年你按过红手印的旧缓契，趁火打劫想把你家最肥的两亩熟地也划给东家亲戚。`);
          return `一场运河秋汛冲平了清河两岸的田埂界桩。大水刚退，${arc.cast.steward}竟请来县里书吏重绘鱼鳞册，把十几户佃农辛辛苦苦开出的高地全划成了“无主荒滩”要另行起租！${prev}老街坊们挤在打谷场上焦急地望向你。`;
        },
        options: [
          {
            id: 'measure-public',
            label: '挖出埋在土底的老界石，连夜誊写联名呈文去县署与清河公所理论',
            hint: '需要一定学识或人脉，成事则保住全村熟地、大涨声望',
            delta: { knowledge: 3, fame: 6, network: 3, mind: 2 },
            economyDelta: { grain: 1.5 },
            setFlags: { act2: 'won-land' },
            recap: () => '大水冲毁田界后，你挖出老界石联名呈诉，迫使赵有德交回强划的十几亩熟地。',
            outcome: (s, arc) => `你领着大伙在淤泥里刨出清代旧界石，又把历年粮票拓印成册递进县署。书吏见铁证如山不敢兜底，当场重划回旧界。${arc.cast.steward}灰头土脸地被东家训斥一顿，清河十里乡邻从此无不服你。`,
            fact: () => '水灾退潮后寻回老界石并据理呈诉，替清河埠乡邻守住十几亩赖以活命的熟地。',
            endingFact: true,
          },
          {
            id: 'boatmen-pressure',
            label: '请运河船帮李德旺出面说和，以秋粮装船脚力相挟逼赵有德退步',
            hint: '借江湖人脉不走官司，省心保住自家与近邻田亩',
            delta: { network: 4, position: 3, relation: 2 },
            economyDelta: { cash: 1.5 },
            setFlags: { act2: 'brokered' },
            recap: () => '你托运河船帮出面斡旋，以秋运脚力相制约，逼着赵有德悄悄把地界还了回来。',
            outcome: (s, arc) => `${arc.cast.boatman}带着十几个精壮脚夫在茶馆里请${arc.cast.steward}喝了半壶粗茶，轻描淡写提了句“今年东家运往镇江的稻子还指着咱们船帮装卸”。三日后，你们几家的田界安安稳稳照旧写了回去。`,
            fact: () => '巧借运河船帮同乡人脉周旋，不打官司便保住了清河埠熟地界址。',
          },
          {
            id: 'leave-tenancy',
            label: '看透租佃无尽头，干脆结算旧账退掉薄田，把心思转往城埠手艺与新行当',
            hint: '割舍祖辈土埂，换回一身轻装与更多现钞盘缠',
            economyDelta: { cash: 3.5, debt: -2 },
            delta: { mind: 3, craft: 2, position: 2 },
            setFlags: { act2: 'left-soil' },
            recap: () => '你干脆结清租账告别受制于人的租佃生活，带着微薄盘缠转向手艺与城埠谋生。',
            outcome: () => '退掉租契那晚，你在运河堤上坐了很久。手里多了几块现洋，脚下不再被一张纸拴死，虽少了祖辈守土的安稳，却头一回觉得前路宽了一截。',
            fact: () => '水灾后决意退佃清账，摆脱世代租佃束缚另寻营生出路。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 霜夜地窖与乱世种粮',
        minAge: 31,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          const isPost = s.year >= 1950;
          if (isPost) {
            return `世道翻过新页，清河埠正清点旧日公账与救荒粮仓。昔日同龄乡邻${arc.cast.peer}风尘仆仆寻到门上，提起战乱年景里全村托你照看的那口芦苇滩秘密藏粮窖——如今村里修渠缺口粮，几户当年的老人也各奔东西，这笔留存下来的旧粮情账该怎么交割才最公道？`;
          }
          const messenger = arc.flags.act1 === 'rally' || arc.flags.act2 === 'won-land'
            ? `当年并肩护田的发小${arc.cast.peer}浑身霜露摸黑翻进院墙，压低嗓门急报：“天亮前溃兵和征粮队就要挨户搜粮，${arc.cast.steward}已经逃往城里，把村口芦苇滩那口公共种粮窖的方位漏出去了！”`
            : `寒霜压枝的三更天，发小${arc.cast.peer}气喘吁吁敲开院门，说征粮队明早进村清搜，村外芦苇滩地窖里埋着七户人家明年开春的救命稻种，眼下人人慌了神，都在等你拿个章程。`;
          return `${messenger}地窖里那二十石谷子，关系着开春全村几十口人会不会饿死。`;
        },
        options: [
          {
            id: 'scatter-grain',
            label: '连夜组织青壮把地窖稻种分担背进苇荡深处与孤寡院底，绝不留一粒给兵匪',
            hint: '彻夜冒寒奔波损些身子，却救下全村开春生机',
            delta: { health: -3, fame: 7, relation: 6, mind: 3 },
            setFlags: { act3: 'saved-village' },
            recap: () => '霜夜里你领着乡亲把整窖救命稻种转移藏妥，替清河埠保住了开春的活路。',
            outcome: (s, arc) => `你们顶着割脸的北风来回趟了四趟冰水，天蒙蒙亮时地窖已空得只剩稻壳。次日征粮队扑了空骂骂咧咧离去，开春插秧时，全村老小把头一碗新米粥端到了你家门槛前。${arc.cast.peer}红着眼说：“清河埠一辈子忘不了这一夜。”`,
            fact: () => '兵荒霜夜领众抢运藏妥全村二十石开春稻种，救活数十户乡邻。',
            endingFact: true,
          },
          {
            id: 'negotiate-quota',
            label: '拿出老账簿与少量粗粮在村口周旋应付，换征粮头目免搜芦苇滩',
            hint: '花掉些许存粮现钞周旋，免去全村流血冲突',
            economyDelta: { cash: -2, grain: -1.5 },
            delta: { network: 4, mind: 4, position: 2 },
            setFlags: { act3: 'appeased' },
            recap: () => '你独自端着账簿和凑出的粗粮在村口周旋，稳妥挡下了进村搜掠之祸。',
            outcome: () => '你在村口茶摊与带队官弁磨破了嘴皮，又塞上一笔凑出的酒水钱与两袋糙米，硬是劝得队伍绕道而去。虽肉疼破了些财，可全村老幼安然无恙，没人挨上一枪托。',
            fact: () => '乱世征粮压境时挺身周旋，以小损保全清河全村免遭搜掠。',
          },
          {
            id: 'protect-own-family',
            label: '乱世先顾自家老小，只连夜抢出自家那份口粮带着亲人避进亲戚船上',
            hint: '稳妥护住全家性命与口粮，但与村里旧情难免淡了几分',
            economyDelta: { grain: 2.0 },
            delta: { health: 2, mind: 1, relation: -3 },
            setFlags: { act3: 'self-first' },
            recap: () => '面对兵荒霜夜，你优先护住自家口粮与老小避祸，安稳躲过了劫难。',
            outcome: () => '你趁夜把自家存粮和细软搬上亲戚的乌篷船，在苇荡深处躲过三天风声。回来时村口已是一片狼藉，你抱紧怀里的粮袋默然无语——乱世里活下来，本就容不得样样周全。',
            fact: () => '兵荒之夜优先护送自家老小与口粮躲入苇荡避劫。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 运河新桥与那张泛黄旧契',
        minAge: 54,
        maxAge: 78,
        minGapYears: 6,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          const tone = arc.flags.act3 === 'saved-village'
            ? '乡亲们至今仍在修桥碑记旁念叨你当年霜夜保种的义举。'
            : (arc.flags.act2 === 'left-soil'
              ? '当年愤而退佃离乡的少年，如今两鬓都染成了运河岸边的芦花白。'
              : '当年按在红契与界石上的沧桑手印，如今早已随着旧岁月一并翻篇。');
          if (z === 'mainland') {
            return `清河运河上修起宽敞的水泥大桥，两岸连片稻浪翻金。拆修旧仓房时，${arc.cast.peer}的晚辈从泥墙砖缝里摸出一只油纸包——里头正是当年赵有德逼签的那张泛黄租契与旧木筹。${tone}大家请你给这包旧物定个去处。`;
          }
          if (z === 'hktwmo') {
            return `海峡与粤港邮路渐通，一封从苏北清河寄来的厚厚牛皮纸信落进你信箱。信里夹着运河新大桥的黑白照片，还有${arc.cast.peer}晚辈托人影印的半页旧红契——正是你少年时亲手周旋过的那段清河旧事。${tone}`;
          }
          return `远在异邦的秋日午后，同乡会转来一册苏北新修县志与一封故乡来信。信里写着清河运河架起了新桥，老租契早进了县里陈列馆，${arc.cast.peer}的后人还托人问候你这半生可曾安好。${tone}`;
        },
        options: [
          {
            id: 'donate-chronicle',
            label: '把旧租契与亲笔写就的清河往事一并捐作乡史留存，让后人记得温饱来之不易',
            hint: '留下流传后世的清河记忆，平生心结彻底舒展',
            delta: { fame: 6, mind: 6, relation: 4 },
            recap: () => '晚年你将泛黄旧租契与亲笔乡史一并留赠后世，半生运河田埂之念终得圆满。',
            outcome: () => '你在油纸包外工整写下那几年的年号与姓名，连同当年保种修堤的实情一并交给了乡里晚辈。合上笔帽那一瞬，清河运河上仿佛又响起少年时的摇橹水声。',
            fact: () => '晚年将昔年清河红契与亲历口述留赠乡史，替三代佃农留下真实印记。',
            endingFact: true,
          },
          {
            id: 'pass-to-kin',
            label: '把旧物与新桥照片收进传家木箱，回信嘱托晚辈莫忘本、莫负苦日子里帮过你的人',
            hint: '化作自家家风与晚辈念想，温暖余生',
            delta: { relation: 5, mind: 5, health: 2 },
            recap: () => '你将泛黄旧契收入传家木箱，把清河乡情与自食其力的骨气传给了下一代。',
            outcome: () => '你给故乡写了封长长的回信，又把旧照片压在案头玻璃板下。从一斗红薯干熬到今日丰衣足食，清河泥土里长出的硬骨头，足够护佑自家后人走得很远。',
            fact: () => '晚年珍藏清河旧契与运河新桥照，嘱托后人铭记故土本色与乡邻恩义。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 家族列传二（上海工商家专属）：《顾记字号 · 十里洋场浮沉录》
  // =========================================================================
  {
    id: 'arc-fam-shanghaigongshang',
    title: '顾记字号 · 十里洋场浮沉录',
    category: 'family-saga',
    families: ['shanghaigongshang'],
    summary: '一匹“顾记”棉布、两本钱庄折子与十里洋场的商战暗潮，考验着工商人家两代人的眼光与体面。',
    initCast: () => ({
      accountant: '孙立根',
      worker: '徐云',
      teacher: '唐慧贞',
      engineer: '曹克勤',
      banker: '林治平',
    }),
    startCondition: (state) => state.familyKey === 'shanghaigongshang' && state.age >= 15 && state.age <= 24 && state.year <= 1942,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 洋纱退货单与工潮暗涌',
        minAge: 15,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => {
          const genderLine = isFemale(s)
            ? `族中三叔公趁机冷笑：“姑娘家念几年女学就想摸账房钥匙？趁早把印鉴交给我管，省得把顾记败光！”女学教员${arc.cast.teacher}却在门口悄悄递给你一份洋行质检章程。`
            : `父亲顾伯衡因胸闷歇在里间，把账房钥匙重重放进你掌心：“接账房接的从来不是威风，是欠薪、退货和钱庄到期单——这头一关，看你怎么拆。”`;
          return `梅雨季刚至，洋行买办突然挑刺退回顾记三百匹棉布，拒付尾款；南市裕通钱庄襄理${arc.cast.banker}紧跟着派人催收月底短借；车间里女工${arc.cast.worker}又代表工友送来诉求单，说连加七天夜班工钱至今未清。老账房${arc.cast.accountant}急得直搓手。${genderLine}`;
        },
        options: [
          {
            id: 'audit-and-settle-workers',
            label: '先凑钱发清女工徐云一班的加班薪水，连夜查清疵布源头凭实据找洋行复验',
            hint: '动用一笔现钱稳住人心，靠真本事赢得工人与商界双重敬重',
            minCash: 2.5,
            economyDelta: { cash: -2.5 },
            delta: { fame: 5, relation: 5, knowledge: 3, mind: 2 },
            setFlags: { act1: 'workers-first', reputation: 'solid' },
            recap: () => '退货风潮中你先发清工钱稳住女工徐云，又凭详实验布记录迫使洋行认账。',
            outcome: (s, arc) => `你逐匹对照织机编号，查出是潮湿货栈淋雨而非顾记织造疵品，更当众现结了女工加班钱。${arc.cast.worker}带着姐妹们连夜赶工重整包装，洋行见挑不出毛病只得照约付清七成尾款，${arc.cast.accountant}竖起大拇指叹道：“后生可畏！”`,
            fact: () => '初掌顾记危机时先结工钱再查实据，力挫洋行刁难立稳商誉。',
          },
          {
            id: 'upgrade-looms',
            label: '请协成机器行曹克勤连夜校准织机改纺细纱，转卖本地成衣商绕开洋行卡脖',
            hint: '凭技术与新渠道破局，增长手艺与实业眼界',
            delta: { craft: 5, network: 3, position: 3 },
            economyDelta: { toolsAndStock: 1.5 },
            setFlags: { act1: 'tech-pivot', reputation: 'innovative' },
            recap: () => '你联手机器行曹克勤抢修织机改纺细布，成功开拓本埠成衣客源脱困。',
            outcome: (s, arc) => `${arc.cast.engineer}挽起袖子在机房油污里熬了两宿，把旧织机调出匀细新花样。货刚出厂就被租界百货和成衣铺抢订一空，连${arc.cast.banker}都笑着主动给顾记展了三个月信用期。`,
            fact: () => '借助机器行技师革新织造工艺，成功摆脱单一洋行压价困局。',
          },
          {
            id: 'mortgage-and-cut',
            label: '请钱庄林治平折价抵押存布渡过到期账，暂且缩减班次守住现金流',
            hint: '不冒大险稳住家底，但工友情绪与口碑略受些影响',
            economyDelta: { cash: 1.5, debt: 2 },
            delta: { mind: 3, position: 1, relation: -2 },
            setFlags: { act1: 'conservative', reputation: 'cautious' },
            recap: () => '退货风潮里你选择折价押货、缩班保现，稳稳守住了顾记资金链。',
            outcome: (s, arc) => `${arc.cast.banker}叹了口气按老交情放了应急款，作场裁减了夜班。危机虽平安熬过，可${arc.cast.worker}离厂前那句“商号算得清银元，算不清姐妹们冷灶”一直在你心头萦绕了很久。`,
            fact: () => '商号遇挫时果断押货缩班保住现金流，稳住家业根基。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 霓虹商战与吞并帖',
        minAge: 23,
        maxAge: 36,
        minGapYears: 4,
        prompt: (s, arc) => {
          const girlPlot = isFemale(s)
            ? '更棘手的是，三叔公暗中收了买办好处，竟在同业公会上放风说顾记迟早要换男东家、逼你低价让股！'
            : '银根骤紧之下，几家老纱号接连停机，同行私下都在猜顾记能撑过几个月底。';
          const prev = arc.flags.act1 === 'workers-first'
            ? `车间女工${arc.cast.worker}和老账房${arc.cast.accountant}齐齐站在你身后表态愿共渡难关。`
            : (arc.flags.act1 === 'tech-pivot'
              ? `外商看中的，正是你和${arc.cast.engineer}这两年改出的精纺细布销路。`
              : `钱庄${arc.cast.banker}私下托人传话，说若再不引入新资金，年底银根怕要彻底抽紧。`);
          return `倾销货如潮水般涌进上海滩，租界霓虹夜夜闪烁，华商小厂却步步维艰。一家实力雄厚的洋商财团突然派买办送来烫金并购帖，愿出高价买断“顾记”老招牌与全部地契。${girlPlot}${prev}`;
        },
        options: [
          {
            id: 'joint-stock-defend',
            label: '联合唐慧贞、曹克勤与老主顾募股改制，堂堂正正把顾记老招牌守在自己手里',
            hint: '肩负沉重实业责任，但保住独立招牌与极高业界声望',
            delta: { fame: 6, network: 5, position: 4, mind: 3 },
            economyDelta: { toolsAndStock: 2.5 },
            setFlags: { act2: 'defended-brand' },
            recap: () => '面对洋商高价吞并，你联合良师益友募股改制，硬生生守住了顾记招牌。',
            outcome: (s, arc) => `你在同业公会摊开十年清白账册，${arc.cast.teacher}与${arc.cast.engineer}当场签字入股，${arc.cast.banker}也补上信用背书。买办悻悻收起并购帖，十里洋场从此都知道顾记这块招牌拿钱砸不弯。`,
            fact: () => '倾销寒潮中拒绝洋商吞并，成功集股改制保住民族老字号招牌。',
            endingFact: true,
          },
          {
            id: 'boutique-pivot',
            label: '把笨重老厂房租出减负，保留核心技师转做高利精细成衣与设计工坊',
            hint: '船小好调头，进退自如兼顾稳健盈利',
            economyDelta: { cash: 4.5, property: 1.5 },
            delta: { craft: 4, mind: 4, position: 3 },
            setFlags: { act2: 'boutique' },
            recap: () => '你果断缩重资产、转做精细成衣与设计工坊，在商战寒冬里轻装站稳。',
            outcome: () => '旁人都笑你放弃大厂体面，可半年后战云逼近、大厂频频断料停工，你这间精干工坊却靠定制细布与成衣订单月月盈余，连同业老前辈都暗赞你有先见之明。',
            fact: () => '商战危机里主动瘦身转型精细工坊，以轻资产安然避开行业洗牌。',
          },
          {
            id: 'cash-out-gold',
            label: '趁价高果断卖掉老厂房，将所得悉数换成金条外币与租界石库门房产留后路',
            hint: '告别实业招牌，换来极其厚实的避险家底',
            economyDelta: { goldOrFx: 4.5, property: 3.0, cash: 3.0 },
            delta: { position: 2, fame: -2, mind: 2 },
            setFlags: { act2: 'cashed-out' },
            recap: () => '你趁高价出手老厂房，将家业化为金银与房产，替全家铺好乱世底牌。',
            outcome: (s, arc) => `摘下“顾记”铜牌那晚，${arc.cast.accountant}红着眼眶喝了半杯黄酒，却也不得不承认：“乱世将至，金条砖头比招牌经得住炮火。”你把钥匙锁进保险箱，心知从此走上了另一条活法。`,
            fact: () => '乱世商战前夕果断套现旧厂换置金银房产，为家族存下厚重避险底牌。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 双面账簿与老织机的去留',
        minAge: 32,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          const isPost = s.year >= 1950;
          if (isPost) {
            return `新时期公私账目重新清核，老账房${arc.cast.accountant}提着一只铁皮箱找上门来——里头保存着顾记历年的股东名册、工友养老垫款账和当年几批老织机的完整发票。账目清不清白，直接关系到老工友体面与你后半生的安稳。`;
          }
          const base = arc.flags.act2 === 'cashed-out'
            ? `当年虽已卖掉老厂房，可${arc.cast.accountant}仍替你管着残余的几份货栈股份和老工友抚恤金。`
            : `法币金圆券一日贬似一日，满城商号都在悄悄拆机器往香港装船。`;
          return `${base}深秋雨夜，${arc.cast.accountant}摊开明暗两本账，${arc.cast.engineer}和${arc.cast.worker}都在楼下等着你的决定：剩下的织机、料库与遣散费，究竟往哪一头摆？`;
        },
        options: [
          {
            id: 'stay-and-fair-books',
            label: '公开明账，先把所有老工友的欠薪与抚恤发足，机器与字号留守上海共迎新局',
            hint: '耗去一笔现款，但留下清清白白的账本与一生好口碑',
            economyDelta: { cash: -3 },
            delta: { fame: 7, relation: 6, mind: 4 },
            setFlags: { act3: 'stayed-clean' },
            recap: () => '风云易色前夕，你公开清白账本并结清全部工友抚恤，守住了工商人家的最后体面。',
            outcome: (s, arc) => `${arc.cast.worker}领着工友们把厂房擦得一尘不染，${arc.cast.accountant}在最后一页总账下端正盖上私章：“顾家账房三十年，没短过工人一分血汗钱。”无论往后世道怎么变，这份清白都成了你最硬的护身符。`,
            fact: () => '大变局前夕公开清白账目并足额结清工友薪俸与抚恤，赢得沪上口碑。',
            endingFact: true,
          },
          {
            id: 'ship-south',
            label: '与曹克勤连夜拆装关键精纺机件与布样南运香港，为家族和旧友多留一条海路退路',
            hint: '花费金银运费并担风险，但打通沪港跨境商脉',
            economyDelta: { cash: -2, goldOrFx: 2.5 },
            delta: { network: 5, position: 4, mind: 3 },
            channels: ['overseas', 'trade'],
            setFlags: { act3: 'shipped-hk' },
            recap: () => '你与曹克勤冒雨抢运精纺机件与布样南下香港，提前埋下跨境谋生的火种。',
            outcome: (s, arc) => `货轮在黄浦江浓雾里鸣笛起航时，${arc.cast.engineer}递来一张盖满火漆的提单。虽然留在上海的老宅空了一半，但你在南海彼岸提前扎下了一枚钉子。`,
            fact: () => '大变局前夕果断拆运核心精纺机件南下香港，埋下跨境实业火种。',
            endingFact: true,
          },
          {
            id: 'clean-winddown',
            label: '依法照章结清全部税款、工钱与外债，体面收山息业专心护好小家',
            hint: '落袋为安不恋旧业，全身而退留得安稳',
            economyDelta: { cash: 2.0, debt: -3 },
            delta: { health: 3, mind: 4, relation: 2 },
            setFlags: { act3: 'wound-down' },
            recap: () => '你在风浪顶点干净结清税债与工钱、体面息业，保得一家安稳全身而退。',
            outcome: () => '最后一道账目平账那天，你请所有老伙计在静安寺旁小馆吃了一顿体面散伙饭。往后不再夜夜为银根发愁，倒睡出了十年来最安稳的一觉。',
            fact: () => '动荡之际按章清债息业、体面收山，保全一家老小安稳度日。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 沪港双城与双鱼旧布标',
        minAge: 54,
        maxAge: 78,
        minGapYears: 6,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          const brandNote = arc.flags.act3 === 'shipped-hk'
            ? '当年冒险装船南下的那批布样与机件，竟成了几十年后沪港重新牵线的信物。'
            : (arc.flags.act3 === 'stayed-clean'
              ? '老工友们至今逢年过节还提着桂花糖藕上门，念着顾家账房当年那份清白仁义。'
              : '当年顾记工坊里走出的学徒与女工，如今各自在南北商界撑起了一片天。');
          if (z === 'mainland') {
            return `八十年代上海滩重新亮起商展霓虹。一位从香港归来洽谈合资的纺织商晚辈专程按图索骥寻到你家弄堂，双手捧出一匹保存完好的旧蓝印花棉布——角上赫然印着“顾记”双鱼老商标。${brandNote}`;
          }
          if (z === 'hktwmo') {
            return `香港/台北工展会上，一位上海来的轻工代表团老工程师看着柜台里的旧布样停住脚步，一问才知竟是当年${arc.cast.worker}或${arc.cast.engineer}带出来的徒弟！两地商路重通，他专程登门请你给新一批合办布厂题几句老商规。${brandNote}`;
          }
          return `海外华商联谊会上，一位刚从上海探亲归来的故人晚辈给你带回一只红木小盒——里面躺着一块磨得发亮的“顾记棉布”黄铜印版与几张老厂工友合影。${brandNote}`;
        },
        options: [
          {
            id: 'share-business-ethics',
            label: '把“不短工钱、不掺次纱、明账待人”十二字商训写赠后辈，促成新一轮沪港合作',
            hint: '半生实业风骨薪火相传，收获极大欣慰与敬重',
            delta: { fame: 7, network: 5, mind: 6 },
            economyDelta: { cash: 3.0 },
            recap: () => '晚年重见顾记双鱼旧标，你将一生清白商训传赠后辈，见证两代实业重续。',
            outcome: () => '你在红笺上稳稳写下十二字老商训，年轻一辈郑重装裱挂进新厂会客室。从民国租界走到新世纪霓虹，招牌会老，可这股实打实的商道气节竟一点也没散。',
            fact: () => '晚年重逢顾记旧商标，以十二字清白商训嘱托新一代实业后辈。',
            endingFact: true,
          },
          {
            id: 'reunion-banquet',
            label: '用旧布标作请柬，把还健在的老工友与旧友后辈请来吃一顿暖和的本帮团圆饭',
            hint: '淡看浮华招牌，把最暖的人情留给陪你走过半生的人',
            delta: { relation: 7, mind: 6, health: 3 },
            recap: () => '晚年重逢旧布标，你设下一桌本帮家宴款待老工友与故人后辈，一笑泯尽沧桑。',
            outcome: () => '一碗腌笃鲜、一盘油爆虾，满桌白发旧人与年轻晚辈举杯笑谈当年的梅雨和霓虹。你摸着那块旧布标轻笑出声：十里洋场起起落落，最后留得住的，终究是这一屋子真心人。',
            fact: () => '晚年以旧布标邀约健在老工友与故人后辈共叙平生，圆满半世商埠情谊。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 家族列传三（川西医药饮食家专属）：《青囊烟火 · 蜀道杏林记》
  // =========================================================================
  {
    id: 'arc-fam-sichuanmedicine',
    title: '青囊烟火 · 蜀道杏林记',
    category: 'family-saga',
    families: ['sichuanmedicine'],
    summary: '川西坝子的百草药香与早市灶火之间，藏着医者底线、市井仁义与乱世里最难能可贵的良心方。',
    initCast: () => ({
      boss: '赵茂春',
      doctor: '蒋济川',
      cook: '何杏芳',
      nurse: '钱文淑',
      patient: '罗嫂',
    }),
    startCondition: (state) => state.familyKey === 'sichuanmedicine' && state.age >= 15 && state.age <= 24 && state.year <= 1942,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 茶馆验药局与真伪川贝',
        minAge: 15,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => `赶场日雾气未散，病家${arc.cast.patient}抱着咳嗽不止的幼子冲进铺门，哭诉前天抓的高价“松潘川贝”喝下去反倒烧心反胃。你捏开药粒一咬，满口刺喉硫磺酸味——分明是外路药帮塞进来的硫熏劣贝！掌柜${arc.cast.boss}忌惮药帮在茶馆势力大、想偷偷换两包打发，坐堂大夫${arc.cast.doctor}却停下诊脉的笔，静静看你怎么处置。`,
        options: [
          {
            id: 'expose-fake-herb',
            label: '当着赶场街坊把假贝全数倒进火盆烧毁，免费替罗嫂重配真药并公开断绝黑心药贩',
            hint: '亏掉一笔货本还惹恼药帮，却替老铺砸出金不换的仁心招牌',
            economyDelta: { cash: -2.0 },
            delta: { fame: 7, craft: 3, mind: 3, relation: 4 },
            setFlags: { act1: 'burned-fake', guildEnemy: true },
            recap: () => '赶场日你当众烧毁硫熏假川贝并免费替病家重配真药，立下川西十里医德口碑。',
            outcome: (s, arc) => `火盆里刺鼻青烟升起，围观街坊无不拍手叫好。${arc.cast.doctor}罕见地露出笑意，把一本祖传辨药手札推到你面前：“药铺不怕亏银子，只怕亏良心。往后我多教你几手真脉理。”`,
            fact: () => '年轻时于川西赶场日当众焚毁硫熏假川贝，宁亏货本亦不害病家。',
            endingFact: true,
          },
          {
            id: 'quiet-swap-and-network',
            label: '先静悄悄给罗嫂换上地道真药救孩子，再请邻摊何杏芳与卫生所钱文淑联手立起验药公约',
            hint: '不硬碰药帮锋芒，借街坊与卫生所力量长久堵住假药',
            delta: { network: 5, knowledge: 3, relation: 4, position: 2 },
            setFlags: { act1: 'coalition', guildEnemy: false },
            recap: () => '你先暗中换真药救下病童，又联手街坊与卫生所立起长久验药公约。',
            outcome: (s, arc) => `${arc.cast.patient}的孩子三日后退热止咳；隔周，${arc.cast.nurse}和${arc.cast.cook}一起在镇口贴出真伪药材食料辨识榜，黑心药贩见混不下去，灰溜溜改跑别县去了。`,
            fact: () => '联手乡镇卫生所与街坊食摊立下验药辨料公约，护住一方用药安心。',
          },
          {
            id: 'refund-silently',
            label: '照赵茂春意思退还罗嫂药钱息事宁人，私下叮嘱伙计日后收货加倍仔细',
            hint: '保住铺面现银与太平，但心头总觉少了一股痛快劲',
            delta: { mind: 2, craft: 2, position: 1 },
            setFlags: { act1: 'quiet', guildEnemy: false },
            recap: () => '遇上假川贝风波，你先退钱息事稳住铺面，此后暗自练就一手严苛验药眼力。',
            outcome: (s, arc) => `${arc.cast.boss}松了口气夸你懂事，可${arc.cast.doctor}摇着头叹了句“医家不敢言真，迟早要吃大亏”。你默默记在心里，往后每进一篓药材必亲自咬开细验。`,
            fact: () => '假川贝风波中妥善退赔息事，自此养成亲口细验来货的习惯。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 雾季大疫与平价药粥锅',
        minAge: 23,
        maxAge: 36,
        minGapYears: 4,
        prompt: (s, arc) => {
          const support = arc.flags.act1 === 'burned-fake'
            ? `听闻疫情，当年受过你恩惠的${arc.cast.patient}一家主动扛来两捆柴火帮忙守灶。`
            : `街口食摊${arc.cast.cook}急匆匆端着铁勺跑来，说愿意腾出半边灶台替你熬防瘟汤。`;
          return `大批战乱流民沿着蜀道涌进川西坝子，潮湿雾季里痢疾与伤寒骤然暴发。药市上黄连、柴胡和西药奎宁一夜翻了三倍，城外难民棚里哀声一片。卫生所${arc.cast.nurse}满眼血丝地求你相助，${support}`;
        },
        options: [
          {
            id: 'open-charity-pot',
            label: '贴本支起街口平价防瘟大药锅，配合钱文淑分片煮水消毒、广施汤药',
            hint: '耗去一笔积蓄且冒染病之险，但救活整条街市赢得莫大功德',
            economyDelta: { cash: -3, grain: -1 },
            delta: { health: -3, fame: 8, relation: 7, knowledge: 3 },
            setFlags: { act2: 'charity-pot' },
            recap: () => '雾季大疫中你贴本支起平价防瘟药锅、协同防疫，救活了川西坝子无数病患。',
            outcome: (s, arc) => `整整四十九天，药香混着姜汤热气飘满整条青石街。${arc.cast.cook}掌勺、${arc.cast.nurse}登记、你守药炉，疫情终在立冬前硬生生压了下去。镇上百姓合送一块“青囊济世”木匾，被你悄悄收在了里屋。`,
            fact: () => '川西雾季大疫之际贴本支起防瘟药锅并协同消毒隔离，活人无数。',
            endingFact: true,
          },
          {
            id: 'fair-price-ration',
            label: '坚持按战前原价凭方限购、绝不囤积居奇，同时把食疗调理法贴满街墙',
            hint: '细水长流不掏空家底，既守住医德又稳住长远供药',
            delta: { fame: 5, craft: 4, mind: 4, position: 2 },
            economyDelta: { cash: 1.5 },
            setFlags: { act2: 'fair-price' },
            recap: () => '大疫药价飞涨时你坚持原价凭方限购、广贴食疗方，守住全镇不断药的底线。',
            outcome: () => '几家囤药的黑心行商骂你坏了行情，可老街坊们心里跟明镜似的。瘟疫退去后，方圆三十里的病家与客商认准了你这方实在招牌，铺里生意反倒比战前更稳当。',
            fact: () => '大疫药荒之际坚持平价凭方限购、拒绝囤积居奇，保住一方不断药。',
          },
          {
            id: 'market-profit',
            label: '随行就市把紧俏药材高价卖给富户商号，只私下给熟识穷街坊赊几帖便宜方',
            hint: '顺势大赚一笔药市厚利，但旁人议论难免刺耳',
            economyDelta: { cash: 6.5, goldOrFx: 1.5 },
            delta: { position: 2, fame: -3, mind: -1 },
            setFlags: { act2: 'profited' },
            recap: () => '大疫药荒时你随行就市赚得一笔厚利，同时私下照顾了紧邻熟客。',
            outcome: (s, arc) => `银箱子沉了不少，可每次在巷口撞见熬红双眼的${arc.cast.nurse}，你总不自觉移开视线。乱世里发一笔药财容易，夜里枕着药香睡得踏实却没那么简单。`,
            fact: () => '雾季药荒期间随行售药积累家底，同时私下赊药照应旧邻。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 风雪夜诊与手抄验方本',
        minAge: 32,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          const isPost = s.year >= 1950;
          if (isPost) {
            return `公私合办联合诊所正征集民间效验良方与食疗笔记。坐堂老前辈${arc.cast.doctor}临近收山，将他珍藏一生的批注医案与你当年整理的验方摆在案头——是毫无保留公开成册惠及基层赤脚大夫，还是留作自家压箱传家绝活？`;
          }
          const guest = arc.flags.act2 === 'charity-pot'
            ? '来人说正是慕着你当年“防瘟药锅”的名声，才敢拼着最后一口气摸到你家后门。'
            : '冷雨打得青瓦哗哗作响，外头隐约还有巡检吹哨盘查生客的声音。';
          return `深秋寒夜，两个挑夫抬着一位高热谵语、腿带旧伤的落难外地大夫急扣后门。他贴身油布袋里裹着一册极珍贵的中西医战时救伤手记，却分文皆无。${guest}留不留这一晚，全在你一念之间。`;
        },
        options: [
          {
            id: 'shelter-and-exchange',
            label: '连夜留诊煎药护住性命，趁病愈之余与他秉烛切磋中西医理、合写验方',
            hint: '冒风声风险，却收获难得医术飞跃与一生知音',
            delta: { knowledge: 7, craft: 5, fame: 4, mind: 4 },
            setFlags: { act3: 'saved-mentor' },
            recap: () => '寒夜里你冒风声救下那位落难医者，两人秉烛切磋留下珍贵的中西合参验方本。',
            outcome: () => '七日煎药针灸后，那位大夫终于退热转危为安。临行夜里他将半册战伤救急笔记郑重誊抄一份赠予你：“蜀道多险，愿这册纸比金银更能多救几条人命。”',
            fact: () => '寒夜冒风险救治落难医者并获赠中西合参救伤验方手记。',
            endingFact: true,
          },
          {
            id: 'refer-to-clinic',
            label: '当场施针退热、包足三日急药，连夜托钱文淑转送教会医院妥善安置',
            hint: '既救了性命又避开后院风声，稳妥周全',
            delta: { network: 4, knowledge: 3, relation: 4, mind: 3 },
            setFlags: { act3: 'referred' },
            recap: () => '你替落难医者紧急退热施药，又托钱文淑转送医院安置，稳妥两全。',
            outcome: (s, arc) => `${arc.cast.nurse}连夜开了转介单把人安稳接走。半月后医院捎来一封致谢短笺，附着两张实用的外科清创图谱，夸你急中不乱、处事极有分寸。`,
            fact: () => '寒夜急诊施救并妥善转介危重医者至正规医院，救人于无声。',
          },
          {
            id: 'give-herbs-only',
            label: '顾虑全家老小安危，只免费赠他三帖退热好药与热汤干粮，请挑夫连夜另寻稳妥处',
            hint: '保住一家平安无涉是非，也尽了医者一份仁厚',
            economyDelta: { cash: -0.8 },
            delta: { mind: 2, health: 2 },
            setFlags: { act3: 'cautious' },
            recap: () => '寒夜里你赠药赠粮却守住家门安全，未将家人卷入未知风波。',
            outcome: () => '挑夫磕了个头背着药包消失在雨幕里。你关紧门闩长叹一声：医者救人，家主护家，这一碗水端平从来都不容易。',
            fact: () => '乱世寒夜赠药赠粮救济陌生伤患，同时谨守家门安稳。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 蜀道药香与《青囊手记》',
        minAge: 54,
        maxAge: 78,
        minGapYears: 6,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          const echo = arc.flags.act3 === 'saved-mentor'
            ? '当年寒夜合写的那册中西医验方手记，竟然在数十年间被基层医护悄悄传抄了上百本！'
            : (arc.flags.act2 === 'charity-pot'
              ? '当年在街口喝过你一碗防瘟姜药粥的孩童，如今早已成了独当一面的大夫。'
              : '当年川西老铺里磨药的铜碾声与何杏芳灶头飘来的椒麻香，依旧在记忆里滚烫。');
          if (z === 'mainland') {
            return `川西坝子秋桂飘香，一位年轻的中医院大夫提着两包蒙顶茶上门拜望——原来正是当年${arc.cast.patient}的后人，带着重新整理铅印的《川西青囊食疗验方录》请你题序。${echo}`;
          }
          if (z === 'hktwmo') {
            return `你在港台/澳门街口闻到一阵熟悉的川贝炖雪梨香，寻味过去竟撞见一位川籍老药师的晚辈！攀谈方知他家祖辈当年正是川西老铺的病家，珍藏着你早年写下的一纸食疗旧方。${echo}`;
          }
          return `海外华埠的中药行里，一位新近赴外讲学的川西年轻医师偶然认出了你手写方笺上的独特笔迹——原来他师父正是当年与你共度雾季疫病的川西杏林旧人。${echo}`;
        },
        options: [
          {
            id: 'publish-open-notes',
            label: '把平生辨药、施诊与家常食疗心得全盘公开付印，嘱咐后辈“方贵平实、药戒欺心”',
            hint: '半生医道与市井烟火化作传世良书，德泽远播',
            delta: { fame: 7, knowledge: 5, mind: 6 },
            recap: () => '晚年你将一生辨药食疗心得公开付印，川西青囊烟火从此传向四方。',
            outcome: () => '你在扉页写下“方贵平实，药戒欺心”八字。翻开油墨清香的新书，仿佛又看见年轻时川西清晨药炉里袅袅升起的第一缕白烟。',
            fact: () => '晚年整理平生辨药与食疗心得付印传世，留下一段川西杏林佳话。',
            endingFact: true,
          },
          {
            id: 'teach-apprentice',
            label: '拉着后辈在灶边药案旁手把手讲完最后几味地道药性，共饮一碗川西陈皮老茶',
            hint: '淡泊虚名，把最实在的手艺和人情亲手交到下一代手里',
            delta: { relation: 7, craft: 5, mind: 6, health: 3 },
            recap: () => '晚年你在茶香药案间把一生本事亲手传给年轻后辈，安然圆了青囊旧梦。',
            outcome: () => '一壶滚烫的老茶喝到日落西山，年轻人笔记本写得密密麻麻。送走客人后你靠在竹椅上微笑闭目——这辈子没砸过药铺良心，值了。',
            fact: () => '晚年倾囊口授川西辨药与食疗绝活，让半生杏林薪火后继有人。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 家族列传四（广东侨乡与侨汇家专属）：《银信跨海 · 碉楼守望记》
  // =========================================================================
  {
    id: 'arc-fam-guangdongqiaoxiang',
    title: '银信跨海 · 碉楼守望记',
    category: 'family-saga',
    families: ['guangdongqiaoxiang'],
    summary: '一纸飘洋过海的南洋银信、一座守望风浪的岭南碉楼，牵动着两代侨乡人的牵挂、孤勇与团圆。',
    initCast: () => ({
      sibling: '梁秀枝',
      courier: '许水成',
      teacher: '邓绮文',
    }),
    startCondition: (state) => state.familyKey === 'guangdongqiaoxiang' && state.age >= 15 && state.age <= 24 && state.year <= 1942,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 缺角银信与水客暗扣风波',
        minAge: 15,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => {
          const genderLine = isFemale(s)
            ? `族中几个叔伯冷言劝你：“姑娘家看什么侨批汇水账，迟早嫁去别姓！”母亲陈月好却一把按住账簿，眼神沉静地示意你把数算清。`
            : `${arc.cast.courier}拉住你的袖子压低声音：“小子别较真，明年我跑南洋船顺手带你免费出洋做大工，比守着破铺子强百倍！”`;
          return `盼了五个月的南洋批信终于送到新宁河埠，可你对照父亲梁志成信尾约定的“家常暗码”一算，实领银元竟莫名少了一成半！水客${arc.cast.courier}一口咬定是香港汇水跌价，手足${arc.cast.sibling}急得直红眼圈——正指着这笔钱缴新学堂学费。女教员${arc.cast.teacher}凑过来看了一眼信封火漆，轻声说封口动过手脚。${genderLine}`;
        },
        options: [
          {
            id: 'verify-overseas',
            label: '请邓绮文帮你写一封英文复核信直寄南洋商号，同时当众请老批局核对汇水牌价',
            hint: '凭真凭实据追回血汗钱，彻底打响你在侨乡批界的硬口碑',
            delta: { knowledge: 5, fame: 5, network: 3, mind: 3 },
            economyDelta: { cash: 2.2 },
            channels: ['correspondence', 'overseas'],
            setFlags: { act1: 'exposed-skimming' },
            recap: () => '你借英文复核信与牌价对照拆穿水客暗扣，追回了父亲从南洋寄回的血汗钱。',
            outcome: (s, arc) => `老批局掌柜一对照香港当日牌价，当场查出${arc.cast.courier}私吞贴水。${arc.cast.courier}羞愧补齐差额，${arc.cast.sibling}顺利交上学费；母亲陈月好合上算盘难得夸了一句：“梁家下一代，没白识字。”`,
            fact: () => '少年时凭暗码与英文复核函查清侨批暗扣，替家里追回南洋血汗汇款。',
            endingFact: true,
          },
          {
            id: 'switch-agency',
            label: '不与水客撕破脸免断邮路，悄悄托邓绮文改换老牌正规侨批馆重立回批渠道',
            hint: '以退为进保住跨海信路安全，沉稳长远',
            delta: { mind: 4, network: 4, position: 2 },
            channels: ['correspondence'],
            setFlags: { act1: 'switched-safe' },
            recap: () => '识破水客猫腻后你沉着改换正规老牌侨批馆，稳住了此后十年的南洋家信通道。',
            outcome: () => '三个月后新批馆送来完整无缺的银信和加盖双印的回执，汇费反比从前便宜了两厘。母亲赞你处事滴水不漏，不结暗仇反而换来长久安稳。',
            fact: () => '果断改换老牌正规侨批馆，替梁家建起稳妥可靠的跨海银信通道。',
          },
          {
            id: 'compromise-courier',
            label: '各让一步息事宁人，要许水成补回一半差额并立据保证往后优先递送梁家急信',
            hint: '先解学费燃眉之急，顺便留住一名熟稔海路的水客消息源',
            economyDelta: { cash: 1.2 },
            delta: { relation: 2, network: 3 },
            channels: ['overseas', 'conversation'],
            setFlags: { act1: 'kept-courier' },
            recap: () => '你迫使许水成补回半数差额并立下急信字据，既解急用又留住了水客门路。',
            outcome: (s, arc) => `${arc.cast.courier}自知理亏，当场掏出一块多银元补齐学费，此后跑船途经香港澳门，但凡听见南洋风声总第一个捎来你家门上。`,
            fact: () => '软硬兼施追回部分侨批差额，并迫使水客立约优先传递家书。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 侨汇断航与碉楼守米夜',
        minAge: 23,
        maxAge: 36,
        minGapYears: 4,
        prompt: (s, arc) => {
          const prev = arc.flags.act1 === 'kept-courier'
            ? `跑船的水客${arc.cast.courier}冒死从香港溜回，带回南洋沦陷的噩耗，说短则两载长则五年怕再无一分汇款能寄回来。`
            : `老批馆贴出停汇白条那天，整条新宁河埠哭声一片——太平洋战火一起，南洋彻底沦陷，数十户指着侨汇过活的侨眷一夜断了粮路！`;
          return `${prev}米价飙得比金子还贵，夜里常有流匪窥伺村口碉楼。母亲陈月好守着小铺最后几袋存米，手足${arc.cast.sibling}红着眼问你：这漫漫断航黑夜，梁家和满村老弱怎么熬过去？`;
        },
        options: [
          {
            id: 'mutual-aid-diaolou',
            label: '把自家铺里余米记暗账平价赊给断炊侨眷，联合全村妇孺夜夜轮值守紧碉楼',
            hint: '贴出存粮担下重任，换来满镇铁板一块的生死相护',
            economyDelta: { grain: -2.0 },
            delta: { fame: 8, relation: 7, mind: 4, body: 2 },
            setFlags: { act2: 'held-diaolou' },
            recap: () => '南洋断航饥荒里，你开暗账赊米救济侨眷并组织全村死守碉楼，熬过最黑的岁月。',
            outcome: () => '断航三年，你们靠碉楼互助硬是没让村里饿死一位老人，两拨摸黑试探的散匪见铁窗火把齐亮也只得退去。战后各家复汇第一件事，便是含泪来清还你那本泛黄赊米簿。',
            fact: () => '太平洋战争侨汇断绝期间开账赊米、领众死守碉楼，保全一镇侨眷。',
            endingFact: true,
          },
          {
            id: 'send-sibling-hk',
            label: '变卖部分旧首饰与田租凑齐路费，托沿海渔船先把梁秀枝送往港澳谋生寻信',
            hint: '拆家分险留下一支海外火种，代价是亲人骤然分离',
            economyDelta: { cash: -2.5, goldOrFx: 1.5 },
            delta: { network: 5, mind: 3, position: 3 },
            channels: ['overseas', 'trade'],
            setFlags: { act2: 'sibling-abroad' },
            recap: () => '断航绝境里你凑钱送手足梁秀枝乘夜船赴港澳谋生，替家族留下一支海外火种。',
            outcome: (s, arc) => `码头分手那夜海风咸涩，${arc.cast.sibling}攥着半块祖传玉佩发誓绝不白走这一趟。一年后，竟真有一封经渔船夹带的港币汇单悄悄递进了你们门缝。`,
            fact: () => '战时断航之际筹资送手足梁秀枝赴港澳立足，为家族开辟海外生机。',
            endingFact: true,
          },
          {
            id: 'secret-fishing-mail',
            label: '联合沿海船民拉起一条暗线“水客信路”，冒风浪递送侨眷报平安的短笺',
            hint: '险中求活，既换来微薄佣钱也接续起两地盼望',
            economyDelta: { cash: 3.5 },
            delta: { craft: 3, network: 5, health: -2, fame: 4 },
            channels: ['overseas', 'correspondence'],
            setFlags: { act2: 'secret-mail' },
            recap: () => '断航岁月里你协办沿海秘密信路，凭着小渔船替无数侨乡人家接续了音讯。',
            outcome: () => '无数次躲过日伪巡艇探照灯，一叠叠包在油布里的平安纸条终于送到盼穿双眼的老人手里。你靠代办微薄跑腿费稳住了家计，更成了十里八乡口中的“活邮差”。',
            fact: () => '战时侨路断绝之际协助维系沿海秘密信路，递送无数侨眷平安家书。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 复航首封浸水残批',
        minAge: 32,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          const isPost = s.year >= 1950;
          if (isPost) {
            return `跨过分水岭，侨汇与港澳通行规矩焕然一新。${arc.cast.sibling}托人辗转捎来口信，问你老家那座守了半辈子的碉楼旧铺、以及南洋那笔迟迟未清的老商号股息，往后究竟该归拢在哪一岸才最妥当？`;
          }
          const sibNote = arc.flags.act2 === 'sibling-abroad'
            ? `早年赴港立足的${arc.cast.sibling}一并寄来两张赴港/南洋船票与商号担保函。`
            : `熬过断航的${arc.cast.sibling}与你一道捧着那封皱巴巴的旧信，泪水啪嗒啪嗒滴在邮戳上。`;
          return `战后南洋航路终于重开！第一批跨海邮袋里躺着一封浸过海水、迟到整整三年的父亲残批——字迹模糊却清晰写着他在星洲老店积攒的一份小股红利，以及一句“无论归乡还是出洋，梁家血脉不可散”。${sibNote}`;
        },
        options: [
          {
            id: 'clear-crossborder-ledger',
            label: '亲赴广州香港口岸把两代侨批旧账逐笔核清，汇回现款修缮老屋、留一份存港备用',
            hint: '进退有据、两岸留底，尽显侨乡世家的周全眼光',
            economyDelta: { cash: 3.0, goldOrFx: 3.0 },
            delta: { network: 5, mind: 4, position: 4 },
            channels: ['overseas', 'trade'],
            setFlags: { act3: 'both-shores' },
            recap: () => '复航后你亲赴粤港核清两代侨批旧账，既修缮了故乡老屋，也在彼岸存下退路。',
            outcome: () => '你在香港银号跑了整整半个月，把父亲生前积攒的股息一分不差核了出来。一半汇回新宁修好漏雨的碉楼顶，一半换成港币存单贴身藏好，进可攻退可守。',
            fact: () => '战后复航亲赴粤港核清两代南洋旧汇，兼顾故土修缮与跨境蓄底。',
            endingFact: true,
          },
          {
            id: 'guard-ancestral-home',
            label: '把复航款悉数用于重兴侨乡小铺与村口侨校，替漂泊在外的亲人守住永远回得去的岸',
            hint: '根扎故土赢得满乡景仰，成为侨乡主心骨',
            economyDelta: { property: 2.5, cash: 1.5 },
            delta: { fame: 7, relation: 6, mind: 4 },
            setFlags: { act3: 'kept-roots' },
            recap: () => '复航之后你把血汗汇款重兴家铺与侨校，替远方亲人死死守住新宁故土。',
            outcome: () => '重漆一新的小铺重新挂出木招牌，侨校传出朗朗读书声。给南洋写回批那晚你落笔极稳：“外头风浪再大，新宁河埠的灯我替大家常年亮着。”',
            fact: () => '战后以南洋复航积蓄重兴故乡铺面与侨校，守望两代侨眷根脉。',
          },
          {
            id: 'sail-overseas-future',
            label: '变现老家冗余田产筹足盘缠与船契，为全家奔赴港澳南洋新天地铺平头一步',
            hint: '孤注一掷借海风翻身，外币与跨境人脉大增',
            economyDelta: { goldOrFx: 4.5, cash: 2.0 },
            delta: { position: 4, network: 4, mind: 2 },
            channels: ['overseas', 'trade'],
            setFlags: { act3: 'sailed-out' },
            recap: () => '复航后你果断整合家产换足外币与海路门路，决心带家族向港澳南洋闯出新天地。',
            outcome: () => '站在新宁河埠石阶上回望一眼碉楼，你把所有旧契换成轻便汇票和通行证。祖辈漂洋讨生活，这一代换你把梁家的帆升得更高些。',
            fact: () => '战后复航整合旧产筹措海路盘缠，为跨海立足港澳南洋奠定根基。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 三重旧邮戳的泛黄回批',
        minAge: 56,
        maxAge: 80,
        minGapYears: 6,
        prompt: (s, arc) => {
          const z = post49Zone(s);
          const memory = arc.flags.act2 === 'held-diaolou'
            ? '当年碉楼赊米簿上记着的十几户侨眷晚辈，如今大多成了四海闻名的侨商与教员，至今逢年不忘寄茶寄药。'
            : (arc.flags.act2 === 'sibling-abroad'
              ? `当年夜船送去港澳的${arc.cast.sibling}一脉，隔着海峡烟波几十年从未断过牵挂。`
              : '当年水客冒风浪送来的一摞摞银信，如今都成了两代人最滚烫的家族证物。');
          if (z === 'mainland') {
            return `八十年代侨乡重迎归客潮，新宁河埠修起华侨史料馆。一位从新加坡专程回乡寻根的年轻人颤抖着双手递来一封盖着星洲、香港、新宁三重旧邮戳的泛黄回批——信封上正是你年轻时工整的笔迹！${memory}`;
          }
          if (z === 'hktwmo') {
            return `香港/澳门老邮局旧档展览上，你在玻璃柜里竟一眼认出梁家当年那封盖着三重旧邮戳的泛黄回批！一旁驻足良久的中年访客听见你轻声念出“新宁河埠”，红着眼喊出了你的辈分——竟是失散多年的故乡晚辈！${memory}`;
          }
          return `南洋华埠老会馆清理旧樟木箱，翻出一叠绑着红绳的新宁银信回批——信尾工工整整落着梁家旧号与你的亲笔字迹。海外晚辈们围在灯下请你讲讲那座碉楼、那条河埠和那段守望半世纪的岁月。${memory}`;
        },
        options: [
          {
            id: 'archive-qiaopi',
            label: '把整箱银信回批捐入侨乡史馆，亲口录下两代人跨海守望的真实名字与年份',
            hint: '让泛黄银信永远留住侨乡人的骨气与深情',
            delta: { fame: 7, mind: 7, relation: 5 },
            recap: () => '晚年你将珍藏半世纪的银信回批捐归史馆，让两代侨乡守望铭刻于世。',
            outcome: () => '你一封封抚平信纸折痕，把父亲、母亲、手足与水客的名字郑重交给馆员。合上玻璃展柜，跨越太平洋的半生风浪，终于化作心头一片澄明海面。',
            fact: () => '晚年捐献珍藏半世纪的梁家跨海银信回批，留存两代侨胞真实家史。',
            endingFact: true,
          },
          {
            id: 'family-reunion-voyage',
            label: '邀齐海内外健在亲人与晚辈摆一桌岭南白切鸡团圆宴，把失散半生的亲情重新续牢',
            hint: '万里奔波终归团圆，余生心愿了无遗憾',
            delta: { relation: 8, mind: 6, health: 4 },
            recap: () => '晚年海内外亲友隔海重逢于一桌团圆宴，了却两代侨乡人最深的心愿。',
            outcome: () => '老少三代操着带粤韵与南洋腔的乡音举杯同庆，桌中央正摆着那封泛黄回批。你微笑着夹起一筷子姜葱鸡——山海隔了半辈子，梁家这桌饭终究还是吃圆满了。',
            fact: () => '晚年促成海内外梁氏亲友重逢聚首，圆满两代侨乡人跨海守望。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 身世行路一（全女性角色专属）：《剪发与算盘 · 民国女子自立录》
  // =========================================================================
  {
    id: 'arc-woman-breaking-mold',
    title: '剪发与算盘 · 民国女子自立录',
    category: 'gender-saga',
    gender: '女',
    summary: '从一剪青丝到一纸归自己名下的契书，民国女子走出屋檐的每一步，都得靠骨气与算盘亲手争出来。',
    initCast: (state) => ({
      place: state.identity.place,
      urban: isUrbanFamily(state),
    }),
    startCondition: (state) => state.identity?.gender === '女' && state.age >= 15 && state.age <= 24 && state.year <= 1945,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · 青丝与红帖 · 头一回替自己说话',
        minAge: 15,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => (arc.cast.urban
          ? `满街女学生流行起齐耳短发与蓝布褂，可族中长辈领着媒婆上门时仍笑眯眯地说：“姑娘家认得几个字便够了，早早寻个殷实人家相夫教子，比在铺子车间抛头露面体面得多。”灯下众人都在等你低头应承。`
          : `村口来了女学堂招生的布告，邻家大婶却提着红纸媒帖跨进土坯门，劝父母说：“丫头片子读什么书？趁年纪正好说门亲换两担礼粮，才是家里实在的指望。”一家人的目光全落在你身上。`),
        options: [
          {
            id: 'cut-hair-stand',
            label: '铰去长辫、当众把话说透：我要先学一门养活自己的硬本事，婚事以后我自己定',
            hint: '一时惊动长辈招些闲话，却彻底挣出读书谋生的空间',
            delta: { mind: 5, knowledge: 4, fame: 3, relation: -1 },
            setFlags: { act1: 'bold-break' },
            recap: () => '年少时你剪去长辫拒了盲婚，当众立下先靠本事养活自己的志气。',
            outcome: () => '剪刀咔嚓落下那刻，满屋瞬间鸦雀无声。媒婆讪讪收起红帖离去，长辈虽气得两日没给好脸色，却也不得不承认这姑娘性子像铁打的，硬按是按不低头的。',
            fact: () => '少女时期拒受包办媒帖、剪发立志先学独立谋生本事。',
          },
          {
            id: 'night-study-quiet',
            label: '不与家里硬顶，白日照常帮衬家计，夜里偷偷凑油灯钱去女子识字班学算账与手艺',
            hint: '柔中带刚不伤亲情，暗里悄然攒下过人本事',
            delta: { knowledge: 3, craft: 4, mind: 3, relation: 2 },
            setFlags: { act1: 'quiet-climb' },
            recap: () => '你不与长辈硬顶，靠白日操劳、夜间偷学算账手艺，一步步挣出说话的分量。',
            outcome: () => '半年下来你既替家里理清了糊涂账，又能独自裁补核算挣回零钱。父母渐渐不再听媒婆催逼，遇上家计难事反倒先问你的主意。',
            fact: () => '以柔克刚兼顾家计与夜校自学，凭实在本事赢得家里尊重。',
          },
          {
            id: 'bargain-own-earnings',
            label: '答应先顾全家里眼前生计，但当众立下规矩：我自己做工挣下的工钱必须分账归自己管',
            hint: '实打实握住经济底线，既稳住亲人又攒下第一笔安身钱',
            economyDelta: { cash: 2.0 },
            delta: { position: 3, mind: 4, relation: 1 },
            setFlags: { act1: 'own-purse' },
            recap: () => '少女时你便与家里谈清明账，立下自己劳动所得单立安身钱的硬规矩。',
            outcome: () => '头一个月把单独包好的工钱锁进自己的小木匣时，你忽然明白：这世道给女子讲道理的人不多，可手里攥着自己挣的现钱，说话腰杆自然就硬。',
            fact: () => '年少便立下劳动工钱独立掌管的家规，攒下安身立命之本。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 同工七折薪 · 算盘前的硬仗',
        minAge: 22,
        maxAge: 35,
        minGapYears: 4,
        prompt: (s, arc) => {
          const prev = arc.flags.act1 === 'bold-break'
            ? '当年铰辫走出屋檐的你，如今早已凭真本事在行当里站住了脚。'
            : '几年来你起早贪黑、件件活计不落男伙计半步，本以为凭实力便能平起平坐。';
          return `${prev}谁料月底发薪，账房竟笑着把女工女职员的工钱一律按“七折”折算，管事还振振有词：“姑娘家早晚要成家顾屋里，给七折已是照顾了。”旁边几位年轻女同行气得眼眶发红却不敢出声。`;
        },
        options: [
          {
            id: 'unite-equal-pay',
            label: '摊开近半年亲手记下的产额与账目，领着女同行堂堂正正找东家争同工同酬',
            hint: '担着得罪管事的风险，成则涨薪更替整批姐妹挣下公道',
            delta: { fame: 6, network: 4, mind: 4, position: 3 },
            economyDelta: { cash: 2.5 },
            setFlags: { act2: 'won-equal-pay' },
            recap: () => '面对“女工七折薪”的轻视，你亮出实打实产额账本领着姐妹争回了同工同酬。',
            outcome: () => '铁一般的产额数摊在东家桌上，外头又围满看热闹的街坊同业。东家权衡利弊终于点头补齐差薪，几位女同行拉着你的手直颤：“以后谁再敢说女子好欺负！”',
            fact: () => '凭详实产额记录联手女同行争回同工同酬，打破行当压薪旧例。',
            endingFact: true,
          },
          {
            id: 'earn-credential-jump',
            label: '不跟迂腐东家耗口舌，咬牙考下实打实手艺凭证与口碑，昂首跳去按本事给薪的新行号',
            hint: '靠过硬专业能力换天地，身价与见识双涨',
            delta: { knowledge: 4, craft: 5, position: 4 },
            economyDelta: { cash: 3.0 },
            setFlags: { act2: 'jumped-higher' },
            recap: () => '你拒绝忍受七折轻视，凭真凭证与硬口碑跳进新行号，挣下高过从前的新薪水。',
            outcome: () => '递上辞呈那日，原管事还等着看你回头求情；可一个月后你衣着整洁路过旧铺门口，新东家开出的体面月薪让整条街都闭上了闲嘴。',
            fact: () => '拒绝职场性别压薪，凭专业能力跳槽立足、凭本事赢得高薪尊重。',
          },
          {
            id: 'save-for-own-shop',
            label: '暗自忍下这口气把本事偷师学透，攒足私房底钱另起炉灶开自己的小摊作坊',
            hint: '蓄力自立门户，往后再不看任何东家脸色',
            economyDelta: { cash: 2.0, toolsAndStock: 2.5 },
            delta: { craft: 4, mind: 4, position: 3 },
            setFlags: { act2: 'self-employed' },
            recap: () => '你忍辱学透全套门道，攒下底钱自立小作坊，再不看旁人脸色领七折薪。',
            outcome: () => '挂上自己那块小小木招牌那天，你笑着把头一笔赚来的铜元擦得雪亮：给人打工要争七折还是十折，自己当家，每一分辛苦都稳稳落进自己兜里。',
            fact: () => '遭职场压薪后潜心学艺攒本，最终自立门户掌握自身生计。',
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 契纸上的自己名字',
        minAge: 32,
        maxAge: 46,
        minGapYears: 4,
        prompt: (s, arc) => {
          const asset = (s.economyLedger?.holdings?.property || 0) >= 2 ? '辛苦置下的房契地契' : '半生攒下的存折工具与私房底钱';
          return `动荡年头里，你凭双手挣下的${asset}引来了族中男亲或外人的觊觎。有人打着“女子出面抛头露面不便、替你挂名代管更稳妥”的旗号，把代签授权纸都写好递到你茶杯边。你心里雪亮：一旦签了名，这半辈子汗水便随时可能易主。`;
        },
        options: [
          {
            id: 'own-name-only',
            label: '寸步不让，亲赴官署/公所把房契存折一笔一划全过在自己本名之下',
            hint: '彻底守住独立财产权，哪怕亲族颇有微词也绝不退让',
            delta: { mind: 6, position: 5, fame: 4, relation: -1 },
            economyDelta: { cash: 1.5 },
            setFlags: { act3: 'own-title' },
            recap: () => '面对亲族借口代管，你寸步不让，把半生积蓄与契纸堂堂正正写在了自己名下。',
            outcome: () => '鲜红官印落在本名那栏时，你长长舒出一口气。从此无论风雨飘摇还是世事变幻，你脚下这块立身之地，清清楚楚只归你自己。',
            fact: () => '乱世之中坚守独立财产权，将辛苦所置契纸存折尽数立于本名之下。',
            endingFact: true,
          },
          {
            id: 'witnessed-split',
            label: '请出街坊长者与同业见证人当场清点立据，分清自家私产与亲族人情界限',
            hint: '既有铁证护产，又留出体面不至彻底反目',
            delta: { network: 5, relation: 4, mind: 4, position: 3 },
            setFlags: { act3: 'witnessed' },
            recap: () => '你请街坊公证人当面立清私产界限，既保住半生汗水，又留住亲族体面。',
            outcome: () => '几位德高望重的老街坊签字画押作保，那些想浑水摸鱼的亲戚只得尴尬赔笑收场。此后多年，再没人敢轻慢你半分。',
            fact: () => '以乡邻公证立据厘清私产归属，温和却坚定地守住自身劳动果实。',
          },
          {
            id: 'portable-assets',
            label: '把明面浮财悄悄换成贴身金银细软与随身手艺工具，人走产随谁也抢不走',
            hint: '乱世最灵活的护身法，金银底气更厚',
            economyDelta: { goldOrFx: 2.5, toolsAndStock: 1.0 },
            delta: { mind: 4, craft: 2, position: 2 },
            setFlags: { act3: 'portable' },
            recap: () => '你把家底化作贴身金银与谋生工具，任凭世道流转也始终牢牢握着主动权。',
            outcome: () => '旁人见你账面空空便没了算计的心思，只有你自己晓得夹袄里和工具箱里藏着足以随时重开一局的硬底气。',
            fact: () => '乱世中巧将积蓄化为贴身硬通货与手艺工具，牢牢护住安身立命之资。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 后来姑娘的大步路',
        minAge: 55,
        maxAge: 78,
        minGapYears: 6,
        prompt: (s, arc) => {
          const legacy = arc.flags.act2 === 'won-equal-pay'
            ? '街坊里至今还流传着你当年凭产额账本替姐妹争同工同酬的佳话。'
            : (arc.flags.act3 === 'own-title'
              ? '桌盒里那张写着你本名的泛黄契纸，如今已成了晚辈眼中顶了不起的勋章。'
              : '抽屉里那把磨出包浆的老算盘与旧笔记，陪你走过了整整一个世纪的风雨。');
          return `春阳透进窗棂，一位十七八岁的街坊姑娘（或是你带过的晚辈）举着大学录取信/技术员聘书风风火火跑进院门，剪着利落短发、笑得毫无顾忌地问你：“阿婆，您当年像我这么大时，出门办事是不是可难了？”${legacy}`;
        },
        options: [
          {
            id: 'gift-abacus-and-story',
            label: '把陪伴半生的旧算盘与笔记本赠给姑娘，笑着告诉她“往前走，别再回头看旧规矩”',
            hint: '两代女子的跨越时空接力，满心豁达与骄傲',
            delta: { mind: 8, fame: 5, relation: 6 },
            recap: () => '晚年你将旧算盘赠予满眼星光的年轻女孩，看着新一代女子大步迈进明亮天地。',
            outcome: () => '姑娘郑重接过温润发亮的木算盘，听你讲完当年剪辫、争薪、立契的往事，眼眶亮晶晶的。送她出门时，阳光洒满整条大路，你轻声笑道：“真好啊，她们不必再像我们那样步步磕出血印了。”',
            fact: () => '晚年以陪伴半生的旧算盘相赠年轻一代女孩，见证两代女子命运变迁。',
            endingFact: true,
          },
          {
            id: 'fund-girl-study',
            label: '悄悄包一笔实在的书簿路费塞进姑娘书包，叮嘱她无论何时手里都要有自己的本事和底钱',
            hint: '用最实在的善意托举后来人，余生温暖踏实',
            economyDelta: { cash: -1.5 },
            delta: { relation: 8, mind: 6, health: 3 },
            recap: () => '晚年你出资贴补年轻姑娘求学远行，把独立安身的朴素道理悄悄递了下去。',
            outcome: () => '姑娘推辞不过只得红着眼鞠躬收下。此后每年秋天，你案头都会多出一封从远方学堂寄来的平安信，信里满是新世界的热闹与晴朗。',
            fact: () => '晚年慷慨资助年轻女孩求学深造，以朴素叮嘱薪传女子自立精神。',
            endingFact: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 身世行路二（全男性角色专属）：《门楣与肩担 · 乱世男子行路记》
  // =========================================================================
  {
    id: 'arc-man-weight-of-name',
    title: '门楣与肩担 · 乱世男子行路记',
    category: 'gender-saga',
    gender: '男',
    summary: '“顶门立户”四字既是一辈子的脊梁，也是压得人喘不过气的旧枷锁——在乱世里扛起家口，也要学会与虚面子和解。',
    initCast: (state) => ({
      place: state.identity.place,
      urban: isUrbanFamily(state),
    }),
    startCondition: (state) => state.identity?.gender === '男' && state.age >= 15 && state.age <= 24 && state.year <= 1945,
    acts: [
      {
        id: 'act1',
        title: '第一幕 · “你是家里顶梁柱”',
        minAge: 15,
        maxAge: 24,
        minGapYears: 0,
        prompt: (s, arc) => (arc.cast.urban
          ? `刚脱下学生衫没两年，族里长辈和街坊便逢人便拍你肩膀：“好男儿要撑起门楣，家里欠的那几笔旧人情和开销，往后可都指着你一个人扛了。”你听着沉甸甸的夸赞，回头一算手里的学徒微薪，脊背顿时冒出一层冷汗。`
          : `十七八岁刚长出半身力气，叔伯长辈便在饭桌上把旱烟袋一敲：“男娃长大了就得顶门立户，父辈欠的租债和家里的重活，往后全归你挑着，可不许让人家笑咱们门户没人！”满屋人看着你，仿佛你生来就该无所不能。`),
        options: [
          {
            id: 'shoulder-with-clear-terms',
            label: '沉住气接下自己该扛的一份，但当面把旧债虚账和全家分工摊开说个明白',
            hint: '不盲目充大头，既尽担当又立起清醒边界',
            delta: { mind: 5, position: 4, relation: 2 },
            setFlags: { act1: 'clear-duty' },
            recap: () => '年少被推上“顶梁柱”之位时，你没有盲目逞强，而是坦诚分清责任与家账。',
            outcome: () => '长辈起初嘀咕你太计较，可半年后家里每一笔进出清清楚楚、再没出过糊涂窟窿，连最爱摆架子的叔伯也暗暗佩服你年纪轻轻却极有章法。',
            fact: () => '青年扛家之际拒绝充面子背糊涂债，立下明晰公道的家庭分工。',
          },
          {
            id: 'grit-teeth-carry-all',
            label: '咬紧牙关把全家重担一肩挑起，日夜兼差先把父辈欠下的旧账逐笔还清',
            hint: '伤些精气神，却挣下十里八乡交口称赞的孝义硬名声',
            delta: { body: 2, health: -2, fame: 6, relation: 5 },
            economyDelta: { debt: -2 },
            setFlags: { act1: 'carried-all' },
            recap: () => '年少时你咬牙挑起全家重担、日夜奔波清偿旧账，赢得满街硬汉口碑。',
            outcome: () => '两年熬下来你晒黑了一圈、掌心磨出厚茧，可把最后一张旧借据撕碎丢进灶膛那一刻，满屋长辈眼里滚出的热泪让你觉得一切都值了。',
            fact: () => '年少一肩扛起全家旧债与生计，以实干赢得乡邻敬重。',
          },
          {
            id: 'learn-craft-first',
            label: '顶住闲话先埋头学精一门稀缺手艺，待本事大成再回身反哺一家老小',
            hint: '先苦后甜，用长远真本事替代一时苦力',
            delta: { craft: 5, knowledge: 3, mind: 3 },
            setFlags: { act1: 'craft-first' },
            recap: () => '你顶住长辈催逼先沉心学成一身硬手艺，打下了后半生最牢的饭碗。',
            outcome: () => '头两年没少挨“不顾家”的嘀咕，可等你出师领回高出苦力两倍的工钱，把厚厚一叠现钞拍在桌上时，满屋的怨言立时化作了由衷赞叹。',
            fact: () => '青年时顶住闲言潜心学精手艺，最终凭过硬本事撑起家业。',
          },
        ],
      },
      {
        id: 'act2',
        title: '第二幕 · 壮丁册与同乡义气',
        minAge: 22,
        maxAge: 36,
        minGapYears: 4,
        prompt: (s, arc) => {
          const isPost = s.year >= 1950;
          if (isPost) {
            return `单位和街道扩编外调偏远工地，需要挑出几名年富力强的男同志带头支援。家里老小离不开人，昔日同乡弟兄却正犹豫不决看着你表态——这回你先顾小家，还是挑起带队重担？`;
          }
          return `乱世风声一日紧似一日，街口保甲忽然贴出抽丁壮册，同乡里好几个独子家顿时乱作一团。你的一位体弱旧友偏偏抽中了签，他老母跪在雨地里哭得几乎背过气；另一边，家里人正死死攥着你的手腕，求你千万别去冒险出头。`;
        },
        options: [
          {
            id: 'mutual-guarantee-exempt',
            label: '联合同业公会与老街坊凑齐公凭与代役贴补，把体弱旧友从险签里堂堂正正保出来',
            hint: '花去一笔现钱与人情，却既保住自家也救下一户人命',
            economyDelta: { cash: -2.2 },
            delta: { fame: 6, network: 5, relation: 5, mind: 3 },
            setFlags: { act2: 'bailed-peer' },
            recap: () => '乱世抽丁之际你联合同业与乡邻凑钱立保，体面救下了体弱旧友一家。',
            outcome: () => '跑断双腿盖齐三家商号保印那天，旧友老母颤巍巍递来一双连夜纳好的千层底布鞋。你没拿命去赌，却用脑子和义气保住了两家人的团圆。',
            fact: () => '乱世抽丁风波中多方奔走凑保，既护自家周全亦救同乡脱险。',
            endingFact: true,
          },
          {
            id: 'guard-own-hearth',
            label: '按实凭家有老小或工段公凭办妥自家免役手续，坦然承认乱世先护亲人无愧于心',
            hint: '清醒务实不逞匹夫之勇，保住自家安稳最重要',
            delta: { mind: 4, health: 2, position: 2 },
            setFlags: { act2: 'guarded-home' },
            recap: () => '面对抽丁风波，你清醒办妥自家公凭，把老小平安死死护在第一位。',
            outcome: () => '你替旧友家送去两斗糙米，却坚决没替人胡乱画押顶缸。深夜守着安稳睡熟的家人，你头一回懂了：活着把这一屋子人带过乱世，本身就需要莫大的定力。',
            fact: () => '乱世风波中谨守理性，先保家中老小平安无虞。',
          },
          {
            id: 'step-forward-hardship',
            label: '挺身顶上最苦最险的运粮/外调差事，换得旧友免于一难与全街过命敬重',
            hint: '九死一生损些康健，却换来响当当的铁肩声名',
            delta: { body: 3, health: -4, fame: 8, relation: 6 },
            setFlags: { act2: 'stepped-in' },
            recap: () => '危难关头你咬牙顶上险差护下弱友，赢得满街过命敬重。',
            outcome: () => '风餐露宿三个月平安归来那天，满街乡邻迎出半里地。虽然落下一身寒气旧伤，可往后几十年，只要你开口办事，整条街上从没人皱过一下眉头。',
            fact: () => '危急之际挺身代担险差，以铁肩道义换来半生敬重。',
            endingFact: true,
          },
        ],
      },
      {
        id: 'act3',
        title: '第三幕 · 中年失势时的“面子”心魔',
        minAge: 33,
        maxAge: 47,
        minGapYears: 4,
        prompt: (s, arc) => {
          const prev = arc.flags.act1 === 'carried-all'
            ? '从少年起你便习惯了独自咽下所有苦水，生怕在家人面前露出一丝狼狈。'
            : '半生风浪都咬牙闯过来了，却偏偏在中年这一程撞上了一道狠坎。';
          return `${prev}一场意料之外的裁员、亏货或币制贬值几乎吞掉你大半积蓄，月底看着干瘪的账盒，旁人依旧恭维你是个体面能干的男人。暗地里有人递话可以借一笔高息暗账替你把排场先撑住——这最难熬的一夜，你怎么过？`;
        },
        options: [
          {
            id: 'drop-pride-talk-family',
            label: '彻底扔掉虚面子，灯下向伴侣和家人老实摊开难处，一家人齐心缩减开销从头再来',
            hint: '放下大男子执念，反倒换来最牢靠的亲情支撑与心境大悟',
            delta: { mind: 7, relation: 7, health: 3 },
            economyDelta: { debt: -1.5 },
            setFlags: { act3: 'dropped-pride' },
            recap: () => '中年受挫那晚你放下虚面子向家人摊牌，齐心共度难关后方知真体面不在排场。',
            outcome: () => '原以为开口会丢尽颜面，没想到家人听完反倒长长舒了口气，端来一碗热面笑道：“早瞧出你夜里叹气，一家人本就该有难同当。”那晚之后，你心里那块压了二十年的大石头轰然落地。',
            fact: () => '中年跌谷时不借暗债撑排场，坦诚与家人共商共渡、重寻心安。',
            endingFact: true,
          },
          {
            id: 'honest-friend-loan',
            label: '找过命老友写明字据拆借一笔周转款，不撑虚排场只踏踏实实打翻身仗',
            hint: '借信誉周转东山再起，需按期归还却稳住局势',
            economyDelta: { cash: 3.5, debt: 2.5 },
            delta: { network: 4, position: 3, mind: 3 },
            setFlags: { act3: 'rebuilt' },
            recap: () => '中年挫败时你凭半生清白信誉向老友立据周转，踏实打了一场翻身仗。',
            outcome: () => '老友连利息都不要，只说“信得过你这双手”。你脱掉长衫挽起袖子从头跑单做工，不到两载便连本带情悉数奉还。',
            fact: () => '中年受挫凭清白信誉向故交拆借周转，踏实实干重振家计。',
          },
          {
            id: 'sell-trappings-clean',
            label: '当掉体面怀表、长衫与闲物清光外账，宁可穿粗布喝稀粥也绝不碰高息暗债',
            hint: '极有骨气的断腕自清，一身无债最轻快',
            economyDelta: { debt: -4, cash: 1.0 },
            delta: { fame: 4, mind: 5, position: 2 },
            setFlags: { act3: 'clean-slate' },
            recap: () => '中年低谷你变卖体面衣饰清光外账，宁穿粗布也不沾一分高息暗债。',
            outcome: () => '走出典当铺那天寒风凛冽，可摸着口袋里干干净净的销账纸，你竟笑出了声——衣裳当得掉，男人这根清白脊梁骨当不掉。',
            fact: () => '中年遇挫变卖体面衣饰清偿全部外账，守住一生清白无债底线。',
          },
        ],
      },
      {
        id: 'act4',
        title: '终幕 · 卸下旧门楣，还下一代自由',
        minAge: 55,
        maxAge: 78,
        minGapYears: 6,
        prompt: (s, arc) => {
          const lesson = arc.flags.act3 === 'dropped-pride'
            ? '自从当年扔掉虚面子那晚起，你便明白真正的男人担当从不是把苦水一个人憋死。'
            : '回望从清末民国挑过来的这一担风云，肩上的老茧早已和岁月长在了一起。';
          return `晚年灯下，家里的晚辈（或你带大的年轻徒弟）满脸纠结地来向你请示：是顺着老辈念想守在熟悉行当安稳撑门户，还是辞去稳差去闯自己心心念念的新路？${lesson}你手里握着茶杯，想起十七八岁那年长辈敲在桌上的旱烟袋。`;
        },
        options: [
          {
            id: 'hand-freedom',
            label: '笑着拍拍晚辈肩膀：“门楣是我这一辈挑够了的旧词，往后你自己挑喜欢的路走！”',
            hint: '终结世代重压，与前半生的自己彻底和解',
            delta: { mind: 8, relation: 7, health: 3 },
            recap: () => '晚年你没有把“旧门楣”传给下一代，而是亲手把自由选择的钥匙交给了晚辈。',
            outcome: () => '年轻人怔了半晌，眼眶一热重重点头。送走欢欢喜喜的晚辈后，你靠在窗边看万家灯火亮起，觉得这一生挑过的担子，终于稳稳当当放了下来。',
            fact: () => '晚年卸下旧式“门楣”重担，将人生选择的自由交还给年轻一代。',
            endingFact: true,
          },
          {
            id: 'share-ledger-wisdom',
            label: '把一辈子吃过的亏、攒下的真本事和几条做人底线写成家训，陪晚辈细细算清前路利弊',
            hint: '不代拍板只作灯塔，以过来人的清醒护航下一代',
            delta: { knowledge: 4, fame: 5, relation: 6, mind: 6 },
            recap: () => '晚年你把一生得失写成实在家训，不代作主只作明灯，稳妥照亮晚辈前程。',
            outcome: () => '一老一少在灯下算清了本钱、风险与退路，年轻人的眼神从迷茫变得笃定。能替后来人省去几道弯路，也算对得起这半生跋涉。',
            fact: () => '晚年整理平生得失化作务实家训，温和理性地为后辈引路。',
            endingFact: true,
          },
        ],
      },
    ],
  },
];
