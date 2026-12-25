{
const $ = i => document.getElementById(i), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let L = 0; const tx = a => Array.isArray(a) ? a[L] : a;

/* ---------- 内容：品类、品牌、型号都取自客户现有网站；数量和机柜配置是示例 ---------- */
const CATS = [
  { id: 'server', f: 'server', n: ['服务器整机', 'Servers'], s: ['1U、2U、4U 与多节点', '1U, 2U, 4U and multi-node'], d: ['通用、AI、存储、边缘四类机型，1U 到 4U 和多节点都有，按配置报价。', 'General, AI, storage and edge machines from 1U to 4U and multi-node, quoted per configuration.'], t: [['通用机架式', 'Rack'], ['AI / GPU 服务器', 'AI / GPU'], ['存储服务器', 'Storage'], ['边缘服务器', 'Edge']], b: ['浪潮、联想', 'Inspur, Lenovo'] },
  { id: 'compute', f: 'compute', n: ['算力硬件', 'Accelerators'], s: ['GPU、AI 加速卡、FPGA、DPU', 'GPU, AI cards, FPGA, DPU'], d: ['训练、推理和加速用的板卡。具体型号按项目询价。', 'Cards for training, inference and offload. Models are quoted per project.'], t: ['GPU', ['AI 加速卡', 'AI cards'], ['FPGA 加速卡', 'FPGA cards'], 'DPU / SmartNIC'], b: ['NVIDIA、Intel、AMD', 'NVIDIA, Intel, AMD'] },
  { id: 'memory', f: 'memory', n: ['内存模组', 'Memory modules'], s: ['DDR4 与 DDR5', 'DDR4 and DDR5'], d: ['服务器用 RDIMM，桌面和笔记本用 UDIMM、SODIMM，都能成批供。', 'RDIMM for servers, UDIMM and SODIMM for desktops and laptops, all in volume.'], t: ['DDR4 RDIMM', 'DDR5 RDIMM', 'UDIMM', 'SODIMM'], b: ['ADATA、力勤、Samsung、Micron、SK hynix', 'ADATA, 力勤, Samsung, Micron, SK hynix'] },
  { id: 'storage', f: 'storage', n: ['固态与机械硬盘', 'SSD and HDD'], s: ['NVMe、SATA、大容量 HDD', 'NVMe, SATA, high-capacity HDD'], d: ['从 NVMe、SATA 固态到 3.5 寸大容量硬盘，数据中心和监控归档都覆盖。', 'NVMe and SATA SSDs through to 3.5-inch high-capacity drives, for data centres, surveillance and archive.'], t: ['NVMe SSD', 'SATA SSD', ['企业级 HDD', 'Enterprise HDD'], ['监控与归档 HDD', 'Archive HDD']], b: ['Samsung、Micron、SK hynix、ADATA、Seagate、Western Digital', 'Samsung, Micron, SK hynix, ADATA, Seagate, Western Digital'] },
  { id: 'network', f: 'network', n: ['网络通信', 'Networking'], s: ['网卡、光模块、交换机', 'NICs, optics, switches'], d: ['从机器里的网卡、光模块，到机柜顶上的交换机，10G 到 800G。', 'From the NIC and optics inside the machine to the switch above it, 10G to 800G.'], t: [['交换机', 'Switches'], ['网卡', 'NICs'], ['光模块', 'Optics'], 'AOC / DAC'], b: ['Mellanox', 'Mellanox'] },
  { id: 'die', f: 'chip', n: ['存储颗粒', 'Memory chips'], s: ['DRAM、NAND、NOR', 'DRAM, NAND, NOR'], d: ['内存条和固态硬盘上的那一颗颗芯片，可以单独供。', 'The individual chips found on modules and SSDs, supplied on their own.'], t: ['NAND Flash', 'NOR Flash', 'DRAM', 'LPDDR'], b: ['KIOXIA、恒烁', 'KIOXIA, Zbit'] },
  { id: 'embedded', f: 'chip', n: ['嵌入式存储', 'Embedded storage'], s: ['eMMC、UFS', 'eMMC, UFS'], d: ['直接焊在板子上的存储，工控板、终端和服务器管理模块里都有。', 'Storage soldered to the board, used in industrial boards, devices and server management modules.'], t: ['eMMC', 'UFS', 'uMCP', 'eMCP'] },
  { id: 'component', f: 'chip', n: ['电子元器件', 'Components'], s: ['MCU、PMIC、连接器', 'MCU, PMIC, connectors'], d: ['管供电、控制和连接，可以整单询价。', 'Power, control and connection. Send a whole list for one quote.'], t: ['MCU', 'PMIC', 'FPGA', ['连接器', 'Connectors']], b: ['芯海、微源、艾为、创芯微', 'Chipsea, LowPowerSemi, Awinic, 创芯微'] },
  { id: 'wafer', f: 'chip', n: ['晶圆', 'Wafers'], s: ['NAND、DRAM、NOR', 'NAND, DRAM, NOR'], d: ['颗粒封装之前的样子。NAND、DRAM、NOR 都可以询。', 'What every chip looks like before packaging. NAND, DRAM and NOR on request.'], t: ['NAND Wafer', 'DRAM Wafer', 'NOR Wafer'] }
];
const cat = id => CATS.find(c => c.id === id), pic = id => id.includes('/') ? id : `img/${id}-s.webp`;
const FIL = [['all', ['全部', 'All']], ['server', ['服务器', 'Servers']], ['memory', ['内存', 'Memory']], ['storage', ['SSD 与 HDD', 'SSD and HDD']], ['network', ['网络', 'Network']], ['chip', ['芯片与晶圆', 'Chips and wafers']], ['compute', ['算力', 'Accelerators']]];
/* 品类，图，型号，规格，供货（in 现货 / order 可订 / ask 询价），数量（示例） */
const STOCK = [
  ['memory', '', 'DDR5 RDIMM 64GB', ['5600 MT/s，ECC', '5600 MT/s, ECC'], 'in', 320],
  ['storage', '', 'Samsung PM9A3', ['U.2 NVMe，PCIe 4.0，1.92 / 3.84 / 7.68 TB', 'U.2 NVMe, PCIe 4.0, 1.92 / 3.84 / 7.68 TB'], 'in', 96],
  ['server', '', ['2U 机架式服务器', '2U rack server'], ['Xeon 或 EPYC，SAS / SATA / NVMe', 'Xeon or EPYC, SAS / SATA / NVMe'], 'in', 26],
  ['network', '', ['100G QSFP28 SR4 光模块', '100G QSFP28 SR4 optic'], ['MPO-12，850 nm，100 m', 'MPO-12, 850 nm, 100 m'], 'in', 260],
  ['memory', '', 'DDR4 RDIMM 32GB', ['3200 MT/s，ECC', '3200 MT/s, ECC'], 'in', 480],
  ['storage', '', 'Solidigm D7-P5520', ['U.2 NVMe，PCIe 4.0，7.68 TB', 'U.2 NVMe, PCIe 4.0, 7.68 TB'], 'in', 60],
  ['chip', 'die', ['DRAM 颗粒', 'DRAM chips'], ['DDR4 / DDR5 / LPDDR', 'DDR4 / DDR5 / LPDDR'], 'ask'],
  ['network', 'rk/sw-s.webp', ['48×25G + 8×100G 交换机', '48×25G + 8×100G switch'], ['机柜顶部接入，VXLAN / EVPN', 'Top of rack, VXLAN / EVPN'], 'in', 12],
  ['storage', '', 'Solidigm D5-P5336', ['U.2 NVMe，PCIe 4.0，15.36 / 30.72 TB', 'U.2 NVMe, PCIe 4.0, 15.36 / 30.72 TB'], 'in', 24],
  ['storage', '', 'Micron 7450', ['U.2 NVMe，PCIe 4.0，7.68 TB', 'U.2 NVMe, PCIe 4.0, 7.68 TB'], 'in', 48],
  ['storage', '', 'Samsung PM893', ['2.5 寸 SATA，1.92 / 3.84 / 7.68 TB', '2.5 in SATA, 1.92 / 3.84 / 7.68 TB'], 'in', 130],
  ['storage', '', 'Seagate Exos X24', ['3.5 寸 SATA，7200 rpm，20 / 24 TB', '3.5 in SATA, 7200 rpm, 20 / 24 TB'], 'in', 80],
  ['storage', '', 'KIOXIA CM7', ['U.2 NVMe，7.68 TB', 'U.2 NVMe, 7.68 TB'], 'order'],
  ['memory', '', 'DDR5 UDIMM 32GB', '5600 MT/s', 'in', 200], ['memory', '', 'DDR5 SODIMM 32GB', '5600 MT/s', 'in', 150],
  ['server', 'rk/s1-s.webp', ['1U 机架式服务器', '1U rack server'], ['Xeon 或 EPYC，单路或双路，DDR5', 'Xeon or EPYC, one or two sockets, DDR5'], 'in', 18],
  ['server', 'rk/g4-s.webp', ['4U 机架式服务器', '4U rack server'], ['Xeon 或 EPYC，大容量扩展', 'Xeon or EPYC, high expansion'], 'in', 9],
  ['server', '', ['多节点高密度服务器', 'Multi-node server'], ['按节点配置', 'Configured per node'], 'order'],
  ['network', '', ['25G SFP28 SR 光模块', '25G SFP28 SR optic'], ['LC 双工，850 nm，100 m', 'LC duplex, 850 nm, 100 m'], 'in', 400],
  ['network', '', ['25G 双口 SFP28 网卡', '25G dual-port SFP28 NIC'], 'PCIe x8，RoCE v2', 'in', 70],
  ['network', '', '400G QSFP-DD AOC', ['有源光缆，5 至 30 m', 'Active optical cable, 5 to 30 m'], 'in', 90],
  ['network', '', ['400G QSFP-DD DR4 光模块', '400G QSFP-DD DR4 optic'], ['MPO-12，1310 nm，500 m', 'MPO-12, 1310 nm, 500 m'], 'order'],
  ['network', '', ['800G OSFP DR8 光模块', '800G OSFP DR8 optic'], ['双 MPO-12，1310 nm，500 m', 'Dual MPO-12, 1310 nm, 500 m'], 'order'],
  ['chip', 'die', ['NAND / NOR Flash 颗粒', 'NAND / NOR Flash chips'], ['按型号询价', 'Quoted per part number'], 'ask'],
  ['chip', 'embedded', ['嵌入式存储', 'Embedded storage'], 'eMMC / UFS / uMCP / eMCP', 'ask'],
  ['chip', 'component', ['电源管理与控制芯片', 'Power and control ICs'], 'PMIC / MCU / FPGA', 'ask'],
  ['chip', 'wafer', ['存储晶圆', 'Memory wafers'], 'NAND / DRAM / NOR', 'ask'],
  ['compute', '', ['GPU 与 AI 加速卡', 'GPUs and AI cards'], ['型号按项目询价', 'Quoted per project'], 'ask']
].map(([f, g, n, s, a, q], i) => ({ id: 's' + i, f, g: g || f, n, s, a, q }));
const AV = { in: ['现货', 'In stock'], order: ['可订', 'To order'], ask: ['询价', 'On request'] };
const BR = {
  ba: [['ADATA', ['存储、内存', 'Storage, memory'], 1], [['恒烁', 'Zbit'], ['存储芯片', 'Memory chips']], [['芯海', 'Chipsea'], ['模拟芯片', 'Analogue ICs']], [['微源', 'LowPowerSemi'], ['电源管理', 'Power management'], 1], [['浪潮', 'Inspur'], ['服务器', 'Servers']], [['联想', 'Lenovo'], ['服务器', 'Servers']], [['艾为', 'Awinic'], ['模拟、电源管理', 'Analogue, power']], ['创芯微', ['电池、电源管理', 'Battery, power']], ['力勤', ['存储、内存', 'Storage, memory']]],
  bb: [['Samsung', ['存储、内存', 'Storage, memory']], ['Micron', ['存储、内存', 'Storage, memory']], ['SK hynix', ['存储、内存', 'Storage, memory']], ['KIOXIA', ['存储颗粒', 'Memory chips']], ['NVIDIA', ['算力硬件', 'Accelerators']], ['Intel', ['算力硬件', 'Accelerators']], ['AMD', ['算力硬件', 'Accelerators']], ['Seagate', ['存储设备', 'Drives']], ['Western Digital', ['存储设备', 'Drives']], ['Mellanox', ['网络通信', 'Networking']]]
};
const ENT = [
  { r: ['中国大陆主体', 'Mainland China entity'], n: '深圳卓宇迅科技有限公司', e: 'Shenzhen Supermart Technology Limited', a: ['深圳市宝安区新安街道海旺社区兴华一路 88 号海纳科技大厦 2904-2', "2904-2, Haina Technology Building, 88 Xinghua 1st Road, Bao'an District, Shenzhen"], t: ['0755 2163 1636', '+8675521631636'], d: [['营业执照', 'Business licence'], ['威刚（ADATA）代理授权书', 'ADATA authorisation letter'], ['微源代理授权书', 'LowPowerSemi authorisation letter']] },
  { r: ['香港及海外主体', 'Hong Kong and overseas entity'], n: '卓迅科技有限公司', e: 'Supermart Technology Limited', a: 'Flat 08, 15/F, Witty Commercial Building, 1A-1L Tung Choi Street, Kowloon, Hong Kong', t: ['+852 6427 4134', '+85264274134'], d: [['商业登记证', 'Business Registration Certificate'], ['公司注册证书', 'Certificate of Incorporation']] }
];
const UNIT = { sw: { u: 1, n: ['交换机', 'Switch'], s: '48×25G + 8×100G' }, fw: { u: 1, n: ['安全设备', 'Security appliance'], s: ['边界防护', 'Perimeter'] }, s1: { u: 1, n: ['1U 服务器', '1U server'], s: ['管理或轻负载', 'Management, light load'] }, s2: { u: 2, n: ['2U 服务器', '2U server'], s: ['通用业务', 'General workloads'] }, g4: { u: 4, n: ['4U GPU 服务器', '4U GPU server'], s: ['训练与推理', 'Training, inference'] }, st: { u: 4, n: ['4U 存储服务器', '4U storage server'], s: ['大容量盘位', 'High-capacity bays'] } };
const SCN = [
  { n: ['AI 算力中心', 'AI compute'], d: ['大模型训练与推理。GPU 服务器占大头，网络双上联。', 'Model training and inference. Mostly GPU servers, with dual uplinks.'], h: 42, c: { sw: 2, fw: 0, s1: 2, s2: 1, g4: 7, st: 1 } },
  { n: ['企业数据中心', 'Enterprise data centre'], d: ['核心业务和虚拟化。以 2U 通用服务器为主，配集中存储。', 'Core systems and virtualisation. Mainly 2U servers with central storage.'], h: 42, c: { sw: 2, fw: 1, s1: 3, s2: 10, g4: 0, st: 3 } },
  { n: ['政企信息化', 'Public sector IT'], d: ['政务和行业系统。重安全隔离，规模适中。', 'Government and industry systems. Security first, moderate scale.'], h: 42, c: { sw: 2, fw: 2, s1: 4, s2: 6, g4: 0, st: 2 } },
  { n: ['园区与边缘', 'Campus and edge'], d: ['放在现场的小机柜。就近处理数据，18U 就够。', 'A small on-site cabinet that keeps processing local. 18U is enough.'], h: 18, c: { sw: 1, fw: 1, s1: 3, s2: 2, g4: 0, st: 1 } }
];
const STEP = { val: ['价格评估', 'Valuation', '按型号、成色和行情估价', 'Priced by part, condition and market'], mat: ['资源匹配', 'Matching', '在渠道里找需要它的人', 'We find who needs it'], re: ['再流通', 'Resale', '回到市场继续用', 'Back into use'], col: ['资产回收', 'Collection', '清点、下架、运走', 'Counted, unracked, shipped'], sort: ['分类处理', 'Sorting', '分出能用的和不能用的', 'Usable parts separated from scrap'], dis: ['合规报废', 'Compliant disposal', '按报废回收流程处理', 'Handled under the e-waste process'], both: ['再流通或合规报废', 'Resale or disposal', '能用的回到市场，不能用的按流程报废', 'Usable parts are resold, the rest is disposed of properly'] };
const KIND = [{ n: ['余料与呆滞料', 'Excess and obsolete stock'], w: ['val', 'mat', 're'] }, { n: ['项目尾货', 'Project leftovers'], w: ['val', 'mat', 're'] }, { n: ['退役服务器', 'Retired servers'], w: ['col', 'sort', 'both'] }, { n: ['报废电子料', 'Scrap electronics'], w: ['col', 'sort', 'dis'] }];
const EN = {
  draft: 'Draft', n1: 'Products', n2: 'Stock', n3: 'Racks', n4: 'Surplus', n5: 'Brands', n6: 'Company', cart: 'Quote list', h1: 'One server,<br>down to<br>the wafer', lede: 'Complete servers, storage, compute and network parts, through to chips and wafers. Nine product lines from one supplier.', c1: 'Check stock', c2: 'Request a quote', k1: 'product lines', k2: 'brands', k3: 'entities, SZ and HK', k4: 'working day to reply',
  p1: 'Nine product lines', p2: 'Open one to see the types inside and add them straight to your quote list.', s1: 'Check stock first', s2: 'Search by model, brand or spec and add what fits to your quote list.', t1: 'Model', t2: 'Spec', t3: 'Supply', t4: 'Quantity', upd: 'Quantities are samples until the stock system is connected.',
  r1: 'Build a rack by scenario', r2: 'Pick a scenario, then add or remove units and watch the rack change. The four builds are samples.', radd: 'Add rack to quote list', after: 'Our project team then handles requirements, design, integration and ongoing support.', u1: 'Stock you can’t use?<br>Hand it to us', u2: 'Excess parts, leftovers, retired machines and scrap each have a route. Start with what you have.', uadd: 'Add this batch to quote list',
  b1: '19 brands, with the relationship stated', b2: 'Those we represent or partner with, and those we have long traded, listed separately. Pick one to see its stock.', b3: 'Agency and partner', b4: 'Long-traded', d1: 'Two entities you can verify', d2: 'The licences, authorisation letters and certificates all have scans of the original.', q1: 'Send us what you need', q2: 'Give model numbers and quantities. We reply within one working day.', f1: 'Company', f2: 'Contact', f3: 'Email', f4: 'Phone', f5: 'Which entity should handle it', e0: 'Not sure, let the team decide', e1: 'Mainland China: Shenzhen Supermart Technology Limited', e2: 'Hong Kong and overseas: Supermart Technology Limited', f6: 'Notes', mail: 'Send by email', copy: 'Copy quote list', f7: 'Email goes to sales@supermarthk.com. If you use WeChat, copy the list and paste it.',
  g0: 'Servers, storage, compute and semiconductor supply.', g1: 'Products', g2: 'Site', g3: 'Contact', g4: 'Monday to Friday, 9:00 to 18:00', g5: '© 2026 Supermart Technology Limited', g6: 'Redesign draft for review, not the official website', g7: 'Current website: supermarthk.com', dt: 'Types', dbr: 'Brands', add: 'Add to quote list', see: 'View list'
};
const ZH = {}; for (const e of $$('[data-t]')) ZH[e.dataset.t] = e.innerHTML;
const ARIA = $$('[data-a]').map(e => [e, e.getAttribute('aria-label'), e.dataset.a]);

/* ---------- 询价单 ---------- */
let cart = [], tm = 0; const has = k => cart.find(c => c.k === k);
function toast(s) { $('tt').textContent = s; $('toast').classList.add('on'); clearTimeout(tm); tm = setTimeout(() => $('toast').classList.remove('on'), 3200); }
function put(items) { for (const it of items) { const h = has(it.k); if (h) h.q = (+h.q || 0) + (it.q || 0) || ''; else cart.push(Object.assign({ q: '' }, it)); } drawCart(); drawRows(); toast((L ? 'Added: ' : '已加入：') + tx(items[0].n) + (items.length > 1 ? (L ? ` and ${items.length - 1} more` : ` 等 ${items.length} 项`) : '')); }
function drawCart() {
  $('cn').textContent = cart.length;
  $('list').innerHTML = cart.length ? cart.map((c, i) => `<li><img src="${c.g}" alt="" width="64" height="48"><div><b>${esc(tx(c.n))}</b><small>${esc(tx(c.s || ''))}</small></div><input class="qi" id="qi-${i}" data-i="${i}" inputmode="numeric" value="${esc(c.q)}" placeholder="${L ? 'Qty' : '数量'}" aria-label="${(L ? 'Quantity: ' : '数量：') + esc(tx(c.n))}"><button class="rm" type="button" data-i="${i}" aria-label="${(L ? 'Remove ' : '删除 ') + esc(tx(c.n))}">×</button></li>`).join('')
    : `<li class="emp"><p>${L ? 'Your list is empty. Open a product line or start from the stock list.' : '询价单还是空的。可以从产品线里选，也可以从现货清单挑。'}</p><a class="btn g" href="#stock">${L ? 'Open stock list' : '去看现货'}</a></li>`; mailto();
}
$('list').addEventListener('input', e => { if (e.target.dataset.i) { cart[e.target.dataset.i].q = e.target.value.replace(/[^\d]/g, ''); mailto(); } });
$('list').addEventListener('click', e => { const b = e.target.closest('.rm'); if (b) { cart.splice(+b.dataset.i, 1); drawCart(); drawRows(); } });
const F = ['co', 'nm', 'em', 'ph', 'nt'];
function text() {
  const g = (t, s) => { const a = cart.filter(c => !!c.sell === s); return a.length ? '\n' + t + '\n' + a.map((c, i) => `${i + 1}. ${tx(c.n)}${c.q ? ' × ' + c.q : ''}${c.s ? (L ? ', ' : '，') + tx(c.s) : ''}`).join('\n') + '\n' : ''; };
  const lab = L ? ['Company', 'Contact', 'Email', 'Phone', 'Notes'] : ['公司', '联系人', '邮箱', '电话', '补充说明'], who = F.map((f, i) => $('f-' + f).value.trim() && lab[i] + (L ? ': ' : '：') + $('f-' + f).value.trim()).filter(Boolean).join('\n');
  return (L ? 'Quote list for Supermart Technology' : '卓迅科技询价单') + '\n' + g(L ? 'Buying' : '采购', false) + g(L ? 'Surplus to hand over' : '待处置', true) + (who ? '\n' + who : '') + '\n' + (L ? 'Handled by: ' : '对接主体：') + $('f-en').selectedOptions[0].textContent;
}
function mailto() { $('mail').href = 'mailto:sales@supermarthk.com?subject=' + encodeURIComponent(L ? 'Quote request' : '询价') + '&body=' + encodeURIComponent(text()); }
$('fm').addEventListener('input', mailto);
$('mail').addEventListener('click', e => { if (!cart.length && !$('f-nt').value.trim()) { e.preventDefault(); toast(L ? 'Add an item or a note first' : '先选一项，或者写一句补充说明'); } });
$('fm').addEventListener('submit', async e => {
  e.preventDefault(); if (!cart.length && !$('f-nt').value.trim()) { toast(L ? 'Add an item or a note first' : '先选一项，或者写一句补充说明'); return; }
  const s = text(), o = $('out'); o.value = s; o.hidden = false; try { await navigator.clipboard.writeText(s); toast(L ? 'Quote list copied' : '询价单已复制'); } catch (_) { o.focus(); o.select(); toast(L ? 'Select and copy the text below' : '请长按或全选下面的文字复制'); }
});

/* ---------- 九条产品线 + 详情 ---------- */
let cur = null, sel = new Set();
function drawProducts() {
  $('bento').innerHTML = CATS.map((c, i) => `<button class="tile" type="button" data-c="${c.id}"><img src="img/${c.id}${i ? '-m' : ''}.webp" alt="" loading="${i < 1 ? 'eager' : 'lazy'}" width="1280" height="960"><span><b>${tx(c.n)}</b><small>${tx(c.s)}</small></span></button>`).join('');
  $('fp').innerHTML = CATS.map(c => `<li><a href="#products" data-c="${c.id}">${tx(c.n)}</a></li>`).join(''); $('fp').className = 'two'; $('fn').innerHTML = $('nav').innerHTML.replace(/<a/g, '<li><a').replace(/<\/a>/g, '</a></li>');
}
function openCat(id) {
  const c = cat(id); cur = c; sel = new Set(); $('di').src = `img/${id}.webp`; $('dn').textContent = tx(c.n); $('dd').textContent = tx(c.d); drawChips(); $('dbh').hidden = $('dbn').hidden = !c.b; if (c.b) $('dbn').textContent = tx(c.b);
  const m = STOCK.filter(r => r.f === c.f).length; $('ds').textContent = L ? `See stock (${m})` : `看现货（${m}）`; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0;
}
const drawChips = () => { $('dc').innerHTML = cur.t.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${sel.has(i)}">${tx(t)}</button>`).join(''); };
$('bento').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) openCat(b.dataset.c); });
$('fp').addEventListener('click', e => { const b = e.target.closest('a'); if (b) { e.preventDefault(); openCat(b.dataset.c); } });
$('dc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute('aria-pressed', sel.has(i)); });
$('da').addEventListener('click', () => { const c = cur, a = sel.size ? [...sel].sort() : [-1]; put(a.map(i => i < 0 ? { k: 'c-' + c.id, n: c.n, s: ['型号待定', 'Model to be confirmed'], g: pic(c.id) } : { k: 'c-' + c.id + i, n: [].concat(c.t[i], c.t[i]).slice(0, 2), s: c.n, g: pic(c.id) })); $('dlg').close(); });
$('ds').addEventListener('click', () => { $('dlg').close(); toStock(cur.f); }); $('dx').addEventListener('click', () => $('dlg').close()); $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });

