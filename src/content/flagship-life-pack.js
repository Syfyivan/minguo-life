// 四大样板家庭深度剧情包：
// 1. 清洗全 18 家初始熟人身份剧透与策划腔 + 补齐成年同窗/工友结识年龄门控（minAge）
// 2. 为苏北贫农、上海工商、川西医药、广东侨乡全部 24+ 核心熟人写入 100+ 个跨年代独立人生轨迹 lifeBeats
// 3. 补齐 6 桩原生家庭抉择 + 48 场分龄分代文学化日常场景（彻底填平薄弱家庭戏份）

const CONTACT_ROLE_AND_GATE_FIXES = {
  // === 苏北贫农家 ===
  subeipoor: {
    zhou_shulan: { role: '清河邻家大嫂，熟悉产育与村里人情', born: 1888 },
    ding_youshun: { role: '清河同龄乡邻', born: 1910 },
    chen_fusheng: { role: '城里纺厂工友与夜校同窗', born: 1909, minAge: 16 },
    li_shoutian_peer: { role: '清河埠运河挑货短工，农闲常带乡邻寻活', born: 1894 },
    zhao_youde: { role: '清河埠田主账房管租兼粮牙', born: 1886 },
    sun_erma: { role: '村口接生婆，常替城里纱厂招工引路', born: 1882 },
  },
  // === 上海工商家 ===
  shanghaigongshang: {
    sun_ligen: { role: '顾记老账房，熟记历年往来与工钱', born: 1880 },
    xu_yun: { role: '顾记作场纺纱女工，热心照应姐妹', born: 1906 },
    tang_huizhen: { role: '沪上女学教员', born: 1900 },
    cao_keqin: { role: '沪上协成机器行主任工程员', born: 1898 },
    lin_zhiping: { role: '南市裕通钱庄襄理，顾家世交', born: 1888 },
    zhou_meilan: { role: '租界百货与成衣订货经办人', born: 1904 },
  },
  // === 川西医药饮食家 ===
  sichuanmedicine: {
    f16_zhao_maochun: { role: '川西老药铺掌柜', born: 1884 },
    f16_jiang_jichuan: { role: '药铺坐堂老中医', born: 1882 },
    f16_he_xingfang: { role: '街口饮食热汤摊主', born: 1894 },
    f16_qian_wenshu: { role: '乡镇卫生所登记员兼护理熟手', born: 1908, minAge: 15 },
    f16_luo_sao: { role: '常来抓药的街坊病家', born: 1896 },
    f16_zhou_xiaoqin: { role: '食摊常客兼布店帮工', born: 1909 },
  },
  // === 广东侨乡与侨汇家 ===
  guangdongqiaoxiang: {
    f13_liang_zhicheng: { role: '远在南洋商埠谋生寄信的父亲', born: 1881 },
    f13_chen_yuehao: { role: '掌管侨乡小铺与田地的母亲', born: 1885 },
    f13_liang_popo: { role: '守着祖屋、记挂海外亲人的祖母', born: 1864 },
    f13_liang_xiuzhi: { role: '勤快好学、帮抄书信的自家手足', born: 1913 },
    f13_xu_shuicheng: { role: '常跑粤港南洋的水客老批脚', born: 1890 },
    f13_deng_qiwen: { role: '新宁侨校女教员兼代书人', born: 1902 },
  },
  // === 其余 14 家庭：统一清除未来剧透与策划文档腔 + 成年同事结识门控 ===
  jiangnanshen: {
    fang_yunhe: { role: '鹤川学堂同窗', minAge: 14 },
    he_yuzhen: { role: '启明女学同窗', minAge: 14 },
  },
  guanzhongirrigation: {
    f17_qiao_sane: { role: '邻村寡居农妇兼纺线能手' },
    f17_wei_yongnian: { role: '渠口管水记账的乡邻' },
    f17_ma_xiumei: { role: '机灵能干、爱学算水账的手足' },
    f17_tian_sao: { role: '常有种粮往来的亲族大嫂' },
    f17_liu_zhanggui: { role: '集市粮店东家', minAge: 15 },
  },
  xianartisans: {
    f18_sun_shaoting: { role: '街口修理铺老东家' },
    f18_feng_baoyi: { role: '车站货房理货老手' },
    f18_bai_xiuzhen: { role: '街区小客店兼杂货掌柜' },
    f18_du_yueqin: { role: '好学记账与手艺的自家手足' },
    f18_luo_ke: { role: '常来送修器具的铁铺老主顾', minAge: 15 },
    f18_zhao_wenshu: { role: '替人代写货票书信的识字人' },
  },
  shanghailabor: {
    f05_li_qingyuan: { role: '拉包月黄包车兼扛短途货的父亲' },
    f05_wu_abao: { role: '浆洗缝补撑起半边天的母亲' },
    f05_li_xiaoman: { role: '屋檐下一起长大的年幼手足' },
    f05_gu_sanniang: { role: '精明泼辣的石库门二房东' },
    f05_cao_fuchang: { role: '车行管租车与修车的经办人' },
    f05_zhao_yindi: { role: '弄堂口相熟的同龄姐妹' },
  },
  northeastrailworkers: {
    f10_han_jingfu: { role: '在铁道货场做杂工的父亲' },
    f10_jin_guifen: { role: '在宿舍区操持饭食缝补的母亲' },
  },
  tianjinclerks: {
    f08_hao_shichang: { role: '天津邮局窗口老职员' },
  },
  hankoucommerce: {
    f12_luo_qisheng: { role: '汉口行栈里跑单核账的父亲' },
    f12_feng_yuee: { role: '街口干货小摊掌柜母亲' },
    f12_luo_huiqin: { role: '爱打算盘练书信的自家手足' },
    f12_xu_lichen: { role: '汉口老行栈账房先生' },
    f12_cai_boan: { role: '江边仓栈老验货师傅' },
    f12_jiang_xiuying: { role: '精明利索的干货摊女东家' },
  },
  northeastsettlers: {
    f09_wang_zhanhai: { role: '黑土地上开荒种粮的父亲' },
    f09_liu_suzhi: { role: '操持菜园酱缸与寄宿灶火的母亲' },
    f09_wang_lanzhi: { role: '勤快利落的自家手足' },
    f09_yao_chunyi: { role: '会修农具的邻屯老农户' },
    f09_piao_shunji: { role: '近郊种菜送市的勤快女菜农' },
    f09_chen_ronggui: { role: '火车站货场装卸老工人' },
  },
  southwestwarworkers: {
    f15_guo_mingde: { role: '迁川工厂仓务老技工父亲' },
    f15_ye_xiufang: { role: '在厂区经营饭食缝补的母亲' },
    f15_guo_jingyi: { role: '懂事好学的自家妹妹' },
    f15_zhao_kejian: { role: '迁建厂务仓管负责人' },
    f15_zhou_biyun: { role: '重庆山坡老院本地房东' },
    f15_xiong_ruifang: { role: '厂区诊疗点资深护士' },
  },
  subeiartisans: {
    f02_ding_shouyi: { role: '挑担走村修农具的铁匠父亲' },
    f02_ge_lanying: { role: '摆针线缝补摊的母亲' },
    f02_ding_xiaohe: { role: '跟着学记账赶集的自家手足' },
    f02_cao_erbao: { role: '镇口打铁炉前手艺硬的老铁匠' },
    f02_xu_cuifeng: { role: '集口守油盐摊的泼辣摊主' },
    f02_wu_changgeng: { role: '常来修锄镰的老实庄稼汉' },
  },
  jiangnansilkwater: {
    f03_gu_ashui: { role: '租种水田兼做季工的父亲' },
    f03_zhou_sanniang: { role: '精于养蚕土法缫丝的母亲' },
    f03_gu_chunmei: { role: '识茧价爱认字的自家手足' },
    f03_lu_qiaoyun: { role: '邻户勤快精干的养蚕农妇' },
    f03_yu_maosheng: { role: '乡里收租管水的经租人' },
    f03_qian_boheng: { role: '镇上茧行验茧老秤手' },
  },
  northchinadroughtfarm: {
    f07_zhao_mancang: { role: '守着几亩旱田兼雇短工的父亲' },
    f07_yang_suqin: { role: '精打细算操持口粮纺线的母亲' },
    f07_zhao_erning: { role: '机灵能干的自家手足' },
    f07_guo_chunting: { role: '村里耕地较多的大户庄稼汉' },
    f07_feng_yuezhi: { role: '跑庙会做小买卖的邻家大姐' },
    f07_sun_yanfu: { role: '铁路工段跑养路活的邻乡临工' },
  },
};

