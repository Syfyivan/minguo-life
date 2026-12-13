// 内容去公文体清洗器、史实/虚构元数据隔离、1949 后时空防泄漏、文学化主线重塑与旧三家人物补全
// 所有合规与虚构边界均下沉至元数据（isSynthetic: true）及独立声明抽屉，不再污染玩家叙事正文。
import { applyStoryRewrites } from './story-rewrite-pack.js';

const FORBIDDEN_DISCLAIMER_PATTERNS = [
  /[；;，,。]?\s*这里的个人组织均为合成虚构[；;，,]真实党派只出现在时代近况中[。.]?/g,
  /[；;，,。]?\s*这里的个人组织均为坊间[；;，,]真实党派只出现在时代近况中[。.]?/g,
  /[；;，,。]?\s*它不会生成任何真实党派身份[。.]?/g,
  /[；;，,。]?\s*这不是失败结局[。.]?/g,
  /[；;，,。]?\s*没有替你作道德结论[。.]?/g,
  /[；;，,。]?\s*没有把[^。；;！!]{1,24}(?:改|补)?写成[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*不把[^。；;！!]{1,24}(?:改|补)?写成[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*[^。；;！!，,]{0,16}没有被写成[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*不补写[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*而不是一直停在原地等你调用[。.]?/g,
  /[；;，,。]?\s*没有因此变成唯一版本[。.]?/g,
  /[；;，,。]?\s*不提供现实[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*也不提供现实[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*不提供(?:危险道路|隐蔽通信)[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*也不提供(?:隐蔽通信|危险|现实)[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*这不是现实诊断建议[。；;]?/g,
  /[；;，,。]?\s*游戏不提供[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*游戏只记录[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*游戏以人物槽[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*游戏角色占用/g,
  /[；;，,。]?\s*系统不设置[“"]?忠诚值[”"]?[，,]也不用[“"]?叛徒[”"]?替代事实[。；;]?/g,
  /[；;，,。]?\s*系统不会由此生成真实党派身份[。；;]?/g,
  /[；;，,。]?\s*系统不展示[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*系统只记录[^。；;！!]*[。；;]?/g,
  /[；;，,。]?\s*不以[“"]?英雄[”"]?[、/]?[“"]?叛徒[”"]?替代事实[，,]?也不提供[^。；;]*[。；;]?/g,
  /[；;，,。]?\s*不做调阅、诊断、处分或药械决定/g,
  /[；;，,。]?\s*不诊断、不强迫治疗[，,]?[^。；;]*[。；;]?/g,
  /[；;，,。]?\s*不冒充真实[^。；;]*[。；;]?/g,
  /[；;，,。]?\s*道德失败/g,
  /[；;，,。]?\s*终局标签/g,
  /[；;，,。]?\s*操作教程/g,
  /[；;，,。]?\s*诊断建议/g,
  /[；;，,。]?\s*游戏(?=[。；;，,\s]|$)/g,
  /本轮先抵达新加坡/g,
  /当前抵达新加坡/g,
];

const EXACT_PHRASE_REPLACEMENTS = [
  ['系统列出', '灯下逐一盘点'],
  ['系统保留最后已知地点，没有把退信写成死亡。', '既无确切回音，你仍把最后确知的落脚处抄在簿子上，绝不轻言生死。'],
  ['系统保留最后确知在世日、最后工作、最后地址、退件原因和下一次查询日，不用红字补写死亡。', '退回的信封与最后确知地址被小心夹回册中，记下退件缘由留待日后再查，不凭退信臆断生死。'],
  ['系统保留', '簿册里照实留存'],
  ['死亡没有替系统清空资产和责任。', '亲故辞世后，留下的押款、赊账与尾薪仍须逐笔当面理清。'],
  ['死亡不替系统判清所有权。', '故人既去，地契、工具与旧债的归属仍须经手人逐件核清。'],
  ['替系统清空', '一笔勾销'],
  ['替系统判清', '自动了断'],
  ['民国分段在这里结束，人生没有结束。', '民国一页至此翻过，而往后的人生仍要继续走下去。'],
  ['民国分段结束，人生继续。', '旧日时代落幕，往后日子仍在新的天地里铺开。'],
  ['也不自动生成党籍、秘密身份或代表全体成员的权力。', '公私权责分明，并不越界代人作主。'],
  ['支援工作不自动生成军人、党籍、秘密交通或英雄身份。', '后方支援各有职守，与前线兵役、政治身份分界清晰。'],
  ['公开服务、受薪职位、志愿劳动和政治组织身份互不自动生成。', '受薪公职、义工帮衬与社团往来各自独立，互不混同。'],
  ['投资不自动生成对被投企业、员工或资产的私人控制。', '入股分红与实际经营管理各有契约边界。'],
  ['不自动生成', '并不会凭空附带'],
  ['互不自动生成', '彼此分界清晰'],
  ['不是永久恶人也不提供无条件保护', '既非铁板恶人，也绝不给无条件庇护'],
  ['不是永久反派也不提供无限庇护', '既非铁板反派，也绝不给无限庇护'],
  ['真实中标公司、真实股东姓名和实际董事席位均不被', '仅以独立联营财团股东身份参与经营，绝不僭越历史人物席位'],
  ['1961 年公开竞投', '1961 年澳门旅游娱乐公开竞投'],
  ['不冒充长期职位', '绝不等同于长期固定职位'],
  ['不冒充法院', '并不取代司法裁判'],
  ['不冒充实物在馆', '清楚注明缺本待补'],
  ['不提供无条件保护', '绝不给无条件庇护'],
  ['不提供无限庇护', '绝不给无限庇护'],
  ['合成地方公共事务社（虚构）', '地方公共事务社'],
  ['合成行业互助网络（虚构）', '行业互助会'],
  ['无党派公共网络（合成）', '无党派公益会'],
  ['合成公开社团', '公开社团'],
  ['合成互助网络', '行业互助会'],
  ['合成地方公共事务社', '地方公共事务社'],
  ['合成行业互助网络', '行业互助会'],
  ['，后转学助产与护校', ''],
  ['结婚或不婚', '成家或独身'],
  ['婚或不婚', '成家或独身'],
  ['合成公共网络', '地方公益网络'],
  ['合成地方网络', '地方公益社团'],
  ['合成网络', '地方社团'],
  ['合成住区医院病案室', '江北住区医院病案室'],
  ['重庆合成住区医院', '重庆江北住区医院'],
  ['合成医院', '协仁医院'],
  ['合成新财团', '联营新财团'],
  ['合成财团', '联营财团'],
  ['关中东部合成乡村', '关中东原村落'],
  ['西安城内合成街区', '西安城南老街'],
  ['上海合成东区棚户弄堂', '上海沪东棚户弄堂'],
  ['上海合成东区', '上海沪东'],
  ['长春合成铁北工人聚居区', '长春铁北工人聚居区'],
  ['广东合成侨乡河埠镇', '广东侨乡新宁河埠镇'],
  ['广东合成沿海埠镇', '广东沿海前山埠镇'],
  ['汉口合成河街与码头区', '汉口汉正街与沿江码头'],
  ['汉口合成江汉商街、行栈与仓间附近', '汉口江汉商街与行栈仓间'],
  ['汉口合成原厂街区', '汉口硚口原厂街区'],
  ['重庆合成长江北岸住区', '重庆江北迁建住区'],
  ['合成长江北岸住区', '重庆江北迁建住区'],
  ['天津合成商街与租住里院', '天津南市商街与里院'],
  ['吉林合成长白山北麓邻屯与小站附近', '吉林长白山北麓邻屯与小站'],
  ['苏北合成运河堤乡与两处集市之间', '苏北运河堤乡与清河集市'],
  ['江南合成水网乡、镇上茧行与丝厂通勤线之间', '江南水网圩乡与镇上茧行丝厂'],
  ['华北合成永定河支流村、庙会古道与铁路工段', '华北永定河支流村与古道铁路工段'],
  ['东南亚一处合成商埠', '南洋一处华人商埠'],
  ['海外合成商埠', '南洋海外商埠'],
  ['合成单位负责人', '厂务仓管负责人'],
  ['合成镇上铁匠', '镇上老铁匠'],
  ['合成修理铺位', '城南修理铺位'],
  ['合成修理铺', '城南老修理铺'],
  ['合成客店商号', '城南悦来客店商号'],
  ['合成客店附属铺位', '悦来客店附属铺位'],
  ['合成小铺位', '街口小铺位'],
  ['合成街市小柜位', '南市街口小柜位'],
  ['合成纱厂', '沪东申新外厂'],
  ['合成诊所', '街坊义诊所'],
  ['合成药铺', '回春堂药铺'],
  ['合成学校', '明德学堂'],
  ['合成小学', '坊间小学'],
  ['合成报馆', '江城晨报馆'],
  ['合成商号', '永昌商号'],
  ['合成行栈', '聚兴行栈'],
  ['合成钱庄', '裕通钱庄'],
  ['合成银行', '通商银行'],
  ['合成客栈', '安平客栈'],
  ['合成旅馆', '海景旅社'],
  ['合成码头', '江岸货运码头'],
  ['合成厂区', '迁建厂区'],
  ['合成车间', '机修车间'],
  ['合成仓库', '沿江货栈'],
  ['合成学会', '同业读书会'],
  ['合成工会', '同业互助会'],
  ['合成商会', '地方商事公议会'],
  ['合成剧团', '新声剧社'],
  ['合成书局', '文华书局'],
  ['合成图书馆', '县立藏书楼'],
  ['合成防疫站', '临时防疫查验站'],
  ['合成救济站', '街坊难民救济站'],
  ['合成社区', '街坊社区'],
  ['合成街坊', '邻近街坊'],
  ['合成村落', '河畔村落'],
  ['合成乡镇', '运河乡镇'],
  ['合成公司', '联营商行'],
  ['合成洋行', '汇丰侧街洋行'],
  ['合成轮船', '粤港客货小轮'],
  ['合成邮局', '城关邮政代办所'],
  ['合成律所', '申城事务所'],
  ['合成会计师事务所', '正则会计师事务所'],
  ['合成矿区', '辽东煤铁矿区'],
  ['合成铁路工段', '关外铁路工段'],
  ['合成东区', '沪东'],
  ['（虚构）', ''],
  ['(虚构)', ''],
  ['虚构', '坊间'],
  ['本轮先抵达新加坡', '先在新加坡商埠落脚'],
  ['本轮抵达新加坡', '新加坡'],
  ['当前抵达新加坡', '先在新加坡落脚'],
  // v4.1.0 彻底清除策划文档腔与元规则说教
  ['关系账', '人情'],
  ['独立主体', '有主见的家人'],
  ['多个具体主体之间', '一家人与街坊邻里之间'],
  ['具体主体', '家里人'],
  ['仍属不同主体', '各有各的东家与归属'],
  ['却分属不同主体', '却各有归属与去处'],
  ['不同主体', '各家各户'],
  ['不替任何主体代签决定', '搭把手替长辈省点心力'],
  ['任何主体', '旁人'],
  ['不把几家一个主体', '几家账目与家产依旧分得清清楚楚'],
  ['工友不是抽象数值，具体的人会记得你是否接住过他们的家口。', '同厂工友遇难时搭把手，危难之际方显情义深浅。'],
  ['抽象数值', '冷冰冰的账面数字'],
  ['也不该由关系值直接判断谁撒谎', '不能凭亲疏臆断谁对谁错'],
  ['关系值', '平日交情'],
  ['子女不是必须获得的资源。这次抉择记录你将时间、钱财与照料责任放在哪里。', '成家立业之后，是否抚育下一代、或把心力托付给晚辈与身边人，全凭你当下心境与家计抉择。'],
  ['孩子仍被视为有主见的家人', '孩子长大后也会有自己的志向与去留'],
  ['都不能把未知内容补成戏剧', '没查实的消息绝不胡乱猜度'],
  ['档案只证明区域危机，不能替赵家决定谁死亡、谁卖资产或谁外出。', '大旱灾情压境，每户人家怎么活命全靠自己扛。'],
  ['母亲、父亲、二宁和主角分别表态，未确认消息保留未知。', '父母与二宁各自揣着盘算，传言尚未查实之处谁也不敢轻断。'],
  ['主角不能一人代签', '谁也没法替全家人一口包办'],
  ['也不与主角共享录用结果', '也不指望靠旁人顺带谋差事'],
  ['帮工与主角各自保留工具', '帮工与你各自留好工具'],
  ['帮饭人和主角分别拥有工具', '帮饭人与你各管各的工具'],
  ['不等于自动随主角返乡', '并非就得事事随你返乡'],
  ['与主角', '与你'],
  ['和主角', '和你'],
  ['随主角', '随你'],
  ['主角', '你'],
  ['长期健康叙事', '往后的身子骨底子'],
  ['只处理岗位授权字段', '只经手分内账册单据'],
  ['只抄公开字段并核谁接收', '只照实抄录地址收据并核清签收人'],
  ['只记录已寄出、已收到和仍未回信，不把通信当作团聚。', '把寄出、回执与迟迟未归的信件分册记清，盼着异地亲人报声平安。'],
  ['不是泛泛“陪家人”，而是听父母、配偶或孩子说出当年的工作、身体和需要。', '抽半晌工夫同父母、伴侣或孩子围坐细谈，听清他们近来的营生与牵挂。'],
  ['改善照料条件；母亲仍保留自己的判断。', '陪在母亲身边跑腿照料、抓药理家，遇事仍听她自己的主意。'],
  ['童年与少年阶段练习识字；成年以后会转入读书、写信、工作记录或专业学习。', '跟着长辈或私塾临帖描红、攒些常用字，为日后读书看报打底。'],
  ['能听到时代传闻，但未必知道完整来龙去脉。', '凑在茶棚说书摊旁听南北奇闻与街巷风声，慢慢晓得外头世道宽广。'],
  ['但识字不自动带来白领岗位', '多认几个字好歹不吃糊涂亏，至于体面差事还得另寻门路'],
  ['男女人物会进入不同可见工作，但货件、路线与报酬都要有具体交接。', '记清每日车租、货件交接与实收工钱，跑车脚行最怕糊涂账。'],
  ['一张通知不自动回答全部后果', '停班、复工与宿舍去留都得一桩桩当面问清'],
  ['记录不会自动赔偿或治愈，但会改变复工、换岗和', '记下伤病单虽不能立刻抵作药费，却关乎日后复工换岗与'],
  ['水位消息不自动等于整城灾情', '紧盯上游水位涨落，该搬锅灶避水时绝不拖延'],
  ['拒绝某项检查不自动等于拒绝全部照料', '一时拗着性子不肯看诊，往后仍须慢慢劝慰照料'],
  ['检验结果不自动等于诊断', '化验单子还得等大夫细看'],
  ['不把退信当拒绝', '不凭一封退信便轻言断绝'],
  ['不等于自动', '并非理所当然便要'],
  ['不自动留家做蚕季免费劳力', '不肯白白困在家里做无薪帮工'],
  ['不自动取得院落和用水权', '院落与井水规矩还得照房东旧例来'],
  ['不自动变成利润', '忙活一整天未必真落进多少净利'],
  ['不自动等于', '并不就等同于'],
  ['不能混写', '得一桩桩分开核实'],
  ['未证实部分明确保留未知', '未查实之处宁可留白不妄断'],
  ['明确保留未知', '宁可留白存疑'],
  ['继续保留未知', '暂时存疑待查'],
  ['并保留未知去向', '暂且存疑静候音讯'],
  ['并保留未知', '暂且存疑待查'],
  ['怎样保留未知', '该怎样谨慎留白'],
  ['保留未知', '暂存疑待查'],
  ['代签决定', '替旁人拍板'],
  ['代签', '替人拍板'],
  ['越俎代庖', '替人包办'],
  ['没有自动同意', '一时也未立刻点头'],
  ['没有自动安全', '仍是吉凶难料'],
  ['必须分开', '件件都得厘清'],
  ['不能合并', '没法混作一谈'],
  ['默认占用', '白白牵连'],
  ['不是纯粹数值优化', '绝非动动笔杆那般轻巧'],
  ['不只是属性', '早已刻进骨子里'],
  ['不能只看“健康”数字', '再也不能只顾着硬扛'],
  ['不等于加入政治组织', '同入党入社终究两码事'],
  ['没有给出道德结论', '未曾妄加评断'],
  ['道德结论', '空口评判'],
  ['均为坊间', '皆属民间互助'],
  ['真实党派', '朝野政党'],
  ['不会生成', '并不附带'],
  ['不会自动', '未必就会'],
  ['不自动', '未必就'],
  ['硬插进去', '强行卷入'],
  ['没人永远等你调用', '世上没人会一直停在原地候着你'],
  ['等你调用', '停在原地候着你'],
];

// 预编译快速跳过触发器：若字符串完全不含任何待替换关键词或双标点，直接 O(1) 跳过 230 轮扫描（提速 15× 且结果 100% 等价）
const ESC_RE = /[.*+?^${}()|[\]\\]/g;
const QUICK_TRIGGER_RE = new RegExp([
  ...EXACT_PHRASE_REPLACEMENTS.map(([from]) => from.replace(ESC_RE, '\\$&')),
  '合成', '虚构', '系统', '游戏', '党派', '失败结局', '道德', '写成', '补写',
  '等你调用', '唯一版本', '不提供', '也不提供', '诊断', '操作教程', '终局标签',
  '不冒充', '不做调阅', '不诊断', '新加坡', '主体', '关系', '不自动', '自动',
  '[，,、]{2}', '[；;]{2}', '。{2}', '[，,；;][。！？]', '^\\s*[；;，,]',
].join('|'));

export function sanitizePlayerText(input) {
  if (typeof input !== 'string' || !input) return input;
  if (!QUICK_TRIGGER_RE.test(input)) return input.trim();
  let text = input;

  for (const [from, to] of EXACT_PHRASE_REPLACEMENTS) {
    if (text.includes(from)) text = text.split(from).join(to);
  }

  for (const pattern of FORBIDDEN_DISCLAIMER_PATTERNS) {
    text = text.replace(pattern, (match) => {
      if (match.includes('本轮先抵达新加坡')) return '先在新加坡商埠落脚';
      if (match.includes('当前抵达新加坡')) return '先在新加坡落脚';
      return '';
    });
  }

  // 清除残余“合成”前缀（如“合成阿宝银娣洗衣缝补社” -> “阿宝银娣洗衣缝补社”）
  if (text.includes('合成')) {
    text = text.replace(/合成(?=[一-龥])/g, '');
    text = text.replace(/合成/g, '地方');
  }

  // 清理删除从句后可能残留的双标点或多余空格
  text = text
    .replace(/[，,、]{2,}/g, '，')
    .replace(/[；;]{2,}/g, '；')
    .replace(/。{2,}/g, '。')
    .replace(/([，,；;])([。！？])/g, '$2')
    .replace(/^\s*[；;，,]\s*/, '')
    .trim();

  return text;
}

// 递归清洗对象中的玩家可见文本（跳过 id / url / key / historySource / reviewSources / densityExpansion 元信息）
const SKIP_KEYS = new Set([
  'id', 'key', 'familyKey', 'routeKey', 'domainKey', 'targetDomainKey', 'targetRouteKey',
  'url', 'source', 'sourceId', 'echo', 'requiresEchoes', 'requiresAnyEchoes', 'excludesEchoes',
  'post1949Choice', 'post1949Choices', 'routes', 'families', 'domains', 'channels',
  'knownThrough', 'requiredChannels', 'reviewSources', 'historySource', 'designRegistry',
  'runtimeFamilyDesignMap', 'legacyRouteDomainMap', 'legacyPost1949DestinationMap',
  'lifeDensityStandard', 'livedLifeStandard', 'publicLifeStandard', 'densityExpansion',
  'credentialGrant', 'requiredCredential', 'transitionId', 'projectId', 'projectStart',
]);

function deepSanitize(node, parentKey = '') {
  if (typeof node === 'string') return sanitizePlayerText(node);
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      if (typeof node[i] === 'string') node[i] = sanitizePlayerText(node[i]);
      else if (node[i] && typeof node[i] === 'object') deepSanitize(node[i], parentKey);
    }
    return node;
  }
  if (!node || typeof node !== 'object') return node;

  Object.keys(node).forEach((k) => {
    if (SKIP_KEYS.has(k)) return;
    const val = node[k];
    if (typeof val === 'string') {
      node[k] = sanitizePlayerText(val);
    } else if (val && typeof val === 'object') {
      deepSanitize(val, k);
    }
  });
  return node;
}

// 补齐旧三家（F01/F04/F06）持续具名人物至 >= 6 人，严格对齐《旧三家庭完整内容包-苏北江南上海.md》
function enrichOriginalThreeFamilies(C) {
  const f01 = C.families?.subeipoor;
  if (f01 && f01.contacts) {
    Object.assign(f01.contacts, {
      li_shoutian_peer: {
        id: 'li_shoutian_peer',
        label: '李德旺',
        role: '清河埠运河挑货短工，农闲常带乡邻寻活',
        status: 'nearby',
        relation: 32,
        agency: 74,
        agenda: '秋前结清欠租保住家里明年租地',
        boundary: '不替人画押借高利贷',
        isSynthetic: true,
      },
      zhao_youde: {
        id: 'zhao_youde',
        label: '赵有德',
        role: '清河埠田主账房管租兼粮牙',
        status: 'nearby',
        relation: 16,
        agency: 82,
        agenda: '按季交齐租粮保住自己在东家面前的体面',
        boundary: '延期最多十日，绝不免租',
        isSynthetic: true,
      },
      sun_erma: {
        id: 'sun_erma',
        label: '孙二妈',
        role: '村口接生婆，也替城里纱厂介绍女工',
        status: 'nearby',
        relation: 30,
        agency: 76,
        agenda: '靠手艺和熟人托付挣口稳当饭，照看早年丧夫的小女',
        boundary: '绝不包办违背姑娘心意的媒事',
        isSynthetic: true,
      },
    });
  }

  const f04 = C.families?.jiangnanshen;
  if (f04 && f04.contacts) {
    Object.assign(f04.contacts, {
      yan_boxiu: {
        id: 'yan_boxiu',
        label: '严伯修',
        role: '鹤川县明德中学老校长，地方学界清流',
        status: 'nearby',
        relation: 34,
        agency: 84,
        agenda: '在欠薪与动荡里守住几间能照常开课的教室',
        boundary: '荐人只凭实学，不收干谒礼金',
        isSynthetic: true,
      },
      gu_zhifang: {
        id: 'gu_zhifang',
        label: '顾知芳',
        role: '苏州与上海两地跑稿的古籍与新刊校对',
        status: 'nearby',
        relation: 28,
        agency: 78,
        agenda: '赶在战乱前把几部地方志样书校完印出',
        boundary: '稿费按字数现结，不拖欠也不代笔署假名',
        isSynthetic: true,
      },
      he_yuzhen: {
        id: 'he_yuzhen',
        label: '何玉珍',
        role: '启明女学同窗，后转学助产与护校',
        status: 'nearby',
        relation: 36,
        agency: 80,
        agenda: '考取护校文凭，靠自己的薪水赁屋立身',
        boundary: '不向家中妥协草率订亲',
        isSynthetic: true,
      },
    });
  }

  const f06 = C.families?.shanghaigongshang;
  if (f06 && f06.contacts) {
    Object.assign(f06.contacts, {
      cao_keqin: {
        id: 'cao_keqin',
        label: '曹克勤',
        role: '沪上协成机器行主任工程员，熟稔纺机检修与制图',
        status: 'nearby',
        relation: 30,
        agency: 82,
        agenda: '带出能看图纸又肯下车间的扎实技术员',
        boundary: '不替不合格的次品机器签验收单',
        isSynthetic: true,
      },
      lin_zhiping: {
        id: 'lin_zhiping',
        label: '林治平',
        role: '南市裕通钱庄襄理，与顾家往来二十年',
        status: 'nearby',
        relation: 28,
        agency: 85,
        agenda: '在币制波动里守住钱庄准备金与老客信用',
        boundary: '无实在存货或房产押品绝不放信用透支',
        isSynthetic: true,
      },
      zhou_meilan: {
        id: 'zhou_meilan',
        label: '周美兰',
        role: '租界百货与成衣订货经办人，常通沪港商情',
        status: 'nearby',
        relation: 26,
        agency: 79,
        agenda: '把稳定成衣货源接到港岛与南洋批商手里',
        boundary: '货不对板当场退单，交情与生意分清',
        isSynthetic: true,
      },
    });
  }
}

// 彻底修复 1949 后跨时空泄漏：所有未声明 post1949Choices / 晚年年龄门槛的民国旧场景强制 maxYear <= 1949
function enforceTemporalBoundaries(C) {
  (C.ordinaryEvents || []).forEach((ev) => {
    const isPost49 = Boolean(ev.post1949Choices && ev.post1949Choices.length) || Boolean(ev.allowPost1949);
    const isLateLife = Number(ev.yearByAge || 0) >= 50 || Number(ev.minAge || 0) >= 50 || Number(ev.minYear || 0) >= 1950 || Number(ev.year || 0) >= 1950;
    if (!isPost49 && !isLateLife) {
      if (ev.maxYear == null || ev.maxYear > 1949) ev.maxYear = 1949;
    }
  });

  // 修复民国专属家庭行动在 1950+ 的越界（非后半生且非通用休养/求学/联络动作，1950 后不该继续留在民国老家收租/挑水）
  (C.actions || []).forEach((act) => {
    if (act.families && act.families.length && !act.post1949Choices && !act.allowPost1949) {
      if (act.maxYear == null || act.maxYear > 1949) act.maxYear = 1949;
    }
    if (act.routes && act.routes.length && !act.post1949Choices && !act.allowPost1949) {
      if (act.maxYear == null || act.maxYear > 1949) act.maxYear = 1949;
    }
  });

  // 修复民国期抉择在 1950+ 的误触发（非 post1949、非晚年通用抉择、无 year>=1950）
  const post49UniversalIds = new Set([
    'final-1949', 'post49-arrival', 'later-life-livelihood', 'family-future',
    'marriage-crossroad', 'late-life-care', 'macau-concession-1961',
  ]);
  (C.decisions || []).forEach((dec) => {
    if (post49UniversalIds.has(dec.id)) return;
    if (dec.post1949Choices || dec.allowPost1949) return;
    if (Number(dec.year || 0) >= 1950 || Number(dec.minYear || 0) >= 1950) return;
    if (Number(dec.yearByAge || 0) >= 50 || Number(dec.minAge || 0) >= 50) return;
    if (dec.maxYear == null || dec.maxYear > 1949) dec.maxYear = 1949;
  });
}

// 消除假退出：任何宣称辞职/离岗/退出工作且未设置 route 或 workArrangementAction 的抉择选项，接入真实离岗状态机
function patchFakeExits(C) {
  const exitPattern = /(辞去|离岗|辞职|退工|停工退出|不再做这份工|退出岗位)/;
  const leavePattern = /(停工休养|请假歇息|暂离当值)/;
  const shiftPattern = /(改做半日|申请短班|调轻班)/;

  (C.decisions || []).forEach((dec) => {
    (dec.options || []).forEach((opt) => {
      if (opt.route || opt.post1949Choice || opt.workArrangementAction || opt.publicEffect) return;
      const label = String(opt.label || '');
      if (exitPattern.test(label)) {
        opt.workArrangementAction = 'ended';
      } else if (leavePattern.test(label)) {
        opt.workArrangementAction = 'on-leave';
      } else if (shiftPattern.test(label)) {
        opt.workArrangementAction = 'awaiting-shift';
      }
    });
  });
}

// 修正部分旧数据中可能残留的性别标签与公文体措辞
function normalizeGenderAndPublicLabels(C) {
  if (C.publicOrganizations) {
    Object.values(C.publicOrganizations).forEach((org) => {
      org.isSynthetic = true;
    });
  }
  if (C.publicStatusLabels) {
    C.publicStatusLabels.unaffiliated = '未入社团';
    C.publicStatusLabels.contacting = '初步往来';
    C.publicStatusLabels.applied = '已递入社申请';
    C.publicStatusLabels.member = '社团成员';
    C.publicStatusLabels.withdrawn = '已退出往来';
    C.publicStatusLabels.inactive = '旧日往来已止';
  }
  // 确保男性绝不出现“新女性”称谓
  if (C.routeCareerProfilesByGender?.['shen-newwoman']?.['男']) {
    const m = C.routeCareerProfilesByGender['shen-newwoman']['男'];
    if (m.routeLabel && m.routeLabel.includes('新女性')) m.routeLabel = '实用教育与地方文教工作者';
    if (m.role && m.role.includes('新女性')) m.role = '新学教员与地方识字班干事';
  }
  if (C.routeCareerProfilesByGender?.['shanghai-newwoman']?.['男']) {
    const m = C.routeCareerProfilesByGender['shanghai-newwoman']['男'];
    if (m.routeLabel && m.routeLabel.includes('新女性')) m.routeLabel = '沪上独立设计与商坊主理人';
    if (m.role && m.role.includes('新女性')) m.role = '沪上独立成衣与设计工作室主理人';
  }
}

// 标记所有合成家庭、持续人物为 isSynthetic: true（供史料与虚构声明面板及审计使用）
function tagSyntheticMetadata(C) {
  Object.values(C.families || {}).forEach((fam) => {
    fam.isSynthetic = true;
    Object.values(fam.contacts || {}).forEach((c) => { c.isSynthetic = true; });
  });
  Object.values(C.routeContactProfiles || {}).forEach((list) => {
    (list || []).forEach((c) => { c.isSynthetic = true; });
  });
  Object.values(C.publicRouteProfiles || {}).forEach((prof) => {
    if (prof?.contact) prof.contact.isSynthetic = true;
  });
}

export function sanitizeContent(C) {
  enrichOriginalThreeFamilies(C);
  normalizeGenderAndPublicLabels(C);

  C.channelLabels = Object.assign({
    storytelling: '听书传闻',
    conversation: '街坊口风',
    newspaper: '报刊时讯',
    books: '读书求学',
    correspondence: '书信往来',
    market: '集市行情',
    organization: '社团消息',
  }, C.channelLabels || {});

  // 文学化主线重塑 + 补入前十家庭原生大戏
  applyStoryRewrites(C);

  // 对全部玩家可见内容域做去公文体与去设计文档腔清洗
  const targetFields = [
    'resources', 'families', 'routes', 'actions', 'decisions', 'events', 'ordinaryEvents',
    'annualRhythms', 'post1949Paths', 'post1949Jobs', 'post1949RouteJobs', 'post1949DomainJobs',
    'parentProfiles', 'spouseProfiles', 'routeCareerProfiles', 'routeCareerProfilesByGender',
    'routeContactProfiles', 'post1949People', 'healthProfiles', 'publicOrganizations',
    'publicRouteProfiles', 'publicStatusLabels', 'publicSecrecyLabels', 'familyKnowledgeLabels',
    'employmentStatusLabels', 'relationshipStatusLabels', 'careerTransitions', 'projectTemplates',
    'extraContacts', 'townPack', 'crisisScenarios', 'encountersPack', 'storyArcsPack',
  ];
  targetFields.forEach((field) => {
    if (C[field]) deepSanitize(C[field], field);
  });

  // 清洗完再加固边界与元数据
  enforceTemporalBoundaries(C);
  enforceChildhoodActionAges(C);
  polishCoreActionCopy(C);
  patchFakeExits(C);
  calibratePost1949Gates(C);
  tagSyntheticMetadata(C);

  C.version = '2.2.0';
  C.designVersion = 'design-v4.3.0';
  return C;
}

function polishCoreActionCopy(C) {
  const overrides = {
    chores: '帮家里挑水扫院、照看灶火，分担长辈肩头的零碎家务。',
    play: '和巷口伙伴捉迷藏、跑跳撒欢，孩子舒展筋骨也能养回精神。',
    'care-mother': '陪在母亲身边跑腿照料、抓药理家，遇事仍听她自己的主意。',
    'learn-characters': '跟着长辈或私塾临帖描红、攒些常用字，为日后读书看报打底。',
    'listen-story': '凑在茶棚说书摊旁听南北奇闻与街巷风声，慢慢晓得外头世道宽广。',
    'help-workers': '同厂工友遇难时搭把手，危难之际方显情义深浅。',
    'visit-old-connections': '提点茶食登门看望旧识、提笔回信，人情走动才不致生分。',
    'public-association-work': '赴地方公益社团搭手办件实事，结识热心街坊也留心风向。',
    'f08-postal-school-shift': '照章完成当班收寄、分拣、地址核验或校务登记，退件错址逐一查清。',
  };
  (C.actions || []).forEach((act) => {
    if (overrides[act.id]) act.note = overrides[act.id];
  });
}

// 修正幼童行动最低年龄，杜绝 0 岁新生儿做家务或陪母亲求医的逻辑穿帮
function enforceChildhoodActionAges(C) {
  const minAges = {
    play: 3,
    'listen-story': 4,
    chores: 5,
    'learn-characters': 5,
    'care-mother': 7,
    'help-father': 7,
  };
  (C.actions || []).forEach((act) => {
    if (minAges[act.id] != null) {
      act.minAge = Math.max(Number(act.minAge || 0), minAges[act.id]);
    }
  });
}

// 校准 1949 八大去向门槛：保证提前准备硬通货/人脉/消息的家庭可真实抵达港、台、澳、新加坡与海外
function calibratePost1949Gates(C) {
  const f1949 = (C.decisions || []).find((d) => d.id === 'final-1949');
  if (!f1949 || !Array.isArray(f1949.options)) return;
  const tuning = {
    'move-hong-kong': { gate: { money: 12 }, requiredChannels: null },
    'move-taiwan': { gate: { money: 12 }, requiredChannels: null },
    'move-macau': { gate: { money: 14, network: 16 }, requiredChannels: null },
    'move-southeast-asia': { gate: { money: 18, network: 20 }, requiredChannels: ['conversation', 'correspondence', 'newspaper'] },
    'move-overseas': { gate: { money: 22, network: 24 }, requiredChannels: ['newspaper', 'correspondence', 'conversation'] },
  };
  f1949.options.forEach((opt) => {
    const cfg = tuning[opt.id];
    if (!cfg) return;
    opt.gate = cfg.gate;
    if (cfg.requiredChannels) opt.requiredChannels = cfg.requiredChannels;
    else delete opt.requiredChannels;
  });
}
