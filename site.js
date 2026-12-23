(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // ---- i'tibâr: isnad ağı ----
  function drawNetwork(svg) {
    var cx = 600, cy = 380, R = [0, 105, 185, 265, 345];
    var motion = !reduce;
    function pt(r, a) {
      var t = a * Math.PI / 180;
      return { x: Math.round((cx + r * Math.cos(t)) * 10) / 10, y: Math.round((cy + r * Math.sin(t)) * 10) / 10 };
    }
    var kinds = {
      asil: { stroke: '#C9B27A', width: 2.4, opacity: 1, p: '#E3CF98', rank: 3 },
      mut:  { stroke: '#7FB8A4', width: 1.7, opacity: 0.95, p: '#A9D6C5', rank: 2 },
      sah:  { stroke: '#E9E2CF', width: 1.4, opacity: 0.7, p: '#F4EFE2', rank: 1 }
    };
    var defs = [
      { k: 'asil', a: [196, 204, 210, 214], d: 0.4 },
      { k: 'mut',  a: [228, 222, 210, 214], d: 1.6 },
      { k: 'mut',  a: [168, 178, 190, 214], d: 2.0 },
      { k: 'mut',  a: [252, 242, 232, 214], d: 2.4 },
      { k: 'sah',  a: [302, 296, 290, 286], d: 3.0 },
      { k: 'mut',  a: [326, 312, 290, 286], d: 3.4 },
      { k: 'sah',  a: [18, 28, 36, 42],     d: 3.7 },
      { k: 'sah',  a: [112, 106, 100, 96],  d: 4.0 },
      { k: 'mut',  a: [134, 120, 100, 96],  d: 4.3 }
    ];

    var d0 = el('defs', {}, svg);
    var pat = el('pattern', { id: 'itb-grid', width: 28, height: 28, patternUnits: 'userSpaceOnUse' }, d0);
    el('circle', { cx: 2, cy: 2, r: 1, fill: '#2E5249' }, pat);
    var fg = el('radialGradient', { id: 'itb-fadeout', cx: cx, cy: cy, r: 560, gradientUnits: 'userSpaceOnUse' }, d0);
    el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 1 }, fg);
    el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, fg);
    var mask = el('mask', { id: 'itb-mask' }, d0);
    el('rect', { width: 1200, height: 760, fill: 'url(#itb-fadeout)' }, mask);
    var core = el('radialGradient', { id: 'itb-core', cx: cx, cy: cy, r: 90, gradientUnits: 'userSpaceOnUse' }, d0);
    el('stop', { offset: 0, 'stop-color': '#C9B27A', 'stop-opacity': 0.55 }, core);
    el('stop', { offset: 1, 'stop-color': '#C9B27A', 'stop-opacity': 0 }, core);

    el('rect', { width: 1200, height: 760, fill: 'url(#itb-grid)', mask: 'url(#itb-mask)' }, svg);

    var counts = [0, 16, 28, 40, 54];
    for (var k = 1; k <= 4; k++) {
      el('circle', { cx: cx, cy: cy, r: R[k], fill: 'none', stroke: '#2F574D', 'stroke-width': 1, 'stroke-dasharray': '2 7' }, svg);
      for (var s = 0; s < counts[k]; s++) {
        var f = pt(R[k], (360 / counts[k]) * s + k * 7);
        el('circle', { cx: f.x, cy: f.y, r: 1.7, fill: '#3A665B' }, svg);
      }
    }

    var gChains = el('g', {}, svg), gDots = el('g', {}, svg), gNodes = el('g', {}, svg);
    var nodes = {};
    defs.forEach(function (c, i) {
      var kind = kinds[c.k];
      var pts = c.a.map(function (a, j) { return pt(R[4 - j], a); }).concat([{ x: cx, y: cy }]);
      var len = 0;
      for (var j = 1; j < pts.length; j++) len += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
      len = Math.ceil(len);
      var d = 'M ' + pts.map(function (p) { return p.x + ' ' + p.y; }).join(' L ');
      var path = el('path', { d: d, fill: 'none', stroke: kind.stroke, 'stroke-width': kind.width, 'stroke-opacity': kind.opacity, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gChains);
      if (motion) {
        path.style.cssText = 'stroke-dasharray:' + len + ';stroke-dashoffset:' + len + ';animation:itb-draw 1.8s cubic-bezier(.6,0,.2,1) ' + c.d + 's forwards';
        var dot = el('path', { d: d, fill: 'none', stroke: kind.p, 'stroke-width': 5, 'stroke-linecap': 'round' }, gDots);
        dot.style.cssText = '--itb-len:-' + len + 'px;stroke-dasharray:0.1 ' + (len + 40) + ';stroke-dashoffset:0;opacity:0;animation:itb-dot ' + (5 + (i % 3)) + 's linear ' + (c.d + 2.2 + i * 0.4) + 's infinite';
      }
      c.a.forEach(function (a, j) {
        var key = R[4 - j] + ':' + a;
        if (!nodes[key] || nodes[key].rank < kind.rank) {
          var p = pt(R[4 - j], a);
          nodes[key] = { x: p.x, y: p.y, rank: kind.rank, r: j === 3 ? 5 : 4, stroke: kind.stroke, delay: c.d + 0.35 * j, pulse: c.d + 2 + i * 0.3 };
        }
      });
    });
    Object.keys(nodes).forEach(function (key) {
      var n = nodes[key];
      var c = el('circle', { cx: n.x, cy: n.y, r: n.r, fill: '#17332D', stroke: n.stroke, 'stroke-width': 1.6 }, gNodes);
      if (motion) c.style.cssText = 'opacity:0;animation:itb-fade .6s ease ' + n.delay + 's forwards, itb-pulse 4s ease-in-out ' + n.pulse + 's infinite';
    });

    var glow = el('circle', { cx: cx, cy: cy, r: 90, fill: 'url(#itb-core)' }, svg);
    if (motion) glow.style.animation = 'itb-glow 5s ease-in-out infinite';
    var star = el('g', {}, svg);
    if (motion) star.style.cssText = 'transform-box:view-box;transform-origin:' + cx + 'px ' + cy + 'px;animation:itb-spin 90s linear infinite';
    var sg = el('g', { fill: 'none', stroke: '#C9B27A', 'stroke-width': 1.4 }, star);
    el('rect', { x: cx - 28, y: cy - 28, width: 56, height: 56 }, sg);
    el('rect', { x: cx - 28, y: cy - 28, width: 56, height: 56, transform: 'rotate(45 ' + cx + ' ' + cy + ')' }, sg);
    el('circle', { cx: cx, cy: cy, r: 40, 'stroke-opacity': 0.6 }, sg);
    el('circle', { cx: cx, cy: cy, r: 7, fill: '#C9B27A' }, svg);
  }

  var net = document.getElementById('itibar');
  if (net) drawNetwork(net);

  // ---- Yayın filtresi ----
  var filterBar = document.querySelector('.filters:not(.tabs)');
  if (filterBar) {
    var buttons = filterBar.querySelectorAll('button');
    var groups = document.querySelectorAll('.pub-group');
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        Array.prototype.forEach.call(buttons, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        Array.prototype.forEach.call(groups, function (g) { g.hidden = !(f === 'hepsi' || g.getAttribute('data-group') === f); });
      });
    });
  }
})();