/* ---------- 现货 ---------- */
let fil = 'all', word = '', open = false; const hit = (r, w) => !w || [r.n, r.s].flat().join(' ').toLowerCase().includes(w.toLowerCase());
function drawRows() {
  const by = STOCK.filter(r => hit(r, word)), list = by.filter(r => fil === 'all' || r.f === fil), cut = open || word || fil !== 'all' ? list : list.slice(0, 8);
  $('tabs').innerHTML = FIL.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === fil}">${tx(n)}<b>${k === 'all' ? by.length : by.filter(r => r.f === k).length}</b></button>`).join('');
  $('rows').innerHTML = cut.map(r => `<tr><td><div class="nm"><img src="${pic(r.g)}" alt="" width="60" height="46" loading="lazy">${esc(tx(r.n))}</div></td><td class="sp">${esc(tx(r.s))}</td><td><span class="st a-${r.a}">${tx(AV[r.a])}</span></td><td class="num" data-l="${L ? 'Qty' : '数量'}">${r.q || ''}</td><td><button class="add${has(r.id) ? ' did' : ''}" type="button" data-id="${r.id}" aria-label="${(L ? 'Add to quote list: ' : '加入询价单：') + esc(tx(r.n))}">${has(r.id) ? (L ? 'Added' : '已加入') : (L ? 'Add' : '加入')}</button></td></tr>`).join('');
  $('none').hidden = !!cut.length; if (!cut.length) $('none').innerHTML = (L ? `No match for "${esc(word)}". ` : `没有找到“${esc(word)}”。`) + ` <button class="add" type="button" id="ask">${L ? 'Ask us to source it' : '让我们去找'}</button>`;
  $('all').hidden = list.length <= cut.length; $('all').textContent = L ? `Show all ${list.length}` : `展开全部 ${list.length} 项`;
}
$('find').addEventListener('input', e => { word = e.target.value.trim(); drawRows(); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { fil = b.dataset.k; drawRows(); $$('button', $('tabs')).find(x => x.dataset.k === fil).focus({ preventScroll: true }); } });
$('all').addEventListener('click', () => { open = true; drawRows(); });
$('rows').addEventListener('click', e => { const b = e.target.closest('.add'); if (!b) return; const r = STOCK.find(x => x.id === b.dataset.id); if (has(r.id)) { cart = cart.filter(c => c.k !== r.id); drawCart(); drawRows(); } else put([{ k: r.id, n: r.n, s: r.s, g: pic(r.g) }]); });
$('none').addEventListener('click', e => { if (e.target.id === 'ask') put([{ k: 'find-' + word, n: [`寻源：${word}`, `Source: ${word}`], s: ['清单里没有的型号', 'Not in the stock list'], g: pic('component') }]); });
const toStock = (f, w) => { fil = f; word = w || ''; $('find').value = word; drawRows(); $('stock').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };

