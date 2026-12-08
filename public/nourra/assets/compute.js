/* 诺元算汇（算力业务页）交互：顶栏、菜单、进场淡入、地图与目录筛选、按资源询价、表单提交。
   不依赖第三方库。动效只保留淡入，并尊重“减少动态效果”设置。 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I = {};
  try { I = JSON.parse($('#i18n').textContent); } catch (e) { /* 文案缺失时用默认值 */ }

  /* ---------- 顶栏：滚动后加底色，显示阅读进度 ---------- */
  var header = $('[data-header]');
  if (header) {
    var bar = $('.scroll-progress i', header), ticking = false;
    var onScroll = function () {
      ticking = false;
      var y = window.scrollY || 0, max = root.scrollHeight - window.innerHeight;
      header.classList.toggle('is-scrolled', y > 24);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // 当前章节高亮
    var links = $$('.site-nav a'), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var cur = null;
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var id = e.target.id === 'catalogue' ? 'network' : e.target.id;
          if (cur) cur.classList.remove('is-current');
          cur = map[id] || null;
          if (cur) cur.classList.add('is-current');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main > section[id], footer[id]').forEach(function (s) { so.observe(s); });
    }
  }

  /* ---------- 手机菜单 ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? (I.menuClose || 'Close menu') : (I.menuOpen || 'Open menu'));
      menu.hidden = !open;
      root.classList.toggle('menu-open', open);
      if (open) { header.classList.add('is-scrolled'); var f = $('a', menu); if (f) f.focus(); }
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- “为什么是诺元”卡片：光斑跟随指针 ---------- */
  $$('.wc').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- 进场淡入（只用于段落标题和主要区块） ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    var rvs = $$('.sec-head, .world-stats, .net-world, .catalogue, .biz-grid > li, .why > li, .comp-main, .steps5 > li, .stack3, .contact-info, .enquiry');
    rvs.forEach(function (el) { el.classList.add('rv'); });
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = (el.matches('li') ? Math.min(sibs, 5) * 70 : 0) + 'ms';
        el.classList.add('in');
        ro.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- 资源目录筛选 ---------- */
  var cat = $('[data-catalogue]');
  var rows = $$('.res', cat), selects = $$('[data-f]', cat);
  var shown = $('[data-count-shown]', cat), empty = $('[data-empty]', cat), reset = $('[data-reset]', cat);
  var toggle = $('.filter-toggle', cat), filtersBox = $('#filters'), activeBadge = $('[data-active-count]', cat);
  var FOLD = 8, expanded = false, moreWrap = $('[data-more-wrap]', cat);
  if (moreWrap) $('[data-more]', moreWrap).addEventListener('click', function () { expanded = true; apply(); var r = rows[FOLD]; if (r) { var b = $('[data-ask]', r); if (b) b.focus({ preventScroll: true }); } });
  var val = function (k) { var s = selects.filter(function (x) { return x.dataset.f === k; })[0]; return s ? s.value : ''; };
  function apply() {
    var f = { type: val('type'), model: val('model'), region: val('region'), n: +val('n') || 0, rfs: val('rfs'), price: val('price'), status: val('status') };
    var n = 0;
    rows.forEach(function (r) {
      var d = r.dataset, ok = true;
      if (f.type && d.type !== f.type) ok = false;
      if (f.model && d.model !== f.model) ok = false;
      if (f.region && d.region !== f.region) ok = false;
      if (f.n && !(+d.n >= f.n)) ok = false;
      if (f.rfs && d.rfs !== f.rfs) ok = false;
      if (f.price === 'ask') { if (d.price) ok = false; }
      else if (f.price && !(d.price && +d.price <= +f.price)) ok = false;
      if (f.status && d.status !== f.status) ok = false;
      r.hidden = !ok;
      if (ok) n++;
    });
    // 没有筛选时只显示前 8 项，其余点“显示全部”
    var anyF = selects.some(function (s) { return !!s.value; });
    var fold = !anyF && !expanded, k = 0;
    rows.forEach(function (r) { var f2 = fold && !r.hidden && ++k > FOLD; r.classList.toggle('is-folded', f2); });
    if (moreWrap) moreWrap.hidden = !(fold && n > FOLD);
    var active = selects.filter(function (s) { s.classList.toggle('is-set', !!s.value); return !!s.value; }).length;
    if (shown) shown.textContent = n;
    if (empty) empty.hidden = n > 0;
    if (reset) reset.hidden = !active;
    if (activeBadge) { activeBadge.hidden = !active; activeBadge.textContent = active; }
    syncMap(f.region);
  }
  selects.forEach(function (s) { s.addEventListener('change', apply); });
  if (reset) reset.addEventListener('click', function () { selects.forEach(function (s) { s.value = ''; }); apply(); });
  if (toggle && filtersBox) toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    filtersBox.classList.toggle('is-open', open);
  });

  /* ---------- 地图：点区域 → 目录按区域筛选 ---------- */
  var regionSel = selects.filter(function (s) { return s.dataset.f === 'region'; })[0];
  function syncMap(region) {
    $$('[data-netmap] .npin, .net-regions .place').forEach(function (b) {
      var on = b.dataset.region === region;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $$('.net-arc').forEach(function (a) { a.classList.toggle('is-on', a.dataset.region === region); });
  }
  function pickRegion(k) {
    if (!regionSel) return;
    regionSel.value = regionSel.value === k ? '' : k;
    apply();
    if (regionSel.value) {
      var target = $('#catalogue');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }
  $$('[data-netmap] .npin, .net-regions .place').forEach(function (b) {
    b.addEventListener('click', function () { pickRegion(b.dataset.region); });
  });

  /* ---------- 表单 ---------- */
  var form = $('#enquiry');
  var resFld = $('[data-resfld]', form), resInput = form && form.elements.listing;
  function setKind(k) { var r = form && form.querySelector('input[name="kind"][value="' + k + '"]'); if (r) r.checked = true; }
  function setListing(id) {
    if (!resFld) return;
    resInput.value = id || '';
    resFld.hidden = !id;
    $$('.res').forEach(function (r) { r.classList.toggle('is-asked', !!id && $('.res-id .mono', r).textContent === id); });
  }
  if (form) form.elements.message.addEventListener('input', function () { this.dataset.auto = '0'; });
  if (resFld) $('[data-clear-res]', resFld).addEventListener('click', function () { setListing(''); form.elements.message.focus(); });
  function goForm(focusEl) {
    var t = $('#contact');
    if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (focusEl) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, reduce ? 0 : 600);
  }

  // 每项资源的“询价”：自动带上资源编号
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ask]');
    if (!b || !form) return;
    var id = b.dataset.ask;
    setKind('need');
    setListing(id);
    var msg = form.elements.message;
    if (!msg.value.trim() || msg.dataset.auto === '1') {
      msg.value = (I.askMsg || '{id}: ').replace('{id}', id);
      msg.dataset.auto = '1';
    }
    resFld.classList.add('is-flash');
    setTimeout(function () { resFld.classList.remove('is-flash'); }, 1600);
    goForm(form.elements.name.value ? msg : form.elements.name);
  });
  // 其他入口：预选询价类型
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-kind]');
    if (a) setKind(a.dataset.kind);
  });

  // 复制邮箱
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var label = $('.copy-label', b), old = label ? label.textContent : '';
      var done = function () { b.classList.add('is-done'); if (label) label.textContent = I.copied || 'Copied'; setTimeout(function () { b.classList.remove('is-done'); if (label) label.textContent = old; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {}); else done();
    });
  });

  if (form) {
    var msgEl = $('.form-msg', form), submit = $('button[type="submit"]', form), sLabel = $('[data-submit-label]', form);
    var fb = $('.fallback', form);
    var draft = function (d) {
      var L = I.labels || ['Type', 'Name', 'Company', 'Email', 'Region', 'Listing ID'], sep = I.lang === 'zh' ? '：' : ': ';
      var kind = (I.kinds && I.kinds[d.kind]) || d.kind;
      var lines = [L[0] + sep + kind, L[1] + sep + d.name, L[2] + sep + d.company, L[3] + sep + d.email];
      if (d.region) lines.push(L[4] + sep + d.region);
      if (d.listing) lines.push(L[5] + sep + d.listing);
      return { kind: kind, text: lines.join('\n') + (d.message ? '\n\n' + d.message : '') };
    };
    var showFallback = function (d) {
      var m = draft(d);
      $('pre', fb).textContent = m.text;
      var subj = (I.subject || '') + m.kind + (d.listing ? ' · ' + d.listing : '') + ' · ' + d.company;
      $('[data-mailto]', fb).href = 'mailto:Sandy.goh@nourra.ai?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(m.text);
      fb.hidden = false;
    };
    $('[data-copy-draft]', form).addEventListener('click', function (e) {
      var t = $('pre', fb).textContent, btn = e.currentTarget;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { btn.lastChild.textContent = I.copied || 'Copied'; });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = form.elements;
      var d = {
        kind: (form.querySelector('input[name="kind"]:checked') || {}).value || 'need',
        name: el.name.value.trim(), company: el.company.value.trim(), email: el.email.value.trim(),
        region: el.region.value, listing: el.listing.value, message: el.message.value.trim(),
        website: el.website.value, lang: I.lang, page: location.pathname,
      };
      var bad = [];
      if (!d.name) bad.push(el.name);
      if (!d.company) bad.push(el.company);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad.push(el.email);
      if (!el.consent.checked) bad.push(el.consent);
      [el.name, el.company, el.email, el.consent].forEach(function (x) { x.setAttribute('aria-invalid', String(bad.indexOf(x) > -1)); });
      if (bad.length) { msgEl.className = 'form-msg is-err'; msgEl.textContent = I.err || 'Please complete the required fields.'; bad[0].focus(); return; }
      msgEl.className = 'form-msg'; msgEl.textContent = I.sending || 'Sending…';
      submit.disabled = true; fb.hidden = true;
      fetch(form.getAttribute('action'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error('send failed');
          msgEl.className = 'form-msg is-ok'; msgEl.textContent = I.ok || 'Thank you.';
          form.reset(); setListing('');
          if (sLabel) submit.disabled = false;
        })
        .catch(function () {
          msgEl.className = 'form-msg is-err'; msgEl.textContent = I.fail || 'Online submission is unavailable.';
          showFallback(d);
          submit.disabled = false;
        });
    });
  }

  /* ---------- 首屏：全球算力网络（点阵地图 + 枢纽连线上流动的数据包 + 扫描光） ---------- */
  (function heroNet() {
    var canvas = $('.hero-net'), hero = canvas && canvas.closest('.hero');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var nodes = []; try { nodes = JSON.parse(canvas.dataset.nodes); } catch (e) { return; }
    var hub = nodes.filter(function (n) { return n.k === 'sea'; })[0];
    var dots = [], W = 0, H = 0, box = { x: 0, y: 0, s: 1 }, raf = 0, visible = true, last = 0, t0 = performance.now();
    var packets = [], nextSpawn = 0, ripples = [];
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    var SKY = '76,201,255', BASE = '134,169,221';
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

    // 连线：新加坡枢纽 → 各区域，二次贝塞尔，弧顶抬高
    var arcs = nodes.filter(function (n) { return n !== hub; }).map(function (n) {
      var mx = (hub.x + n.x) / 2, my = Math.min(hub.y, n.y) - Math.abs(n.x - hub.x) * 0.24 - 4;
      return { n: n, c: [mx, my] };
    });
    var bez = function (a, i) {
      var u = 1 - i, n = a.n;
      return [u * u * hub.x + 2 * u * i * a.c[0] + i * i * n.x, u * u * hub.y + 2 * u * i * a.c[1] + i * i * n.y];
    };

    // 点阵直接取自 world-dots.svg 的路径：每个点是 “Mx y h1.5v1.5h-1.5z”
    fetch('/nourra/assets/world-dots.svg').then(function (r) { return r.text(); }).then(function (svg) {
      var re = /M([\d.]+) ([\d.]+)h/g, m;
      while ((m = re.exec(svg))) {
        var x = +m[1] + 0.75, y = +m[2] + 0.75;
        // 每个点：坐标、闪烁相位、离最近节点的距离（节点附近更亮）
        var dn = 1e9;
        nodes.forEach(function (n) { dn = Math.min(dn, Math.hypot(n.x - x, n.y - y)); });
        dots.push([x, y, Math.random() * Math.PI * 2, dn]);
      }
      resize();
      hero.classList.add('net-on');
      if (!reduce) start();
    }).catch(function () { /* 取不到点阵时保留静态底图 */ });

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 地图放在右侧；手机上放大、偏移到背景里
      var mapW = W < 720 ? W * 1.75 : Math.min(W * 0.8, 1240);
      box.s = mapW / 360;
      box.x = W < 720 ? W - mapW * 0.86 : W - mapW * 0.97;
      box.y = W < 720 ? H * 0.08 : Math.max(70, H * 0.2);
      if (reduce || !raf) draw(performance.now());
    }
    var P = function (x, y) { return [box.x + x * box.s + ptr.x * 14, box.y + y * box.s + ptr.y * 8]; };

    function spawn(now) {
      var a = arcs[Math.floor(Math.random() * arcs.length)];
      packets.push({ a: a, i: 0, v: 0.28 + Math.random() * 0.22, out: Math.random() < 0.6 });
      nextSpawn = now + 260 + Math.random() * 520;
    }

    function draw(now) {
      var t = (now - t0) / 1000, dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
      ctx.clearRect(0, 0, W, H);
      var mobile = W < 720, fade = mobile ? 0.55 : 1;
      var s = Math.max(1.2, box.s * 1.05);
      // 扫描光：每 7 秒从左到右扫过一次
      var scan = reduce ? -1 : ((t % 7) / 7) * 420 - 30;

      // 1. 点阵
      ctx.fillStyle = 'rgb(' + BASE + ')';
      var hotDots = [];
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], p = P(d[0], d[1]);
        if (p[0] < -4 || p[0] > W + 4 || p[1] > H + 4) continue;
        var tw = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.3 + d[2]);
        var near = clamp(1 - d[3] / 26, 0, 1);
        var sc = scan < 0 ? 0 : clamp(1 - Math.abs(d[0] - scan) / 14, 0, 1);
        var edge = clamp((p[0] - W * 0.28) / (W * 0.25), 0.25, 1);   // 靠近左侧文字的点更暗
        var a = (0.16 + tw * 0.12 + near * 0.32) * edge * fade;
        if (sc > 0.05 || near > 0.55) { hotDots.push(p[0], p[1], clamp(a + sc * 0.55 + near * 0.15, 0, 0.95)); continue; }
        ctx.globalAlpha = a;
        ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
      }
      ctx.fillStyle = 'rgb(' + SKY + ')';
      for (var h = 0; h < hotDots.length; h += 3) { ctx.globalAlpha = hotDots[h + 2]; ctx.fillRect(hotDots[h] - s / 2, hotDots[h + 1] - s / 2, s, s); }

      // 扫描光：一团竖向的椭圆柔光，跟着扫描位置移动
      if (scan > 0 && scan < 360) {
        var sx = P(scan, 0)[0], top = P(0, 0)[1], bot = P(0, 128)[1], mid = (top + bot) / 2, hh = (bot - top) / 2;
        ctx.save(); ctx.translate(sx, mid); ctx.scale(0.16, 1);
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, hh);
        g.addColorStop(0, 'rgba(' + SKY + ',' + (0.09 * fade) + ')'); g.addColorStop(1, 'rgba(' + SKY + ',0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, hh, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 2. 连线（底线）
      ctx.lineWidth = 1; ctx.setLineDash([3, 5]);
      arcs.forEach(function (a) {
        var p0 = P(hub.x, hub.y), pc = P(a.c[0], a.c[1]), p1 = P(a.n.x, a.n.y);
        ctx.globalAlpha = 0.32 * fade; ctx.strokeStyle = 'rgb(' + SKY + ')';
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(pc[0], pc[1], p1[0], p1[1]); ctx.stroke();
      });
      ctx.setLineDash([]);

      // 3. 数据包：带拖尾的光点沿连线来回
      if (!reduce) {
        if (now > nextSpawn && packets.length < 9) spawn(now);
        for (var k = packets.length - 1; k >= 0; k--) {
          var pk = packets[k];
          pk.i += pk.v * dt;
          if (pk.i >= 1) { ripples.push({ n: pk.out ? pk.a.n : hub, r: 0 }); packets.splice(k, 1); continue; }
          var TAIL = 10;
          for (var j = 0; j < TAIL; j++) {
            var ii = clamp(pk.i - j * 0.012, 0, 1), pos = bez(pk.a, pk.out ? ii : 1 - ii), pp = P(pos[0], pos[1]);
            ctx.globalAlpha = (1 - j / TAIL) * 0.9 * fade;
            ctx.fillStyle = j === 0 ? '#fff' : 'rgb(' + SKY + ')';
            var r0 = j === 0 ? 2.2 : 1.6 * (1 - j / TAIL) + 0.4;
            ctx.beginPath(); ctx.arc(pp[0], pp[1], r0, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // 4. 节点：光晕 + 呼吸环 + 到达涟漪
      nodes.forEach(function (n, idx) {
        var p = P(n.x, n.y), isHub = n === hub;
        var nf = fade * (mobile ? 1 : clamp((p[0] - W * 0.3) / (W * 0.25), 0.4, 1));
        var gl = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], isHub ? 46 : 30);
        gl.addColorStop(0, 'rgba(' + SKY + ',' + (isHub ? 0.32 : 0.2) * nf + ')'); gl.addColorStop(1, 'rgba(' + SKY + ',0)');
        ctx.globalAlpha = 1; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p[0], p[1], isHub ? 46 : 30, 0, Math.PI * 2); ctx.fill();
        if (!reduce) {
          var ph = ((t + idx * 0.7) % 2.8) / 2.8;
          ctx.globalAlpha = (1 - ph) * 0.6 * nf; ctx.strokeStyle = 'rgb(' + SKY + ')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p[0], p[1], 4 + ph * (isHub ? 26 : 16), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = nf; ctx.fillStyle = isHub ? '#fff' : 'rgb(' + SKY + ')';
        var sz = isHub ? 7 : 5;
        ctx.fillRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz);
        if (isHub) { ctx.strokeStyle = 'rgb(43,108,255)'; ctx.lineWidth = 2; ctx.strokeRect(p[0] - sz / 2 - 2, p[1] - sz / 2 - 2, sz + 4, sz + 4); }
        // 标签
        if (!mobile) {
          ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
          var label = n.label + (isHub ? '' : '  ' + n.n), tw2 = ctx.measureText(label).width;
          var lx = p[0] + 12, ly = p[1] - 12;
          ctx.globalAlpha = 0.85 * nf; ctx.fillStyle = 'rgba(5,13,28,.78)';
          ctx.fillRect(lx - 6, ly - 12, tw2 + 12, 18);
          ctx.globalAlpha = 0.9 * nf; ctx.strokeStyle = 'rgba(140,170,214,.3)'; ctx.lineWidth = 1; ctx.strokeRect(lx - 5.5, ly - 11.5, tw2 + 11, 17);
          ctx.globalAlpha = nf; ctx.fillStyle = isHub ? '#fff' : 'rgba(242,245,250,.92)';
          ctx.fillText(label, lx, ly + 1);
        }
      });
      for (var q = ripples.length - 1; q >= 0; q--) {
        var rp = ripples[q], pr = P(rp.n.x, rp.n.y);
        rp.r += dt * 40;
        if (rp.r > 22) { ripples.splice(q, 1); continue; }
        ctx.globalAlpha = (1 - rp.r / 22) * 0.9 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(pr[0], pr[1], rp.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function loop(now) { raf = 0; draw(now); if (visible && !doc.hidden) raf = requestAnimationFrame(loop); }
    function start() { if (!raf && !reduce && visible && !doc.hidden && dots.length) { last = 0; raf = requestAnimationFrame(loop); } }
    window.addEventListener('resize', function () { if (dots.length) resize(); });
    doc.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }).observe(hero);
    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        ptr.tx = (e.clientX - r.left) / r.width - 0.5; ptr.ty = (e.clientY - r.top) / r.height - 0.5;
      });
      hero.addEventListener('pointerleave', function () { ptr.tx = 0; ptr.ty = 0; });
    }
  })();

  /* ---------- 首屏数字滚动 ---------- */
  $$('.hero [data-count]').forEach(function (el, idx) {
    var to = +el.dataset.count, dec = +el.dataset.dec || 0;
    var show = function (v) { el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US'); };
    if (reduce || !isFinite(to)) return show(to);
    var dur = 1600, start = performance.now() + 900 + idx * 110;
    show(0);
    (function step(now) {
      var k = Math.min(1, Math.max(0, (now - start) / dur));
      show(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  });

  /* ---------- 首屏资源滚动条：逐条“打字”显示真实资源 ---------- */
  (function ticker() {
    var tk = $('[data-ticker]'); if (!tk || reduce) return;
    var items = []; try { items = JSON.parse(tk.dataset.ticker); } catch (e) { return; }
    var out = $('.tk-text', tk), i = 0;
    function type(str, k) {
      out.textContent = str.slice(0, k);
      if (k < str.length) setTimeout(function () { type(str, k + 1); }, 18 + Math.random() * 22);
      else setTimeout(next, 2600);
    }
    function next() { i = (i + 1) % items.length; type(items[i], 0); }
    setTimeout(function () { type(items[0], 0); }, 1400);
  })();

  apply();
})();
