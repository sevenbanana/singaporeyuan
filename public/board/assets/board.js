/* ============================================================
   客户展示台 · 公共脚本
   顶栏 / 工具箱 / 留资二维码 / 隐藏数字 / 演示稿（网页模式 + PPT 讲解模式）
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
      { id: 'pwvfee', name: 'PWV 费用对比', sub: '不同收费方式，长期下来差多少', url: '/proposals/pwv-charge-calculator.html', gate: { key: 'sy_pwv_charge_auth', hash: QUOTE_GATE.hash } }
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
    var bar = el('<header class="topbar topbar--dark">' +
      '<a class="topbar__home" href="/board/index.html" aria-label="回到首页">' + SVG.house +
      '<span class="topbar__brand">小圆姐 · 展示台<small>HOUSE OF PROTECTION</small></span></a>' +
      (cfg.title ? '<span class="topbar__crumb">/ <b>' + cfg.title + '</b> <span data-crumb></span></span>' : '') +
      '<span class="topbar__sp"></span>' +
      ($('.deck') ? '<button class="tbtn" data-act="toc" aria-label="目录">' + SVG.list + '<span>目录</span></button>' : '') +
      '<button class="tbtn" data-act="tools" aria-label="工具箱">' + SVG.tools + '<span>工具箱</span></button>' +
      (cfg.home ? '' : '<button class="tbtn" data-act="hide" aria-pressed="false" aria-label="隐藏数字">' + SVG.eye + '<span>隐藏数字</span></button>') +
      (cfg.leadItems ? '<button class="tbtn tbtn--gold" data-act="lead" aria-label="留资">' + SVG.qr + '<span>留资</span></button>' : '') +
      (cfg.home ? '<form method="post" action="/api/board/logout" class="topbar__out"><button type="submit" class="tbtn tbtn--ghost">退出</button></form>' : '') +
      '</header>');
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.getAttribute('data-act');
      if (a === 'tools') openLayer(toolsDrawer());
      if (a === 'toc' && Board.openToc) Board.openToc();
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

  /* ---------- 演示稿：网页模式（默认竖向滚动） / PPT 讲解模式（整屏左右翻页） ---------- */
  var MODE_KEY = 'board_mode';
  function initDeck() {
    var deck = $('.deck'); if (!deck) return;
    var html = document.documentElement;
    var track = $('.track', deck), slides = $$('.slide', track), n = slides.length, cur = 0, ppt = false;
    var seen = {};

    // 封面和章节开篇用深海军蓝（和首页「保障之家」同一套视觉），内容页保持暖白纸色
    slides.forEach(function (s, i) {
      if (i === 0 || s.classList.contains('chapter')) { s.classList.add('slide--dark'); s.setAttribute('data-bg', i === 0 ? '#0B1A30' : '#10223D'); }
    });
    // 每页自己的底色：网页模式里一段一段地铺开，PPT 模式里换整屏底色
    slides.forEach(function (s) { var bg = s.getAttribute('data-bg'); if (bg) s.style.backgroundColor = bg; });

    // PPT 底部导航：目录 / 上一页 / 每页一格 / 页码 / 下一页 / 全屏 / 回网页模式
    var bar = el('<nav class="deckbar" aria-label="翻页"><button class="navbtn" data-toc aria-label="目录">' + SVG.list + '</button>' +
      '<button class="navbtn" data-prev aria-label="上一页">' + SVG.prev + '</button><div class="dots"></div>' +
      '<span class="pager"></span><button class="navbtn navbtn--next" data-next aria-label="下一页">' + SVG.next + '</button>' +
      '<button class="pillbtn" data-fs>全屏</button><button class="pillbtn" data-web>网页模式</button></nav>');
    document.body.appendChild(bar);
    var dots = $('.dots', bar);
    slides.forEach(function (s, i) {
      var d = document.createElement('button');
      d.setAttribute('aria-label', '第 ' + (i + 1) + ' 页 ' + (s.getAttribute('data-title') || ''));
      if (s.hasAttribute('data-ch')) d.className = 'ch';
      d.addEventListener('click', function () { go(i); });
      dots.appendChild(d);
    });

    // 网页模式：右侧章节点 + 右下角切换按钮
    var chIdx = []; slides.forEach(function (s, i) { if (s.hasAttribute('data-ch')) chIdx.push(i); });
    var side = el('<nav class="sidedots" aria-label="章节"></nav>');
    chIdx.forEach(function (i) {
      var d = el('<button aria-label="' + slides[i].getAttribute('data-ch') + '"><span>' + slides[i].getAttribute('data-ch') + '</span></button>');
      d.addEventListener('click', function () { go(i); });
      side.appendChild(d);
    });
    document.body.appendChild(side);
    var modeBtn = el('<button class="modebtn" aria-label="切换到 PPT 讲解模式"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span>PPT 讲解模式</span><kbd>P</kbd></button>');
    document.body.appendChild(modeBtn);

    // 目录抽屉（两种模式都能用）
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
    function openToc() {
      $$('[data-go]', tocEl).forEach(function (b) { b.classList.toggle('cur', +b.getAttribute('data-go') === cur); });
      openLayer(tocEl);
    }
    Board.openToc = openToc;

    bar.addEventListener('click', function (e) {
      if (e.target.closest('[data-prev]')) go(cur - 1);
      if (e.target.closest('[data-next]')) go(cur + 1);
      if (e.target.closest('[data-toc]')) openToc();
      if (e.target.closest('[data-fs]')) fullscreen();
      if (e.target.closest('[data-web]')) setMode(false);
    });
    modeBtn.addEventListener('click', function () { setMode(true); });

    function chapterOf(i) { for (var k = i; k >= 0; k--) if (slides[k].hasAttribute('data-ch')) return slides[k].getAttribute('data-ch'); return ''; }

    // 当前页变了：更新页码、面包屑、章节点、地址栏，并通知页面
    function mark(i) {
      var changed = i !== cur || !seen[i];
      cur = i; seen[i] = 1;
      $$('button', dots).forEach(function (d, k) { d.classList.toggle('on', k === i); d.classList.toggle('seen', !!seen[k] && k !== i); });
      $('.pager', bar).textContent = (i + 1) + ' / ' + n;
      $('[data-prev]', bar).disabled = i === 0; $('[data-next]', bar).disabled = i === n - 1;
      var ci = 0; chIdx.forEach(function (c, k) { if (c <= i) ci = k; });
      $$('button', side).forEach(function (d, k) { d.classList.toggle('on', k === ci); });
      var crumb = $('[data-crumb]'); if (crumb) crumb.textContent = chapterOf(i) ? '· ' + chapterOf(i) : '';
      try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
      if (changed) document.dispatchEvent(new CustomEvent('slide', { detail: { index: i, slide: slides[i] } }));
    }
    function reveal(s) { if (!s.classList.contains('is-on')) { s.classList.add('is-on'); countUp(s); } }

    function go(i, instant) {
      i = Math.max(0, Math.min(n - 1, i));
      if (ppt) {
        if (instant) { track.style.transition = 'none'; requestAnimationFrame(function () { requestAnimationFrame(function () { track.style.transition = ''; }); }); }
        track.style.transform = 'translateX(' + (-100 * i) + '%)';
        slides.forEach(function (s, k) {
          var on = k === i;
          if (on) { if (!s.classList.contains('is-on') || i !== cur) { s.classList.remove('is-on'); void s.offsetWidth; s.classList.add('is-on'); countUp(s); } }
          else s.classList.remove('is-on');
          s.setAttribute('aria-hidden', on ? 'false' : 'true');
          if (on) s.removeAttribute('inert'); else s.setAttribute('inert', '');
        });
        var bg = slides[i].getAttribute('data-bg'); document.body.style.backgroundColor = bg || '';
        document.body.classList.toggle('on-dark', slides[i].classList.contains('slide--dark'));
        mark(i);
      } else {
        var top = slides[i].getBoundingClientRect().top + window.pageYOffset - (i === 0 ? 0 : $('.topbar').offsetHeight);
        window.scrollTo({ top: Math.max(0, top), behavior: instant ? 'auto' : 'smooth' });
        reveal(slides[i]); mark(i);
      }
    }

    function setMode(on, keepAt) {
      var at = keepAt != null ? keepAt : cur;
      ppt = !!on;
      html.classList.toggle('ppt', ppt);
      try { sessionStorage.setItem(MODE_KEY, ppt ? 'ppt' : 'web'); } catch (e) {}
      if (ppt) {
        go(at, true);
      } else {
        track.style.transform = ''; document.body.style.backgroundColor = ''; document.body.classList.remove('on-dark');
        slides.forEach(function (s) { s.removeAttribute('inert'); s.removeAttribute('aria-hidden'); });
        if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) {} }
        requestAnimationFrame(function () { go(at, true); });
      }
    }
    function fullscreen() {
      try {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        var p = html.requestFullscreen ? html.requestFullscreen() : (html.webkitRequestFullscreen && html.webkitRequestFullscreen());
        if (p && p.catch) p.catch(function () { toast('这台设备不支持网页全屏；装到主屏幕后打开就是全屏'); });
        if (!html.requestFullscreen && !html.webkitRequestFullscreen) toast('这台设备不支持网页全屏；装到主屏幕后打开就是全屏');
      } catch (e) {}
    }

    // 网页模式：滚到哪一页，就把那一页标成当前页、播入场动画
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (ppt) return;
        es.forEach(function (en) { if (en.isIntersecting) reveal(en.target); });
      }, { rootMargin: '0px 0px -18% 0px', threshold: 0.12 });
      slides.forEach(function (s) { io.observe(s); });
    } else slides.forEach(reveal);
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ppt || ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var mid = window.innerHeight * 0.42, at = 0;
        for (var k = 0; k < n; k++) { if (slides[k].getBoundingClientRect().top <= mid) at = k; else break; }
        if (at !== cur) mark(at);
      });
    }, { passive: true });

    // 键盘：P 切换模式；PPT 模式下 左右键 / 空格 / PageUp PageDown（蓝牙键盘或翻页笔）翻页
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if ($('.drawer.on,.modal.on,.viewer.on')) return;
      if (e.key === 'p' || e.key === 'P') { setMode(!ppt); return; }
      if (!ppt) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); if (!e.repeat) go(cur + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); if (!e.repeat) go(cur - 1); }
      if (e.key === 'Home') { e.preventDefault(); go(0); }
      if (e.key === 'End') { e.preventDefault(); go(n - 1); }
      if (e.key === 'f' || e.key === 'F') fullscreen();
    });

    // PPT 模式左右滑动翻页：从按钮、滑块、表格等可操作区域开始的手势不翻页
    var sx = 0, sy = 0, st = 0, tracking = false;
    deck.addEventListener('touchstart', function (e) {
      if (!ppt || e.touches.length !== 1) { tracking = false; return; }
      if (e.target.closest('input,button,select,textarea,a,[data-noswipe]')) { tracking = false; return; }
      tracking = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 800) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    Board.go = go; Board.setMode = setMode;
    var start = parseInt((location.hash || '').slice(1), 10);
    start = isFinite(start) && start > 0 ? start - 1 : 0;
    var saved = null; try { saved = sessionStorage.getItem(MODE_KEY); } catch (e) {}
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (saved === 'ppt') setMode(true, start);
    else { mark(start); reveal(slides[start]); if (start > 0) requestAnimationFrame(function () { go(start, true); }); }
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
    toast: toast, openTool: openTool, openLead: openLead, fmt: fmt, findTool: findTool, go: function () {}, setMode: function () {}, openToc: null
  };
})();
