// 诺元算汇（算力业务页）生成脚本。
// 生成 public/nourra/compute/ 下的中文页、英文页，以及两种语言的「隐私政策与法律声明」页。
// 样式沿用原官网 public/nourra/assets/site.css（不改动），本页新增的样式在 compute.css，交互在 compute.js。
// 用法：node scripts/nourra/build-compute.mjs
//
// 资源数据（报价、数量、条款）照搬资源方提供的原始清单，改数据只改下面的 R 数组；
// 状态（已部署 / 计划交付 / 待确认）是按清单里的上线时间和备注归类的，签约前以资源方书面确认为准。
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/nourra/compute');
// 本页是 nourra.ai 的主页(诺元算汇);旗下诺元控股(AIDC 运营)页在 /AIDC
const SITE = 'https://nourra.ai';
// 资源信息的更新日期：改了 R 之后把这里一起改掉
const UPDATED = '2026-12-08';
// 涉及监管法规和法律承诺的表述旁边显示「待专业审核」标记；审核通过后改成 false 再生成
const REVIEW_MARKS = false;

/* ---------- 图标（与原官网同一套：24×24，1.5 描边） ---------- */
const ICONS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  'arrow-up': '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  'check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'copy': '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  'rack': '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 8.5h14M5 14.5h14"/><path d="M8 5.5h.01M8 11.5h.01M8 17.5h.01"/><path d="M11 5.5h5M11 11.5h5M11 17.5h5"/>',
  'chip': '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9.5 2.5V6M14.5 2.5V6M9.5 18v3.5M14.5 18v3.5M2.5 9.5H6M2.5 14.5H6M18 9.5h3.5M18 14.5h3.5"/>',
  'building': '<path d="M3 21h18"/><path d="M5 21V8.5L12 4l7 4.5V21"/><path d="M10 21v-4.5h4V21"/><path d="M8.5 10.5h1M14.5 10.5h1M8.5 13.5h1M14.5 13.5h1"/>',
  'package': '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/><path d="m7.8 5.2 8.4 4.6"/>',
  'doc-check': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="m9 14 2.2 2.2L15.5 12"/>',
  'key': '<circle cx="8" cy="15.5" r="4.5"/><path d="m11.3 12.2 8.7-8.7M16.5 7 19 9.5M14 9.5l2 2"/>',
  'hub': '<circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  'shield': '<path d="M12 3 19.5 6v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.6"/>',
  'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  'layers': '<path d="m12 3 9 4.8-9 4.8-9-4.8z"/><path d="m3 12 9 4.8 9-4.8M3 16.2 12 21l9-4.8"/>',
  'flow': '<rect x="2.5" y="9.5" width="5" height="5" rx="1"/><rect x="16.5" y="3.5" width="5" height="5" rx="1"/><rect x="16.5" y="15.5" width="5" height="5" rx="1"/><path d="M7.5 12h4.5M12 6v12M12 6h4.5M12 18h4.5"/>',
  'pulse': '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M6 10.5h2.5l1.5-3 2.5 6 1.5-3H18"/><path d="M9 20.5h6M12 17v3.5"/>',
  'site': '<path d="M12 21.5s6.5-5.8 6.5-11.4a6.5 6.5 0 1 0-13 0C5.5 15.7 12 21.5 12 21.5z"/><path d="m12.7 6.6-2.6 4h2.3l-.8 3.3 2.7-4.2H12z"/>',
  'search': '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  'users': '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9.5" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 5.4"/>',
  'coins': '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 14v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.7-2.7-3-6-3"/>',
  'eye': '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  'scale': '<path d="M12 3v18M7 21h10"/><path d="M4 7h16"/><path d="m4 7-2.5 6a3 3 0 0 0 5 0zM20 7l-2.5 6a3 3 0 0 0 5 0z"/>',
  'archive': '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/>',
  'filter': '<path d="M3.5 5h17l-6.5 8v6l-4 1.5V13z"/>',
  'x': '<path d="M6 6l12 12M18 6 6 18"/>',
  'cloud': '<path d="M7.5 19h9.25a4.25 4.25 0 0 0 .5-8.47A5.75 5.75 0 0 0 6.2 9.6 4.75 4.75 0 0 0 7.5 19z"/>',
};
const sprite = () => `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false"><defs>${Object.entries(ICONS)
  .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;
const ico = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

// 标志：与原官网相同
const STEPS = [[37, 82, '.3'], [47, 62, '.55'], [57, 42, '.8'], [67, 22, '1']];
const LINK = 'M45 90 55 70 65 50 75 30';
const MARK = (uid) => `<svg class="mark" viewBox="14 14 92 92" width="38" height="38" aria-hidden="true"><defs><filter id="${uid}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.4"/></filter></defs><rect class="mark-bar" x="18" y="18" width="18" height="84" rx="3"/><rect class="mark-bar" x="84" y="18" width="18" height="84" rx="3"/><g class="mark-glow" filter="url(#${uid})">${STEPS.map(([x, y], k) => `<rect class="mark-halo" x="${x}" y="${y}" width="16" height="16" rx="2" style="--k:${k}"/>`).join('')}</g>${STEPS.map(([x, y, o], k) => `<rect class="mark-step" x="${x}" y="${y}" width="16" height="16" rx="2" fill-opacity="${o}" style="--o:${o};--k:${k}"/>`).join('')}</svg>`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => n.toLocaleString('en-US');

/* ---------- 资源数据（原始清单，勿改报价、数量和条款） ---------- */
const Y5 = ['5 年', '5 years'], Y3 = ['3 年', '3 years'], Y1 = ['1 年', '1 year'], NEG = ['可议', 'Flexible'], NOW = ['现有', 'Now'],
  HYB = ['风液混合', 'Hybrid'], AIR = ['风冷', 'Air'], US = ['美国', 'United States'], T3 = 'Tier III', CO = ['机房托管', 'Colocation'],
  F27 = ['2027年2月', 'Feb 2027'], J27 = ['2027年1月', 'Jan 2027'], D26 = ['2026年12月', 'Dec 2026'];
// t: gpu GPU 租赁 / colo 机房托管；reg: 区域；loc: 地点（地图与筛选用）
const R = [
  { id: 'NR-SEA-01', t: 'gpu', reg: 'sea', loc: 'SG', place: ['新加坡或印度', 'Singapore or India'], spec: 'HGX B300', n: 2048, term: Y5, rfs: F27, pre: '25%', price: 5.18, note: ['超大集群；落地新加坡还是印度，以出口许可情况确定。', 'Hyperscale cluster; siting in Singapore or India depends on export licensing.'] },
  { id: 'NR-SEA-02', t: 'gpu', reg: 'sea', loc: 'JHB', place: ['马来西亚 · 柔佛', 'Johor, Malaysia'], spec: ['已部署 GPU 集群', 'Deployed GPU cluster'], term: NEG, rfs: NOW, pre: NEG, note: ['原租约调整后释放的存量算力，可整体或拆分转租。', 'Existing capacity released after a lease change; available whole or in part.'] },
  { id: 'NR-SEA-03', t: 'colo', reg: 'sea', loc: 'KL', place: ['马来西亚 · 吉隆坡', 'Kuala Lumpur, Malaysia'], spec: ['Tier III 机房托管', 'Tier III colocation'], cool: ['按需', 'To order'], tier: T3, note: ['机柜与电力按需配置，适合已持有设备的客户。', 'Racks and power configured to order; suited to clients with their own hardware.'] },
  { id: 'NR-SEA-04', t: 'gpu', reg: 'sea', loc: 'JKT', place: ['印度尼西亚 · 雅加达', 'Jakarta, Indonesia'], spec: ['存量算力转租', 'Existing capacity for sublease'], term: NEG, rfs: NOW, pre: NEG, note: ['已部署算力，通过合规审核后转租。', 'Deployed capacity, subleased after compliance review.'] },
  { id: 'NR-JP-01', t: 'gpu', reg: 'jp', loc: 'KANTO', place: ['日本 · 关东', 'Kanto, Japan'], spec: ['B300 集群', 'B300 cluster'], term: ['1–5 年', '1–5 years'], rfs: ['2027年一季度', 'Q1 2027'], pre: NEG, note: ['机房已就绪，日本不在新规限制的五国之内。', 'Facility ready. Japan is outside the five countries restricted under the new rules.'], legal: true },
  { id: 'NR-NA-01', t: 'gpu', reg: 'na', loc: 'USM', place: US, spec: 'GB300 NVL72', n: 5760, term: Y5, rfs: J27, pre: '30%', price: 5.75, note: ['共 80 柜、每柜 72 卡，分布在两个站点（24 柜与 56 柜）。', '80 racks of 72 GPUs each, across two sites (24 and 56 racks).'] },
  { id: 'NR-NA-02', t: 'gpu', reg: 'na', loc: 'USM', place: US, spec: 'HGX B300 · InfiniBand', n: 1024, term: Y5, rfs: F27, pre: '25%', price: 5.18 },
  { id: 'NR-NA-03', t: 'gpu', reg: 'na', loc: 'USM', place: US, spec: 'HGX B300', n: 1024, term: Y3, rfs: D26, pre: '30%', price: 6.90 },
  { id: 'NR-NA-04', t: 'gpu', reg: 'na', loc: 'WA', place: ['美国 · 华盛顿州', 'Washington State, US'], spec: 'HGX B300', n: 512, term: Y3, rfs: D26, pre: '35%', price: 6.67, note: ['卡型以资源方书面确认为准。', 'GPU model subject to the provider’s written confirmation.'] },
  { id: 'NR-NA-05', t: 'gpu', reg: 'na', loc: 'USM', place: ['美国或加拿大', 'United States or Canada'], spec: 'HGX B300', n: 256, term: Y1, rfs: ['2027年1–2月', 'Jan–Feb 2027'], pre: '100%', price: 6.56, note: ['12 个月短租，全额预付。', '12-month lease, fully prepaid.'] },
  { id: 'NR-NA-11', t: 'colo', reg: 'na', loc: 'AZ', place: ['美国 · 亚利桑那州', 'Arizona, US'], spec: CO, mw: 10, cool: HYB, tier: T3 },
  { id: 'NR-NA-12', t: 'colo', reg: 'na', loc: 'USM', place: ['美国 · 多个城市', 'Multiple cities, US'], spec: CO, mw: 7, cool: HYB, tier: T3 },
  { id: 'NR-NA-13', t: 'colo', reg: 'na', loc: 'TN', place: ['美国 · 田纳西州', 'Tennessee, US'], spec: CO, mw: 6, cool: AIR, tier: T3 },
  { id: 'NR-NA-14', t: 'colo', reg: 'na', loc: 'USM', place: ['美国 · 多个城市', 'Multiple cities, US'], spec: CO, mw: 4, cool: AIR, tier: T3 },
  { id: 'NR-NA-15', t: 'colo', reg: 'na', loc: 'IA', place: ['美国 · 艾奥瓦州', 'Iowa, US'], spec: CO, mw: 1, cool: HYB, tier: T3, note: ['按 Tier III 标准建设，认证情况以资源方确认为准。', 'Built to Tier III standard; certification status to be confirmed by the provider.'] },
  { id: 'NR-IN-01', t: 'colo', reg: 'in', loc: 'BOM', place: ['印度 · 孟买', 'Mumbai, India'], spec: CO, mw: 5, cool: HYB, tier: T3 },
  { id: 'NR-IN-02', t: 'colo', reg: 'in', loc: 'HYD', place: ['印度 · 海得拉巴', 'Hyderabad, India'], spec: CO, mw: 5, cool: HYB, tier: T3 },
  { id: 'NR-IN-03', t: 'colo', reg: 'in', loc: 'CCU', place: ['印度 · 加尔各答', 'Kolkata, India'], spec: CO, mw: 5, cool: HYB, tier: T3 },
  { id: 'NR-IN-04', t: 'colo', reg: 'in', loc: 'BLR', place: ['印度 · 班加罗尔', 'Bengaluru, India'], spec: CO, mw: 2.5, cool: HYB, tier: T3 },
  { id: 'NR-IN-05', t: 'colo', reg: 'in', loc: 'BOM', place: ['印度 · 孟买（二号站点）', 'Mumbai, India (second site)'], spec: CO, mw: 1, cool: HYB, tier: T3 },
  { id: 'NR-IN-06', t: 'colo', reg: 'in', loc: 'PNQ', place: ['印度 · 浦那', 'Pune, India'], spec: CO, mw: 1, cool: HYB, tier: T3 },
  { id: 'NR-EU-01', t: 'gpu', reg: 'eu', loc: 'EU', place: ['欧盟境内', 'European Union'], spec: 'B300', n: 1024, term: Y5, rfs: F27, pre: '25%', price: 5.18 },
  { id: 'NR-GL-01', t: 'gpu', reg: 'gl', loc: null, place: ['多地可选', 'Multiple locations'], spec: 'HGX B300', n: 2048, term: Y5, rfs: F27, pre: '25%', price: 5.18, note: ['超大集群，按需求匹配站点。', 'Hyperscale cluster; site matched to requirement.'], dupOf: 'NR-SEA-01' },
];

/* ---------- 由清单推出的分类（不改原始数据） ---------- */
// 交付时间：now 现有 / y26 2026 年内 / q127 2027 年一季度
const rfsKey = (r) => {
  if (r.t === 'colo' || r.rfs === NOW) return 'now';
  if (r.rfs === D26) return 'y26';
  return 'q127';
};
// 状态：deployed 已部署（现有、可交付）/ planned 计划交付（有明确上线时间）/ tbc 待确认（地点、卡型或是否重复尚待资源方确认）
const TBC = new Set(['NR-SEA-01', 'NR-NA-04', 'NR-GL-01']);
const status = (r) => (TBC.has(r.id) ? 'tbc' : rfsKey(r) === 'now' ? 'deployed' : 'planned');
// 卡型
const model = (r) => {
  if (r.t === 'colo') return 'none';
  const s = Array.isArray(r.spec) ? r.spec[1] : r.spec;
  if (/GB300/.test(s)) return 'gb300';
  if (/HGX B300/.test(s)) return 'hgx-b300';
  if (/B300/.test(s)) return 'b300';
  return 'unspec';
};

// 合计口径：GPU 租赁只计有明确卡数、且不疑似重复的条目；机房托管按 MW 计
const counted = R.filter((r) => r.t === 'gpu' && r.n && !r.dupOf);
const GPU_TOTAL = counted.reduce((a, r) => a + r.n, 0);
const MW_TOTAL = R.filter((r) => r.t === 'colo' && r.mw).reduce((a, r) => a + r.mw, 0);
const REGIONS = ['sea', 'jp', 'na', 'in', 'eu'];
const COUNT = (k) => R.filter((r) => r.reg === k).length;

// 地图：底图 world-dots.svg 为等距圆柱投影，经度 −180…180，纬度 72°N…56°S，viewBox 360×128
const LL = { sea: [1.35, 103.82], jp: [35.68, 139.69], na: [39.5, -98.35], in: [19.08, 72.88], eu: [50.1, 8.68] };
const XY = (k) => [+(LL[k][1] + 180).toFixed(2), +(72 - LL[k][0]).toFixed(2)];
const pct = (k) => { const [x, y] = XY(k); return [((x / 360) * 100).toFixed(2), ((y / 128) * 100).toFixed(2)]; };
const arc = (k) => {
  const [x0, y0] = XY('sea'), [x2, y2] = XY(k);
  const mx = (x0 + x2) / 2, my = Math.min(y0, y2) - Math.abs(x2 - x0) * 0.22;
  return `M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
};