/* ---------- 整柜 ---------- */
let sc = 0, cnt = Object.assign({}, SCN[0].c); const U = .4445, HH = n => n * U + .74, live = {};
$('cab').innerHTML = '<img class="fr" id="r42" src="rk/rack42.webp" alt="" loading="lazy"><img class="fr" id="r18" src="rk/rack18.webp" alt="" loading="lazy">'; $('cab').style.aspectRatio = `6.02/${HH(42)}`;
const used = () => Object.keys(cnt).reduce((a, k) => a + cnt[k] * UNIT[k].u, 0);
function drawRack() {
  const h = SCN[sc].h, tot = HH(42), off = 42 - h; let a = 0, b = h; const want = {}; $('r42').classList.toggle('on', h === 42); $('r18').classList.toggle('on', h === 18);
  for (const k of ['sw', 'fw', 's1', 's2']) for (let i = 0; i < cnt[k]; i++) { want[k + i] = [k, a]; a += UNIT[k].u; }
  for (const k of ['st', 'g4']) for (let i = 0; i < cnt[k]; i++) { b -= UNIT[k].u; want[k + i] = [k, b]; }
  for (const id in live) if (!want[id]) { const n = live[id]; delete live[id]; n.style.opacity = 0; setTimeout(() => n.remove(), calm ? 0 : 300); }
  for (const id in want) {
    const [k, u] = want[id], top = (.28 + (off + u) * U) / tot * 100 + '%'; let n = live[id];
    if (!n) { n = document.createElement('div'); n.className = 'un new'; n.dataset.k = k; n.style.height = UNIT[k].u * U / tot * 100 + '%'; n.style.top = `calc(${top} - 26px)`; n.innerHTML = `<img src="rk/${k}.webp" alt="">`; $('cab').append(n); live[id] = n; void n.offsetHeight; }
    n.classList.remove('new'); n.style.top = top;
  }
  const u = used();
  $('scn').innerHTML = SCN.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${i === sc}"><b>${tx(s.n)}</b><span>${tx(s.d)}</span></button>`).join('');
  $('bom').innerHTML = Object.keys(UNIT).map(k => `<li data-k="${k}"><img src="rk/${k}.webp" alt="" loading="lazy"><div><b>${tx(UNIT[k].n)}</b><small>${tx(UNIT[k].s)}</small></div><div class="stp"><button type="button" data-d="-1" ${cnt[k] ? '' : 'disabled'} aria-label="${(L ? 'Remove one ' : '减一台') + tx(UNIT[k].n)}">−</button><output>${cnt[k]}</output><button type="button" data-d="1" ${u + UNIT[k].u > h ? 'disabled' : ''} aria-label="${(L ? 'Add one ' : '加一台') + tx(UNIT[k].n)}">+</button></div></li>`).join('');
  $('use').innerHTML = (L ? `<span><b>${u}U</b> used of ${h}U</span><span>${h - u}U free</span>` : `<span>${h}U 机柜，已用 <b>${u}U</b></span><span>还剩 ${h - u}U</span>`) + `<i style="--w:${u / h * 100}%"></i>`;
}
$('scn').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sc = +b.dataset.i; cnt = Object.assign({}, SCN[sc].c); drawRack(); $$('button', $('scn'))[sc].focus({ preventScroll: true }); });
$('bom').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.closest('li').dataset.k, d = b.dataset.d; cnt[k] = Math.max(0, cnt[k] + +d); drawRack(); const n = $('bom').querySelector(`li[data-k=${k}] [data-d="${d}"]`); if (!n.disabled) n.focus({ preventScroll: true }); });
const hot = k => { for (const n of $$('.un, #bom li')) n.classList.toggle('hot', !!k && n.dataset.k === k); };
for (const [id, q] of [['bom', 'li'], ['cab', '.un']]) { $(id).addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hot((e.target.closest(q) || { dataset: {} }).dataset.k); }); $(id).addEventListener('pointerleave', () => hot()); }
$('radd').addEventListener('click', () => { const s = SCN[sc], part = i => Object.keys(cnt).filter(k => cnt[k]).map(k => `${UNIT[k].n[i]} × ${cnt[k]}`).join(i ? ', ' : '，'); if (used()) put([{ k: 'rack-' + sc + JSON.stringify(cnt), n: [`${s.n[0]}机柜，${s.h}U`, `${s.n[1]} rack, ${s.h}U`], s: [part(0), part(1)], q: 1, g: pic('server') }]); });

