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

  apply();
})();