function page(lang) {
  const zh = lang === 'zh';
  const T = (a, b) => (zh ? a : b);
  const L = (x) => (Array.isArray(x) ? x[zh ? 0 : 1] : x);
  const self = zh ? '/nourra/compute/index.html' : '/nourra/compute/en/index.html';
  const other = zh ? '/nourra/compute/en/index.html' : '/nourra/compute/index.html';
  const home = zh ? '/nourra/index.html' : '/nourra/en/index.html';
  const privacy = zh ? '/nourra/compute/privacy.html' : '/nourra/compute/en/privacy.html';
  const canonical = zh ? `${SITE}/` : `${SITE}/en`;
  const review = (extra = '') => (REVIEW_MARKS ? `<span class="review${extra}" title="${T('涉及法规或法律承诺，上线前需经专业人士审核', 'Regulatory or legal wording, to be reviewed by a qualified professional before launch')}">${T('待专业审核', 'Pending legal review')}</span>` : '');
  const updated = zh ? UPDATED.replace(/^(\d+)-(\d+)-(\d+)$/, (m, y, mo, d) => `${y} 年 ${+mo} 月 ${+d} 日`) : new Date(UPDATED + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  const title = T('诺元算汇 Nourra · GPU 算力租赁与机房托管', 'Nourra Compute Hub | GPU capacity and colocation');
  const desc = T(
    `诺元算汇：汇聚北美、日本、东南亚、南亚和欧洲的 GPU 算力与机房托管容量，每一单按出口管制要求完成合规审核后由新加坡主体签约。`,
    'Nourra Compute Hub: GPU capacity and colocation across North America, Japan, Southeast Asia, South Asia and Europe, each deal reviewed for export-control compliance before our Singapore entity signs.'
  );
  const lockupText = T('<b>诺元算汇</b><small>NOURRA COMPUTE HUB</small>', '<b>NOURRA</b><small>COMPUTE HUB</small>');
  const eyebrow = (id, label, en, icon) =>
    `<h2 class="eyebrow" id="${id}"><span class="eyebrow-ico">${ico(icon)}</span><span>${label}</span>${zh && en ? `<span class="eyebrow-en">${en}</span>` : ''}</h2>`;

  const nav = [
    ['capabilities', T('业务', 'Services')],
    ['network', T('资源', 'Capacity')],
    ['why', T('优势', 'Why Nourra')],
    ['compliance', T('合规', 'Compliance')],
    ['process', T('流程', 'Process')],
    ['maas', 'MaaS'],
    ['contact', T('询价', 'Enquire')],
  ];
  const navList = nav.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join('');
  const regName = { sea: T('东南亚', 'Southeast Asia'), jp: T('日本', 'Japan'), na: T('北美', 'North America'), in: T('南亚', 'South Asia'), eu: T('欧洲', 'Europe'), gl: T('多地 / 不限地点', 'Multiple / any location') };
  const regSites = {
    sea: T('新加坡 · 柔佛 · 吉隆坡 · 雅加达', 'Singapore · Johor · Kuala Lumpur · Jakarta'),
    jp: T('关东', 'Kanto'),
    na: T('华盛顿州 · 亚利桑那州 · 田纳西州 · 艾奥瓦州 · 多个站点', 'Washington · Arizona · Tennessee · Iowa · multiple sites'),
    in: T('孟买 · 浦那 · 海得拉巴 · 班加罗尔 · 加尔各答', 'Mumbai · Pune · Hyderabad · Bengaluru · Kolkata'),
    eu: T('欧盟境内', 'Within the EU'),
  };
  const typeName = { gpu: T('GPU 租赁', 'GPU lease'), colo: T('机房托管', 'Colocation') };
  const stName = { deployed: T('已部署', 'Deployed'), planned: T('计划交付', 'Scheduled'), tbc: T('待确认', 'To be confirmed') };
  const modelName = { 'gb300': 'GB300 NVL72', 'hgx-b300': 'HGX B300', 'b300': T('B300（其他配置）', 'B300 (other)'), 'unspec': T('未指明卡型', 'Model not specified'), 'none': T('不适用（托管）', 'n/a (colocation)') };

  /* ---------- 首屏数字 ---------- */
  // data-count：首屏数字从 0 滚动到目标值（减少动态效果时直接显示）
  const stat = (n, label, unit = '', dec = 0) => `<div class="stat"><dt>${label}</dt><dd><b data-count="${n}" data-dec="${dec}">${dec ? n.toFixed(dec) : fmt(n)}</b>${unit ? `<span class="stat-u">${unit}</span>` : ''}</dd></div>`;

  /* ---------- 首屏动效数据：地图节点与资源滚动条 ---------- */
  const heroNodes = REGIONS.map((k) => { const [x, y] = XY(k); return { k, x, y, n: COUNT(k), label: k === 'sea' ? T('新加坡 · 枢纽', 'SINGAPORE HUB') : regName[k] }; });
  const tickerItems = R.filter((r) => r.t !== 'colo' || r.mw >= 5).map((r) => {
    const st = status(r);
    const what = r.t === 'colo' ? `${r.mw} MW ${T('机房托管', 'colocation')}` : r.t === 'gpu' && r.n ? `${L(r.spec)} · ${fmt(r.n)} GPU` : L(r.spec);
    const when = r.t === 'colo' ? T('现有', 'now') : L(r.rfs);
    return `${r.id} · ${what} · ${L(r.place)} · ${when} · ${stName[st]}`;
  });

  /* ---------- 资源目录 ---------- */
  const row = (r) => {
    const st = status(r);
    const terms = r.t === 'colo'
      ? [[T('冷却', 'Cooling'), r.cool], [T('等级', 'Tier'), r.tier], [T('交付', 'Available'), NOW]]
      : [[T('租期', 'Term'), r.term], [T('上线', 'Ready'), r.rfs], [T('首期款', 'Upfront'), r.pre]];
    const head = r.t === 'colo'
      ? (r.mw ? `${r.mw} MW ${T('机房托管', 'colocation')}` : L(r.spec))
      : r.t === 'gpu' && r.n ? `${L(r.spec)} · ${fmt(r.n)} ${T('卡', 'GPUs')}` : L(r.spec);
    const price = r.price
      ? `<b>US${r.price.toFixed(2)}</b><small>${T('/ 卡·时', '/ GPU-hr')}</small>`
      : `<b class="ask">${T('按需报价', 'Quoted on request')}</b>`;
    const notes = [];
    if (r.note) notes.push(`${esc(L(r.note))}${r.legal ? review(' review--inline') : ''}`);
    if (r.dupOf) notes.push(`<strong>${T(`条款与 ${r.dupOf} 完全相同，可能是同一批资源，未计入上方合计。`, `Terms are identical to ${r.dupOf}; it may be the same capacity and is excluded from the totals above.`)}</strong>`);
    return `<li class="res" data-type="${r.t}" data-model="${model(r)}" data-region="${r.reg}" data-n="${r.t === 'gpu' ? r.n || 0 : 0}" data-rfs="${rfsKey(r)}" data-price="${r.t === 'gpu' && r.price ? r.price : ''}" data-status="${st}">
          <div class="res-id"><span class="mono">${r.id}</span><span class="st st--${st}">${stName[st]}</span></div>
          <div class="res-main"><span class="res-type">${typeName[r.t]}</span><h3>${esc(head)}</h3><p class="res-place">${esc(L(r.place))}</p></div>
          <dl class="res-terms">${terms.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(L(b))}</dd></div>`).join('')}</dl>
          <div class="res-price">${price}</div>
          <div class="res-act"><button type="button" class="btn btn--sm btn--line" data-ask="${r.id}" aria-label="${T(`就 ${r.id} 询价`, `Enquire about ${r.id}`)}">${T('询价', 'Enquire')}${ico('arrow-right', 'ico ico--sm')}</button></div>
          ${notes.length ? `<p class="res-note">${notes.join(' ')}</p>` : ''}
        </li>`;
  };
  const opt = (v, l) => `<option value="${v}">${l}</option>`;
  const filters = `
        <button type="button" class="filter-toggle btn btn--sm btn--line" aria-expanded="false" aria-controls="filters">${ico('filter', 'ico ico--sm')}${T('筛选条件', 'Filters')}<b data-active-count hidden></b></button>
        <div class="filters" id="filters" role="search" aria-label="${T('筛选资源', 'Filter listings')}">
          <label><span>${T('类型', 'Type')}</span><select data-f="type">${opt('', T('全部', 'All'))}${['gpu', 'colo'].map((k) => opt(k, typeName[k])).join('')}</select></label>
          <label><span>${T('卡型', 'GPU model')}</span><select data-f="model">${opt('', T('全部', 'All'))}${['gb300', 'hgx-b300', 'b300', 'unspec'].map((k) => opt(k, modelName[k])).join('')}</select></label>
          <label><span>${T('地区', 'Region')}</span><select data-f="region">${opt('', T('全部', 'All'))}${[...REGIONS, 'gl'].map((k) => opt(k, regName[k])).join('')}</select></label>
          <label><span>${T('数量（GPU 卡数）', 'Quantity (GPUs)')}</span><select data-f="n">${opt('', T('不限', 'Any'))}${opt('256', '≥ 256')}${opt('1024', '≥ 1,024')}${opt('2048', '≥ 2,048')}</select></label>
          <label><span>${T('交付时间', 'Delivery')}</span><select data-f="rfs">${opt('', T('不限', 'Any'))}${opt('now', T('现有', 'Now'))}${opt('y26', T('2026 年 12 月', 'Dec 2026'))}${opt('q127', T('2027 年一季度', 'Q1 2027'))}</select></label>
          <label><span>${T('价格（US$ / 卡·时）', 'Price (US$ / GPU-hr)')}</span><select data-f="price">${opt('', T('不限', 'Any'))}${opt('5.5', '≤ 5.50')}${opt('6', '≤ 6.00')}${opt('7', '≤ 7.00')}${opt('ask', T('仅询价项', 'On request only'))}</select></label>
          <label><span>${T('状态', 'Status')}</span><select data-f="status">${opt('', T('全部', 'All'))}${['deployed', 'planned', 'tbc'].map((k) => opt(k, stName[k])).join('')}</select></label>
        </div>
        <div class="filter-bar">
          <p class="filter-count" aria-live="polite"><b data-count-shown>${R.length}</b> / ${R.length} ${T('项资源', 'listings')}</p>
          <button type="button" class="filter-reset" data-reset hidden>${ico('x', 'ico ico--sm')}${T('清除筛选', 'Clear filters')}</button>
        </div>`;

  /* ---------- 地图 ---------- */
  const pins = REGIONS.map((k) => {
    const [l, t] = pct(k);
    return `<button type="button" class="pin pin--${k === 'sea' ? 'hq' : 'net'} npin" data-region="${k}" style="left:${l}%;top:${t}%" aria-label="${regName[k]}：${COUNT(k)} ${T('项资源', 'listings')}"><span class="pin-label">${regName[k]}<em>${COUNT(k)}</em></span></button>`;
  }).join('\n            ');
  const regionBtns = REGIONS.map((k) => `<li><button type="button" class="place" data-region="${k}"><b>${regName[k]}<span class="cnt mono">${COUNT(k)} ${T('项', COUNT(k) === 1 ? 'listing' : 'listings')}</span></b><span class="place-desc">${regSites[k]}</span></button></li>`).join('');

  /* ---------- 核心能力 ---------- */
  const caps = [
    ['chip', T('GPU 算力租赁', 'GPU capacity'), 'GPU CAPACITY',
      T('HGX B300、GB300 NVL72 等新一代集群，覆盖北美、东南亚、日本和欧洲；租期 1 至 5 年，报价按卡·时计。', 'Current-generation clusters, including HGX B300 and GB300 NVL72, across North America, Southeast Asia, Japan and Europe. Terms of one to five years, priced per GPU-hour.'),
      `${fmt(GPU_TOTAL)} ${T('卡', 'GPUs')}`, T('有明确卡数的租赁资源合计', 'listed lease capacity with stated GPU counts')],
    ['building', T('机房托管', 'Colocation'), 'COLOCATION',
      T('Tier III 标准的机房空间与电力，风冷或风液混合，适合已持有设备、需要落地机柜和电力的客户。', 'Tier III-standard space and power, air or hybrid cooling, for clients who already own hardware and need racks and power.'),
      `${MW_TOTAL} MW`, T('美国与印度，另有吉隆坡按需配置', 'in the US and India, plus Kuala Lumpur to order')],
  ];
  const capCards = caps.map(([icon, name, en, text, big, sub]) => `<li class="biz-card cap"><div class="biz-top"><span class="biz-ico">${ico(icon)}</span><span class="biz-en mono">${en}</span></div><h3>${name}</h3><p>${text}</p><div class="cap-fig"><b>${big}</b><span>${sub}</span></div></li>`).join('\n        ');

  /* ---------- 为什么是诺元 ---------- */
  const maxReg = Math.max(...REGIONS.map(COUNT));
  const vizRegions = `<ol class="wv-bars">${[...REGIONS].sort((a, b) => COUNT(b) - COUNT(a)).map((k) => `<li style="--w:${(COUNT(k) / maxReg * 100).toFixed(1)}%"><span>${regName[k]}</span><i></i><b class="mono">${COUNT(k)}</b></li>`).join('')}</ol>`;
  const vizChecks = `<div class="wv-checks"><ol>${Array.from({ length: 8 }, (_, i) => `<li style="--i:${i}"><span class="mono">${String(i + 1).padStart(2, '0')}</span></li>`).join('')}</ol><p class="mono">${T('8 / 8 审核 → 律师意见 → 资源方书面认可 → 签约', '8 / 8 checks → legal opinion → provider sign-off → contract')}</p></div>`;
  const vizFlow = `<div class="wv-flow"><span class="wv-node">${T('资源方', 'Provider')}</span><span class="wv-link"><i></i></span><span class="wv-node wv-node--hub">${T('诺元算汇', 'Nourra')}<small class="mono">SINGAPORE</small></span><span class="wv-link"><i></i></span><span class="wv-node">${T('客户', 'Client')}</span></div><ul class="wv-terms">${[T('首期款', 'Upfront'), T('违约条款', 'Default'), T('退出条款', 'Exit')].map((t) => `<li>${t}<b class="mono">${T('上下游一致', 'matched')}</b></li>`).join('')}</ul>`;
  const vizTeam = `<ul class="wv-offices">${[['SG', T('新加坡总部', 'Singapore HQ')], ['KL', T('吉隆坡', 'Kuala Lumpur')], ['PEN', T('槟城', 'Penang')]].map(([c, n]) => `<li><b class="mono">${c}</b><span>${n}</span></li>`).join('')}</ul><a class="wv-more" href="${home}" target="_blank" rel="noopener">${T('了解 AIDC 运营', 'About our AIDC operations')} <span aria-hidden="true">↗</span></a>`;
  const why = [
    ['globe', T('一个入口，五个区域', 'One counterparty, five regions'),
      T(`北美、日本、东南亚、南亚、欧洲共 ${R.length} 项资源，GPU 与机房统一由诺元对接、比较和报价。`, `${R.length} listings across North America, Japan, Southeast Asia, South Asia and Europe. GPUs and space are sourced, compared and quoted through Nourra.`), vizRegions],
    ['shield', T('合规前置，不是事后补', 'Compliance comes first'),
      T('每一单先过八项审核、取得律师意见和资源方书面认可，再谈签约。合规材料由诺元组织准备。', 'Every deal passes eight checks, a legal opinion and the provider’s written acceptance before signing. Nourra organises the compliance file.'), vizChecks],
    ['scale', T('新加坡主体，背靠背签约', 'Singapore entity, back-to-back terms'),
      T('由新加坡主体 NOURRA HOLDINGS PTE. LTD. 作为签约方，上下游合同的首期款、违约与退出条款保持一致。', 'Our Singapore entity, NOURRA HOLDINGS PTE. LTD., signs as counterparty, with upfront payment, default and exit terms matched up and down the chain.'), vizFlow],
    ['rack', T('懂机房的运营团队', 'A team that runs data centres'),
      T('诺元算汇旗下的诺元控股是智算中心（AIDC）运营商，自有工程与驻场运维团队；评估资源时看得懂电力、冷却和交付节点。', 'Nourra Holdings, our AIDC arm, is an AI data centre operator with its own engineering and on-site operations teams, so we can read power, cooling and delivery milestones when assessing capacity.'), vizTeam],
  ];

  /* ---------- 合规八项 ---------- */
  const checks = [
    ['scale', T('出口管制合规', 'Export-control compliance'), T('按美国出口管制规则审核最终用户与用途；算力规模按卡型、数量与合计算力（TPP）核算。', 'End user and end use are reviewed under US export-control rules; scale is measured by GPU model, quantity and total processing performance (TPP).'), true],
    ['layers', T('股权与控制权穿透', 'Ownership and control look-through'), T('股权逐层穿透到最终自然人和最终母公司；董事、高管与实际控制人的国籍和常住地逐一核实。', 'Ownership is traced layer by layer to ultimate individuals and the ultimate parent; the nationality and residence of directors, officers and controllers are verified one by one.')],
    ['search', T('受限名单核对', 'Restricted-party screening'), T('承租方及其关联方，对照美国实体清单与制裁名单逐一核对。', 'The tenant and its affiliates are screened against the US Entity List and sanctions lists.'), true],
    ['coins', T('资金来源合规', 'Source-of-funds compliance'), T('付款主体、付款账户与资金来源同合同逐项对应；历轮投资人的最终归属一并核对。', 'Paying entity, account and source of funds are matched to the contract; the ultimate origin of each investor is checked.')],
    ['eye', T('用途与访问控制', 'End use and access control'), T('训练还是推理、是否自用、模型与服务的去向；集群访问账号、访问人所在地与日志留存。', 'Training or inference, own use or not, where models and services go; cluster access accounts, user locations and log retention.')],
    ['doc-check', T('律师意见', 'Legal opinion'), T('具备美国出口管制执业资格的律师出具意见；本地律师核验股权、控制人与合同。', 'A lawyer qualified in US export controls issues an opinion; local counsel verifies ownership, controllers and contracts.')],
    ['key', T('合同合规', 'Contractual compliance'), T('最终用途声明、信息权与变更通知义务写入合同；上下游背靠背，首期款、违约与退出条款一致。', 'End-use declaration, information rights and change-notification duties are written into the contract; terms are back-to-back, with upfront payment, default and exit clauses matching up and down the chain.')],
    ['archive', T('存档备查与持续合规', 'Records and ongoing compliance'), T('整套材料存档，可提交资源方与监管机构审查；股权、客户或用途变更即重新审核。', 'The full file is kept on record for review by the provider and regulators; any change in ownership, customers or use triggers a fresh review.')],
  ];
  const checkItems = checks.map(([icon, h, p, legal], i) => `<details class="acc"${i === 0 ? ' open' : ''}><summary><span class="acc-ico">${ico(icon)}</span><span class="acc-n mono">${String(i + 1).padStart(2, '0')}</span><span class="acc-h">${h}</span><span class="acc-x" aria-hidden="true"></span></summary><div class="acc-body"><p>${p}${legal ? review(' review--inline') : ''}</p></div></details>`).join('\n          ');

  /* ---------- 材料包（只列部分条目） ---------- */
  const PK = [
    [['主体文件', 'Corporate documents'], [['公司注册文件与存续证明', 'Certificate of incorporation and good standing'], ['注册地址与实际办公地址', 'Registered address and actual place of business']], 2],
    [['股权与控制权', 'Ownership and control'], [['股权结构图，穿透到最终自然人和最终母公司', 'Ownership chart, looked through to ultimate individuals and the ultimate parent'], ['股东协议、代持、可转债等影响控制权的安排', 'Shareholder agreements, nominee holdings, convertibles and other arrangements affecting control']], 2],
    [['关键人员', 'Key persons'], [['董事、高管与实际控制人名单', 'Directors, officers and controlling persons'], ['各自的国籍与常住地', 'Nationality and country of residence of each']], 1],
    [['资金来源', 'Source of funds'], [['历轮融资及投资人的最终归属', 'Funding rounds and the ultimate origin of each investor'], ['本次付款主体、账户与资金来源', 'Paying entity, account and source of funds for this lease']], 2],
    [['经营真实性', 'Business substance'], [['近三年财务报表与纳税记录', 'Financial statements and tax filings for the last three years'], ['团队规模、办公地点与研发所在地', 'Headcount, offices and location of R&amp;D teams']], 2],
    [['用途与规模', 'Use and scale'], [['卡型、数量与合计算力（TPP）', 'GPU model, quantity and total processing performance (TPP)'], ['训练还是推理，是否仅限自用', 'Training or inference; whether for own use only']], 3],
    [['客户与访问控制', 'Customers and access control'], [['客户清单及各自的总部与最终母公司', 'Customer list, with each customer’s headquarters and ultimate parent'], ['集群访问账号、访问人所在地与日志保留', 'Cluster access accounts, location of users and log retention']], 2],
    [['声明与承诺', 'Declarations and undertakings'], [['最终用途声明', 'End-use declaration'], ['股权、客户、用途变更时及时通知', 'Prompt notice of changes in ownership, customers or use']], 1],
  ];
  const packItems = PK.map(([h, items, more], i) => `<li><span class="mono">${T(`第 ${i + 1} 组`, `Set ${i + 1}`)}</span><h4>${L(h)}</h4><ul>${items.map((x) => `<li>${L(x)}</li>`).join('')}</ul><p class="pack-more">${T(`另有 ${more} 项，签署保密协议后提供`, `${more} more item${more === 1 ? '' : 's'}, provided under NDA`)}</p></li>`).join('');

  /* ---------- 流程 ---------- */
  const steps = [
    ['search', T('提需求', 'Your requirement'), T('卡型、规模、地点、租期和用途。', 'GPU model, scale, location, term and intended use.')],
    ['flow', T('匹配资源', 'Capacity match'), T('从平台资源中给出首选和备选，附上线时间与报价。', 'A first choice and alternatives, with ready-for-service dates and pricing.')],
    ['doc-check', T('准备材料包', 'Document pack'), T('按清单准备八组材料，律师核验并出具意见。', 'Eight document sets prepared to the checklist; counsel verifies them and issues an opinion.'), 1],
    ['shield', T('资源方审核', 'Provider review'), T('材料完整披露给资源方，取得书面认可与报价。', 'The file is disclosed in full to the provider, who confirms acceptance and pricing in writing.'), 1],
    ['key', T('签约上线', 'Sign and go live'), T('新加坡主体背靠背签约，首期款到位后锁定资源；上线后持续跟踪规则与客户变更。', 'Our Singapore entity signs back-to-back; the upfront payment secures the capacity. After go-live we keep tracking rule and customer changes.')],
  ];
  const stepItems = steps.map(([icon, h, p, gate], i) => `<li><span class="lc-node">${ico(icon)}</span><span class="lc-step mono">${String(i + 1).padStart(2, '0')}${gate ? `<span class="gate">${T('合规关口', 'Compliance gate')}</span>` : ''}</span><b>${h}</b><span class="lc-sub">${p}</span></li>`).join('\n        ');

  /* ---------- 办公室 ---------- */
  const offices = [
    { tag: T('总部', 'Headquarters'), city: T('新加坡', 'Singapore'), hq: true, lines: ['101 Thomson Road, #28-03A', 'United Square', 'Singapore 307591'] },
    { tag: T('马来西亚', 'Malaysia'), city: T('吉隆坡', 'Kuala Lumpur'), lines: ['VO3-08-12, Sunway Velocity Designer Office', 'Lingkaran SV, Jalan Cochrane', '55100 Kuala Lumpur, Malaysia'] },
    { tag: T('马来西亚', 'Malaysia'), city: T('槟城', 'Penang'), lines: ['Level 11, Wisma MTT', '26 Pengkalan Weld, 10300 George Town', 'Pulau Pinang, Malaysia'] },
  ];

  /* ---------- 脚本用文案 ---------- */
  const i18n = {
    menuOpen: T('打开菜单', 'Open menu'), menuClose: T('关闭菜单', 'Close menu'),
    copied: T('已复制', 'Copied'),
    err: T('请填写姓名、公司和有效邮箱，并勾选同意隐私政策。', 'Please enter your name, company and a valid email, and accept the privacy policy.'),
    sending: T('提交中…', 'Sending…'),
    ok: T('已收到您的询价，我们会通过邮件回复。', 'Thank you. We have received your enquiry and will reply by email.'),
    fail: T('在线提交暂时不可用。下面已生成邮件内容，请直接发送到 Sandy.goh@nourra.ai。', 'Online submission is unavailable right now. Your email is drafted below; please send it to Sandy.goh@nourra.ai.'),
    subject: T('诺元算汇询价｜', 'Nourra Compute Hub enquiry | '),
    kinds: { need: T('算力需求', 'Compute requirement'), supply: T('资源合作', 'Capacity partnership'), maas: T('MaaS 测试申请', 'MaaS trial request') },
    labels: [T('类型', 'Type'), T('姓名', 'Name'), T('公司', 'Company'), T('邮箱', 'Email'), T('关注区域', 'Region'), T('资源编号', 'Listing ID')],
    askMsg: T('想了解 {id} 的可用情况、报价和合规要求。计划用途：', 'I would like availability, pricing and compliance requirements for {id}. Intended use: '),
    lang: lang,
  };

  const head = `<!doctype html>
<html lang="${zh ? 'zh-Hans' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-Hans" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="theme-color" content="#050D1C">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${T('诺元算汇 Nourra', 'Nourra Compute Hub')}">
<meta property="og:locale" content="${zh ? 'zh_CN' : 'en_SG'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/nourra/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&family=Noto+Sans+SC:wght@300;400;500;700${zh ? '' : '&family=Nunito+Sans:wght@300;400;500;600'}&display=swap">
<link rel="stylesheet" href="/nourra/assets/site.css">
<link rel="stylesheet" href="/nourra/assets/compute.css">
<link rel="preload" href="/nourra/assets/world-dots.svg" as="image" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Nourra Compute Hub', legalName: 'NOURRA HOLDINGS PTE. LTD.', alternateName: '诺元算汇', url: SITE, email: 'Sandy.goh@nourra.ai', address: { '@type': 'PostalAddress', streetAddress: '101 Thomson Road, #28-03A, United Square', postalCode: '307591', addressLocality: 'Singapore', addressCountry: 'SG' } },
      { '@type': 'WebPage', '@id': canonical, url: canonical, name: title, description: desc, inLanguage: zh ? 'zh-Hans' : 'en', dateModified: UPDATED, isPartOf: { '@type': 'WebSite', url: SITE, name: 'Nourra Compute Hub' }, about: { '@id': `${SITE}/#org` } },
    ],
  })}</script>
