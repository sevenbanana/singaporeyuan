/* 保障之家 v3 · 设计稿交互
   - 两个场景：family / business，各自一张 2.5D 渲染图（生图前用蓝图占位）
   - 房间热区坐标统一用 1600 × 1100 的画面坐标；换成正式渲染图后只需重新标定 ZONES
   - 点击房间：高亮 + 其余变暗 + 平移缩放聚焦 + 右侧六步咨询 */
(function () {
  'use strict';
  var W = 1600, Hh = 1100;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return 'S$' + Math.round(n).toLocaleString('en-US'); }

  var IC = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    ward: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c.7-3 2.9-5 5.5-5s4.8 2 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.3.3 4 2.1 4.6 4.8"/></svg>'
  };

  /* ---------- 场景、房间、热区 ---------- */
  // zone：多边形顶点（画面坐标）；lab：标签位置（房间左上角，天花板下）；cap：占位蓝图里的画面说明
  var SCENES = {
    family: {
      eb: 'Family House', img: '/board/assets/v3-family.webp', w: 1464, h: 1074, title: '家庭财富与保障',
      rooms: {
        legacy: { name: '传承', layer: '屋顶', zone: [[175, 318], [735, 48], [1295, 318]], lab: [950, 248], cap: '祖孙翻看家族相册' },
        savings: { name: '储蓄', layer: '财富规划层', zone: [[165, 335], [535, 335], [535, 527], [165, 527]], lab: [179, 349], cap: '孩子在书桌前写作业' },
        invest: { name: '投资', layer: '财富规划层', zone: [[548, 335], [898, 335], [898, 527], [548, 527]], lab: [562, 349], cap: '夫妻一起看投资组合' },
        retire: { name: '退休', layer: '财富规划层', zone: [[911, 335], [1278, 335], [1278, 527], [911, 527]], lab: [925, 349], cap: '长辈在露台喝茶' },
        life: { name: '人寿', layer: '家庭保障层', zone: [[165, 545], [440, 545], [440, 730], [165, 730]], lab: [179, 559], cap: '三代人的晚餐' },
        ci: { name: '重疾', layer: '家庭保障层', zone: [[455, 545], [721, 545], [721, 730], [455, 730]], lab: [469, 559], cap: '家人在卧室休养' },
        disability: { name: '重残', layer: '家庭保障层', zone: [[735, 545], [1000, 545], [1000, 730], [735, 730]], lab: [749, 559], cap: '轮椅上专注工作' },
        care: { name: '长期护理', short: '护理', layer: '家庭保障层', zone: [[1013, 545], [1278, 545], [1278, 730], [1013, 730]], lab: [1027, 559], cap: '看护陪伴长辈' },
        hospital: { name: '住院', layer: '底层', zone: [[165, 745], [721, 745], [721, 955], [165, 955]], lab: [179, 759], cap: '孩子发烧，父母守在床边' },
        accident: { name: '意外', layer: '底层', zone: [[735, 745], [1278, 745], [1278, 955], [735, 955]], lab: [749, 759], cap: '玄关：单车、运动包、贴创可贴的膝盖' },
        gov: { name: '政府基础保障', short: '政府', layer: '地基', zone: [[120, 962], [1340, 962], [1340, 1050], [120, 1050]], lab: [140, 978], cap: '石材地基' }
      },
      layers: [['屋顶', ['legacy']], ['财富规划层', ['savings', 'invest', 'retire']], ['家庭保障层', ['life', 'ci', 'disability', 'care']], ['底层', ['hospital', 'accident']], ['地基', ['gov']]]
    },
    business: {
      eb: 'Business House', img: '/board/assets/v3-business.webp', w: 1464, h: 1075, title: '企业风险与保障',
      rooms: {
        keyman: { name: '关键人物与股东', short: '关键人物', layer: '管理层', zone: [[175, 90], [1282, 90], [1282, 287], [175, 287]], lab: [189, 104], cap: '董事长办公室 · 董事会议室', prov: 'icare' },
        travel: { name: '商务差旅', short: '差旅', layer: '会议层', zone: [[175, 302], [733, 302], [733, 475], [175, 475]], lab: [189, 316], cap: '会议室 · 拉着行李箱出发', prov: 'icare' },
        cyber: { name: '网络风险', short: '网络', layer: '会议层', zone: [[748, 302], [1282, 302], [1282, 475], [748, 475]], lab: [762, 316], cap: '机房', soon: true },
        glife: { name: '团体寿险与重疾', short: '团体寿险', layer: '办公层', zone: [[175, 490], [1282, 490], [1282, 647], [175, 647]], lab: [189, 504], cap: '开放办公区，同事协作', prov: 'me' },
        gmed: { name: '团体医疗', layer: '员工层', zone: [[175, 662], [1282, 662], [1282, 800], [175, 800]], lab: [189, 676], cap: '员工休息区 · 健康角', prov: 'me' },
        property: { name: '财产与营业中断', short: '财产', layer: '地面层', zone: [[175, 815], [728, 815], [728, 980], [175, 980]], lab: [189, 829], cap: '大堂前台', soon: true },
        wica: { name: '工伤', layer: '地面层', zone: [[743, 815], [1282, 815], [1282, 980], [743, 980]], lab: [757, 829], cap: '仓储 · 戴安全帽搬运', prov: 'icare' }
      },
      order: ['gmed', 'glife', 'wica', 'travel', 'keyman', 'property', 'cyber']
    }
  };
  var PROV = { icare: '由集团旗下 iCare General Insurance 提供方案', me: '由小圆姐规划' };

  /* ---------- 专题内容 ---------- */
  // 每个专题按客户的决策过程分六步；没写到的步骤先显示为「整理中」
  var STEP_Q = [
    ['风险', '我面临什么风险？'],
    ['已有', '政府或现有保障能覆盖什么？'],
    ['缺口', '我还需要补充什么？'],
    ['方案', '有哪些方案可以选择？'],
    ['预算', '需要多少预算？'],
    ['注意', '有哪些重要限制和注意事项？']
  ];
  var TOPIC = {
    hospital: { q: '生病住院，钱从哪里来？', deck: '/board/hospital.html', steps: [stepHospRisk, stepHospHave, stepHospGap, stepHospPlans, stepHospBudget, stepHospNotes] },
    accident: { q: '磕碰受伤、意外伤残，谁来兜底？', deck: '/board/accident.html', tools: ['family', 'quote'],
      pts: ['工伤、住院险、意外险各管什么', '什么算意外、什么情况不赔', '医疗报销、伤残身故、住院现金三项怎么看'],
      scene: '周末运动扭伤、孩子在学校摔断手——门诊、拍片、复诊都要花钱，住院险一般不管。' },
    life: { q: '如果我不在了，家人的生活怎么办？', scene: '房贷还剩二十年、孩子还小——这段时间，家里最需要一份足额的寿险。',
      pts: ['定期寿险：保费低、保额高，适合覆盖房贷和孩子成长的那些年', '终身寿险：保障一辈子，同时有现金价值', '保额常参考：房贷余额 + 孩子教育 + 若干年家用'] },
    ci: { q: '确诊大病，收入中断的几年怎么过？', scene: '治疗加康复常常要一两年，这段时间的房贷、家用和照顾家人的开销，都要有钱接上。',
      pts: ['确诊合同约定的重大疾病，一次性给一笔钱，怎么用自己决定', '和住院险不同：住院险报销医疗账单，重疾险补的是收入和生活开支'] },
    disability: { q: '失去工作能力，收入怎么补上？', scene: '一次意外或疾病之后不能回到原来的工作，收入停了，家里的开支还在。',
      pts: ['完全永久残疾（TPD）：常和寿险一起，失去工作能力时提前给付', '残疾收入保障：不能工作时按月给付，补上收入'] },
    care: { q: '失能或年老，需要长期照护怎么办？', scene: '父母年纪大了，或家人意外后需要长期照顾：请看护、住疗养院，每个月都是固定开销。',
      pts: ['CareShield Life：1980 年及以后出生的公民和 PR，30 岁起自动参加', '6 项日常活动中有 3 项无法独立完成，按月赔付', '可以加配补充计划，提高每月赔付'] },
    savings: { q: '教育金、备用金，怎么稳稳地攒？', tools: ['pwv'], scene: '孩子 18 岁上大学要用的那笔钱，现在开始每年存一点，到时不用动投资或备用金。',
      pts: ['有固定用途、固定时间的钱，适合放在稳健的地方', '储蓄型保险：保证部分加非保证分红，适合中长期'] },
    invest: { q: '长期投资，跌的时候怎么拿得住？', tools: ['pwv', 'pwvfee'], scene: '市场下跌时最难的是拿得住；提前定好比例和定投计划，比临时做决定更稳。',
      pts: ['长期投资靠时间和纪律，不靠猜高低点', '投资型保单要看清各项费用和保障成本'] },
    retire: { q: '不工作以后，每个月有多少钱可以花？', scene: '想退休后每月有固定的钱可用：CPF LIFE 给一部分，剩下的缺口要提前准备。',
      pts: ['CPF LIFE 提供终身每月领取，是退休收入的底', 'SRS 有税务优惠，可以补充退休储蓄', '先算每月想花多少，再看缺口有多大'] },
    legacy: { q: '怎么把财富稳妥地留给下一代？', scene: '希望财富按自己的意愿、尽快、少争议地交给下一代，提名和遗嘱都要提前做好。',
      pts: ['保单指定受益人，理赔款可以较快给到家人', 'CPF 存款不受遗嘱约束，要另外做 CPF 提名', '遗嘱、保单提名和 CPF 提名，三样一起安排'] },
    gov: { q: '政府已经给了什么？', scene: '这是每个公民和 PR 都有的底层保障，私人保险在它上面往上加。',
      pts: ['MediShield Life：公民和 PR 自动参加、终身、既往病症也保', 'CareShield Life：严重残疾时每月赔付', 'DPS 家属保障计划：CPF 会员的定期寿险'] },
    gmed: { q: '员工看病住院，福利怎么配？', tools: ['gb'], scene: '团体医疗是员工最常用到的福利，也是招人、留人时很直观的加分项。',
      pts: ['团体住院与手术：员工住院时的主要保障', '门诊、专科、牙科可以按预算选配', '可以按职级设计不同档次'] },
    glife: { q: '员工身故或确诊重病，公司能给什么支持？', scene: '同事突然离世或确诊大病，公司有一份团体保障，家属能马上拿到一笔钱。',
      pts: ['团体定期寿险、团体重疾：按人数或职级配保额', '按团体费率计算，通常比个人投保简单', '员工离职后保障结束，个人保障仍要自己配'] },
    wica: { q: '员工工作时受伤，公司要负什么责任？', scene: '仓库搬货扭伤、送货途中受伤——按《工伤赔偿法》，雇主要负责赔偿。',
      pts: ['法律要求：所有体力劳动员工，以及月薪不超过 S$2,600 的非体力劳动员工，雇主必须投保工伤险', '赔付包括医疗费、病假工资，以及永久伤残或身故赔偿', '月薪更高的员工也可以投保；没有投保，雇主的赔偿责任也不会减少'],
      src: '依据：MOM《工伤赔偿法》（WICA）说明。' },
    travel: { q: '员工出差在外，生病、延误谁来管？', scene: '员工在海外出差突然生病住院，医疗、紧急救援和行程改期都要有人兜底。',
      pts: ['海外医疗费用与紧急救援、送返', '行程延误、取消、行李遗失', '出差频繁的公司，年度保单比逐次投保省事'] },
    keyman: { q: '公司离不开的人出事，生意怎么继续？', scene: '创始人或核心技术人员突然离开，公司要有一笔钱撑过交接期；股东之间也要有买回股份的安排。',
      pts: ['关键人物保障：核心人员身故或重疾时，公司获得一笔赔偿，用来稳定经营', '股东保障：股东出事时，其他股东有资金按协议买回股份'] },
    cyber: { soon: true, q: '数据泄露、系统被攻击，损失谁来承担？' },
    property: { soon: true, q: '火灾、水浸导致停业，损失怎么补？' }
  };

  // 人生阶段：选中后相关房间依次点亮
  var STAGES = [
    { name: '刚来新加坡', sub: '先弄清身份能享受哪些保障', rooms: ['gov', 'hospital', 'accident', 'life'] },
    { name: '刚有孩子', sub: '孩子的地基，父母的责任', rooms: ['hospital', 'accident', 'life', 'ci', 'savings'] },
    { name: '买了房', sub: '房贷很长，收入要稳', rooms: ['life', 'ci', 'disability'] },
    { name: '家庭支柱 40+', sub: '查漏补缺，开始算退休', rooms: ['ci', 'life', 'care', 'retire'] },
    { name: '快退休', sub: '现金流、医疗和传承', rooms: ['retire', 'hospital', 'care', 'legacy'] }
  ];

  /* ---------- 住院：六步内容（规则与数字同 hospital.html，来源 MOH / CPF） ---------- */
  function stepHospRisk() {
    var tiers = [['C', 80], ['B2', 65], ['B1', 20], ['A', 0], ['私立', 0]];
    return '<div class="ladder" aria-hidden="true">' + tiers.map(function (t, i) {
      return '<div><i style="height:' + (34 + i * 26) + '%"><em style="height:' + t[1] + '%"></em></i><span>' + t[0] + '</span></div>';
    }).join('') + '</div>' +
      '<div class="ladder-key"><span><b></b>政府津贴的大致比重（示意）</span><span>病房越好 → 账单越高、津贴越少</span></div>' +
      '<div class="cards">' +
      card(IC.ward, '津贴看病房等级', '政府津贴主要给公立医院的 B2 / C 级多人病房。住单人房或去私立医院，基本按全价收费。') +
      card(IC.doc, '政府医保按项目限额赔', 'MediShield Life 每一项都有上限：普通病房每天 S$830，手术按等级 S$240–S$3,900，超出部分自己付。') +
      card(IC.heart, '私人保险要趁健康买', '升级的私人住院险要核保，已经有的病一般不保。身体好的时候买最容易。') +
      '</div><p class="fine">MediShield Life 额度按 MOH 公布、2026 年 6 月 1 日起入院适用的标准。</p>';
  }
  var ID = {
    sc: [['已经有', ['MediShield Life：自动参加、终身、既往病症也保', '公立 B2 / C 级病房政府津贴最多', '保费可以用 MediSave 付']], ['还缺什么', ['只按项目限额赔，住单人房、去私立自付很多', '自付没有上限', '公司团险离职就没了，不能带走']]],
    pr: [['已经有', ['MediShield Life：自动参加、终身、既往病症也保', '可以用 MediSave 付保费', '公立医院有津贴，但比公民少']], ['还缺什么', ['住公立 A 级病房时，住院费只按 25% 折算（公民 27%）', '去私立按 16% / 10% 折算', '自付没有上限，团险离职就没了']]],
    ep: [['已经有', ['没有 MediShield Life，不能用政府津贴', '主要靠公司团体医疗（如果公司有买）']], ['还缺什么', ['团险额度常有每项限额，家属不一定包括', '离职、换工作、退休就没了', '可以自己配私人医疗险，或全球医疗险']]],
    wp: [['已经有', ['雇主必须买医疗保险，年度赔付至少 S$60,000', '超过 S$15,000 的部分：保险公司付 75%、雇主付 25%']], ['还缺什么', ['没有 MediShield Life', '额度只是法定最低，家属不在内', '想住更好的病房、去私立，需要自己另外配']]]
  };
  function stepHospHave() {
    return '<div class="seg" data-seg="id"><button aria-pressed="true" data-v="sc">公民</button><button aria-pressed="false" data-v="pr">PR</button><button aria-pressed="false" data-v="ep">EP / 家属</button><button aria-pressed="false" data-v="wp">WP / S Pass</button></div>' +
      '<div class="cards cards--2" data-id-out>' + idCards('sc') + '</div>' +
      '<p class="fine">来源：MOH MediShield Life；MOM 外籍员工医疗保险要求（2023 年 7 月 1 日起的保单）。</p>';
  }
  function idCards(k) {
    return ID[k].map(function (c, i) {
      return '<div class="cd' + (i ? ' cd--warm' : '') + '"><span class="k">' + c[0] + '</span><ul>' + c[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  }
  function stepHospGap() {
    return '<div class="calc"><div class="bill"><span style="color:var(--haze);font-size:14px">私立医院账单</span><b data-bill>S$30,000</b></div>' +
      '<input type="range" min="10000" max="120000" step="1000" value="30000" data-bill-in aria-label="私立医院账单金额">' +
      '<div class="bar2"><div class="a" data-a></div><div class="b" data-b></div></div>' +
      '<div class="legend"><span><i style="background:#7E9BC6"></i>MediShield Life 最多赔</span><span><i style="background:var(--champ)"></i>自己至少要付</span></div>' +
      '<table class="brk"><tr><td>按比例折算后，可以算进去的部分</td><td data-elig></td></tr><tr><td>减去免赔额（私立 S$3,500）和共付</td><td data-ded></td></tr>' +
      '<tr><td>MediShield Life 最多赔</td><td data-pay></td></tr><tr class="tot"><td>自己至少要付</td><td data-self></td></tr></table>' +
      '<p class="fine">简化估算：账单六成住院和治疗、四成手术；住院费按 16%、手术费按 10% 折算（CPF，2026 年 6 月 1 日起）；共付按前 S$5,000 付 10%、再 S$5,000 付 5%、其余 3%。未计每项限额，实际赔付通常更少。</p></div>';
  }
  function calcGap(root) {
    var bill = +$('[data-bill-in]', root).value;
    var elig = bill * 0.6 * 0.16 + bill * 0.4 * 0.10;
    var after = Math.max(0, elig - 3500);
    var t1 = Math.min(after, 5000), t2 = Math.min(Math.max(after - 5000, 0), 5000), t3 = Math.max(after - 10000, 0);
    var pay = Math.max(0, after - (t1 * 0.10 + t2 * 0.05 + t3 * 0.03)), self = bill - pay, pi = pay / bill * 100;
    $('[data-bill]', root).textContent = money(bill);
    $('[data-elig]', root).textContent = money(elig);
    $('[data-ded]', root).textContent = '− ' + money(elig - pay);
    $('[data-pay]', root).textContent = money(pay);
    $('[data-self]', root).textContent = money(self);
    var a = $('[data-a]', root), b = $('[data-b]', root);
    a.style.flexBasis = pi + '%'; a.textContent = pi >= 9 ? Math.round(pi) + '%' : '';
    b.style.flexBasis = (100 - pi) + '%'; b.textContent = Math.round(100 - pi) + '%';
  }
  function stepHospPlans() {
    return '<table class="cmp"><thead><tr><th></th><th>只留政府医保<small>MediShield Life</small></th><th>升级公立计划<small>公立 A / B1 级</small></th><th>升级私立计划<small>私立医院</small></th></tr></thead><tbody>' +
      '<tr><th>病房</th><td>公立 B2 / C 多人房</td><td>公立单人或少人房</td><td>私立医院，单人房</td></tr>' +
      '<tr><th>医生</th><td>医院安排</td><td>可以自己选</td><td class="hl">私立专科任选</td></tr>' +
      '<tr><th>自付上限</th><td>没有</td><td>加附加险后，符合条件时有年度封顶</td><td>加附加险后，符合条件时有年度封顶</td></tr>' +
      '<tr><th>保费</th><td>最低，可用 MediSave</td><td>中，主险大部分可用 MediSave</td><td>较高，年龄越大越明显</td></tr>' +
      '<tr><th>适合</th><td>能接受多人房，备足现金</td><td>想要单人房、自己选医生，预算有限</td><td>想看私立专科、少排队</td></tr>' +
      '</tbody></table><p class="fine">也可以混搭：父母配私立、孩子配公立，或反过来，按每个人的需要和预算来。具体计划和保费见工具里的报价。</p>';
  }
  function stepHospBudget() {
    return '<p style="margin:0 0 12px;color:var(--haze);font-size:14.5px">按家里每个人的年龄、身份和想去的医院，当场算一算。</p>' +
      '<div class="tools">' + tool('family', '家庭保障计算器', '全家一页算完，分档对比', true) + tool('quote', '四步报价向导', '一步步填，适合一个人') +
      tool('hsg61', '61–100 岁住院险保费', '保费随年龄怎么涨') + tool('global', '新加坡计划 vs 全球医疗险', '常回国看病 / 外籍家庭') + '</div>';
  }
  function stepHospNotes() {
    return note(IC.heart, '既往病症一般不保', '私人住院险要核保；从公立计划升到私立计划，通常也要重新核保。') +
      note(IC.shield, '自付封顶有条件', '附加险的年度封顶，通常要求看合作医生、事先预授权或急诊。') +
      note(IC.doc, '2026 年 4 月 1 日起新买的附加险', '不再报销免赔额，5% 共付的年度封顶不低于 S$6,000；之前已经买的附加险不受影响。') +
      note(IC.clock, '保费随年龄上涨', '住院险每年续保，年纪越大保费越高，要算进退休后的现金流。') +
      note(IC.users, '公司团险不能带走', '离职、换工作或退休后就没了，个人的住院险最好提前配好。') +
      '<p class="fine">来源：MOH Integrated Shield Plan 附加险新规（2026 年 4 月 1 日生效）。</p>';
  }
  function card(ic, h, p) { return '<div class="cd"><h4>' + ic + h + '</h4><p>' + p + '</p></div>'; }
  function note(ic, b, s) { return '<div class="note">' + ic + '<div><b>' + b + '</b><span>' + s + '</span></div></div>'; }
  function tool(id, b, s, pri) {
    var t = window.Board && Board.findTool ? Board.findTool(id) : null;
    return '<button class="' + (pri ? 'pri' : '') + '" data-open-tool="' + id + '"><b>' + esc(t ? t.name : b) + '</b><small>' + esc(s) + '</small></button>';
  }

  /* ---------- 展厅 ---------- */
  var stage = $('.st'), frame = $('.st-frame'), cur = 'family', sel = null, seqT = [];
  function bbox(z) {
    var xs = z.map(function (p) { return p[0]; }), ys = z.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys);
    return { x: x0, y: y0, w: Math.max.apply(0, xs) - x0, h: Math.max.apply(0, ys) - y0 };
  }
  function blueprint(key) {
    var S = SCENES[key], W = S.w, Hh = S.h, o = '<svg class="art bp" viewBox="0 0 ' + W + ' ' + Hh + '" aria-hidden="true"><g class="grid">';
    for (var x = 0; x <= W; x += 50) o += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + Hh + '"/>';
    for (var y = 0; y <= Hh; y += 50) o += '<line x1="0" y1="' + y + '" x2="' + W + '" y2="' + y + '"/>';
    o += '</g>';
    if (key === 'family') o += '<path class="ln" d="M250 225 L800 30 L1350 225"/><path class="ln2" d="M180 1072 H1420"/>';
    else o += '<path class="ln" d="M280 100 H1320 M300 100 V1030 M1300 100 V1030"/><path class="ln2" d="M200 1042 H1400"/>';
    Object.keys(S.rooms).forEach(function (k) {
      var r = S.rooms[k], b = bbox(r.zone);
      o += '<polygon class="rm" points="' + r.zone.join(' ') + '"/>';
      o += '<text class="cap" x="' + (b.x + b.w / 2) + '" y="' + (b.y + b.h * (k === 'legacy' ? 0.78 : 0.62)) + '" text-anchor="middle">' + esc(r.cap) + '</text>';
    });
    return o + '</svg>';
  }
  function overlay(key) {
    var S = SCENES[key], ks = Object.keys(S.rooms), W = S.w, Hh = S.h;
    var o = '<svg class="ov" viewBox="0 0 ' + W + ' ' + Hh + '"><defs><filter id="glow-' + key + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<mask id="m-' + key + '" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="' + (W + 6000) + '" height="' + (Hh + 6000) + '"><rect x="-3000" y="-3000" width="' + (W + 6000) + '" height="' + (Hh + 6000) + '" fill="#fff"/>' +
      ks.map(function (k) { return '<polygon data-mask="' + k + '" points="' + S.rooms[k].zone.join(' ') + '" fill="#000" opacity="0"/>'; }).join('') +
      '</mask></defs><rect class="dim" x="-3000" y="-3000" width="' + (W + 6000) + '" height="' + (Hh + 6000) + '" mask="url(#m-' + key + ')"/>';
    ks.forEach(function (k) { o += '<polygon class="z" data-z="' + k + '" points="' + S.rooms[k].zone.join(' ') + '" style="filter:none"/>'; });
    return o + '</svg>';
  }
  function labels(key) {
    var S = SCENES[key], W = S.w, Hh = S.h;
    return Object.keys(S.rooms).map(function (k) {
      var r = S.rooms[k];
      return '<button class="lb' + (r.soon ? ' lb--soon' : '') + '" data-room="' + k + '"' + (r.short ? ' data-short="' + esc(r.short) + '"' : '') +
        ' style="left:' + (r.lab[0] / W * 100) + '%;top:' + (r.lab[1] / Hh * 100) + '%"><i></i>' + esc(r.name) + '</button>';
    }).join('');
  }
  function buildScenes() {
    frame.innerHTML = Object.keys(SCENES).map(function (k) {
      return '<div class="scene' + (k === cur ? ' is-on' : '') + '" data-scene="' + k + '"><div class="world" style="aspect-ratio:' + SCENES[k].w + '/' + SCENES[k].h + '">' +
        (SCENES[k].img ? '<img class="art photo" src="' + SCENES[k].img + '" alt="" draggable="false">' : blueprint(k)) + overlay(k) + labels(k) + '</div></div>';
    }).join('') + '<span class="st-ph">概念图 · 正式图分辨率待提高</span>';
  }
  function sizeWorlds() {
    var fw = frame.clientWidth, fh = frame.clientHeight;
    $$('.scene', frame).forEach(function (sc) {
      var S = SCENES[sc.getAttribute('data-scene')], r = S.w / S.h, w = $('.world', sc);
      var ww = fw / fh > r ? fh * r : fw;
      w.style.width = ww + 'px'; w.style.height = (ww / r) + 'px';
    });
  }
  function world() { return $('.scene[data-scene="' + cur + '"] .world'); }
  function sceneEl() { return $('.scene[data-scene="' + cur + '"]'); }

  function setMarks(on, cls) {
    var sc = sceneEl();
    $$('.z', sc).forEach(function (z) { var k = z.getAttribute('data-z'), v = on.indexOf(k) >= 0; z.classList.toggle(cls, v); z.style.filter = (v ? 'url(#glow-' + cur + ')' : 'none'); });
    $$('[data-mask]', sc).forEach(function (m) { m.setAttribute('opacity', on.indexOf(m.getAttribute('data-mask')) >= 0 ? '1' : '0'); });
    $$('.lb', sc).forEach(function (l) { l.classList.toggle(cls, on.indexOf(l.getAttribute('data-room')) >= 0); });
  }
  function clearMarks() {
    clearSeq();
    var sc = sceneEl();
    $$('.z,.lb', sc).forEach(function (e) { e.classList.remove('is-sel', 'is-lit', 'is-hover'); });
    $$('.z', sc).forEach(function (z) { z.style.filter = 'none'; });
    $$('[data-mask]', sc).forEach(function (m) { m.setAttribute('opacity', '0'); });
    $$('.lb i', sc).forEach(function (i) { i.textContent = ''; });
    stage.classList.remove('is-focus', 'is-seq');
  }
  function focus(k) {
    var w = world(), r = SCENES[cur].rooms[k], W = SCENES[cur].w, Hh = SCENES[cur].h;
    if (!r) { w.style.transform = ''; $$('.lb', w).forEach(function (l) { l.style.setProperty('--inv', 1); }); return; }
    var b = bbox(r.zone), ww = w.offsetWidth, wh = w.offsetHeight;
    var rw = b.w / W * ww, rh = b.h / Hh * wh, cx = (b.x + b.w / 2) / W * ww, cy = (b.y + b.h / 2) / Hh * wh;
    var s = Math.max(1, Math.min(1.85, Math.min(ww * 0.62 / rw, wh * 0.6 / rh)));
    var tx = (ww / 2 - cx) * s, ty = (wh / 2 - cy) * s;
    // 不让建筑边缘被推出画面太多：限制平移量
    var mx = ww * (s - 1) / 2 + ww * 0.2, my = wh * (s - 1) / 2 + wh * 0.2;
    tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
    w.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    $$('.lb', w).forEach(function (l) { l.style.setProperty('--inv', (1 / s).toFixed(3)); });
  }
  function select(k) {
    clearMarks(); sel = k;
    setMarks([k], 'is-sel'); stage.classList.add('is-focus'); focus(k);
    viewTopic(k);
  }
  function home() {
    clearMarks(); sel = null; focus(null);
    viewHome();
  }
  function clearSeq() { seqT.forEach(clearTimeout); seqT = []; }
  function sequence(list) {
    clearMarks(); focus(null); sel = null;
    stage.classList.add('is-seq');
    var on = [], sc = sceneEl();
    list.forEach(function (k, i) {
      seqT.push(setTimeout(function () {
        on.push(k); setMarks(on, 'is-lit');
        var l = $('.lb[data-room="' + k + '"] i', sc); if (l) l.textContent = i + 1;
      }, 120 + i * 420));
    });
  }
  function switchScene(k) {
    if (k === cur) return;
    clearMarks(); focus(null);
    cur = k; sel = null;
    stage.classList.toggle('st--photo', !!SCENES[k].img);
    $$('.scene').forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-scene') === k); });
    $$('.scn button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-scn') === k ? 'true' : 'false'); });
    $('.st-head p').textContent = SCENES[k].eb; $('.st-head h1').textContent = SCENES[k].title;
    try { sessionStorage.setItem('board_scene', k); } catch (e) {}
    viewHome();
  }

  /* ---------- 面板 ---------- */
  var body = $('.pn-body');
  function render(html) { body.innerHTML = '<div class="pn-view">' + html + '</div>'; body.scrollTop = 0; }
  function viewHome() {
    if (cur === 'family') {
      render('<p class="eb">开始咨询</p><h2>你现在处在哪个阶段？</h2><p class="pn-sub">选一个，看看这个阶段最需要先看的几间房。</p>' +
        '<div class="list" data-stages>' + STAGES.map(function (s, i) {
          return '<button data-stage="' + i + '"><span class="n">0' + (i + 1) + '</span><span class="t"><b>' + s.name + '</b><small>' + s.sub + '</small></span>' + IC.arrow + '</button>';
        }).join('') + '</div>' +
        '<h3>或者直接从保障体系开始</h3><div class="layers">' + SCENES.family.layers.map(function (L) {
          return '<div class="layer"><span>' + L[0] + '</span><div class="chips">' + L[1].map(function (k) { return '<button data-room="' + k + '">' + SCENES.family.rooms[k].name + '</button>'; }).join('') + '</div></div>';
        }).join('') + '</div>');
    } else {
      var R = SCENES.business.rooms;
      render('<p class="eb">企业咨询</p><h2>公司最想先解决哪件事？</h2><p class="pn-sub">员工福利和公司风险，一层层看。</p>' +
        '<div class="list">' + SCENES.business.order.map(function (k) {
          var r = R[k];
          return '<button data-room="' + k + '"><span class="t"><b>' + r.name + '</b><small>' + esc(TOPIC[k].q) + '</small></span>' +
            (r.soon ? '<span class="tag tag--soon">即将上线</span>' : '<span class="tag">' + (r.prov === 'icare' ? 'iCare' : '小圆姐') + '</span>') + IC.arrow + '</button>';
        }).join('') + '</div>' +
        '<p class="fine">工伤、商务差旅、关键人物与股东保障，由集团旗下 iCare General Insurance 提供方案。</p>');
    }
  }
  function viewStage(i) {
    var s = STAGES[i], R = SCENES.family.rooms;
    sequence(s.rooms);
    render('<button class="back" data-home>' + IC.back + '返回</button><p class="eb">人生阶段</p><h2>' + s.name + '</h2><p class="pn-sub">' + s.sub + '，建议按这个顺序看：</p>' +
      '<div class="list">' + s.rooms.map(function (k, j) {
        return '<button data-room="' + k + '"><span class="n">' + (j + 1) + '</span><span class="t"><b>' + R[k].name + '</b><small>' + esc(TOPIC[k].q) + '</small></span>' + IC.arrow + '</button>';
      }).join('') + '</div>');
  }
  function viewTopic(k) {
    var r = SCENES[cur].rooms[k], t = TOPIC[k] || {};
    var head = '<button class="back" data-home>' + IC.back + '返回整体</button><p class="eb">' + esc(r.layer) + '</p><h2>' + esc(r.name) + '</h2>' +
      '<p class="pn-sub" style="margin-bottom:6px">' + esc(t.q || '') + '</p>' + (r.prov ? '<span class="prov">' + PROV[r.prov] + '</span>' : '');
    if (t.soon) {
      render(head + '<div class="cd" style="margin-top:18px"><h4>' + IC.clock + '这个板块还在准备</h4><p>需要的话可以先留下需求，我们整理好方案后再联系你。</p></div>' +
        '<div class="cta"><button class="pri" data-lead>留下需求</button></div>');
      return;
    }
    if (t.steps) {
      render(head + '<div class="steps" role="tablist">' + STEP_Q.map(function (q, i) {
        return '<button role="tab" data-step="' + i + '" aria-selected="' + (i ? 'false' : 'true') + '"><b>0' + (i + 1) + '</b><span>' + q[0] + '</span></button>';
      }).join('') + '</div><div data-step-out></div>');
      showStep(k, 0);
      return;
    }
    render(head + '<div class="steps" role="tablist">' + STEP_Q.map(function (q, i) {
      return '<button role="tab" disabled aria-selected="false"><b>0' + (i + 1) + '</b><span>' + q[0] + '</span></button>';
    }).join('') + '</div>' +
      '<div class="cd cd--warm" style="margin-top:6px"><span class="k">真实场景</span><p style="color:var(--warm)">' + esc(t.scene || '') + '</p></div>' +
      '<h3>先了解这几点</h3>' + (t.pts || []).map(function (p) { return note(IC.shield, p, ''); }).join('') +
      (t.src ? '<p class="fine">' + t.src + '</p>' : '') +
      (t.tools ? '<h3>相关工具</h3><div class="tools">' + t.tools.map(function (id, i) { var x = Board.findTool(id); return x ? tool(id, x.name, x.sub, !i) : ''; }).join('') + '</div>' : '') +
      '<div class="cta">' + (t.deck ? '<button class="pri" data-deck="' + t.deck + '">打开完整讲解</button>' : '') + '<button data-lead>留下联系方式</button></div>' +
      '<p class="fine">六步咨询内容（风险 → 已有 → 缺口 → 方案 → 预算 → 注意）整理中。</p>');
  }
  function showStep(k, i) {
    var t = TOPIC[k], out = $('[data-step-out]');
    $$('.steps button').forEach(function (b) { b.setAttribute('aria-selected', +b.getAttribute('data-step') === i ? 'true' : 'false'); });
    out.innerHTML = '<div class="pn-view"><p class="sq">' + STEP_Q[i][1] + '</p>' + t.steps[i]() +
      '<div class="snav">' + (i ? '<button data-step-go="' + (i - 1) + '">上一步</button>' : '<span></span>') +
      (i < 5 ? '<button class="pri" data-step-go="' + (i + 1) + '">下一步：' + STEP_Q[i + 1][0] + '</button>' : (t.deck ? '<button class="pri" data-deck="' + t.deck + '">打开完整讲解</button>' : '')) + '</div></div>';
    if ($('[data-bill-in]', out)) { var c = $('.calc', out); $('[data-bill-in]', out).addEventListener('input', function () { calcGap(c); }); calcGap(c); }
    var st = $('.steps'); if (st && body.scrollTop > st.offsetTop) body.scrollTop = st.offsetTop;
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t.closest('[data-scn]'); if (b) return switchScene(b.getAttribute('data-scn'));
    b = t.closest('[data-room]'); if (b) return select(b.getAttribute('data-room'));
    b = t.closest('[data-stage]'); if (b) return viewStage(+b.getAttribute('data-stage'));
    b = t.closest('[data-home]'); if (b) return home();
    b = t.closest('[data-step]'); if (b && sel) return showStep(sel, +b.getAttribute('data-step'));
    b = t.closest('[data-step-go]'); if (b && sel) return showStep(sel, +b.getAttribute('data-step-go'));
    b = t.closest('[data-deck]'); if (b) { location.href = b.getAttribute('data-deck'); return; }
    b = t.closest('[data-lead]'); if (b) { Board.openLead && Board.openLead(); return; }
    b = t.closest('.seg[data-seg="id"] button'); if (b) {
      $$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $('[data-id-out]').innerHTML = idCards(b.getAttribute('data-v')); return;
    }
    if (t.closest('.st-back')) return home();
    var z = t.closest('.z'); if (z) return select(z.getAttribute('data-z'));
    if (t.closest('.st-frame') && (sel || stage.classList.contains('is-seq'))) home();
  });
  frame.addEventListener('pointerover', function (e) {
    var z = e.target.closest('.z,.lb'); var k = z && (z.getAttribute('data-z') || z.getAttribute('data-room'));
    $$('.z,.lb', sceneEl()).forEach(function (x) { x.classList.toggle('is-hover', !!k && (x.getAttribute('data-z') || x.getAttribute('data-room')) === k); });
  });
  frame.addEventListener('pointerleave', function () { $$('.is-hover', frame).forEach(function (x) { x.classList.remove('is-hover'); }); });
  window.addEventListener('resize', function () { sizeWorlds(); if (sel) focus(sel); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (sel || stage.classList.contains('is-seq'))) home(); });

  /* ---------- 启动 ---------- */
  Board.init({ home: true });
  var bar = $('.topbar');
  var sw = document.createElement('div'); sw.className = 'scn'; sw.setAttribute('role', 'tablist');
  sw.innerHTML = '<button data-scn="family" aria-pressed="true"><small>Family House</small><b>家庭财富与保障</b><span class="s">家庭</span></button>' +
    '<button data-scn="business" aria-pressed="false"><small>Business House</small><b>企业风险与保障</b><span class="s">企业</span></button>';
  var sp = $('.topbar__sp', bar); bar.insertBefore(sw, sp);
  buildScenes(); sizeWorlds(); stage.classList.toggle('st--photo', !!SCENES[cur].img); viewHome();
  var saved = null; try { saved = sessionStorage.getItem('board_scene'); } catch (e) {}
  if (/[?&]scene=business/.test(location.search) || saved === 'business') switchScene('business');
  window.V3 = { select: select, home: home, sequence: viewStage, scene: switchScene };
})();