/* ---------- 库存处置 ---------- */
let kd = 0;
function drawKind() {
  $('kind').innerHTML = KIND.map((k, i) => `<button type="button" data-i="${i}" aria-pressed="${i === kd}">${tx(k.n)}</button>`).join('');
  $('way').innerHTML = KIND[kd].w.map((w, i) => `<li style="--i:${i}"><b>${STEP[w][L]}</b><p>${STEP[w][2 + L]}</p></li>`).join('');
}
$('kind').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kd = +b.dataset.i; drawKind(); $$('button', $('kind'))[kd].focus({ preventScroll: true }); } });
$('uadd').addEventListener('click', () => put([{ k: 'sell-' + kd, n: KIND[kd].n, s: KIND[kd].w.map(w => STEP[w][0]).join('、') && [KIND[kd].w.map(w => STEP[w][0]).join('、'), KIND[kd].w.map(w => STEP[w][1]).join(', ')], sell: true, g: 'img/scatter-s.webp' }]));

/* ---------- 品牌、主体 ---------- */
function drawBrands() {
  for (const k in BR) $(k).innerHTML = BR[k].map(([n, c, x], i) => { const m = STOCK.filter(r => hit(r, [n].flat()[0])).length; return `<li><button type="button" data-g="${k}" data-i="${i}"><b>${tx(n)}</b><span>${tx(c)}${x ? `<br><em>${L ? 'Authorisation letter' : '有代理授权书'}</em>` : ''}${m ? `<br><em>${L ? `${m} in stock list` : `清单里有 ${m} 款`}</em>` : ''}</span></button></li>`; }).join('');
  $('ent').innerHTML = ENT.map(e => `<article><small>${tx(e.r)}</small><h3>${L ? e.e : e.n}</h3><p class="en">${L ? e.n : e.e}</p><p class="ad">${tx(e.a)}<br><a href="tel:${e.t[1]}">${e.t[0]}</a></p><ul>${e.d.map(d => `<li><a href="https://www.supermarthk.com/compliance" target="_blank" rel="noopener">${tx(d)}<span>${L ? 'View scan' : '看扫描件'}</span></a></li>`).join('')}</ul></article>`).join('');
}
$('brands').addEventListener('click', e => { const b = e.target.closest('.br button'); if (!b) return; const [n, c] = BR[b.dataset.g][b.dataset.i], key = [n].flat()[0]; if (STOCK.some(r => hit(r, key))) toStock('all', key); else put([{ k: 'brand-' + key, n: [`${key} 产品`, `${[n].flat()[1] || key} products`], s: c, g: pic((CATS.find(x => x.b && x.b[0].includes(key)) || CATS[7]).id) }]); });