</head>`;

  const body = `<body>
${sprite()}
<a class="skip" href="#main">${T('跳到正文', 'Skip to content')}</a>

<header class="site-header" data-header>
  <div class="wrap header-row">
    <a class="lockup" href="#top" translate="no" aria-label="${T('诺元算汇 NOURRA COMPUTE HUB', 'NOURRA COMPUTE HUB')}">${MARK('mark-glow-h')}<span class="lockup-text">${lockupText}</span></a>
    <nav class="site-nav" aria-label="${T('主导航', 'Main')}"><ul>${navList}<li><a class="nav-aidc" href="${home}" target="_blank" rel="noopener">${T('AIDC 运营', 'AIDC')}</a></li></ul></nav>
    <div class="header-actions">
      <a class="lang" href="${other}" hreflang="${zh ? 'en' : 'zh-Hans'}" lang="${zh ? 'en' : 'zh-Hans'}" aria-label="${zh ? 'Switch to English' : '切换到中文'}">${zh ? 'EN' : '中文'}</a>
      <a class="btn btn--sm btn--glass" href="#contact">${T('项目询价', 'Enquire')}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="${i18n.menuOpen}"><span></span><span></span></button>
    </div>
  </div>
  <div class="scroll-progress" aria-hidden="true"><i></i></div>