// ---- Ödev sekmeleri ----
(function () {
  var bar = document.querySelector('.tabs');
  if (!bar) return;
  var btns = bar.querySelectorAll('button');
  var groups = document.querySelectorAll('.odev-group');
  function show(t) {
    Array.prototype.forEach.call(btns, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === t ? 'true' : 'false'); });
    Array.prototype.forEach.call(groups, function (g) { g.hidden = !(t === 'hepsi' || g.getAttribute('data-type') === t); });
  }
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-tab');
      show(t);
      if (history.replaceState) history.replaceState(null, '', t === 'hepsi' ? location.pathname : '#' + t);
    });
  });
  var h = location.hash.replace('#', '');
  if (h === 'yazma' || h === 'video') show(h);
})();

// ---- Hareket: mürekkep başlık, kaydırınca belirme, sayaçlar, ilerleme çizgisi ----
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Başlığı kelime kelime mürekkep gibi belirt
  Array.prototype.forEach.call(document.querySelectorAll('.ink'), function (h) {
    if (reduce) return;
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      h.appendChild(s);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });

  // Kaydırınca beliren öğeler
  var sel = '.page-head > *, .stat, .cv-sec, .pub, .odev, .after, .project, .band .wrap > *, .post-card, .pub-group h2, .group-title, .hero-dark .hero > :not(h1), .eyebrow';
  var items = Array.prototype.slice.call(document.querySelectorAll(sel));
  // Kardeşler arasında kademeli gecikme
  items.forEach(function (el) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--d', Math.min(sib, 6) * 90 + 'ms');
  });
  function countUp(el) {
    var b = el.querySelector('b'); if (!b || b.dataset.done) return;
    b.dataset.done = '1';
    var end = parseInt(b.textContent, 10); if (isNaN(end) || reduce) return;
    var start = end > 1000 ? end - 25 : 0, t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      b.textContent = Math.round(start + (end - start) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    b.textContent = start; requestAnimationFrame(step);
  }
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          if (en.target.classList.contains('stat')) countUp(en.target);
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 6000);
  }

  // Menü gölgesi ve okuma ilerleme çizgisi
  var header = document.querySelector('.site-header');
  var bar = document.createElement('div'); bar.className = 'ink-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 8);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

// ---- Telefonda açılır menü ----
(function () {
  var header = document.querySelector('.site-header');
  var nav = header && header.querySelector('.nav');
  var brand = nav && nav.querySelector('.brand');
  if (!brand) return;
  var openTxt = header.getAttribute('data-open') || 'Menüyü aç';
  var closeTxt = header.getAttribute('data-close') || 'Menüyü kapat';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'nav-toggle';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', openTxt);
  btn.innerHTML = '<span aria-hidden="true"></span>';
  brand.insertAdjacentElement('afterend', btn);
  function set(open) {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? closeTxt : openTxt);
  }
  btn.addEventListener('click', function () { set(!header.classList.contains('nav-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  Array.prototype.forEach.call(nav.querySelectorAll('.menu a'), function (a) { a.addEventListener('click', function () { set(false); }); });
})();