/* ---------- 首屏影片：p = 0 整机，1 部件，2 芯片，3 晶圆 ---------- */
const LV = [['整机', 'System'], ['部件', 'Parts'], ['芯片', 'Chips'], ['晶圆', 'Wafer']], SEG = { a: 48, b: 30, c: 47 }, OPEN = 21, REST = 34, CUT = .3; // c：0 到 21 拆开，22 到 46 转动，34 与 21 是同一个姿态
const PIN = [[['server', .587, .445]], [['compute', .499, .267], ['memory', .572, .382], ['storage', .758, .764], ['network', .192, .482]], [['die', .703, .405], ['component', .585, .652], ['embedded', .212, .362]], [['wafer', .36, .497]]];
const hint = () => { $('hint').textContent = lvl === 3 ? (L ? 'Drag the picture sideways to turn the wafer' : '横向拖动画面，转动晶圆') : (L ? 'Drag the slider or the picture, tap a label for details' : '拖滑块或画面来拆装，点标签看产品'); };
const im = { a: [], b: [], c: [] }, big = {}, film = $('film'), cv = $('cv'), cx = cv.getContext('2d'), sl = $('sl');
let p = 0, to = 0, speed = 3, ci = REST, cto = REST, raf = 0, last = 0, lvl = -1, vis = true, drag = null, played = false, bigA = 0, seen = '';
const near = (k, i) => { i = Math.round(clamp(i, 0, SEG[k] - 1)); if (k === 'c' && i > OPEN) { if (i !== REST) for (let d = 0; d < 13; d++) for (const j of [i - d, i + d]) if (j > OPEN && im.c[j]) return im.c[j]; i = OPEN; } for (let d = 0; d < SEG[k]; d++) { if (im[k][i - d]) return im[k][i - d]; if (im[k][i + d]) return im[k][i + d]; } };
const wide = matchMedia('(min-width:1001px)'), FIT = k => k === 'b' && wide.matches ? [.94, .03] : [1, 0]; // 宽屏上硬盘缩一点、右移一点，左边的小板不碰标题
function layers() {
  if (p <= 1) return [['a', p * 47, 1, 1]]; const u = p - Math.floor(p === 3 ? 2.999 : p), s = x => x * x * (3 - 2 * x);
  if (p <= 2) { const q = p === 2 ? 1 : u; return q < CUT ? [['a', 47, 1 - s(q / CUT), 1 + .22 * s(q / CUT)], ['b', 0, s(q / CUT), 1.1 - .1 * s(q / CUT)]] : [['b', (q - CUT) / (1 - CUT) * 29, 1, 1]]; }
  const q = p === 3 ? 1 : u; return q < CUT ? [['b', 29, 1 - s(q / CUT), 1 + .22 * s(q / CUT)], ['c', 0, s(q / CUT), 1.1 - .1 * s(q / CUT)]] : [['c', q >= 1 ? ci : (q - CUT) / (1 - CUT) * OPEN, 1, 1]];
}
function paint() {
  const W = cv.width, H = cv.height; if (!W) return; const put = (m, k, z, al) => { const [q, o] = FIT(k), w = W * z * q, h = H * z * q; cx.globalAlpha = al; cx.drawImage(m, (W - w) / 2 + o * W, (H - h) / 2, w, h); };
  cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
  for (const [k, i, a, z] of layers()) {
    const draw = (m, al) => { if (m && al > .002) put(m, k, z, al); };
    const f = Math.floor(i), r = i - f; if (!drag && p !== to && r > .02 && im[k][f] && im[k][f + 1]) { draw(im[k][f], a * (1 - r)); draw(im[k][f + 1], a * r); } else draw(near(k, i), a);
  }
  if (bigA > 0 && big[lvl]) { cx.globalCompositeOperation = 'source-over'; put(big[lvl], 'aabc'[lvl], 1, bigA); }
}
function ui() {
  sl.value = drag === 'sl' ? sl.value : Math.round(p * 1000); $('fill').style.width = p / 3 * 100 + '%'; const n = Math.round(p); $$('#track i').forEach((d, i) => d.classList.toggle('on', p >= i - .01));
  if (n !== lvl) { lvl = n; bigA = 0; $$('#lv button').forEach((b, i) => b.setAttribute('aria-pressed', i === n)); sl.setAttribute('aria-valuetext', tx(LV[n])); hint(); }
  const at = Math.abs(p - n) < .02 ? n : -1, key = at + '|' + film.clientWidth + '|' + (at === 3 ? Math.round(ci) : ''); if (key === seen) return; seen = key; const w = film.clientWidth, h = film.clientHeight, fr = film.getBoundingClientRect(), hr = $('hero').getBoundingClientRect();
  $$('.pin').forEach(b => { const on = +b.dataset.l === at; b.classList.toggle('on', on); if (!on) return; const [q, o] = FIT('aabc'[at]), x = (.5 + (b.dataset.x - .5) * q + o) * w, y = (.5 + (b.dataset.y - .5) * q) * h, min = hr.left - fr.left + 22, max = hr.right - fr.left - b.offsetWidth + 2; b.style.transform = `translate(${clamp(x, min, max)}px,${y}px)`; });
}
function tick(now) {
  raf = 0; const dt = last ? clamp((now - last) / 1000, 0, .12) : .016; last = now; let busy = false; // 按真实时间走，慢机器也不会拖慢或倒退
  if (p !== to) { const d = to - p, m = speed * dt; p = drag ? p + d * Math.min(1, dt * 18) : Math.abs(d) <= m ? to : p + Math.sign(d) * m; if (Math.abs(to - p) < .0008) p = to; busy = true; if (p !== to || lvl !== 3) bigA = 0; }
  if (p === 3) { const d = cto - ci; ci += d * Math.min(1, dt * 9); if (Math.abs(d) < .02) ci = cto; else busy = true; if (ci !== REST) bigA = 0; } else ci = cto = REST;
  if (p === to && !drag && big[p] && (p < 3 || ci === REST) && bigA < 1) { bigA = Math.min(1, bigA + dt * 4); busy = true; }
  ui(); paint(); if (busy) wake(); else last = 0;
}
const wake = () => { if (!raf && vis) raf = requestAnimationFrame(tick); };
function go(t, s) { to = clamp(t, 0, 3); speed = s || .5; if (calm) p = to; loadLevel(Math.round(to)); wake(); }
function size() { const d = Math.min(devicePixelRatio || 1, 3, 1920 / film.clientWidth), w = Math.round(film.clientWidth * d), h = Math.round(film.clientHeight * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; seen = ''; ui(); paint(); } }
/* 帧图：先稀后密地下载，没到的用最近的一帧顶上 */
const get = src => new Promise(r => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(() => r(i)); i.onerror = () => r(null); i.src = src; });
const order = n => { const o = [], s = new Set(); for (let g = n - 1; g >= 1; g = Math.floor(g / 2)) for (let i = 0; i < n; i += g) if (!s.has(i)) { s.add(i); o.push(i); } for (let i = 0; i < n; i++) if (!s.has(i)) o.push(i); return o; };
const job = {}; function load(k) { return job[k] || (job[k] = (async () => { const q = k === 'c' ? [...order(OPEN + 1), ...order(25).map(i => i + 22).filter(i => i !== REST)] : order(SEG[k]), run = async () => { while (q.length) { const i = q.shift(), m = await get(`f/${k}${String(i).padStart(2, '0')}.webp`); if (m) im[k][i] = m; if (k === 'a' && i === 0) { size(); paint(); cv.classList.add('on'); } else if (!raf) wake(); } }; await Promise.all(Array.from({ length: 6 }, run)); })()); }
const HI = ['h/a00.webp', 'h/a47.webp', 'h/b29.webp', 'h/c34.webp']; function loadLevel(n) { if (n >= 2) load('b'); if (n === 3) load('c'); if (!(n in big) && cv.width > 1120) { big[n] = null; get(HI[n]).then(m => { big[n] = m; wake(); }); } }
function play() { if (played || drag) return; played = true; if (p === 0 && to === 0) go(1, calm ? 9 : .34); }