</header>
<div class="menu" id="menu" hidden>
  <nav class="wrap" aria-label="${T('菜单', 'Menu')}"><ul>${nav.map(([id, l], i) => `<li style="--i:${i}"><a href="#${id}"><span class="mono">${String(i + 1).padStart(2, '0')}</span>${l}</a></li>`).join('')}<li style="--i:${nav.length}"><a href="${home}" target="_blank" rel="noopener"><span class="mono">↗</span>${T('AIDC 运营 · 智算中心', 'AIDC operations')}</a></li></ul></nav>
</div>

<section class="hero hero--compute" id="top" aria-labelledby="h-hero">
  <div class="hero-bg" aria-hidden="true">
    <img class="hero-dots" src="/nourra/assets/world-dots.svg" alt="" width="1080" height="384" fetchpriority="low">
    <canvas class="hero-net" data-nodes='${JSON.stringify(heroNodes).replace(/'/g, '&#39;')}'></canvas>
    <div class="hero-light"></div>
    <div class="hero-grid"></div>
  </div>
  <div class="wrap hero-inner">
    <p class="kicker"><span class="kicker-dot" aria-hidden="true"></span><span>${T('诺元算汇 · 算力业务', 'Nourra Compute Hub')}</span><span class="kicker-rule" aria-hidden="true"></span><span class="mono">SINGAPORE · 5 REGIONS</span></p>
    <h1 class="hero-title" id="h-hero">${zh
    ? '<span class="line"><span>全球算力，</span></span><span class="line"><span class="grad">合规接入。</span></span>'
    : '<span class="line"><span>Global compute,</span></span><span class="line"><span class="grad">accessed compliantly.</span></span>'}</h1>
    <p class="hero-lede">${T('诺元算汇汇聚北美、日本、东南亚、南亚和欧洲的 GPU 算力与机房托管容量。每一单先完成出口管制合规审核、取得资源方书面认可，再由新加坡主体签约。', 'Nourra Compute Hub brings together GPU capacity and colocation space across North America, Japan, Southeast Asia, South Asia and Europe. Every deal clears an export-control compliance review and the provider’s written acceptance before our Singapore entity signs.')}</p>
    <div class="hero-cta">
      <a class="btn btn--primary" href="#catalogue"><span>${T('查看资源目录', 'Browse capacity')}</span>${ico('arrow-right', 'ico ico--sm')}</a>
      <a class="btn btn--ghost" href="#contact" data-kind="supply"><span>${T('我有资源可合作', 'List your capacity')}</span></a>
    </div>
    <a class="hero-ticker mono" href="#catalogue" aria-hidden="true" tabindex="-1" data-ticker='${JSON.stringify(tickerItems).replace(/'/g, '&#39;')}'><span class="tk-live"><i></i>LIVE</span><span class="tk-text">${esc(tickerItems[0])}</span><span class="tk-caret"></span></a>
  </div>
  <div class="wrap hero-foot">
    <dl class="hero-stats">
      ${stat(GPU_TOTAL, T('张 GPU 可租', 'GPUs available to lease'))}
      ${stat(MW_TOTAL, T('机房托管容量', 'colocation capacity'), 'MW', 1)}
      ${stat(R.length, T('项资源 · 5 个区域', 'listings · 5 regions'))}
    </dl>
    <p class="hero-note mono">${T('资源更新', 'Updated')} ${updated} · <a href="#basis">${T('统计口径', 'How we count')}</a></p>
  </div>