// 四大样板家庭全部核心熟人跨年代独立人生轨迹（100+ 节点，直接随年份/年龄推进更新对方身份、去向与对白）
const FLAGSHIP_CONTACT_LIFE_BEATS = {
  // ===== 1. 苏北贫农家（6 位核心熟人） =====
  zhou_shulan: [
    {
      minYear: 1924,
      text: '农闲替十里八乡接生攒下几斗糙米，终于给自家漏雨的土坯房换上了新芦苇顶。',
      quote: '“庄稼人过日子，屋顶不漏、锅里有米，心才安稳。”',
    },
    {
      minYear: 1931,
      text: '运河大水漫堤时，她硬是腾出自家高坡半间屋子收留了三户孤儿寡母共熬灾荒。',
      roleUpdate: '清河热心老邻，大水时救护过乡亲',
      quote: '“大灾年头谁家不难？匀半碗薄粥总能多活一条命。”',
      relationDelta: 4,
    },
    {
      minYear: 1940,
      text: '兵荒马乱里组织村里妇人连夜缝制棉鞋与干粮袋，默默照应来往逃难乡邻。',
      quote: '“外头打仗咱们拦不住，村里老小的脚可不能冻坏。”',
    },
    {
      minYear: 1953,
      text: '成了村里公推的妇联调解老热心，谁家婆媳拌嘴或产妇缺药都爱找她拿主意。',
      roleUpdate: '清河村妇联热心调解老邻',
      quote: '“世道换了新样，往后姑娘媳妇可算能抬头说话了。”',
      fact: '清河老邻周淑兰晚年成为村里备受敬重的调解长辈。',
    },
  ],

  ding_youshun: [
    {
      minYear: 1927,
      text: '熬不住清河年年交重租，背着一双新草鞋随运河木船南下镇江大埠扛包讨生活。',
      roleUpdate: '运河大埠扛包伙计（旧日发小）',
      locationUpdate: '镇江河埠',
      quote: '“在家种地永远填不满租窟窿，我出去闯两年攒点本钱就回！”',
    },
    {
      minYear: 1938,
      text: '抗战烽火漫过江淮，他随运粮船队转战后方多年音讯渺茫，只在过年托乡亲带过一句平安话。',
      roleUpdate: '战时运粮船队老兵（失联多年发小）',
      quote: '“活着就一定回清河堤上找你喝一碗地瓜烧！”',
    },
    {
      minYear: 1947,
      text: '带着一条腿伤复员回到清河，人比从前沉稳了许多，凭着踏实手艺在集口搭起修车木作棚。',
      roleUpdate: '清河集口复员老兵兼木作师傅',
      locationUpdate: '苏北乡村',
      quote: '“半条命捡回来了，往后我就守着河堤过安生日子。”',
      relationDelta: 5,
      fact: '童年发小丁友顺历经战火负伤复员归乡，在清河集口安身立命。',
    },
    {
      minYear: 1962,
      text: '被乡亲选去管清河公社粮仓，风吹日晒把公家和乡亲的口粮账记得一粒不差。',
      roleUpdate: '清河老粮仓保管员',
      quote: '“咱们挨过饿的人管粮仓，绝不让耗子偷吃一粒谷。”',
    },
    {
      minYear: 1979,
      text: '小孙子考上县里中专，头发全白的他高兴得拎着半斤老白干满村报喜。',
      quote: '“咱俩小时候连草纸都买不起，如今孙辈念书不要交租喽！”',
    },
  ],

  chen_fusheng: [
    {
      minYear: 1928,
      text: '在沪上纱厂白天盯机器、夜里读识字夜校，硬是靠自己算清了包工头克扣的计件账。',
      quote: '“多认两个字，腰杆就少弯二寸！”',
    },
    {
      minYear: 1935,
      text: '熬成了细纱车间老师傅，常暗中帮刚进城的苏北同乡找稳妥住处与正经工位。',
      roleUpdate: '沪上纱厂细纱车间老领班',
      quote: '“出门在外苏北人帮苏北人，别叫生手白白吃暗亏。”',
      relationDelta: 4,
    },
    {
      minYear: 1943,
      text: '孤岛纱厂减产后带头在弄堂搞起织补互助班，硬撑着熬过了战时米珠薪桂的年头。',
      quote: '“机器停了手不能停，总有天亮重新开车的时候。”',
    },
    {
      minYear: 1955,
      text: '进国营棉纺厂评上了先进技术老师傅，带出十几个能修织机的苏北年轻徒弟。',
      roleUpdate: '国营棉纺厂先进老师傅',
      quote: '“如今厂里管劳保也管夜校，再不像旧社会那样熬人了。”',
      fact: '昔日夜校工友陈福生成为国营棉纺厂资深老师傅，带徒无数。',
    },
    {
      minYear: 1976,
      text: '戴着厂里发的老怀表体面退休，闲暇常给晚辈讲清河与上海两地的老工友故事。',
      quote: '“这辈子摸了一辈子棉纱，手粗心亮堂！”',
    },
  ],

  li_shoutian_peer: [
    {
      minYear: 1926,
      text: '靠一身实在力气在清河运河埠头攒下口碑，带起一支七八人的同乡短工装卸队。',
      roleUpdate: '清河运河短工装卸带班',
      quote: '“力钱现结、绝不抽弟兄头钱，咱挣的是干净汗水。”',
    },
    {
      minYear: 1931,
      text: '苏北大水冲垮官堤那三天，他撑着破木筏往返浊浪救出十余名被困树梢的老小。',
      quote: '“水火无情，能多拉上来一个是一个！”',
      relationDelta: 4,
    },
    {
      minYear: 1941,
      text: '战乱封河无货可挑，转去邻镇拜师改学修补木船板，勉强撑住一家五口稀粥。',
      roleUpdate: '运河修船木工',
      quote: '“河不让跑，船总还要修，手艺在身饿不死。”',
    },
    {
      minYear: 1956,
      text: '编入县运河航运合作社做老船工调度，晚年把那根磨出包浆的竹撑篙传给了儿子。',
      roleUpdate: '运河航运合作社老船工',
      quote: '“坐了一辈子木船，如今河面上都响起机帆突突声咯。”',
    },
  ],

  zhao_youde: [
    {
      minYear: 1928,
      text: '靠替城里大地主催租放粮攒下两间砖房，走在清河集口腰板挺得老高。',
      quote: '“规矩就是规矩，少交一升谷子我都交不了东家的差。”',
    },
    {
      minYear: 1934,
      text: '连年灾荒收不上全租，反被刻薄东家怀疑中饱私囊，被撤去肥差只剩个闲散粮牙名头。',
      roleUpdate: '清河集市失势粮牙',
      quote: '“给东家当了二十年恶人，头一回晓得兔死狗烹的滋味。”',
    },
    {
      minYear: 1943,
      text: '兵乱中砖房被溃兵抢空，只得携老妻躲进县城替小茶铺算零账糊口，脾气收敛了大半。',
      locationUpdate: '县城旧巷',
      quote: '“世道一乱，当年那副算盘也算不准明天吃啥。”',
    },
    {
      minYear: 1951,
      text: '旧租契尽数作废后，老实退清了历年多占的几亩地，孤老缩在巷尾晒太阳叹世事轮回。',
      roleUpdate: '退租后清贫度日的旧账房老人',
      quote: '“一辈子替人压秤，临老方知清白睡觉最难得。”',
      fact: '昔日咄咄逼人的管租人赵有德晚年失势退租，在寂寥中叹息世事轮回。',
    },
  ],

  sun_erma: [
    {
      minYear: 1926,
      text: '攒下十多年接生谢礼替早年丧夫的独女盘了半间针线铺，母女俩终于不用再看族人脸色。',
      quote: '“女人手里有门实在手艺，天塌下来也能自己支起一角。”',
    },
    {
      minYear: 1934,
      text: '识破一个冒充纱厂招工的拐子，当众敲锣喊来乡邻救下三个差点被骗走的清河姑娘。',
      roleUpdate: '清河护佑妇孺的仗义接生婆',
      quote: '“我孙二妈介绍姑娘进城挣工钱，绝不昧良心把孩子推火坑！”',
      relationDelta: 5,
    },
    {
      minYear: 1944,
      text: '战乱缺医少药时冒雪徒步二十里替难产妇接生，自己落下了腿疾却保住母子平安。',
      quote: '“救得一条小命落地，我这把老骨头疼两天算什么。”',
    },
    {
      minYear: 1952,
      text: '去县里学会了新法煮沸消毒接生术，把旧布剪子换成了锃亮不锈钢产钳，得意了好些年。',
      roleUpdate: '乡卫生站新法接生老卫生员',
      quote: '“活到七十岁还能学新法子救娃娃，真赶上好年景了！”',
    },
  ],

  // ===== 2. 上海工商家（6 位核心熟人） =====
  sun_ligen: [
    {
      minYear: 1925,
      text: '替顾记理顺了新式复式簿记与旧式流水账两套账目，连外商核账师都挑不出半丝错漏。',
      quote: '“账目就像人品，糊涂一笔，往后十年都擦不干净。”',
    },
    {
      minYear: 1932,
      text: '一·二八战火烧近闸北货栈，他顶着炮声冲回账房抱出整箱往来契约与工友欠薪簿。',
      roleUpdate: '炮火护账的顾记大账房',
      quote: '“布烧了还能再织，工友工钱和老客信用簿烧了就完了！”',
      relationDelta: 5,
    },
    {
      minYear: 1943,
      text: '孤岛物价狂涨，苦口婆心劝各家相熟华商改按米价折发薪水，保住了不少伙计一家活命。',
      quote: '“纸票一天一个价，发米发油才算对得起苦干的伙计。”',
    },
    {
      minYear: 1954,
      text: '在公私合营清产核资时把三十载清晰总账摊上桌，分毫未差赢得清核组交口赞许，安稳退休。',
      roleUpdate: '清白退休的沪上老账房先生',
      quote: '“干了一辈子账房，清清白白合上最后一本账，够体面了。”',
      fact: '老账房孙立根三十载守清账本，公私合营清核无一差错体面收山。',
    },
  ],

  xu_yun: [
    {
      minYear: 1926,
      text: '白天在细纱间纺出全车间最匀的纱，晚上把十几个不识字的年轻女工聚在阁楼学记账读报。',
      quote: '“会看工牌算工钱，才不怕工头欺负咱女工！”',
    },
    {
      minYear: 1934,
      text: '代表女工与厂方有理有据谈下产假照留工位与女工哺乳间，成了沪东姐妹们的主心骨。',
      roleUpdate: '沪东纺厂女工骨干兼夜校发起人',
      quote: '“不是跟厂子过不去，是要让干活的人也有做人的体面。”',
      relationDelta: 4,
    },
    {
      minYear: 1942,
      text: '上海孤岛沦陷后秘密收留无家可归的逃难女工，靠缝补旧军毯和织毛袜带姐妹渡荒。',
      quote: '“只要姐妹们抱成团，再冷的冬夜也能熬出太阳。”',
    },
    {
      minYear: 1953,
      text: '凭过硬操作法与威望升任上海国营棉纺厂车间主任，还评上了市级劳动模范。',
      roleUpdate: '上海国棉厂车间主任兼劳模',
      quote: '“真没想到当年躲在阁楼借油灯认字的纺纱丫头，也能管起千人车间！”',
      fact: '昔日纺厂女工徐云成长为国棉厂车间主任兼劳模，终生热心照应姐妹。',
    },
    {
      minYear: 1978,
      text: '退休后在弄堂组织起老姐妹合唱队和缝纫互助站，精神头比年轻人还足。',
      quote: '“得空来听我们唱一段沪剧，再喝碗冰糖银耳汤！”',
    },
  ],

  tang_huizhen: [
    {
      minYear: 1926,
      text: '在沪上女学增设实用簿记、英文书信与剪裁课，立志让女学生毕业便能独立谋生。',
      quote: '“读诗书养心气，学手艺养身命，缺一不可。”',
    },
    {
      minYear: 1932,
      text: '辞去教职自立门户，在法租界安静弄堂里挂出“慧贞服饰设计工作室”铜牌，专收女徒弟。',
      roleUpdate: '海派女装设计工作室创办人（女学旧师）',
      quote: '“总劝学生独立闯荡，做老师的也得亲手趟出一条路给她们看！”',
      relationDelta: 4,
    },
    {
      minYear: 1941,
      text: '战乱中用工作室阁楼掩护多位失学女学生半工半读，自己省吃俭用从未断过她们饭钱。',
      quote: '“乱世里保住几个爱读书的好苗子，比赚十根金条值当。”',
    },
    {
      minYear: 1952,
      text: '受聘为上海外贸工艺设计老顾问，把海派旗袍与刺绣图纸推向海外博览会。',
      roleUpdate: '外贸服饰工艺资深设计顾问',
      quote: '“手艺不分新旧朝代，真功夫走到哪国展台都发光。”',
      fact: '女学旧师唐慧贞从教书到创办海派工作室，晚年终成外贸工艺名师。',
    },
  ],

  cao_keqin: [
    {
      minYear: 1927,
      text: '在协成机器行自绘全套英式纺机易损件蓝图，替华商纱厂省下大笔昂贵进口配件费。',
      quote: '“洋机器拆透了也就是钢铁和公差，咱们中国人一样画得出！”',
    },
    {
      minYear: 1937,
      text: '淞沪炮声一响，冒着流弹指挥徒弟拆下十二台精密车床连夜装驳船抢运进租界避火。',
      roleUpdate: '战火抢运机床的协成主任工程员',
      quote: '“机器是工业的命根子，拼了命也不能白白炸成废铁！”',
      relationDelta: 5,
    },
    {
      minYear: 1947,
      text: '顶着战后原料奇缺试制成功国产精梳齿轮，轰动沪上机电界，不少厂主排队上门求图。',
      quote: '“别光顾着炒金圆券，实打实造出好零件才是立国底气。”',
    },
    {
      minYear: 1956,
      text: '出任上海重型纺织机械厂总工程师，手把手带出四十多名能独立设计的年轻技术员。',
      roleUpdate: '上海纺织机械厂总工程师',
      quote: '“看见国产新织机整排开动那天，我躲在车间后头抹了半晌眼泪。”',
      fact: '机电专家曹克勤战时护机、战后国产化攻关，终任大型机械厂总工程师。',
    },
    {
      minYear: 1977,
      text: '古稀之年仍戴着老花镜趴在绘图板上替工厂改图纸，笑说“摸着游标卡尺心里才踏实”。',
      quote: '“等哪天画不动线条了，我再真正歇手。”',
    },
  ],

  lin_zhiping: [
    {
      minYear: 1928,
      text: '严守南市裕通钱庄四成现金准备金老规矩，避开了沪上标金投机爆仓大潮。',
      quote: '“银钱行当活得长，全靠别贪那最后三成黑心利。”',
    },
    {
      minYear: 1935,
      text: '白银国有与法币改革之际通宵核对老客存单，替十几家相熟华商稳妥换汇保全本钱。',
      quote: '“行情越疯，钱庄襄理越得替老主顾把脉门按稳。”',
    },
    {
      minYear: 1948,
      text: '金圆券狂潮下坚决拒放空头投机贷，虽遭权贵冷眼，却保住了满庄普通储户的活命底钱。',
      roleUpdate: '力抗金圆券风波的南市钱庄老襄理',
      quote: '“钱庄可以关门，老林头不能坑害托付半生积蓄的街坊！”',
      relationDelta: 4,
    },
    {
      minYear: 1953,
      text: '钱庄并入公私合营银行后获聘老会计顾问，晚年闲居静安老巷养兰喝龙井。',
      roleUpdate: '退休老银行金融顾问',
      quote: '“算了一辈子利率汇水，晚年方觉物价安稳最是人间清福。”',
    },
  ],

  zhou_meilan: [
    {
      minYear: 1928,
      text: '凭借极准的眼光拿下南京路多家百货换季成衣订单，成了沪上商界屈指可数的女经办。',
      quote: '“懂布料也懂人心，生意场从不只看谁嗓门大。”',
    },
    {
      minYear: 1936,
      text: '自己攒足本钱在静安寺旁开起“美兰精品衣庄”，专营精工海派时装与出口绸缎。',
      roleUpdate: '静安寺美兰精品衣庄女东家',
      quote: '“替洋行跑了十年单，如今终于挂上我自己名字的霓虹灯！”',
    },
    {
      minYear: 1948,
      text: '嗅出时局剧变果断将半数资金与裁缝班底迁赴香港铜锣湾，在维多利亚港畔东山再起。',
      roleUpdate: '香港铜锣湾华装出口行女董事长',
      locationUpdate: '香港',
      quote: '“不管在上海还是香港，靠手艺和信用吃饭的人到哪儿都站得稳。”',
      relationDelta: 3,
    },
    {
      minYear: 1966,
      text: '把香港成衣行做进欧美百货柜台，成为港岛商界女名宿，常托回乡熟人打听沪上旧友安康。',
      quote: '“赚再多港币，夜里梦的还是静安寺的桂花香。”',
      fact: '旧友周美兰南下香港白手再兴华装出口行，成一代港沪女商界名宿。',
    },
    {
      minYear: 1982,
      text: '随香港实业考察团重返上海滩，特意提着西点来寻旧邻共叙半世纪商海云烟。',
      quote: '“隔了三十多年再踏上南京路，老朋友，咱俩都还硬朗！”',
    },
  ],

  // ===== 3. 川西医药饮食家（6 位核心熟人） =====
  f16_zhao_maochun: [
    {
      minYear: 1928,
      text: '严把川西药材切片晾晒火候，老药铺招牌在方圆三县越擦越亮。',
      quote: '“差一分火候，治病良药就成了草根木皮。”',
    },
    {
      minYear: 1938,
      text: '抗战大后方物价飙升，他宁可少赚一半利润也死守不收硫熏次贝与发霉陈药。',
      roleUpdate: '战时坚守平价真药的老药铺掌柜',
      quote: '“国难当头，药铺掌柜要是发昧心财，祖师爷都要打雷劈我。”',
    },
    {
      minYear: 1955,
      text: '主动将老药铺连同三十年炮制配方带入镇上联合中药房，退居二线专教年轻药工辨药。',
      roleUpdate: '联合中药房老药工技术顾问',
      quote: '“招牌并进大集体，这手炮制川药的真功夫可不能失传。”',
    },
  ],

  f16_jiang_jichuan: [
    {
      minYear: 1929,
      text: '整理出二十载川西坝子湿热伤寒脉案集，附近县城的郎中都常专程来向他讨教。',
      quote: '“医书是死的，病人脉象和川西潮气是活的。”',
    },
    {
      minYear: 1941,
      text: '大后方来了不少沿海内迁西医，老先生非但不排斥，还常常泡茶与他们互换诊疗心得。',
      roleUpdate: '中西汇通的川西名老中医',
      quote: '“西药退急热快，中药调根本稳，能救活人就是好法子。”',
      relationDelta: 4,
    },
    {
      minYear: 1954,
      text: '受邀赴省城中医院坐诊兼授徒，临行前把最得意的几张平价救急方留在了老铺。',
      locationUpdate: '成都',
      roleUpdate: '省城中医院特聘老中医',
      quote: '“别忘咱们川西老街坊，穷苦人看病药方越平实越好。”',
      fact: '坐堂老中医蒋济川晚年受聘省城中医院授徒，名重蜀中杏林。',
    },
  ],

  f16_he_xingfang: [
    {
      minYear: 1929,
      text: '靠一锅浓香骨汤面和地道红油抄手撑起街口早市，把独女拉扯得结实聪明。',
      quote: '“火候足、油水实，挑夫吃饱了才有力气翻山。”',
    },
    {
      minYear: 1939,
      text: '战时难民潮涌入川西，她在摊旁单支一口平价素面锅，逃难妇孺只收半价甚至免费添汤。',
      roleUpdate: '战时济难的川西热心面摊女掌勺',
      quote: '“多添两瓢面汤穷不了我，说不定就救活了谁家娃娃。”',
      relationDelta: 4,
    },
    {
      minYear: 1948,
      text: '省吃俭用供独女考进成都师范学堂，送女上车那天抹着围裙笑出了满脸泪花。',
      quote: '“我守了一辈子灶台，闺女终于能站在讲台上念书教娃了！”',
    },
    {
      minYear: 1958,
      text: '被国营饮食店请去掌勺做川味汤面老师傅，晚年还教街坊媳妇做正宗当归老鸭汤。',
      roleUpdate: '国营川菜饮食店老掌勺师傅',
      quote: '“有空过来尝尝新熬的陈皮老鸭汤，还是当年那个味儿！”',
    },
  ],

  f16_qian_wenshu: [
    {
      minYear: 1931,
      text: '顶着旧俗议论在乡镇卫生所挨村推广种牛痘与煮沸消毒，救下大批农家幼童。',
      quote: '“多跑几里泥巴路，村里少听几声哭娃声就值了。”',
    },
    {
      minYear: 1940,
      text: '抗战后方疫病肆虐时主动报名流动防疫队，三个月没脱过白大褂，险些自己染病倒下。',
      roleUpdate: '川西防疫一线资深护师',
      quote: '“咱们搞卫生护理的，越有疫情越不能往后缩。”',
      relationDelta: 5,
    },
    {
      minYear: 1956,
      text: '升任县人民医院总护士长，手把手培训出全县第一批上百名基层女接生员与乡医。',
      roleUpdate: '县人民医院总护士长',
      quote: '“从前一个镇找不到半个正经护士，如今村村都有卫生员咯。”',
      fact: '乡镇登记员钱文淑历经战时防疫磨砺，终成县医院总护士长。',
    },
    {
      minYear: 1978,
      text: '退休后背着听诊器和血压计走街串巷，免费替昔日川西老街坊量血压看慢病。',
      quote: '“老朋友，少吃太咸的泡菜，保重身子多看几年新光景！”',
    },
  ],

  f16_luo_sao: [
    {
      minYear: 1929,
      text: '幼子大病痊愈后，她日夜编织细竹席挑去赶场，竟硬是把药铺赊下的药钱一文不差还清。',
      quote: '“穷人不能缺信义，救命药钱哪怕编断指头也要还明白。”',
      relationDelta: 4,
    },
    {
      minYear: 1945,
      text: '当年病榻上救回来的儿子长成了精干木匠，家里砌起青瓦新屋，再不用愁抓药赊账。',
      roleUpdate: '翻身安居的川西热心老邻',
      quote: '“每次听见儿子刨木花响，我都念着当年药铺的救命恩。”',
    },
    {
      minYear: 1962,
      text: '成了街坊间最热心的互助老嫂子，谁家老人抓药买菜不方便，她总第一个提篮上门。',
      quote: '“受过旁人的暖，老了就得把这份暖再传给街坊。”',
    },
  ],

  f16_zhou_xiaoqin: [
    {
      minYear: 1931,
      text: '凭着爽快脾气和一手快算盘，从布店小帮工升成独当一面的女柜头，自己租下亮堂小屋。',
      roleUpdate: '川西镇布庄女柜头',
      quote: '“量布不短一寸，算账不差一厘，东家自然离不开我！”',
    },
    {
      minYear: 1942,
      text: '战时收留两户从宜昌逃难入川的织布工一家，合伙织起平价粗布帮街坊过冬。',
      quote: '“大后方多匀一张床板，外乡人就能多熬过一冬。”',
    },
    {
      minYear: 1956,
      text: '转入供销百货社做资深售货员，满镇老少买扯布做新衣都指定找她参谋花色。',
      roleUpdate: '镇供销百货社资深老营业员',
      quote: '“收工老地方茶馆见，我请你吃一碗热红糖醪糟！”',
    },
  ],

  // ===== 4. 广东侨乡（4 位非父母核心熟人 + 2 位区域扩展熟人） =====
  f13_liang_popo: [
    {
      minYear: 1924,
      text: '年纪渐长常记不清昨天买菜的价钱，却把新宁全村亲戚辈分与南洋旧地址背得滚瓜烂熟。',
      quote: '“莫嫌阿婆啰嗦，记清宗亲名字，散在海外才找得回彼此。”',
    },
    {
      minYear: 1932,
      text: '常坐在碉楼檐下晒太阳听粤曲，把早年藏好的两枚光绪旧银元偷偷分给了家里晚辈。',
      quote: '“阿婆活够本啦，盼着你们兄妹平平安安把梁家撑下去。”',
    },
  ],

  f13_liang_xiuzhi: [
    {
      minYear: 1931,
      text: '苦练出一手端正楷书与流利珠算，头一回靠自己替侨眷代写银信挣出了整年书费。',
      roleUpdate: '替侨眷代书算账的新宁青年',
      quote: '“光等南洋汇款不是办法，咱们年轻一代得自己练出真本事！”',
    },
    {
      minYear: 1938,
      text: '凭扎实英文账务本事闯入粤港商行做独立文书，站稳脚跟后按季给家里寄回津贴。',
      roleUpdate: '粤港商行独立会计文书（手足）',
      locationUpdate: '香港',
      quote: '“头一回轮到我往新宁老家寄汇单，心里比喝蜜还甜！”',
      relationDelta: 5,
    },
    {
      minYear: 1945,
      text: '熬过香港三年零八个月沦陷苦日子，战后一复航便托水客捎回紧俏药品与平安长信。',
      quote: '“只要咱们骨肉还都活着，丢掉的铺面钱财全能再挣回来。”',
    },
    {
      minYear: 1958,
      text: '升任港粤贸易行资深财务主管，既成家立业又始终牵挂着新宁河埠的老屋与乡校。',
      roleUpdate: '香港贸易行资深财务主管（手足）',
      quote: '“隔着深圳河寄包裹虽然周折，可逢年过节绝不能少了老家那份。”',
      fact: '手足梁秀枝凭自学英文账务立足香港商界，终生心系新宁故里。',
    },
    {
      minYear: 1979,
      text: '改革开放初年便头一批携家人回乡省亲，还捐资修整了新宁河埠侨校与村口石路。',
      quote: '“走了半辈子远路，踏上新宁青石板那一刻才觉着真正落地生根！”',
    },
  ],

  f13_xu_shuicheng: [
    {
      minYear: 1929,
      text: '常年奔波在新加坡、香港与新宁河埠之间，凭着滴水不漏的回执规矩成了口碑最稳的老水客。',
      quote: '“侨胞用命换来的银信，交到我许水成手里绝不能少半个铜板。”',
    },
    {
      minYear: 1935,
      text: '伶仃洋突遇大台风，渡轮进水险些倾覆，他死死把装满三百封银信的油布邮袋绑在腰间游上岸。',
      roleUpdate: '台风护批的岭南传奇水客',
      quote: '“箱笼可以丢海里，全镇老小盼了半年的银信丢不得！”',
      relationDelta: 5,
    },
    {
      minYear: 1943,
      text: '太平洋战火封海后改乘夜间小木船潜行港澳暗线，冒死替断航侨眷传递上百张平安纸条。',
      quote: '“给多少钱不重要，见着老阿婆接过平安条哭出声我就心安。”',
    },
    {
      minYear: 1955,
      text: '停跑水客后进入县侨务互助处，凭活地图般的记忆帮无数海外失联华侨找回故乡亲人。',
      roleUpdate: '县侨务寻亲老顾问（前水客）',
      quote: '“走了一辈子水路，临老能帮散落的骨肉重新接上信，功德圆满咯。”',
      fact: '老水客许水成半生护送南洋银信，晚年协助无数海外华侨重续家音。',
    },
  ],

  f13_deng_qiwen: [
    {
      minYear: 1928,
      text: '在新宁侨校开设免费的侨眷女子识字算账晚班，教会几十位留守妇人亲笔给海外丈夫写家书。',
      quote: '“自己会认字写信，心里话才不必隔着旁人的嘴转述。”',
    },
    {
      minYear: 1941,
      text: '侨汇断航全镇断粮，她变卖自己珍藏的银镯贴补粉笔米粥，硬是没让侨校停过一天课。',
      roleUpdate: '断航年间独撑侨校的义教女先生',
      quote: '“越是兵荒马乱，娃娃们的读书声越不能断！”',
      relationDelta: 5,
    },
    {
      minYear: 1956,
      text: '被评为县里德高望重的模范老教师，昔日教过的侨乡娃子遍布粤港澳与南洋各地。',
      roleUpdate: '新宁德高望重的模范老教师',
      quote: '“站了三十多年讲台，最欢喜的还是听见街口那一声声‘邓先生好’。”',
      fact: '女教员邓绮文坚守新宁侨校数十载，战时卖镯保学，桃李满海内外。',
    },
    {
      minYear: 1980,
      text: '八十寿辰那日，从新加坡、香港、旧金山和省城寄回的祝寿贺信整整铺满了两张八仙桌。',
      quote: '“这辈子没置什么高楼大屋，这两桌学生的信便是我最大的家产。”',
    },
  ],
};