$('lv').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { played = true; go(+b.dataset.i, Math.max(.5, Math.abs(b.dataset.i - p) * .36)); } });
sl.addEventListener('input', () => { played = true; drag = 'sl'; to = sl.value / 1000; loadLevel(Math.round(to)); if (to > 1) load('b'); if (to > 2) load('c'); wake(); });
const drop = () => { if (drag !== 'sl') return; drag = null; go(Math.round(sl.value / 1000), .9); }; sl.addEventListener('change', drop); sl.addEventListener('pointerup', drop);
sl.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); played = true; go(Math.round(to) + d); } });
/* 在画面上横向拖：前三级是拆开或合上，晶圆级是转动 */
let pd = null;
film.addEventListener('pointerdown', e => { if (e.button) return; pd = { x: e.clientX, p, c: ci, m: 0, pin: !!e.target.closest('.pin') }; });
film.addEventListener('pointermove', e => { if (!pd) return; const dx = e.clientX - pd.x; pd.m = Math.max(pd.m, Math.abs(dx)); if (pd.m < 6) return; if (!film.hasPointerCapture(e.pointerId)) film.setPointerCapture(e.pointerId); played = true; drag = 'cv'; film.classList.add('dg'); if (pd.p === 3) cto = clamp(pd.c + dx / film.clientWidth * 32, 22, 46); else { to = clamp(pd.p + dx / film.clientWidth * 1.9, 0, 3); if (to > 1) load('b'); if (to > 2) load('c'); } wake(); });
const up = () => { if (!pd) return; const m = pd.m, w = pd.p, onPin = pd.pin; pd = null; film.classList.remove('dg'); drag = null; if (m < 6) { if (p === 0 && !onPin) { played = true; go(1); } return; } if (w === 3) { cto = Math.round(cto); wake(); } else go(Math.round(to), .9); };
film.addEventListener('pointerup', up); film.addEventListener('pointercancel', up);
$('pins').addEventListener('click', e => { const b = e.target.closest('.pin'); if (b) openCat(b.dataset.c); });
function drawFilm() {
  $('lv').innerHTML = LV.map((n, i) => `<button type="button" data-i="${i}" style="left:${i / 3 * 100}%" aria-pressed="${i === lvl}">${tx(n)}</button>`).join('');
  $('pins').innerHTML = PIN.flatMap((a, l) => a.map(([c, x, y]) => `<button class="pin" type="button" data-l="${l}" data-c="${c}" data-x="${x}" data-y="${y}">${tx(cat(c).n)}</button>`)).join(''); seen = ''; ui(); hint();
}
[0, 1, 2, 3].forEach(i => { const d = document.createElement('i'); d.style.left = i / 3 * 100 + '%'; $('track').insertBefore(d, sl); });