</section>

<main id="main">
  <section class="section s-white" id="capabilities" aria-labelledby="h-cap">
    <div class="wrap">
      <header class="sec-head">
        ${eyebrow('h-cap', T('核心能力', 'Core capabilities'), 'Capabilities', 'layers')}
        <p class="sec-title">${T('算力与机房，一处对接。', 'Compute and space, through one counterparty.')}</p>
        <p class="sec-lede">${T('两类资源可以单独采购，也可以组合：例如已有设备落地机房托管，或在已部署集群上转租。', 'Each can be sourced on its own or combined: colocation for hardware you already own, for example, or a sublease on a deployed cluster.')}</p>
      </header>
      <ul class="biz-grid caps">
        ${capCards}
      </ul>
    </div>
  </section>

  <section class="section band s-white" id="network" aria-labelledby="h-net">
    <div class="band-bg" aria-hidden="true"></div>
    <div class="wrap">
      <div class="world-head">
        <header class="sec-head sec-head--dark">
          ${eyebrow('h-net', T('全球资源网络', 'Global compute network'), 'Network', 'globe')}
          <p class="sec-title">${T('以新加坡为枢纽，连接五个区域的可用资源。', 'Singapore as the hub, with capacity across five regions.')}</p>
          <p class="sec-lede">${T('点选区域，下方目录随之筛选。', 'Select a region to filter the catalogue below.')}</p>
        </header>
        <dl class="world-stats">
          <div><dt>${T('GPU 租赁', 'GPU lease')}</dt><dd><b>${R.filter((r) => r.t === 'gpu').length}</b></dd></div>
          <div><dt>${T('机房托管', 'Colocation')}</dt><dd><b>${R.filter((r) => r.t === 'colo').length}</b></dd></div>
        </dl>
      </div>
      <div class="world net-world">
        <div class="map net-map" data-netmap>
          <img src="/nourra/assets/world-dots.svg" alt="" width="1080" height="384">
          <svg class="net-arcs" viewBox="0 0 360 128" preserveAspectRatio="none" aria-hidden="true">
            ${REGIONS.filter((k) => k !== 'sea').map((k) => `<path class="net-arc" data-region="${k}" d="${arc(k)}"/><path class="net-comet" pathLength="100" style="--d:${REGIONS.indexOf(k) * 0.8}s" d="${arc(k)}"/>`).join('')}
          </svg>
            ${pins}
        </div>
        <p class="map-note">${T('东南亚标记位于新加坡总部；连线表示业务联系，不代表网络线路。区域内具体站点见资源目录。“多地 / 不限地点”的 1 项资源未在地图上标出。', 'The Southeast Asia marker sits on our Singapore headquarters. Lines show business links, not network routes. Individual sites are listed in the catalogue; the one “multiple / any location” listing is not shown on the map.')}</p>
        <ul class="net-regions">${regionBtns}</ul>
      </div>
    </div>
  </section>

  <section class="section s-paper" id="catalogue" aria-labelledby="h-cat">
    <div class="wrap">
      <header class="sec-head cat-head">
        ${eyebrow('h-cat', T('资源目录', 'Capacity catalogue'), 'Catalogue', 'rack')}
        <p class="sec-title">${T(`${R.length} 项资源，按条件筛选后直接询价。`, `${R.length} listings. Filter, then enquire on any of them.`)}</p>
        <p class="sec-lede"><span class="updated">${ico('pulse', 'ico ico--sm')}${T('资源更新于', 'Last updated')} <time datetime="${UPDATED}">${updated}</time></span></p>
      </header>
      <div class="catalogue" data-catalogue>
        ${filters}
        <div class="legend-st" aria-label="${T('状态说明', 'Status key')}">
          <span><i class="st st--deployed">${stName.deployed}</i>${T('已在运行或现有容量', 'running or existing capacity')}</span>
          <span><i class="st st--planned">${stName.planned}</i>${T('资源方给出明确上线时间', 'provider has given a ready date')}</span>
          <span><i class="st st--tbc">${stName.tbc}</i>${T('地点、卡型或是否重复尚待确认', 'site, model or possible duplication unconfirmed')}</span>
        </div>
        <ol class="res-list">
        ${R.map(row).join('\n        ')}
        </ol>
        <div class="res-more" data-more-wrap hidden><button type="button" class="btn btn--line" data-more>${T(`显示全部 ${R.length} 项资源`, `Show all ${R.length} listings`)}</button></div>
        <p class="res-empty" data-empty hidden>${T('没有符合条件的资源。可以放宽条件，或直接提交需求，我们按需求另行匹配。', 'No listings match. Loosen the filters, or send us your requirement and we will match it separately.')}</p>
      </div>
      <div class="basis" id="basis">
        <h3 class="basis-h">${T('统计口径与说明', 'How we count, and terms')}</h3>
        <ul>
          <li>${T(`“可租 GPU” ${fmt(GPU_TOTAL)} 张，只计有明确卡数的 GPU 租赁条目；NR-GL-01 的条款与 NR-SEA-01 完全相同，疑似同一批资源，不计入。未写明卡数的集群（NR-SEA-02、NR-SEA-04、NR-JP-01）不计入。`, `The ${fmt(GPU_TOTAL)} GPUs available to lease count only lease listings with a stated GPU count. NR-GL-01 has terms identical to NR-SEA-01 and may be the same capacity, so it is excluded. Clusters without a stated count (NR-SEA-02, NR-SEA-04, NR-JP-01) are not counted.`)}</li>
          <li>${T(`机房托管 ${MW_TOTAL} MW 为有明确容量的托管条目合计。`, `Colocation of ${MW_TOTAL} MW is the total of listings with a stated capacity.`)}</li>
          <li>${T('状态按资源方提供的上线时间和备注归类，签约前以资源方书面确认为准。', 'Status is classified from the ready dates and notes supplied by providers, and is subject to their written confirmation before signing.')}</li>
          <li>${T('GPU 价格为参考报价，单位为美元／卡·小时，不含税；机房托管与标注“询价”的资源按需求单独报价。资源方往往同时向多家开放同一批资源，最终以签约和首期款锁定为准。卡型、数量和上线时间以签约前资源方的书面确认为准。', 'GPU prices are indicative, in US dollars per GPU-hour, excluding taxes. Colocation and listings marked “On request” are quoted per requirement. Capacity is often offered to several parties at once and is secured only on signing and the upfront payment. GPU model, quantity and ready-for-service date are subject to the provider’s written confirmation before signing.')}</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="section band why-band" id="why" aria-labelledby="h-why">
    <div class="band-bg" aria-hidden="true"></div>
    <div class="wrap">
      <header class="sec-head sec-head--dark">
        ${eyebrow('h-why', T('为什么是诺元', 'Why Nourra'), 'Why Nourra', 'hub')}
        <p class="sec-title">${T('资源整合、合规审核、签约交付，由同一家公司负责。', 'Sourcing, compliance review and contracting, handled by one company.')}</p>
      </header>
      <ul class="why">
        ${why.map(([icon, h, p, viz], i) => `<li class="wc wc--${i + 1}"><div class="wc-top"><span class="why-ico">${ico(icon)}</span><span class="wc-n mono">${String(i + 1).padStart(2, '0')}</span></div><h3>${h}</h3><p>${p}</p><div class="wc-viz">${viz}</div></li>`).join('\n        ')}
      </ul>
    </div>
  </section>

  <section class="section s-paper" id="compliance" aria-labelledby="h-comp">
    <div class="wrap comp">
      <div class="comp-aside">
        <header class="sec-head">
          ${eyebrow('h-comp', T('合规与风险管理', 'Compliance and risk'), 'Compliance', 'shield')}
          <p class="sec-title">${T('每一单过八项审核，资源方书面认可后才签约。', 'Eight checks on every deal. No signing before the provider accepts in writing.')}</p>
          <p class="sec-lede">${T('美国 2026 年 11 月的远程访问新规，要求境外数据中心查清客户是否受受限国家或地区的人直接或间接持有或控制。诺元按资源方的审核口径完成以下八项。', 'The US remote-access rule of November 2026 expects overseas data centres to establish whether a customer is directly or indirectly owned or controlled by persons in restricted countries or regions. Nourra completes the eight checks below to the provider’s review standard.')}${review(' review--inline')}</p>
        </header>
        <a class="btn btn--primary comp-cta" href="#contact" data-msg="pack"><span>${T('索取完整材料清单', 'Request the full checklist')}</span>${ico('arrow-right', 'ico ico--sm')}</a>
      </div>
      <div class="comp-main">
        <div class="accs">
          ${checkItems}
        </div>
        <details class="pack">
          <summary><span class="acc-ico">${ico('package')}</span><span class="pack-sum"><b>${T('合规材料包：八组材料，一份律师意见', 'The compliance pack: eight document sets and one legal opinion')}</b><span>${T('展开查看结构与部分条目；完整清单、模板和填写说明在签署保密协议后提供。', 'Expand to see the structure and sample items. The full checklist, templates and guidance are provided under NDA.')}</span></span><span class="acc-x" aria-hidden="true"></span></summary>
          <ol class="pack-grid">${packItems}</ol>
          <p class="pack-seal">${ico('doc-check', 'ico ico--sm')}${T('律师意见书：由具备美国出口管制执业资格的律师依据材料包出具；本地律师负责核验股权、控制人与合同。资源方据此判断能否签约。', 'Legal opinion: issued by a lawyer qualified in US export controls on the basis of the pack, with local counsel verifying ownership, controllers and contracts. The provider relies on it in deciding whether to sign.')}${review(' review--inline')}</p>
        </details>
      </div>
    </div>
  </section>

  <section class="section s-white" id="process" aria-labelledby="h-proc">
    <div class="wrap">
      <header class="sec-head">
        ${eyebrow('h-proc', T('合作与交付流程', 'How it works'), 'Process', 'flow')}
        <p class="sec-title">${T('五步接入，合规关口在签约之前。', 'Five steps, with the compliance gates before signing.')}</p>
      </header>
      <ol class="lifecycle steps5">
        ${stepItems}
      </ol>
    </div>
  </section>

  <section class="section band s-white" id="maas" aria-labelledby="h-maas">
    <div class="band-bg" aria-hidden="true"></div>
    <div class="wrap maas">
      <div>
        <header class="sec-head sec-head--dark">
          ${eyebrow('h-maas', 'MaaS', zh ? 'Model as a Service' : '', 'cloud')}
          <p class="sec-title"><span class="soon">Coming Soon${zh ? ' · 即将推出' : ''}</span>${T('诺元 MaaS：按 token 取用的模型服务。', 'Nourra MaaS: model services billed by the token.')}</p>
          <p class="sec-lede">${T('计划在平台合规接入的算力上部署开源大模型，通过标准 API 按 token 计费，底层按卡时核算，由新加坡主体运营。服务尚未上线，现可预约测试。', 'We plan to deploy open-source models on compute accessed through the platform, served over a standard API and billed per token, with the underlying compute accounted in GPU-hours and operated by our Singapore entity. Not yet live; trial slots can be reserved.')}</p>
        </header>
        <ul class="ticks">
          <li>${ico('check', 'ico ico--sm')}${T('模型：DeepSeek、通义千问等开源模型', 'Models: open-source models such as DeepSeek and Qwen')}</li>
          <li>${ico('check', 'ico ico--sm')}${T('计费：预付充值，按量扣费', 'Billing: prepaid credit, charged by usage')}</li>
        </ul>
        <a class="btn btn--ghost" href="#contact" data-kind="maas"><span>${T('预约测试', 'Reserve a trial slot')}</span></a>
      </div>
      <ol class="stack3" aria-label="${T('MaaS 的三层结构', 'The three layers of MaaS')}">
        <li><b>${T('模型 API', 'Model API')}</b><span>${T('按 token 计费，面向企业与开发者', 'Billed per token, for enterprises and developers')}</span></li>
        <li><b>${T('模型部署与调优', 'Deployment and tuning')}</b><span>${T('推理框架、并发、监控', 'Inference stack, concurrency, monitoring')}</span></li>
        <li><b>${T('算力', 'Compute')}</b><span>${T('来自平台合规接入的 GPU，按卡时核算', 'GPUs accessed through the platform, accounted in GPU-hours')}</span></li>
      </ol>
    </div>
  </section>
