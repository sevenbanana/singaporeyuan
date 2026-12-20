/* ============================================================
   客户展示台 · 公共脚本
   顶栏 / 工具箱 / 留资二维码 / 隐藏数字 / 横向翻页演示稿
   页面里调用：Board.init({ title, topic, leadItems })
   ============================================================ */
(function () {
  'use strict';

  var SVG = {
    house: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15 16 5l12 10"/><path d="M7 13v13h18V13"/><path d="M13 26v-7h6v7"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-4M14 18v3"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
  };

  // 工具箱：现有的报价 / 测算页面，统一在这里打开（单一来源，不复制页面）
  // 这些页面自带一层旧的访问门，展示台已经登录过，所以打开前替它们写好会话标记
  var QUOTE_GATE = { key: 'sy_quote_auth', hash: 'f7d2e8a1491eac9fed03cf9d4f4bfd8af832955adf47ce5d1dabcd31c0a9d6e8' };
  var TOOLS = [
    { grp: '住院 · 意外', items: [
      { id: 'family', name: '家庭保障计算器', sub: '住院险 + 意外险 · 全家一页算完、分档对比', url: '/proposals/family-calculator.html', gate: QUOTE_GATE },
      { id: 'quote', name: '四步报价向导', sub: '住院险 + 意外险 · 一步步填', url: '/proposals/quote.html', gate: QUOTE_GATE },
      { id: 'global', name: '新加坡计划 vs 全球医疗险', sub: '常回国看病 / 外籍家庭', url: '/proposals/quote-global.html', gate: QUOTE_GATE },
      { id: 'hsg61', name: '61–100 岁住院险保费', sub: '保费随年龄怎么涨', url: '/proposals/hsg-max-61-100.html' }
    ]},
    { grp: '储蓄 · 投资', items: [
      { id: 'pwv', name: 'PWV 方案生成器', sub: '分红 / 增值演示 · 0% / 4% / 8%', url: '/proposals/pwv-plan-builder.html', gate: { key: 'sy_pwv_plan_auth', hash: QUOTE_GATE.hash } },
      { id: 'pwvfee', name: 'PWV 费用对比', sub: '扣在前面几年，还是扣一辈子', url: '/proposals/pwv-charge-calculator.html', gate: { key: 'sy_pwv_charge_auth', hash: QUOTE_GATE.hash } }
    ]},
    { grp: '企业', items: [
      { id: 'gb', name: '团险预算快速测算', sub: '5 人起 · 员工医疗福利', url: '/proposals/flexi-vital-quote.html' }
    ]}
  ];

  var cfg = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  /* ---------- 提示条 ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = el('<div class="toast" role="status"></div>'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  /* ---------- 抽屉 / 弹层 ---------- */
  var scrim;
  function openLayer(node) {
    if (!scrim) {
      scrim = el('<div class="scrim"></div>'); document.body.appendChild(scrim);
      scrim.addEventListener('click', closeLayers);
    }
    closeLayers(); scrim.classList.add('on'); node.classList.add('on');
  }
  function closeLayers() {
    if (scrim) scrim.classList.remove('on');
    $$('.drawer.on,.modal.on').forEach(function (n) { n.classList.remove('on'); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeLayers(); closeViewer(); } });

  /* ---------- 顶栏 ---------- */
  function buildTopbar() {
    var bar = el('<header class="topbar">' +
      '<a class="topbar__home" href="/board/index.html" aria-label="回到首页">' + SVG.house +
      '<span class="topbar__brand">小圆姐 · 展示台<small>HOUSE OF PROTECTION</small></span></a>' +
      (cfg.title ? '<span class="topbar__crumb">/ <b>' + cfg.title + '</b> <span data-crumb></span></span>' : '') +
      '<span class="topbar__sp"></span>' +
      '<button class="tbtn" data-act="tools" aria-label="工具箱">' + SVG.tools + '<span>工具箱</span></button>' +
      '<button class="tbtn" data-act="hide" aria-pressed="false" aria-label="隐藏数字">' + SVG.eye + '<span>隐藏数字</span></button>' +
      (cfg.leadItems ? '<button class="tbtn tbtn--gold" data-act="lead" aria-label="留资">' + SVG.qr + '<span>留资</span></button>' : '') +
      '</header>');
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.getAttribute('data-act');
      if (a === 'tools') openLayer(toolsDrawer());
      if (a === 'hide') setHide(!document.body.classList.contains('hide-num'));
      if (a === 'lead') openLead();
    });
    try { if (sessionStorage.getItem('board_hide') === '1') setHide(true); } catch (e) {}
  }
  function setHide(on) {
    document.body.classList.toggle('hide-num', on);
    var b = $('[data-act="hide"]');
    if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.innerHTML = (on ? SVG.eyeoff : SVG.eye) + '<span>' + (on ? '显示数字' : '隐藏数字') + '</span>'; }
    try { sessionStorage.setItem('board_hide', on ? '1' : '0'); } catch (e) {}
  }

  /* ---------- 工具箱 ---------- */
  var toolsEl;
  function toolsDrawer() {
    if (toolsEl) return toolsEl;
    var html = '<aside class="drawer" aria-label="工具箱"><h2>工具箱 <button class="xbtn" aria-label="关闭">×</button></h2><div class="drawer__list">';
    TOOLS.forEach(function (g) {
      html += '<div class="grp">' + g.grp + '</div>';
      g.items.forEach(function (t) { html += '<button class="item" data-tool="' + t.id + '"><b>' + t.name + '</b><small>' + t.sub + '</small></button>'; });
    });
    html += '</div></aside>';
    toolsEl = el(html); document.body.appendChild(toolsEl);
    toolsEl.addEventListener('click', function (e) {
      if (e.target.closest('.xbtn')) return closeLayers();
      var b = e.target.closest('[data-tool]'); if (b) { closeLayers(); openTool(b.getAttribute('data-tool')); }
    });
    return toolsEl;
  }
  function findTool(id) {
    for (var i = 0; i < TOOLS.length; i++) for (var j = 0; j < TOOLS[i].items.length; j++) if (TOOLS[i].items[j].id === id) return TOOLS[i].items[j];
    return null;
  }
  var viewerEl;
  function openTool(id) {
    var t = findTool(id); if (!t) return;
    if (t.gate) { try { sessionStorage.setItem(t.gate.key, t.gate.hash); } catch (e) {} }
    if (!viewerEl) {
      viewerEl = el('<div class="viewer" role="dialog" aria-modal="true"><div class="viewer__bar"><button class="tbtn" data-close>' + SVG.prev + '<span>返回</span></button><b></b></div><iframe title="工具"></iframe></div>');
      document.body.appendChild(viewerEl);
      viewerEl.querySelector('[data-close]').addEventListener('click', closeViewer);
    }
    viewerEl.querySelector('b').textContent = t.name;
    viewerEl.querySelector('iframe').src = t.url;
    viewerEl.classList.add('on');
  }
  function closeViewer() { if (viewerEl && viewerEl.classList.contains('on')) { viewerEl.classList.remove('on'); viewerEl.querySelector('iframe').src = 'about:blank'; } }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open-tool]'); if (b) { e.preventDefault(); openTool(b.getAttribute('data-open-tool')); }
    var l = e.target.closest('[data-open-lead]'); if (l) { e.preventDefault(); openLead(); }
  });

  /* ---------- 留资二维码 ---------- */
  var leadEl;
  function leadUrl() {
    var picked = $$('.lead__items input:checked', leadEl).map(function (i) { return i.value; });
    return location.origin + '/board/lead.html?t=' + encodeURIComponent(cfg.topic || 'general') + '&i=' + encodeURIComponent(picked.join('|'));
  }
  function drawQr() {
    var box = $('.lead__qr [data-qr]', leadEl);
    if (typeof qrcode !== 'function') { box.textContent = '二维码组件没加载出来，请刷新'; return; }
    var q = qrcode(0, 'M'); q.addData(leadUrl()); q.make();
    box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  }
  function openLead() {
    if (!cfg.leadItems) return;
    if (!leadEl) {
      var items = cfg.leadItems.map(function (it, i) {
        return '<label><input type="checkbox" value="' + it + '"' + (i < 2 ? ' checked' : '') + '><span>' + it + '</span></label>';
      }).join('');
      leadEl = el('<div class="modal card" role="dialog" aria-modal="true" aria-label="留资">' +
        '<div class="kv" style="margin-bottom:12px"><h3 style="font-size:24px">想要哪些资料？会后发给你</h3><button class="xbtn" style="color:var(--card-ink);border-color:rgba(15,42,68,.25)" aria-label="关闭">×</button></div>' +
        '<div class="lead"><div class="lead__items">' + items +
        '<p style="font-size:13px;margin-top:6px">勾选后，请用手机扫右边的二维码，留下称呼和联系方式。资料整理好后，小圆姐会单独发给你。</p></div>' +
        '<div class="lead__qr"><div data-qr></div><p>手机相机扫一扫</p></div></div></div>');
      document.body.appendChild(leadEl);
      leadEl.addEventListener('change', drawQr);
      leadEl.querySelector('.xbtn').addEventListener('click', closeLayers);
    }
    drawQr(); openLayer(leadEl);
  }

  /* ---------- 横向翻页演示稿 ---------- */
  function initDeck() {
    var deck = $('.deck'); if (!deck) return;
    var track = $('.track', deck), slides = $$('.slide', track), n = slides.length, cur = 0;
    var seen = {};

    // 底部导航：每页一格，章节开篇页加深
    var bar = el('<nav class="deckbar" aria-label="翻页"><button class="navbtn" data-toc aria-label="目录">' + SVG.list + '</button>' +
      '<button class="navbtn" data-prev aria-label="上一页">' + SVG.prev + '</button><div class="dots"></div>' +
      '<span class="pager"></span><button class="navbtn" data-next aria-label="下一页">' + SVG.next + '</button></nav>');
    document.body.appendChild(bar);
    var dots = $('.dots', bar);
    slides.forEach(function (s, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', '第 ' + (i + 1) + ' 页 ' + (s.getAttribute('data-title') || ''));
      if (s.hasAttribute('data-ch')) d.className = 'ch';
      d.addEventListener('click', function () { go(i); });
      dots.appendChild(d);
    });

    // 目录抽屉
    var toc = '<aside class="drawer" aria-label="目录"><h2>目录 <button class="xbtn" aria-label="关闭">×</button></h2><div class="drawer__list">';
    slides.forEach(function (s, i) {
      if (s.hasAttribute('data-ch')) toc += '<div class="grp">' + s.getAttribute('data-ch') + '</div>';
      toc += '<button class="item" data-go="' + i + '">' + (i + 1) + '　' + (s.getAttribute('data-title') || '') + '</button>';
    });
    toc += '</div></aside>';
    var tocEl = el(toc); document.body.appendChild(tocEl);
    tocEl.addEventListener('click', function (e) {
      if (e.target.closest('.xbtn')) return closeLayers();
      var b = e.target.closest('[data-go]'); if (b) { closeLayers(); go(+b.getAttribute('data-go')); }
    });

    bar.addEventListener('click', function (e) {
      if (e.target.closest('[data-prev]')) go(cur - 1);
      if (e.target.closest('[data-next]')) go(cur + 1);
      if (e.target.closest('[data-toc]')) {
        $$('[data-go]', tocEl).forEach(function (b) { b.classList.toggle('cur', +b.getAttribute('data-go') === cur); });
        openLayer(tocEl);
      }
    });

    function chapterOf(i) { for (var k = i; k >= 0; k--) if (slides[k].hasAttribute('data-ch')) return slides[k].getAttribute('data-ch'); return ''; }

    function go(i, instant) {
      i = Math.max(0, Math.min(n - 1, i));
      cur = i; seen[i] = 1;
      if (instant) { track.style.transition = 'none'; requestAnimationFrame(function () { track.style.transition = ''; }); }
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); if (k !== i) s.setAttribute('inert', ''); else s.removeAttribute('inert'); });
      $$('button', dots).forEach(function (d, k) { d.classList.toggle('on', k === i); d.classList.toggle('seen', !!seen[k] && k !== i); });
      $('.pager', bar).textContent = (i + 1) + ' / ' + n;
      $('[data-prev]', bar).disabled = i === 0; $('[data-next]', bar).disabled = i === n - 1;
      var bg = slides[i].getAttribute('data-bg'); document.body.style.backgroundColor = bg || '';
      var crumb = $('[data-crumb]'); if (crumb) crumb.textContent = chapterOf(i) ? '· ' + chapterOf(i) : '';
      countUp(slides[i]);
      try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
      document.dispatchEvent(new CustomEvent('slide', { detail: { index: i, slide: slides[i] } }));
    }

    // 键盘：左右键 / 空格 / PageUp PageDown（接蓝牙键盘或翻页笔）
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if ($('.drawer.on,.modal.on,.viewer.on')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
    });

    // 左右滑动翻页：从按钮、滑块、表格等可操作区域开始的手势不翻页
    var sx = 0, sy = 0, st = 0, tracking = false;
    deck.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      if (e.target.closest('input,button,select,textarea,a,[data-noswipe]')) { tracking = false; return; }
      tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 800) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    var start = parseInt((location.hash || '').slice(1), 10);
    go(isFinite(start) && start > 0 ? start - 1 : 0, true);
    Board.go = go;
  }

  /* ---------- 数字滚动 ---------- */
  function fmt(v, dec) { return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function countUp(slide) {
    $$('[data-count]', slide).forEach(function (n) {
      var to = parseFloat(n.getAttribute('data-count')), dec = +(n.getAttribute('data-dec') || 0), t0 = null;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { n.textContent = fmt(to, dec); return; }
      function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1100); n.textContent = fmt(to * (1 - Math.pow(1 - p, 3)), dec); if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }

  /* ---------- 可点开的卡片 / 分段按钮 ---------- */
  document.addEventListener('click', function (e) {
    var f = e.target.closest('.flip');
    if (f) f.setAttribute('aria-expanded', f.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
    var sb = e.target.closest('.seg button');
    if (sb) {
      $$('button', sb.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', b === sb ? 'true' : 'false'); });
      sb.parentNode.dispatchEvent(new CustomEvent('seg', { detail: sb.getAttribute('data-v'), bubbles: true }));
    }
  });

  var Board = window.Board = {
    init: function (c) { cfg = c || {}; buildTopbar(); initDeck(); },
    toast: toast, openTool: openTool, openLead: openLead, fmt: fmt, go: function () {}
  };
})();