/* ---------- 语言与启动 ---------- */
$('menul').innerHTML = $('nav').innerHTML; $('menul').addEventListener('click', e => { if (e.target.closest('a')) $('menu').open = false; });
const TT = () => $$('[data-t]');
function lang(n) {
  L = n; document.documentElement.lang = n ? 'en' : 'zh-Hans'; for (const e of TT()) if (e.dataset.t in ZH) e.innerHTML = n ? EN[e.dataset.t] : ZH[e.dataset.t]; for (const a of ARIA) a[0].setAttribute('aria-label', a[1 + n]);
  $('lang').textContent = n ? '中文' : 'EN'; $('lang').lang = n ? 'zh' : 'en'; $('find').placeholder = n ? 'Model, brand or spec' : '型号、品牌或规格'; $('find').setAttribute('aria-label', $('find').placeholder); $('poster').alt = n ? 'A 2U server' : '一台 2U 服务器';
  $('toast').classList.remove('on'); drawFilm(); drawProducts(); drawRows(); drawRack(); drawKind(); drawBrands(); drawCart();
}
$('lang').addEventListener('click', () => lang(1 - L));
const H0 = window.claude && window.claude.hot, FID = F.map(f => 'f-' + f).concat('f-en');
if (H0 && H0.snapshot) H0.snapshot(() => ({ cart, L, sc, cnt, kd, fv: FID.map(i => $(i).value) }));
const start = d => {
  if (d && Array.isArray(d.cart)) { cart = d.cart; sc = d.sc | 0; cnt = d.cnt || cnt; kd = d.kd | 0; FID.forEach((i, k) => { if (d.fv && d.fv[k] != null) $(i).value = d.fv[k]; }); L = d.L ? 1 : 0; }
  lang(L); size(); new ResizeObserver(size).observe(film);
  new IntersectionObserver(e => { vis = e[0].isIntersecting && !document.hidden; if (vis) wake(); }).observe($('hero')); document.addEventListener('visibilitychange', () => { vis = !document.hidden; if (vis) wake(); });
  const all = load('a'); Promise.race([all, new Promise(r => setTimeout(r, 4200))]).then(() => { setTimeout(play, 250); loadLevel(1); }); all.then(() => load('b')).then(() => load('c'));
};
H0 && H0.ready ? H0.ready(start) : start((H0 && H0.data) || {});
}