</main>

<footer class="site-footer" id="contact" aria-labelledby="h-contact">
  <div class="footer-art" aria-hidden="true"><svg viewBox="30 14 60 92">${STEPS.map(([x, y], k) => `<rect x="${x}" y="${y}" width="16" height="16" rx="2" style="--k:${k}"/>`).join('')}<path class="fa-link" d="${LINK}"/><path class="fa-pulse" pathLength="1" d="${LINK}"/></svg></div>
  <div class="wrap contact contact--form">
    <div class="contact-info">
      ${eyebrow('h-contact', T('项目询价与资源合作', 'Enquiries and partnerships'), 'Contact', 'mail')}
      <p class="contact-title">${T('需要算力，或有资源可以合作，请留下需求。', 'Need compute, or have capacity to list? Tell us what you need.')}</p>
      <div class="email-row">
        <a class="email" id="email" href="mailto:Sandy.goh@nourra.ai" translate="no">Sandy.goh@nourra.ai</a>
        <button type="button" class="btn btn--ghost btn--sm copy" data-copy="Sandy.goh@nourra.ai">${ico('copy', 'ico ico--sm')}<span class="copy-label">${T('复制邮箱', 'Copy address')}</span></button>
      </div>
    </div>
    <form class="enquiry" id="enquiry" action="/api/nourra/inquiry" method="post" novalidate>
      <fieldset class="kind"><legend>${T('询价类型', 'Enquiry type')}</legend>
        <label><input type="radio" name="kind" value="need" checked><span>${T('我需要算力', 'I need compute')}</span></label>
        <label><input type="radio" name="kind" value="supply"><span>${T('我有资源', 'I have capacity')}</span></label>
        <label><input type="radio" name="kind" value="maas"><span>${T('MaaS 测试', 'MaaS trial')}</span></label>
      </fieldset>
      <div class="two">
        <label class="fld"><span>${T('姓名', 'Name')} <i aria-hidden="true">*</i></span><input name="name" required autocomplete="name" maxlength="120"></label>
        <label class="fld"><span>${T('公司', 'Company')} <i aria-hidden="true">*</i></span><input name="company" required autocomplete="organization" maxlength="160"></label>
      </div>
      <div class="two">
        <label class="fld"><span>${T('工作邮箱', 'Work email')} <i aria-hidden="true">*</i></span><input name="email" type="email" required autocomplete="email" maxlength="200"></label>
        <label class="fld"><span>${T('关注区域', 'Region of interest')}</span><select name="region">${opt('', T('不限', 'Any'))}${REGIONS.map((k) => opt(regName[k], regName[k])).join('')}</select></label>
      </div>
      <label class="fld fld--res" data-resfld hidden><span>${T('资源编号', 'Listing ID')}</span><span class="res-chip"><input name="listing" readonly tabindex="-1"><button type="button" data-clear-res aria-label="${T('移除资源编号', 'Remove listing ID')}">${ico('x', 'ico ico--sm')}</button></span></label>
      <label class="fld"><span>${T('需求或资源说明', 'Your requirement or capacity')}</span><textarea name="message" rows="4" maxlength="4000" placeholder="${T('例：B300，约 512 卡，3 年，2027 年第一季度上线，用于模型推理', 'e.g. B300, about 512 GPUs, 3 years, live in Q1 2027, for model inference')}"></textarea></label>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="consent"><input type="checkbox" name="consent" required><span>${T(`我同意诺元按<a href="${privacy}">隐私政策</a>处理以上信息，用于回复本次询价。`, `I agree that Nourra may process this information under the <a href="${privacy}">privacy policy</a> to respond to this enquiry.`)}</span></label>
      <div class="form-row">
        <button class="btn btn--primary" type="submit"><span data-submit-label>${T('提交询价', 'Send enquiry')}</span>${ico('arrow-right', 'ico ico--sm')}</button>
        <p class="form-msg" role="status" aria-live="polite"></p>
      </div>
      <div class="fallback" hidden>
        <pre></pre>
        <div class="fallback-actions"><a class="btn btn--sm btn--glass" data-mailto href="mailto:Sandy.goh@nourra.ai">${ico('mail', 'ico ico--sm')}${T('用邮件发送', 'Open in mail app')}</a><button type="button" class="btn btn--sm btn--ghost" data-copy-draft>${ico('copy', 'ico ico--sm')}${T('复制内容', 'Copy text')}</button></div>
      </div>
    </form>
    <ul class="office-mini">${offices.map((o) => `<li${o.hq ? ' class="hq"' : ''}><span class="mono">${o.tag}</span><b>${o.city}</b><address translate="no">${o.lines.join('<br>')}</address></li>`).join('')}</ul>
  </div>
  <div class="wrap footer-base">
    <a class="lockup" href="#top" translate="no" aria-label="${T('回到顶部', 'Back to top')}">${MARK('mark-glow-f')}<span class="lockup-text">${lockupText}</span></a>
    <ul class="footer-nav">${navList}<li><a href="${home}" target="_blank" rel="noopener">${T('AIDC 运营', 'AIDC')} ↗</a></li><li><a href="${privacy}">${T('隐私政策与法律声明', 'Privacy and legal')}</a></li></ul>
    <p class="legal">${T('© 2026 诺元算汇 NOURRA HOLDINGS PTE. LTD.（UEN&nbsp;202628168R）保留所有权利。本站内容仅为公司介绍，不构成要约或任何形式的承诺。', '© 2026 Nourra Compute Hub · NOURRA HOLDINGS PTE. LTD. (UEN&nbsp;202628168R). All rights reserved. This site is a company introduction and is not an offer or commitment of any kind.')}</p>
    <a class="to-top" href="#top" aria-label="${T('回到顶部', 'Back to top')}">${ico('arrow-up', 'ico ico--sm')}</a>
  </div>