// 四大样板家庭新增 6 桩高文学原生家庭抉择（彻底拉开不同出身的童年/青年/中年核心分岔）
export const FLAGSHIP_FAMILY_DECISIONS = [
  {
    id: 'fam-story-subeipoor-1919',
    families: ['subeipoor'],
    year: 1919,
    maxYear: 1949,
    title: '九岁冬荒 · 灶台边那碗稀粥与识字竹片',
    prompt: '隆冬大雪封了清河堤，家里缸底只剩半斗高粱米。村口学堂宋先生听说你脑子灵光，愿免一半束脩让你冬闲来认三百个常用字；隔壁铁匠铺却愿管一天两顿饱饭，只要你去帮拉风箱拾柴火。{mother}把那碗最稠的米汤推到你面前，问你自己心里更盼着哪一头。',
    options: [
      {
        id: 'winter-literacy',
        label: '饿着半个肚子也要去跟宋先生学认字打算盘，拿树枝在雪地上练字',
        delta: { knowledge: 4, mind: 3, health: -1 },
        fact: '九岁冬荒之际宁忍半饥亦随乡师识字练算，早早埋下走出文盲泥潭的种子。',
      },
      {
        id: 'pull-bellows-eat',
        label: '去铁匠铺拉风箱挣两顿热饱饭，晚上顺手把省下的半个窝头揣怀里带给家里',
        delta: { body: 3, craft: 3, relation: 3 },
        economyDelta: { grain: 1.0 },
        fact: '九岁冬荒主动赴铁匠铺拉风箱挣口粮贴补家中，早早练出一双勤快巧手。',
      },
      {
        id: 'half-work-half-listen',
        label: '白日帮家里打苇柴换米，傍晚趴在学堂窗根下偷听宋先生讲古算账',
        delta: { knowledge: 2, craft: 2, mind: 2, relation: 2 },
        fact: '冬荒岁月半日打柴贴家、半日窗外偷听认字，两头都没落下。',
      },
    ],
  },

  {
    id: 'fam-story-subeipoor-1934',
    families: ['subeipoor'],
    year: 1934,
    maxYear: 1949,
    title: '青壮分岔 · 运河新闸工段与农闲副业',
    prompt: '苏北连旱之后官府与华洋义赈会在清河下游动工修新水闸，开出按日现结大洋的工钱；同时集口老货郎马老六想拉你合伙收一批草帽苇席运往扬州卖，家里田埂则正缺人手车水保苗。',
    options: [
      {
        id: 'canal-sluice-work',
        label: '报名去运河水闸工段干足两个月现钱活，顺道跟着测绘员偷学些水利算术',
        delta: { body: 2, craft: 3, knowledge: 2, health: -1 },
        economyDelta: { cash: 3.0 },
        fact: '青壮之年参与清河运河新水闸工段做工，挣回实在现洋并长了工程见识。',
      },
      {
        id: 'reed-mat-trade',
        label: '和货郎马老六搭伙贩运清河苇席去扬州，头一回尝尝走出苏北跑商的滋味',
        delta: { network: 4, mind: 3, position: 2 },
        economyDelta: { cash: 2.5 },
        channels: ['market', 'conversation'],
        fact: '农闲合伙贩运苏北苇席南下扬州，头一回打开乡土之外的商路眼界。',
      },
      {
        id: 'guard-family-fields',
        label: '守住家里几亩稻苗车水灌溉，并帮邻里孤寡户一并引水保住秋收口粮',
        delta: { fame: 4, relation: 5, health: 1 },
        economyDelta: { grain: 2.5 },
        fact: '旱年留守清河田埂车水保苗并兼助孤寡乡邻，赢得满村口碑。',
      },
    ],
  },

  {
    id: 'fam-story-shanghai-1917',
    families: ['shanghaigongshang'],
    year: 1917,
    maxYear: 1949,
    title: '九岁石库门 · 账房算盘声与洋文童书',
    prompt: '上海滩一战期间国货棉布销路大开，顾家石库门天井里天天进出着拉棉纱的独轮车。{father}想让你放学后跟着账房孙立根练珠算辨纱支；{mother}却拿出一本带插图的英文识字册，说这年头在十里洋场立身，不懂洋文合同早晚吃大亏。',
    options: [
      {
        id: 'learn-abacus-yarn',
        label: '跟着老账房孙立根钻进货栈摸棉纱、拨算盘，早早把国货实业门道摸透',
        delta: { craft: 3, position: 3, mind: 2 },
        fact: '九岁起常随老账房孙立根辨纱核账，早早熟稔沪上实业门道。',
      },
      {
        id: 'learn-english-new-school',
        label: '听母亲的话苦读英文与新式算术，把租界报刊与洋行单据看个明白',
        delta: { knowledge: 5, network: 2, mind: 2 },
        channels: ['newspaper'],
        fact: '少年在沪上潜心兼修英文与新式算术，打下日后涉外商贸根基。',
      },
      {
        id: 'befriend-workshop-kids',
        label: '抽空常去车间后门听女工徐云和老师傅聊纱机脾气，不摆少爷小姐架子',
        delta: { relation: 5, fame: 3, craft: 2 },
        fact: '出身沪上工商却毫无阔少架子，自幼与车间工友打成一片。',
      },
    ],
  },

  {
    id: 'fam-story-shanghai-1934',
    families: ['shanghaigongshang'],
    year: 1934,
    maxYear: 1949,
    title: '白银风潮 · 霓虹舞厅外的实业抉择',
    prompt: '美国白银法案引发上海白银疯狂外流，银根一夜骤紧。商界朋友拉你去公债与标金交易所“搏一把快钱”，协成机器行曹克勤则递来一份改良国产织布机的试制预算，母亲顾周惠娴则叮嘱你先买两间实在弄堂砖瓦房最稳妥。',
    options: [
      {
        id: 'invest-domestic-loom',
        label: '谢绝交易所赌局，把闲钱投进曹克勤的国产改良织机试制，赌中国实业争一口气',
        delta: { craft: 4, fame: 5, position: 4, knowledge: 2 },
        economyDelta: { cash: -2.0, toolsAndStock: 4.0 },
        fact: '白银风潮之际拒入投机交易所，倾资支持国产织机改良试制。',
      },
      {
        id: 'buy-shikumen-bricks',
        label: '听母亲老成之言，稳妥购置实在石库门物业收租保值，远离十里洋场投机狂潮',
        delta: { mind: 4, position: 3, relation: 2 },
        economyDelta: { property: 2.5, cash: -1.5 },
        fact: '白银危机中听从母言置办实在房产保值，安然躲过金融震荡。',
      },
      {
        id: 'hedge-fx-cautiously',
        label: '克制贪念只做稳健金汇套期保值，替家业和老客对冲币制剧烈波动',
        delta: { knowledge: 3, mind: 3, network: 3 },
        economyDelta: { goldOrFx: 2.0 },
        fact: '上海白银风潮中审慎运用汇兑对冲保值，稳住商号底气。',
      },
    ],
  },

  {
    id: 'fam-story-sichuanmedicine-1934',
    families: ['sichuanmedicine'],
    year: 1934,
    maxYear: 1949,
    title: '蜀道秋湿 · 药铺扩灶还是送医下乡',
    prompt: '川西秋雨下了整整一月，坝子里风湿腹泻病人骤增。药铺攒下一点盈余，赵茂春盘算扩建前厅多卖名贵参茸补品给县里大户；卫生所钱文淑与坐堂蒋济川却希望合办巡回平价草药箱，趁赶场日去偏远山村义诊。',
    options: [
      {
        id: 'mobile-village-clinic',
        label: '背起竹药箱随钱文淑和蒋大夫走遍十二个赶场山村，专开便宜管用的草药方',
        delta: { fame: 6, knowledge: 4, relation: 5, health: -1 },
        fact: '川西秋湿疫病季背箱下乡巡回义诊，仁心美名传遍十余场镇。',
      },
      {
        id: 'medicinal-food-hall',
        label: '把医药与川西灶火合为一处，在铺旁开辟四季平价药膳汤馆，既济百姓又添常年活钱',
        delta: { craft: 4, position: 3, network: 3 },
        economyDelta: { cash: 2.8 },
        fact: '在川西首创医药与平价药膳汤馆并营之法，烟火气与药香相得益彰。',
      },
      {
        id: 'upgrade-herb-cellar',
        label: '先把自家防潮烘干药窖修砌严实，确保阴雨连绵也不霉坏一两地道川药',
        delta: { craft: 3, mind: 3, position: 2 },
        economyDelta: { toolsAndStock: 2.5 },
        fact: '投入盈余修砌川西防潮烘干药窖，彻底杜绝阴雨药材霉变之患。',
      },
    ],
  },

  {
    id: 'fam-story-qiaoxiang-1935',
    families: ['guangdongqiaoxiang'],
    year: 1935,
    maxYear: 1949,
    title: '新宁河埠 · 侨校英文班与跨海商途',
    prompt: '大萧条余波扫过南洋橡胶园，海外寄回的银信骤减了三成。新宁侨校邓绮文正筹办商科英文与银信簿记速成班，母亲陈月好却忧心铺里周转紧巴、盼你留在柜台帮她盘货赊账；水客许水成则带来香港船行招年轻记账学徒的风声。',
    options: [
      {
        id: 'study-bilingual-qiaopi',
        label: '咬牙进邓绮文的英文簿记速成班，练就既懂岭南银信又懂香港洋行单据的双料本事',
        delta: { knowledge: 5, mind: 3, network: 3 },
        channels: ['overseas', 'correspondence'],
        fact: '南洋萧条之际苦修中英文银信簿记，练就粤港跨海职场硬本事。',
      },
      {
        id: 'stay-stabilize-mothers-shop',
        label: '先守在母亲陈月好身边重整小铺进货账，改卖平价日用盐米渡过侨汇低谷',
        delta: { relation: 5, craft: 3, position: 2 },
        economyDelta: { cash: 2.2 },
        fact: '侨汇锐减低谷里守助母亲重整小铺货架，稳住梁家本地活钱。',
      },
      {
        id: 'try-hk-shipping-desk',
        label: '托许水成引荐赴香港船行试做半年记账，亲眼摸透粤港南洋三地汇路行情',
        delta: { network: 5, position: 4, knowledge: 2 },
        economyDelta: { goldOrFx: 1.2 },
        channels: ['overseas', 'trade'],
        fact: '青年时期赴港试做船行记账，亲手打通粤港跨海汇路见识。',
      },
    ],
  },
];