</footer>
<script type="application/json" id="i18n">${JSON.stringify(i18n).replace(/</g, '\\u003c')}</script>
<script src="/nourra/assets/compute.js" defer></script>
</body>
</html>
`;
  return `${head}\n${body}`;
}

/* ---------- 隐私政策与法律声明 ---------- */
function legalPage(lang) {
  const zh = lang === 'zh';
  const T = (a, b) => (zh ? a : b);
  const back = zh ? '/nourra/compute/index.html' : '/nourra/compute/en/index.html';
  const other = zh ? '/nourra/compute/en/privacy.html' : '/nourra/compute/privacy.html';
  const canonical = zh ? `${SITE}/privacy` : `${SITE}/en/privacy`;
  const lockupText = T('<b>诺元算汇</b><small>NOURRA COMPUTE HUB</small>', '<b>NOURRA</b><small>COMPUTE HUB</small>');
  const title = T('隐私政策与法律声明｜诺元算汇', 'Privacy policy and legal notice | Nourra Compute Hub');
  const sec = (h, ps) => `<section><h2>${h}</h2>${ps.map((p) => (p.startsWith('<ul') ? p : `<p>${p}</p>`)).join('')}</section>`;
  const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  return `<!doctype html>
<html lang="${zh ? 'zh-Hans' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${T('诺元算汇页面的隐私政策与法律声明：询价表单收集哪些信息、如何使用，以及资源信息的性质与出口管制要求。', 'Privacy policy and legal notice for the Nourra Compute Hub page: what the enquiry form collects and how it is used, the nature of the listings, and export-control requirements.')}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-Hans" href="${SITE}/privacy">
<link rel="alternate" hreflang="en" href="${SITE}/en/privacy">
<meta name="theme-color" content="#050D1C">
<link rel="icon" href="/nourra/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&family=Noto+Sans+SC:wght@300;400;500;700&display=swap">
<link rel="stylesheet" href="/nourra/assets/site.css">
<link rel="stylesheet" href="/nourra/assets/compute.css">
</head>
<body class="legal-page">
${sprite()}
<header class="site-header is-scrolled">
  <div class="wrap header-row">
    <a class="lockup" href="${back}" translate="no" aria-label="${T('返回诺元算汇', 'Back to Nourra Compute Hub')}">${MARK('mark-glow-h')}<span class="lockup-text">${lockupText}</span></a>
    <div class="header-actions">
      <a class="lang" href="${other}" hreflang="${zh ? 'en' : 'zh-Hans'}" lang="${zh ? 'en' : 'zh-Hans'}">${zh ? 'EN' : '中文'}</a>
      <a class="btn btn--sm btn--glass" href="${back}">${T('返回算力业务页', 'Back to Compute Hub')}</a>
    </div>
  </div>
</header>
<main class="wrap legal-doc">
  ${REVIEW_MARKS ? `<p class="draft-banner">${T('本页为草稿，内容须经新加坡执业律师审核后方可正式发布。', 'Draft. This page must be reviewed by a Singapore-qualified lawyer before publication.')}</p>` : ''}
  <h1>${T('隐私政策与法律声明', 'Privacy policy and legal notice')}</h1>
  <p class="legal-meta mono">${T('适用于', 'Applies to')}: ${SITE} · ${T('更新', 'Updated')} ${UPDATED}</p>
  ${sec(T('一、谁在处理您的信息', '1. Who handles your information'), [T('本页由诺元算汇 NOURRA HOLDINGS PTE. LTD.（新加坡 UEN 202628168R，地址：101 Thomson Road, #28-03A, United Square, Singapore 307591，下称“诺元”）运营。诺元按新加坡《个人数据保护法》（PDPA）处理您通过本页提交的个人信息。', 'This page is operated by Nourra Compute Hub, NOURRA HOLDINGS PTE. LTD. (Singapore UEN 202628168R, 101 Thomson Road, #28-03A, United Square, Singapore 307591; “Nourra”). Nourra handles personal data submitted through this page under Singapore’s Personal Data Protection Act (PDPA).')])}
  ${sec(T('二、收集哪些信息', '2. What we collect'), [T('仅收集您在询价表单中主动填写的内容：', 'Only what you enter in the enquiry form:'), ul([T('姓名、公司、工作邮箱', 'Name, company and work email'), T('询价类型、关注区域、资源编号', 'Enquiry type, region of interest and listing ID'), T('需求或资源说明', 'Your description of your requirement or capacity')]), T('本页不使用广告或跟踪类 Cookie。语言偏好等不会被记录到服务器。服务器和托管服务商可能按常规保留访问日志（如 IP 地址、时间、浏览器类型），用于安全和故障排查。', 'This page uses no advertising or tracking cookies. Hosting providers may keep routine access logs (such as IP address, time and browser type) for security and troubleshooting.')])}
  ${sec(T('三、用途', '3. How we use it'), [T('用于回复您的询价、匹配资源、准备报价和后续沟通。若进入合作，合规审核所需的资料会另行签署协议后收集，不通过本表单。我们不会出售您的信息，也不会用于与本次询价无关的营销。', 'To reply to your enquiry, match capacity, prepare pricing and follow up. If a deal proceeds, material needed for compliance review is collected separately under an agreement, not through this form. We do not sell your information or use it for marketing unrelated to your enquiry.')])}
  ${sec(T('四、向谁披露', '4. Who we share it with'), [T('表单内容通过表单处理服务商 Formspree（Formspree, Inc.，服务器位于美国）传送到诺元的工作邮箱；在您同意或为推进询价所必需时，可能向相关资源方披露公司名称和需求概要。除法律要求外，不向其他第三方披露。', 'Form submissions are delivered to Nourra’s work inbox through our form-processing provider, Formspree (Formspree, Inc., with servers in the United States). With your consent, or where needed to progress your enquiry, we may share your company name and a summary of your requirement with the relevant capacity provider. We do not otherwise disclose it except where the law requires.'), T('［待补充：表单处理服务商名称及其数据存储地点。］', '[To be completed: name of the form-processing provider and where it stores data.]')])}
  ${sec(T('五、保存期限与您的权利', '5. Retention and your rights'), [T('询价信息只保存至实现上述用途所需的期间；不再需要时即删除或匿名化，法律另有要求的除外。您可以随时要求查阅、更正或撤回同意，请发邮件至 <a href="mailto:Sandy.goh@nourra.ai">Sandy.goh@nourra.ai</a>。', 'Enquiry information is kept only for as long as needed for the purposes above, and is then deleted or anonymised unless the law requires otherwise. You may ask to access or correct your data, or withdraw consent, at any time by writing to <a href="mailto:Sandy.goh@nourra.ai">Sandy.goh@nourra.ai</a>.')])}
  ${sec(T('六、资源信息的性质', '6. Nature of the listings'), [T('页面所列资源、数量、价格和上线时间来自资源方提供的信息，仅供参考，不构成要约、承诺或任何形式的保证。资源方可能同时向多家开放同一批资源，最终以双方签署的合同和首期款到账为准。', 'Listings, quantities, prices and ready dates come from information supplied by capacity providers. They are indicative only and are not an offer, commitment or warranty of any kind. Providers may offer the same capacity to several parties; only a signed contract and receipt of the upfront payment secure it.')])}
  ${sec(T('七、出口管制与制裁', '7. Export controls and sanctions'), [T('所有交易须符合适用的出口管制与制裁法规，包括但不限于美国出口管理条例。诺元会对每一单进行最终用户与用途审核，并有权拒绝任何不符合要求的业务。页面中关于法规的说明仅为概述，不构成法律意见。', 'All transactions must comply with applicable export-control and sanctions laws, including but not limited to the US Export Administration Regulations. Nourra reviews the end user and end use of every deal and may decline any business that does not comply. Descriptions of regulations on this page are summaries and are not legal advice.')])}
  ${sec(T('八、其他', '8. General'), [T('页面内容（文字、图形、标志）的权利归诺元所有，未经许可不得复制用于商业用途。本声明受新加坡法律管辖。如有疑问，请联系 <a href="mailto:Sandy.goh@nourra.ai">Sandy.goh@nourra.ai</a>。', 'Rights in the content of this page (text, graphics and marks) belong to Nourra and may not be reproduced commercially without permission. This notice is governed by the laws of Singapore. Questions: <a href="mailto:Sandy.goh@nourra.ai">Sandy.goh@nourra.ai</a>.')])}
  <p><a class="btn btn--primary" href="${back}">${T('返回算力业务页', 'Back to Compute Hub')}</a></p>
</main>
</body>
</html>
`;
}

fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page('zh'));
fs.writeFileSync(path.join(OUT, 'en', 'index.html'), page('en'));
fs.writeFileSync(path.join(OUT, 'privacy.html'), legalPage('zh'));
fs.writeFileSync(path.join(OUT, 'en', 'privacy.html'), legalPage('en'));
console.log(`built ${OUT} · GPUs ${GPU_TOTAL} · MW ${MW_TOTAL} · listings ${R.length}`);