// 四大样板家庭 48 场高文学、分龄分代日常场景（苏北 16 + 上海 16 + 广东侨乡 10 + 川西医药 6）
// 严格执行时空隔离：民国场景一律 maxYear: 1949；1950+ 场景一律 minYear: 1950 + post1949Choices
export const FLAGSHIP_ORDINARY_EVENTS = [
  // ================= 苏北贫农家（16 场） =================
  {
    id: 'fs-subei-child-1', families: ['subeipoor'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '清河堤上的夏夜萤火与说书声',
    text: '暑夜蚊虫嗡嗡，全村人搬着竹床挤在运河大堤乘凉。瞎眼说书先生敲着竹板讲大运河漕船旧事，你在堤坡草丛里追着萤火虫跑，听大人们压低声音算着今年水情和麦价。',
  },
  {
    id: 'fs-subei-child-2', families: ['subeipoor'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '灶膛红薯香与补了三层的布鞋',
    text: '腊月北风吹得土坯窗纸哗哗响，母亲在豆油灯下把旧棉袄拆了又絮，给你纳出一双厚实的千层底布鞋。灶膛余灰里埋着两枚烤得冒糖汁的山芋，香得整间草屋暖融融的。',
  },
  {
    id: 'fs-subei-child-3', families: ['subeipoor'], minAge: 7, maxAge: 13, maxYear: 1949, bucket: 'community',
    title: '集口卖苇席与数铜板',
    text: '清晨踏着白霜跟父亲把编好的六领苇席扛去清河集口。讨价还价半晌换回一串冰凉铜元，你蹲在石阶上一枚枚数得清清楚楚，头一回晓得一升糙米要换多少汗珠。',
  },
  {
    id: 'fs-subei-child-4', families: ['subeipoor'], minAge: 8, maxAge: 14, maxYear: 1949, bucket: 'family',
    title: '秋收打谷场与偷记粮筹',
    text: '金黄稻谷堆满打谷场，管租人拿竹筹一担担过秤。你悄悄蹲在草垛边拿炭条在砖面上跟着划道道，收工一核居然比大人们心算得还准，父亲拍着你的头难得露了笑脸。',
  },
  {
    id: 'fs-subei-youth-1', families: ['subeipoor'], minAge: 14, maxAge: 23, maxYear: 1949, bucket: 'livelihood',
    title: '运河纤绳与南下汽笛',
    text: '早春雾气里，一艘烧煤小火轮呜呜鸣着汽笛驶过清河码头，把岸边木帆船摇得直晃。船舱窗口探出穿着洋布褂的城里乘客，你捏紧手里磨毛的扁担，心里头一次生出往运河南头看看的念头。',
  },
  {
    id: 'fs-subei-youth-2', families: ['subeipoor'], minAge: 15, maxAge: 24, maxYear: 1949, bucket: 'community',
    title: '农闲茶棚听上海纱厂回乡客',
    text: '年关将近，两个去上海做工的清河同乡穿着崭新蓝布大褂回村，在茶棚里讲起外滩电车、自来水和夜校识字班。一屋子年轻人听得眼睛发亮，只有老人们叹着气念叨租界米贵房挤。',
  },
  {
    id: 'fs-subei-youth-3', families: ['subeipoor'], minAge: 15, maxAge: 26, maxYear: 1949, bucket: 'family',
    title: '青黄不接时的榆钱窝头',
    text: '开春旧粮见底、新麦未熟，村口老榆树枝头刚冒嫩绿榆钱就被摘得干干净净。掺着半把玉米面蒸出的榆钱窝头微甜带涩，一家人围着土灶安安静静吃完，谁也没多抱怨一句。',
  },
  {
    id: 'fs-subei-prime-1', families: ['subeipoor'], minAge: 22, maxAge: 38, maxYear: 1949, bucket: 'livelihood',
    title: '双抢时节的水车踏歌',
    text: '三伏天烈日烤得稻田冒泡，几户乡邻合踩一架木龙骨水车引运河水灌田。汗珠砸进泥水里，大伙唱着粗犷的苏北号子互相换班，硬是在太阳落山前把干裂的秧田灌了个透。',
  },
  {
    id: 'fs-subei-prime-2', families: ['subeipoor'], minAge: 22, maxAge: 40, maxYear: 1949, bucket: 'community',
    title: '腊月杀年猪与分灶头肉',
    text: '今年收成略宽裕些，几户佃农凑钱合买了一头肥猪过年。热气腾腾的杀猪菜飘香半条巷，大伙先切下最肥嫩的几块送给村里孤寡老人，屋檐下总算挂起了红纸春联。',
  },
  {
    id: 'fs-subei-prime-3', families: ['subeipoor'], minAge: 24, maxAge: 42, maxYear: 1949, bucket: 'economy',
    title: '镇上粮牙压秤与乡邻换工',
    text: '秋粮上市偏遇粮商联手压价，你干脆不急着贱卖，与几户熟识匠人用两斗新谷直接换回新镰刀、粗盐和过冬棉布。绕开黑心牙行，手里反倒多留出半个月口粮。',
  },
  {
    id: 'fs-subei-war-1', families: ['subeipoor'], minAge: 24, maxAge: 45, minYear: 1937, maxYear: 1949, bucket: 'era',
    title: '运河孤帆与战时难民潮',
    text: '炮声从津浦线方向隐隐传来，运河堤上走过一队队挑着铺盖卷南逃的乡亲。清河渡口船价翻了三倍，你在门外支起一口烧开水的大铜壶，让精疲力竭的路人免费灌一口热茶润喉。',
  },
  {
    id: 'fs-subei-war-2', families: ['subeipoor'], minAge: 25, maxAge: 48, minYear: 1938, maxYear: 1949, bucket: 'era',
    title: '废纸法币与以粮易盐',
    text: '镇上纸币贬得连糊墙都不值，买一包粗盐要捧出一整捆钞票。乡亲们索性再不认花花绿绿的新票子，赶集全都背着半袋黄豆糙米面对面以物易物，倒守住了最朴素的活路。',
  },
  {
    id: 'fs-subei-post49-ml-1', families: ['subeipoor'], minYear: 1951, maxYear: 1968, post1949Choices: ['mainland'], bucket: 'family',
    title: '清河分田后的第一顿白米饭',
    text: '旧红契烧成灰烬，大伙头一回不用先扣五成租粮，秋收新打的稻谷装满自家苇囤。揭开锅盖那一瞬间，白花花的大米饭香气溢满土院，连白发老人都忍不住掉了热泪。',
  },
  {
    id: 'fs-subei-post49-ml-2', families: ['subeipoor'], minYear: 1958, maxYear: 1978, post1949Choices: ['mainland'], bucket: 'community',
    title: '运河冬修水利与大喇叭广播',
    text: '数九寒天运河两岸红旗招展，数千社员扛着铁锹拓宽灌溉总渠。高音喇叭里放着洪亮曲调，工间歇气时大家蹲在避风堤坡啃热烤山芋，虽累得腰酸，盼着旱涝保收的劲头却真切。',
  },
  {
    id: 'fs-subei-post49-ml-3', families: ['subeipoor'], minYear: 1979, maxYear: 1995, post1949Choices: ['mainland'], bucket: 'family',
    title: '包产到户与砖瓦新房上梁',
    text: '联产承包春风吹遍苏北平原，勤快庄稼人手里的余粮终于能上集市自由买卖。秋后清河村头噼啪响起鞭炮，红砖青瓦的新屋一栋栋立了起来，再不见当年四面漏风的土坯墙。',
  },
  {
    id: 'fs-subei-post49-out-1', families: ['subeipoor'], minYear: 1952, maxYear: 1995, post1949Choices: ['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion'], bucket: 'family',
    title: '异乡灶台前的苏北玉米粥',
    text: '离开运河故土多年，哪怕身边满街都是霓虹招牌与异乡方言，每逢立秋你仍爱在灶上熬一锅稀薄玉米碴粥配一碟咸萝卜干。热气模糊了眼镜，耳畔仿佛又响起清河夏夜的蛙声。',
  },

  // ================= 上海工商家（16 场） =================
  {
    id: 'fs-sh-child-1', families: ['shanghaigongshang'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '石库门天井里的清晨叫卖声',
    text: '天刚蒙蒙亮，弄堂里便响起“栀子花白兰花”与“五香茶叶蛋”的吴侬软语叫卖声。老虎灶冒出白腾腾蒸汽，你拎着小竹篮替母亲买回两根焦脆油条，听见远处电车叮当驶过霞飞路。',
  },
  {
    id: 'fs-sh-child-2', families: ['shanghaigongshang'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '账房花砖地与洋纱样册',
    text: '下学溜进前厅账房，老账房孙立根正戴着铜边老花镜拨算盘。柜台上摊着厚厚一本贴满各色棉布样条的洋纱样本册，你摸着粗细不同的棉线，慢慢学会一眼分出二十支与四十支细纱。',
  },
  {
    id: 'fs-sh-child-3', families: ['shanghaigongshang'], minAge: 7, maxAge: 13, maxYear: 1949, bucket: 'community',
    title: '外滩钟声与黄浦江轮渡',
    text: '周末长辈带你去南京路书局挑新书，归途顺路走到外滩看各国商轮停满江面。江海关大钟沉浑敲响四点，租界巡捕站在红绿灯台指挥人力车与老爷车，你暗暗记下这座大都会的繁华与泾渭。',
  },
  {
    id: 'fs-sh-child-4', families: ['shanghaigongshang'], minAge: 8, maxAge: 14, maxYear: 1949, bucket: 'family',
    title: '梅雨季抢晒货栈棉布',
    text: '六月梅雨连绵半月突然放晴，顾记货栈上下齐动员，把几十匹微微返潮的蓝白土布抱到晒台翻晾。你也挽起袖子帮着抻平布角，满院子顿时飘起太阳晒透新棉的清爽气味。',
  },
  {
    id: 'fs-sh-youth-1', families: ['shanghaigongshang'], minAge: 15, maxAge: 24, maxYear: 1949, bucket: 'livelihood',
    title: '国货陈列馆里的实业暗战',
    text: '南京路国货商场灯火辉煌，国产毛巾、热水瓶与顾记细布摆在最显眼橱窗。你站在人潮中细看顾客挑拣手势与标价牌，才明白商场如战场，每一厘成本和每一分花色都藏着生死胜负。',
  },
  {
    id: 'fs-sh-youth-2', families: ['shanghaigongshang'], minAge: 15, maxAge: 24, maxYear: 1949, bucket: 'community',
    title: '福州路书店与留声机唱片',
    text: '傍晚走过四马路旧书摊与新派书局，书架上挤满翻译小说、商科讲义与实用英文手册。隔壁茶楼飘出周璇与评弹唱腔，新旧时代就在这几百米青石路上奇妙地撞在一块儿。',
  },
  {
    id: 'fs-sh-youth-3', families: ['shanghaigongshang'], minAge: 16, maxAge: 26, maxYear: 1949, bucket: 'economy',
    title: '南市钱庄的午后行市单',
    text: '每天下午两点，跑街伙计都会把最新一张油印银拆与标金行市单拍进商号柜台。你学会了从那几行密密麻麻的苏州码子里，听出华商银根松紧与外滩风向的微妙变化。',
  },
  {
    id: 'fs-sh-prime-1', families: ['shanghaigongshang'], minAge: 23, maxAge: 40, maxYear: 1949, bucket: 'livelihood',
    title: '客商茶会上的苏州码子暗语',
    text: '城隍庙得意楼茶馆里坐满江浙棉商，大家端着碧螺春聊着闲天，袖底手指一捏便敲定了几百包原棉价码。你镇定应对老派商贾的试探，一笔买卖谈下来分毫不失体面。',
  },
  {
    id: 'fs-sh-prime-2', families: ['shanghaigongshang'], minAge: 23, maxAge: 42, maxYear: 1949, bucket: 'community',
    title: '弄堂冬夜桂花糖藕与邻里情',
    text: '深冬弄堂口飘来软糯桂花糖藕香，你顺手买上两盒，一盒带回家给老人暖胃，一盒托门房分给加班核账的伙计和夜班女工。十里洋场虽精明冷峻，一碗热汤仍能捂热人心。',
  },
  {
    id: 'fs-sh-prime-3', families: ['shanghaigongshang'], minAge: 25, maxAge: 42, maxYear: 1949, bucket: 'economy',
    title: '洋行提单与保险契约的细则',
    text: '一批发往南洋的细布在码头遇雨，亏得你发货前咬牙多花一成买了水渍险。拿着全套英文提单和公证行验货纸领回全额赔款那天，连老账房都赞你把新派商法吃得极透。',
  },
  {
    id: 'fs-sh-war-1', families: ['shanghaigongshang'], minAge: 25, maxAge: 46, minYear: 1937, maxYear: 1945, bucket: 'era',
    title: '孤岛灯火与苏州河北岸的硝烟',
    text: '一河之隔，苏州河北岸厂房化为瓦砾，南岸租界却仍霓虹通明、难民挤满每一条骑楼走廊。你缩减自家两顿细菜，把省下的米票与旧棉衣悄悄送到慈济难民收容所。',
  },
  {
    id: 'fs-sh-war-2', families: ['shanghaigongshang'], minAge: 26, maxAge: 48, minYear: 1945, maxYear: 1949, bucket: 'era',
    title: '黄牛满街与法币捆成砖',
    text: '战后胜利的欢呼未散，物价便坐上了火箭。买一篮小菜竟要提着麻袋装钞票，弄堂里人人抢囤白糖、肥皂与细纱，唯有手里攥着实在货底与手艺才觉着脚步还没悬空。',
  },
  {
    id: 'fs-sh-post49-ml-1', families: ['shanghaigongshang'], minYear: 1951, maxYear: 1965, post1949Choices: ['mainland'], bucket: 'livelihood',
    title: '外滩静夜与公私合营新招牌',
    text: '南京路各大老字号相继挂上公私合营新牌，往日通宵喧嚣的交易所静了下来。你按月领着定息与技术员薪俸，把半生织造核算经验整理成讲义交给新进厂的年轻工人。',
  },
  {
    id: 'fs-sh-post49-ml-2', families: ['shanghaigongshang'], minYear: 1966, maxYear: 1978, post1949Choices: ['mainland'], bucket: 'family',
    title: '阁楼咖啡香与压箱旧西装',
    text: '紧绷岁月里，石库门亭子间门窗紧闭，你把早年的洋行旧照和商号铜印妥帖包进樟木箱底。傍晚关起门泡一壶清茶、守着收音机听气象预报，一家人彼此搀扶着静待风停。',
  },
  {
    id: 'fs-sh-post49-ml-3', families: ['shanghaigongshang'], minYear: 1979, maxYear: 1995, post1949Choices: ['mainland'], bucket: 'community',
    title: '和平饭店老年爵士与重开商埠',
    text: '改革开放后南京路再度车水马龙，和平饭店大厅重新响起舒缓爵士乐。不少当年熟悉实业与外贸的老克勒被返聘作顾问，你看着黄浦江畔塔吊林立，笑叹上海滩到底还是那个上海滩。',
  },
  {
    id: 'fs-sh-post49-out-1', families: ['shanghaigongshang'], minYear: 1951, maxYear: 1995, post1949Choices: ['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion'], bucket: 'livelihood',
    title: '北角“小上海”的本帮菜与纱厂声',
    text: '在维多利亚港畔的北角街市，耳畔满是熟悉的上海乡音，街角理发店、裁缝铺与生煎包店一字排开。昔日沪上实业家与老工匠在这座海岛上重新开动纺机，把半城海派风华续写了下去。',
  },

  // ================= 广东侨乡与侨汇家（10 场） =================
  {
    id: 'fs-gd-child-1', families: ['guangdongqiaoxiang'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '新宁河埠的电船汽笛与侨批袋',
    text: '每逢初一十五，河埠响起汽笛便意味着香港转来的邮船靠岸了。你赤脚跑上石阶，踮着脚看水客肩头鼓鼓囊囊的油布侨批袋，满镇妇孺都在盼那一声响亮的唱名。',
  },
  {
    id: 'fs-gd-child-2', families: ['guangdongqiaoxiang'], minAge: 6, maxAge: 13, maxYear: 1949, bucket: 'family',
    title: '碉楼顶的凉风与南洋邮票',
    text: '盛夏傍晚你爬上青砖碉楼顶乘凉，手心里珍藏着父亲从星洲信封上剪下的花绿邮票——上面印着棕榈树、皇冠与轮船。你问母亲南洋有多远，母亲望着河口轻声说：“比风吹得还远些。”',
  },
  {
    id: 'fs-gd-youth-1', families: ['guangdongqiaoxiang'], minAge: 14, maxAge: 24, maxYear: 1949, bucket: 'community',
    title: '侨校礼堂的双语算盘赛',
    text: '华侨集资建起的新宁侨校红砖白柱格外气派。算术与英文书信比试上，你一手飞快珠算配工整回批格式赢得满堂喝彩，连省城回乡的侨商老叔公都连连点头。',
  },
  {
    id: 'fs-gd-youth-2', families: ['guangdongqiaoxiang'], minAge: 15, maxAge: 26, maxYear: 1949, bucket: 'livelihood',
    title: '母亲小铺里的赊账竹牌与海味香',
    text: '小铺柜台挂满写着乡邻姓名的赊账竹牌，满屋飘着虾米、陈皮与花生油香。你帮母亲核对月底账目，明白了一句岭南老话：侨汇没到前赊给乡亲的那斗米，日后能换回一整镇的死忠老客。',
  },
  {
    id: 'fs-gd-prime-1', families: ['guangdongqiaoxiang'], minAge: 22, maxAge: 40, maxYear: 1949, bucket: 'economy',
    title: '汇水涨落与回批里的暗语',
    text: '港币、叻币与银元牌价一天三变，老批馆里人人紧盯电报挂牌。你帮几户不识字的侨眷逐字核对汇单、把平安回批写得周全妥帖，大伙都说把跨海银信托给你最放心。',
  },
  {
    id: 'fs-gd-war-1', families: ['guangdongqiaoxiang'], minAge: 24, maxAge: 46, minYear: 1938, maxYear: 1945, bucket: 'era',
    title: '珠江封锁线与空荡荡的批馆柜台',
    text: '广州与香港相继沦陷，昔日门庭若市的银信馆贴满封条。村口石凳上坐满白发侨母，天天望着没有帆影的河面发呆，你把小铺里最后几罐咸菜拆成小包分给了断炊老邻。',
  },
  {
    id: 'fs-gd-war-2', families: ['guangdongqiaoxiang'], minAge: 25, maxAge: 48, minYear: 1945, maxYear: 1949, bucket: 'era',
    title: '复航邮船带来的迟到家书',
    text: '战后第一艘大邮船靠岸那日，全镇鞭炮齐鸣又哭声一片——有人收到了阔别五年的厚厚汇票，也有人只接到水客递来的一纸薄薄遗物单。悲喜交加之间，你紧紧握住了身边亲人的手。',
  },
  {
    id: 'fs-gd-post49-ml-1', families: ['guangdongqiaoxiang'], minYear: 1951, maxYear: 1976, post1949Choices: ['mainland'], bucket: 'family',
    title: '侨汇票证与香港寄来的猪油罐',
    text: '那些物资紧巴的年景里，海外亲人辗转寄来的每一张侨汇证和猪油铁罐都成了全家最珍贵的贴补。你小心收好每一枚邮戳回执，逢年托人回寄自家晒的梅菜与报平安的短笺。',
  },
  {
    id: 'fs-gd-post49-ml-2', families: ['guangdongqiaoxiang'], minYear: 1979, maxYear: 1995, post1949Choices: ['mainland'], bucket: 'community',
    title: '回乡港澳客与珠三角新厂房',
    text: '珠江口客轮重新日夜穿梭，提着大包小包港货回乡探亲的宗亲挤满河埠。侨乡合资修起水泥大道、建起针织电子小厂，昔日冷清的碉楼老村再度响起欢腾的醒狮锣鼓。',
  },
  {
    id: 'fs-gd-post49-out-1', families: ['guangdongqiaoxiang'], minYear: 1951, maxYear: 1995, post1949Choices: ['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion'], bucket: 'family',
    title: '唐人街茶楼里的陈皮普洱',
    text: '漂泊在港澳或南洋华埠多年，每周日早茶雷打不动要叫一壶新会陈皮普洱、两笼虾饺烧卖。听着邻桌操着台山新宁腔谈论儿女婚嫁与故乡新变化，心里那股乡愁才稍稍落了地。',
  },

  // ================= 川西医药饮食家（6 场） =================
  {
    id: 'fs-sc-child-1', families: ['sichuanmedicine'], minAge: 6, maxAge: 12, maxYear: 1949, bucket: 'family',
    title: '百子药柜前的铜碾与干甘草',
    text: '川西阴雨缠绵的午后，你踩着矮木凳帮大人拉百子柜认药名——黄芪、当归、陈皮、茯苓各有一股奇异香气。掌柜趁人不注意塞你一片甜津津的蜜炙甘草，比集市麦芽糖还耐嚼。',
  },
  {
    id: 'fs-sc-child-2', families: ['sichuanmedicine'], minAge: 7, maxAge: 13, maxYear: 1949, bucket: 'community',
    title: '赶场日早市的豆花椒麻香',
    text: '逢一四七赶场，川西老街天没亮就飘满柴火豆花与青花椒的霸道香气。挑着山货的山民、摆竹椅喝盖碗茶的袍哥和来抓药的庄稼汉挤满石板路，人间烟火滚烫得能化开一身湿寒。',
  },
  {
    id: 'fs-sc-youth-1', families: ['sichuanmedicine'], minAge: 15, maxAge: 26, maxYear: 1949, bucket: 'livelihood',
    title: '秋晒药材场与辨毒防霉',
    text: '难得秋阳高照，屋顶竹匾铺满雪白川贝、红褐厚朴与金黄菊花。你跟着老药工来回翻晒，牢牢记下哪味药见铁失性、哪味草根差半厘便能误人，渐渐磨出一身沉稳药家气度。',
  },
  {
    id: 'fs-sc-war-1', families: ['sichuanmedicine'], minAge: 24, maxAge: 46, minYear: 1938, maxYear: 1945, bucket: 'era',
    title: '大后方茶馆里的四海口音',
    text: '沿海大学、工厂和医院大批迁入巴蜀，往日宁静的川西老茶馆忽然挤满了操上海、北平、武汉口音的外乡客。你也跟着学了些新式消毒卫生常识，还用川味药膳治好了好几位水土不服的外省教员。',
  },
  {
    id: 'fs-sc-post49-ml-1', families: ['sichuanmedicine'], minYear: 1952, maxYear: 1978, post1949Choices: ['mainland'], bucket: 'livelihood',
    title: '公社卫生院里的草药园与大碗茶',
    text: '乡镇联合诊所后院辟出一片青翠草药圃，你把半生积累的平价伤寒、消暑与食疗方子教给年轻赤脚大夫。农忙时镇口大桶凉茶日日不断，十里八乡的老少都认得你的笑脸。',
  },
  {
    id: 'fs-sc-post49-out-1', families: ['sichuanmedicine'], minYear: 1952, maxYear: 1995, post1949Choices: ['hong-kong', 'taiwan', 'macau', 'southeast-asia', 'overseas', 'in-motion'], bucket: 'family',
    title: '他乡小厨里的一锅花椒药膳汤',
    text: '身在异乡几十载，最解乡愁的莫过于去华埠参茸铺抓两味当归党参、配一把蜀地大红袍花椒，慢火煨出一锅滚烫鸡汤。汤香漫过半条街，仿佛又回到了秋雾微凉的川西老石板街。',
  },
];

export function applyFlagshipLifePack(C) {
  // 1. 清洗全 18 家庭初始联系人角色文案（去剧透、去策划腔）并补齐成年同窗/工友结识年龄门控 + 注入核心熟人 lifeBeats
  Object.entries(C.families || {}).forEach(([fk, fam]) => {
    const famFixes = CONTACT_ROLE_AND_GATE_FIXES[fk] || {};
    Object.entries(fam.contacts || {}).forEach(([cid, contact]) => {
      if (!contact) return;
      const fix = famFixes[cid];
      if (fix) {
        if (fix.role) contact.role = fix.role;
        if (fix.born != null) contact.born = fix.born;
        if (fix.minAge != null) contact.minAge = fix.minAge;
      }
      const beats = FLAGSHIP_CONTACT_LIFE_BEATS[cid];
      if (Array.isArray(beats) && beats.length) {
        contact.lifeBeats = beats.map((b) => Object.assign({}, b));
      }
    });
  });

  // 2. 给部分粤港区域扩展熟人也挂上跨年代人生轨迹
  (C.extraContacts || []).forEach((ec) => {
    if (!ec) return;
    if (ec.id === 'p_gd_tan_qiaopi') {
      ec.born = 1888;
      ec.lifeBeats = [
        { minYear: 1933, text: '顶着暴雨把二十封南洋汇信挨村送到孤寡侨眷手上，回批一张不落。', quote: '“老批脚走路，鞋底可以磨穿，信封不能破角。”' },
        { minYear: 1946, text: '复航后亲自整理战前积压的旧批簿，帮十几户寻回失联海外亲人。', quote: '“字纸虽旧，亲人的命脉可都拴在上头呢。”' },
      ];
    } else if (ec.id === 'p_gd_liang_remit') {
      ec.born = 1884;
      ec.lifeBeats = [
        { minYear: 1941, text: '南洋沦陷汇路断绝，他硬是咬牙垫付私蓄接济了十余户断炊老客。', quote: '“银信馆的百年招牌，就是在最难的时候显真金。”' },
        { minYear: 1953, text: '把毕生汇兑账册清清白白移交公家银号，含笑安度晚年。', quote: '“没辜负海外乡亲托付，我这辈子睡得踏实。”' },
      ];
    }
  });
}
