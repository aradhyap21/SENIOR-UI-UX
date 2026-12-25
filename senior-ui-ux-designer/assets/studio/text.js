/* text.js: 32 text effects. Needs core.js and studio.css.
 * One effect on one headline per screen. The words stay in the HTML. */
(function (S) {
  'use strict';
  var h = S.h, rnd = Math.random, GL = 'ABCDEFGHKLMNPRSTUVXYZ0123456789#%&*+=/';
  var pick = function () { return GL[rnd() * GL.length | 0]; };
  function near(list, p) { return list.map(function (c) { var b = c.__b; return Math.hypot(p.x - b.x, p.y - b.y); }); }
  function measure(el, list) { var o = el.getBoundingClientRect(); list.forEach(function (c) { var t = c.style.transform; c.style.transform = ''; var b = c.getBoundingClientRect(); c.style.transform = t; c.__b = { x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height / 2, w: b.width, h: b.height }; }); }
  function phrases(el, o) { return o.phrases || [el.textContent.trim()]; }

  S.reg('neon-text', function (el, o, off) {
    el.classList.add('t-neon'); el.style.setProperty('--glow', o.color || '#ff3b6b'); off(function () { el.classList.remove('t-neon'); });
    var s = S.split(off, el), bad = s.chars[(o.faulty === undefined ? s.chars.length * .6 : o.faulty) | 0]; if (bad) bad.classList.add('is-faulty');
  });
  S.reg('tech-text', function (el, o, off) {
    S.place(el); var s = S.split(off, el), p = S.pointer(off, el), R = o.radius || 130; el.classList.add('t-tech'); off(function () { el.classList.remove('t-tech'); });
    var go = function () { measure(el, s.chars); }; go(); S.on(off, window, 'resize', go);
    S.loop(off, el, function (t) { var auto = !p.on && s.chars.length ? s.chars[(t * 4 | 0) % s.chars.length].__b : p; near(s.chars, auto).forEach(function (d, i) { s.chars[i].classList.toggle('is-wire', d < (p.on ? R : 30)); }); });
  });
  S.reg('depth-text', function (el, o, off) {
    var p = S.pointer(off, el, window), n = o.layers || 16, c = o.color || '#c7331b', x = .7, y = .8, was = el.style.textShadow; off(function () { el.style.textShadow = was; });
    S.loop(off, el, function () { if (p.on) { x = S.lerp(x, S.clamp((.5 - p.u) * 1.6, -1, 1), .1); y = S.lerp(y, S.clamp((.5 - p.v) * 1.6, -1, 1), .1); } var a = []; for (var i = 1; i <= n; i++) a.push((x * i * .055).toFixed(3) + 'em ' + (y * i * .04).toFixed(3) + 'em 0 ' + c); el.style.textShadow = a.map(function (s, i) { return s.replace(/([\d.-]+)em/g, function (m, v) { return (v * 16 / n * (o.depth || .3)).toFixed(3) + 'em'; }); }).join(','); });
  });
  S.reg('echo-text', function (el, o, off) {
    S.place(el); var t = el.textContent, n = o.copies || 6, c = []; for (var i = n; i; i--) { var e = h('span', 't-echo', '', el); e.textContent = t; e.setAttribute('aria-hidden', 'true'); c.push([e, i]); }
    off(function () { c.forEach(function (e) { e[0].remove(); }); });
    function set(k) { c.forEach(function (e) { e[0].style.transform = 'translate(' + (e[1] * (o.x || .12) * k).toFixed(3) + 'em,' + (e[1] * (o.y || -.16) * k).toFixed(3) + 'em)'; e[0].style.opacity = k < .02 ? 0 : 1 - e[1] / (n + 1); }); }
    set(o.stay ? 1 : 1); S.view(off, el, function () { if (!o.stay) S.tween(o.duration || 1500, function (v) { set(1 - v); }); });
  });
  S.reg('fold-text', function (el, o, off) { var s = S.split(off, el, 'words'); s.hold.style.perspective = '700px'; s.words.forEach(function (w, i) { w.classList.add('t-fold'); w.style.setProperty('--n', i); }); S.view(off, el, function () { s.hold.classList.add('is-in'); }); return { play: function () { s.hold.classList.remove('is-in'); void el.offsetWidth; s.hold.classList.add('is-in'); } }; });
  S.reg('masked-heading', function (el, o, off) {
    var pat = o.image ? 'url("' + o.image + '")' : "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><path fill="' + (o.colors || ['#e4572e'])[0] + '" d="M0 0h240v240H0z"/><path fill="' + ((o.colors || [])[1] || '#1746d1') + '" d="M0 60C60 0 120 120 240 40V130C150 200 80 80 0 150Z"/><path fill="' + ((o.colors || [])[2] || '#f2b632') + '" d="M0 190c70-40 130 50 240 0v50H0z"/></svg>') + "\")";
    el.classList.add('t-mask'); el.style.backgroundImage = pat; off(function () { el.classList.remove('t-mask'); el.style.backgroundImage = el.style.clipPath = ''; });
    el.style.clipPath = 'inset(0 100% 0 0)'; S.view(off, el, function () { var n = el.textContent.trim().split(/\s+/).length; S.tween(260 * n + 500, function (v) { var k = v * n, f = Math.floor(k); k = Math.min(n, f + S.ease(k - f)); el.style.clipPath = 'inset(-10% ' + (100 - k / n * 100).toFixed(2) + '% -10% 0)'; }, function () { el.style.clipPath = ''; }, function (t) { return t; }); }, .2);
  });
  S.reg('particle-text', function (el, o, off) {
    S.place(el); var p = S.pointer(off, el), cv = S.canvas(off, el, { front: true, dpr: 2 }), P = [], c = cv.x, color; var was = el.style.color; off(function () { el.style.color = was; });
    S.ready(el).then(function () {
      function build() { el.style.color = was; var L = S.lettering(el, cv.w, cv.h, 1), d = L.getContext('2d').getImageData(0, 0, L.width, L.height).data, g = o.gap || Math.max(3, Math.round(Math.sqrt(cv.w * cv.h / 26000))); color = o.color || getComputedStyle(el).color; P = []; for (var y = 0; y < L.height; y += g) for (var x = 0; x < L.width; x += g) if (d[(y * L.width + x) * 4 + 3] > 120) P.push({ x: x, y: y, a: rnd() * cv.w, b: rnd() * cv.h * 3 - cv.h, u: 0, v: 0, r: g * .42 }); el.style.color = 'transparent'; }
      build(); var ro = new ResizeObserver(build); ro.observe(el); off(function () { ro.disconnect(); });
      if (S.still) P.forEach(function (q) { q.a = q.x; q.b = q.y; });
      S.loop(off, el, function (t, d) { c.setTransform(cv.d, 0, 0, cv.d, 0, 0); c.clearRect(0, 0, cv.w, cv.h); c.fillStyle = color; P.forEach(function (q) { var dx = q.a - p.x, dy = q.b - p.y, m = dx * dx + dy * dy; if (m < 7000) { var f = (1 - m / 7000) * 2.4 / Math.sqrt(m + 1); q.u += dx * f; q.v += dy * f; } q.u = (q.u + (q.x - q.a) * .035) * .86; q.v = (q.v + (q.y - q.b) * .035) * .86; q.a += q.u; q.b += q.v; c.fillRect(q.a - q.r, q.b - q.r, q.r * 2, q.r * 2); }); });
    });
  });
  S.reg('split-flap', function (el, o, off) {
    var list = phrases(el, o), n = Math.max.apply(0, list.map(function (s) { return s.length; })), html = el.innerHTML, at = 0, A = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-', tm;
    el.setAttribute('aria-label', list.join(', ')); el.innerHTML = ''; el.classList.add('t-flap'); off(function () { clearTimeout(tm); el.innerHTML = html; el.classList.remove('t-flap'); el.removeAttribute('aria-label'); });
    var cells = []; for (var i = 0; i < n; i++) { var c = h('span', 'flap', '<b></b><i></i>', el); c.setAttribute('aria-hidden', 'true'); cells.push(c); }
    function put(c, ch, anim) { var old = c.dataset.c || ' '; c.dataset.c = ch; c.firstChild.textContent = ch; if (anim) { c.lastChild.textContent = old; c.classList.remove('is-flip'); void c.offsetWidth; c.classList.add('is-flip'); } }
    function show(s) { s = s.toUpperCase().padEnd(n); cells.forEach(function (c, i) { if (S.still) return put(c, s[i]); var steps = 4 + i % 5 + (rnd() * 5 | 0), k = 0; (function f() { if (c.dataset.c === s[i] && k) return; put(c, ++k >= steps ? s[i] : A[rnd() * A.length | 0], true); if (k < steps) off.t = setTimeout(f, 62); })(); }); }
    cells.forEach(function (c) { put(c, ' '); }); S.view(off, el, function f() { show(list[at++ % list.length]); if (list.length > 1 && !S.still) tm = setTimeout(f, o.hold || 3200); });
  });
  S.reg('stroke-text', function (el, o, off) {
    var html = el.innerHTML, text = el.textContent.trim(), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), s = S.svg('svg', { 'class': 't-stroke', 'aria-hidden': 'true' }); el.setAttribute('aria-label', text); el.innerHTML = ''; el.appendChild(s);
    var t = S.svg('text', { x: 0, y: fs * .92, fill: 'none', stroke: o.color || 'currentColor', 'stroke-width': o.width || Math.max(1.5, fs * .018) }, s); t.textContent = text; var b = t.getBBox(); s.setAttribute('viewBox', '0 0 ' + (b.width + 6) + ' ' + fs * 1.2); s.setAttribute('width', b.width + 6); s.setAttribute('height', fs * 1.2); s.style.setProperty('--fill', o.fill || cs.color);
    off(function () { el.innerHTML = html; el.removeAttribute('aria-label'); }); S.view(off, el, function () { s.classList.add('is-in'); });
  });
  /* marquees: straight, along a curve, and driven by scroll speed */
  function pathLoop(el, o, off, d, vb) {
    var html = el.innerHTML, text = el.textContent.trim() + (o.gap || '   '), id = 'st' + (rnd() * 1e9 | 0), s = S.svg('svg', { viewBox: vb, 'class': 't-path', 'aria-hidden': 'true' }); el.setAttribute('aria-label', text.trim()); el.innerHTML = ''; el.appendChild(s); S.svg('path', { id: id, d: d, fill: 'none' }, s);
    var t = S.svg('text', { 'font-size': o.size || 92, fill: 'currentColor' }, s), tp = S.svg('textPath', { href: '#' + id }, t); tp.textContent = text; var w = tp.getComputedTextLength() || 600, L = s.firstChild.getTotalLength(), x = 0, v = 0, base = (o.speed || 90) * (o.reverse ? -1 : 1); tp.textContent = text.repeat(Math.ceil(L / w) + 2);
    off(function () { el.innerHTML = html; el.removeAttribute('aria-label'); }); S.drag(off, el, { axis: 'x', start: function () { v = 0; }, move: function () {}, end: function (a) { v = a * 60; } }); var lx = null; S.on(off, el, 'pointermove', function (e) { if (el.classList.contains('is-drag')) { if (lx !== null) x += e.clientX - lx; lx = e.clientX; } else lx = null; });
    S.loop(off, el, function (T, dt) { if (!el.classList.contains('is-drag')) { v = S.lerp(v, -base, .03); x += v * dt; } var m = ((x % w) + w) % w - w; tp.setAttribute('startOffset', m.toFixed(1)); });
  }
  S.reg('text-loop', function (el, o, off) { pathLoop(el, o, off, o.path || 'M-60 150C200 20 340 20 560 150S920 280 1260 110', '0 0 1200 300'); });
  S.reg('curved-loop', function (el, o, off) { var k = o.curve === undefined ? 190 : o.curve; pathLoop(el, o, off, 'M-60 90Q600 ' + (90 + k * 2) + ' 1260 90', '0 0 1200 ' + (130 + Math.abs(k))); });
  S.reg('scroll-velocity', function (el, o, off) {
    var html = el.innerHTML, text = el.textContent.trim(), rows = o.rows || 2, R = [], y = scrollY, v = 0; el.setAttribute('aria-label', text); el.innerHTML = ''; el.classList.add('t-velocity'); off(function () { el.innerHTML = html; el.classList.remove('t-velocity'); });
    for (var i = 0; i < rows; i++) { var r = h('div', '', '', el), a = h('span', '', '', r); r.setAttribute('aria-hidden', 'true'); a.textContent = (text + ' \u00a0 ').repeat(6); r.appendChild(a.cloneNode(true)); R.push({ r: r, a: a, x: 0, s: i % 2 ? 1 : -1 }); }
    S.loop(off, el, function (t, d) { var n = scrollY; v = S.lerp(v, d ? (n - y) / d : 0, .12); y = n; R.forEach(function (q) { var w = q.a.offsetWidth || 1; q.x += q.s * ((o.speed || 70) + Math.abs(v) * .5) * d * (v < -5 ? -1 : 1); q.x = ((q.x % w) + w) % w; q.r.style.transform = 'translateX(' + (q.x - w).toFixed(1) + 'px) skewX(' + S.clamp(-v * .006, -14, 14).toFixed(2) + 'deg)'; }); });
  });
  S.reg('shuffle', function (el, o, off) {
    var s = S.split(off, el); s.chars.forEach(function (c, i) { var ch = c.textContent, n = 4; c.classList.add('t-shuffle'); c.innerHTML = ''; var r = h('span', '', '', c); r.style.setProperty('--n', i % 2 ? i : s.chars.length - i); for (var k = 0; k < n; k++) h('i', '', '', r).textContent = k === n - 1 ? ch : pick(); h('b', '', '', c).textContent = ch; });
    var play = function () { s.hold.classList.remove('is-in'); void el.offsetWidth; s.hold.classList.add('is-in'); }; S.view(off, el, play); S.on(off, el, 'pointerenter', play); return { play: play };
  });
  S.reg('scrambled-text', function (el, o, off) {
    S.place(el); var s = S.split(off, el), p = S.pointer(off, el); s.chars.forEach(function (c) { c.__c = c.textContent; c.style.width = c.getBoundingClientRect().width + 'px'; c.style.display = 'inline-block'; c.style.textAlign = 'center'; c.__t = 0; }); measure(el, s.chars); var last = 0;
    S.loop(off, el, function (t) { if (t - last < .05) return; last = t; var d = near(s.chars, p); s.chars.forEach(function (c, i) { if (d[i] < (o.radius || 90)) c.__t = 9; if (c.__t > 0) { c.__t--; c.textContent = c.__t ? pick() : c.__c; } }); });
  });
  S.reg('decrypted-text', function (el, o, off) {
    var s = S.split(off, el), tm; s.chars.forEach(function (c) { c.__c = c.textContent; });
    function play() { clearInterval(tm); if (S.still) return; var k = 0, n = s.chars.length; tm = setInterval(function () { k += o.speed || .5; s.chars.forEach(function (c, i) { var ok = i < k; c.textContent = ok ? c.__c : pick(); c.classList.toggle('is-code', !ok); }); if (k > n) clearInterval(tm); }, 34); }
    off(function () { clearInterval(tm); }); S.view(off, el, play); S.on(off, el, 'pointerenter', play); return { play: play };
  });
  S.reg('text-cursor', function (el, o, off) {
    S.place(el); var word = o.text || el.dataset.word || 'hello', L = [], lx = 0, ly = 0, p = S.pointer(off, el); off(function () { L.forEach(function (n) { n.remove(); }); });
    function drop(x, y, a) { var n = h('span', 't-trail', '', el); n.textContent = word; n.setAttribute('aria-hidden', 'true'); n.style.cssText = 'left:' + x + 'px;top:' + y + 'px;rotate:' + a + 'deg'; L.push(n); setTimeout(function () { n.classList.add('is-out'); }, o.life || 900); setTimeout(function () { n.remove(); L.shift(); }, (o.life || 900) + 500); }
    if (S.still) return; S.loop(off, el, function (t) { var x = p.on ? p.x : el.offsetWidth * (.5 + .34 * Math.sin(t * 1.3)), y = p.on ? p.y : el.offsetHeight * (.5 + .26 * Math.sin(t * 2.1)), d = Math.hypot(x - lx, y - ly); if (d > (o.gap || 76)) { drop(x, y, Math.atan2(y - ly, x - lx) * 57.3 * .4); lx = x; ly = y; } });
  });
  S.reg('fuzzy-text', function (el, o, off) {
    S.place(el); var p = S.pointer(off, el), cv = S.canvas(off, el, { front: true, dpr: 2 }), was = el.style.color, L; off(function () { el.style.color = was; });
    S.ready(el).then(function () { function b() { el.style.color = was; L = S.lettering(el, cv.w, cv.h, cv.d); el.style.color = 'transparent'; } b(); var ro = new ResizeObserver(b); ro.observe(el); off(function () { ro.disconnect(); }); var k = .18; S.loop(off, el, function () { k = S.lerp(k, p.on ? .5 : .16, .1); var c = cv.x, W = cv.c.width, H = cv.c.height, st = Math.max(1, Math.round(cv.d)); c.clearRect(0, 0, W, H); for (var y = 0; y < H; y += st) c.drawImage(L, 0, y, W, st, S.still ? 0 : (rnd() - .5) * k * 44 * cv.d, y, W, st); }); });
  });
  S.reg('glitch-text', function (el, o, off) { el.classList.add('t-glitch'); el.dataset.t = el.textContent; (o.colors || ['#ff2e4d', '#00b8d9']).forEach(function (c, i) { el.style.setProperty('--g' + i, c); }); off(function () { el.classList.remove('t-glitch'); }); });
  S.reg('scroll-float', function (el, o, off) { var s = S.split(off, el), n = s.chars.length; S.onScroll(off, function () { var k = S.still ? 1 : S.progress(el, .08, .5); s.chars.forEach(function (c, i) { var t = S.ease(S.clamp(k * 2.2 - i / n * 1.2, 0, 1)); c.style.transform = 'translateY(' + ((1 - t) * 110).toFixed(1) + '%) scaleY(' + (1 + (1 - t) * 1.1).toFixed(2) + ')'; c.style.opacity = Math.min(1, t * 2.4); }); }); s.hold.classList.add('t-clip'); });
  S.reg('scroll-reveal', function (el, o, off) { var s = S.split(off, el, 'words'), n = s.words.length; S.onScroll(off, function () { var k = S.still ? 1 : S.progress(el, .15, .6); s.words.forEach(function (c, i) { var t = S.clamp(k * 1.7 - i / n * .8, 0, 1); c.style.opacity = .25 + .75 * t; c.style.filter = t < 1 ? 'blur(' + ((1 - t) * 5).toFixed(1) + 'px)' : ''; }); }); });
  S.reg('circular-text', function (el, o, off) {
    var s = S.split(off, el), html = Array.from(s.text + ' '), n = html.length, R = o.radius || 90, a = 0, sp = 1; s.hold.innerHTML = ''; s.hold.className = 't-circle'; s.hold.style.width = s.hold.style.height = R * 2 + 'px'; html.forEach(function (c, i) { var q = h('span', '', '', s.hold); q.textContent = c; q.style.transform = 'translate(-50%,0) rotate(' + i * 360 / n + 'deg)'; q.style.height = R * 2 + 'px'; });
    var over = 0; S.on(off, el, 'pointerenter', function () { over = 1; }); S.on(off, el, 'pointerleave', function () { over = 0; }); S.loop(off, el, function (t, d) { sp = S.lerp(sp, over ? 4 : 1, .05); a += d * (o.speed || 24) * sp; s.hold.style.rotate = a.toFixed(2) + 'deg'; });
  });
  S.reg('rotating-text', function (el, o, off) {
    var L = phrases(el, o), html = el.innerHTML, i = 0; el.classList.add('t-rotate'); el.innerHTML = ''; el.setAttribute('aria-label', L.join(', ')); L.forEach(function (t, k) { var s = h('span', k ? '' : 'is-on', '', el); s.textContent = t; s.setAttribute('aria-hidden', 'true'); }); off(function () { clearInterval(tm); el.innerHTML = html; el.classList.remove('t-rotate'); el.removeAttribute('aria-label'); });
    var k = el.children, fit = function () { el.style.width = k[i].offsetWidth + 'px'; }; fit(); if (document.fonts) document.fonts.ready.then(fit); var tm = S.still ? 0 : setInterval(function () { k[i].className = 'is-off'; i = (i + 1) % L.length; k[i].className = 'is-on'; fit(); for (var j = 0; j < k.length; j++) if (j !== i && j !== (i - 1 + L.length) % L.length) k[j].className = ''; }, o.hold || 2000);
  });
  S.reg('falling-text', function (el, o, off) {
    S.place(el); var s = S.split(off, el, 'words'), W = el.clientWidth, H = el.clientHeight, B = [], grab = null, p = S.pointer(off, el), go = false; measure(el, s.words); s.words.forEach(function (w) { B.push({ n: w, w: w.__b.w, h: w.__b.h * .8, X: w.__b.x, Y: w.__b.y, x: w.__b.x, y: w.__b.y, u: (rnd() - .5) * 120, v: 0, a: 0, q: (rnd() - .5) * 120 }); w.style.cursor = 'grab'; w.style.touchAction = 'none'; w.style.userSelect = 'none'; });
    S.on(off, el, 'pointerdown', function (e) { go = true; grab = B.find(function (b) { return b.n === e.target; }); }); S.on(off, window, 'pointerup', function () { grab = null; }); if (S.still) return; S.view(off, el, function () { setTimeout(function () { go = true; }, o.delay || 700); }, .6);
    S.loop(off, el, function (t, d) { if (!go) return; W = el.clientWidth; H = el.clientHeight; B.forEach(function (b) { if (b === grab) { b.u = (p.x - b.x) / Math.max(d, .008) * .3; b.v = (p.y - b.y) / Math.max(d, .008) * .3; b.q *= .8; } else b.v += 1900 * d; b.x += b.u * d; b.y += b.v * d; b.a += b.q * d; if (b.y > H - b.h / 2) { b.y = H - b.h / 2; b.v *= -.32; b.u *= .9; b.q = -b.a * 3; b.a *= .9; } if (b.x < b.w / 2) { b.x = b.w / 2; b.u = Math.abs(b.u) * .5; } if (b.x > W - b.w / 2) { b.x = W - b.w / 2; b.u = -Math.abs(b.u) * .5; } });
      for (var k = 0; k < 3; k++) for (var i = 0; i < B.length; i++) for (var j = i + 1; j < B.length; j++) { var a = B[i], b = B[j], ox = (a.w + b.w) / 2 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 - Math.abs(a.y - b.y); if (ox > 0 && oy > 0) { if (ox < oy) { var sx = a.x < b.x ? -1 : 1; a.x += sx * ox / 2; b.x -= sx * ox / 2; var m = a.u; a.u = b.u * .6; b.u = m * .6; } else { var sy = a.y < b.y ? -1 : 1; a.y += sy * oy / 2; b.y -= sy * oy / 2; var n = (a.v + b.v) / 2; a.v = b.v = n * .5; a.q *= .7; b.q *= .7; } } }
      B.forEach(function (b) { b.n.style.transform = 'translate(' + (b.x - b.X).toFixed(1) + 'px,' + (b.y - b.Y).toFixed(1) + 'px) rotate(' + b.a.toFixed(1) + 'deg)'; }); });
  });
  S.reg('ascii-text', function (el, o, off) {
    S.place(el); var p = S.pointer(off, el), was = el.style.color, cv = S.canvas(off, el, { front: true, dpr: 2 }), col, R = ' .:-=+*#%@', D; off(function () { el.style.color = was; });
    S.ready(el).then(function () { function b() { el.style.color = was; col = o.color || getComputedStyle(el).color; var L = S.lettering(el, cv.w, cv.h, 1); D = L.getContext('2d').getImageData(0, 0, L.width, L.height); el.style.color = 'transparent'; } b(); var ro = new ResizeObserver(b); ro.observe(el); off(function () { ro.disconnect(); }); var last = -1;
      S.loop(off, el, function (t) { if (t - last < .05 && last > 0) return; last = t; var c = cv.x, g = o.cell || S.clamp(cv.h / 26, 6, 13), gw = g * .62; c.setTransform(cv.d, 0, 0, cv.d, 0, 0); c.clearRect(0, 0, cv.w, cv.h); c.fillStyle = col; c.font = '700 ' + g * 1.15 + 'px ui-monospace,Menlo,monospace'; for (var y = 0; y < cv.h; y += g) for (var x = 0; x < cv.w; x += gw) { var X = x + Math.sin(y * .045 + t * 2) * g * .5 + gw / 2 | 0, Y = y + Math.cos(x * .03 + t * 1.6) * g * .35 + g / 2 | 0, a = X > 0 && Y > 0 && X < D.width && Y < D.height ? D.data[(Y * D.width + X) * 4 + 3] / 255 : 0; if (a > .1) { var n = Math.hypot(x - p.x, y - p.y) < 70; c.fillText(n ? pick() : R[S.clamp(a * 6 + 3 + Math.sin(x * .05 + y * .08 - t * 3) * 2 | 0, 1, 9)], x, y + g); } } }); });
  });
  S.reg(['text-pressure', 'variable-proximity'], function () {});
  function press(kind) { return function (el, o, off) {
    S.place(el); var s = S.split(off, el), p = S.pointer(off, el, kind ? window : el), k = s.chars.map(function () { return 0; }); s.chars.forEach(function (c) { c.style.display = 'inline-block'; c.style.transformOrigin = '50% 100%'; }); s.words.forEach(function (w) { w.style.display = 'inline-flex'; });
    var go = function () { measure(el, s.chars); }; S.ready(el).then(go); go(); S.on(off, window, 'resize', go);
    S.loop(off, el, function (t) { var q = p.on ? p : { x: el.offsetWidth * (.5 + .45 * Math.sin(t * .9)), y: el.offsetHeight / 2 }, d = near(s.chars, q), R = o.radius || el.offsetWidth * .32; s.chars.forEach(function (c, i) { var f = S.clamp(1 - d[i] / R, 0, 1); f = f * f * (3 - 2 * f); k[i] = S.lerp(k[i], f, .16); var v = k[i]; if (kind) { c.style.flex = (1 + v * 1.6).toFixed(3); c.style.transform = 'scale(' + (.78 + v * .62).toFixed(3) + ',' + (.82 + v * .5).toFixed(3) + ')'; c.style.fontWeight = Math.round(300 + v * 600); } else { c.style.webkitTextStroke = (v * .05).toFixed(3) + 'em currentColor'; c.style.transform = 'translateY(' + (-v * .12).toFixed(3) + 'em) skewX(' + (-v * 12).toFixed(1) + 'deg)'; } }); }); }; }
  S.reg('text-pressure', press(1)); S.reg('variable-proximity', press(0));
  S.reg('true-focus', function (el, o, off) {
    S.place(el); var s = S.split(off, el, 'words'), f = h('span', 't-frame', '<i></i><i></i><i></i><i></i>', el), i = -1; f.setAttribute('aria-hidden', 'true'); s.hold.classList.add('t-focus'); off(function () { clearInterval(tm); });
    function go(k) { i = k; s.words.forEach(function (w, j) { w.classList.toggle('is-sharp', j === k); }); var a = el.getBoundingClientRect(), b = s.words[k].getBoundingClientRect(); f.style.transform = 'translate(' + (b.left - a.left - 8) + 'px,' + (b.top - a.top - 4) + 'px)'; f.style.width = b.width + 16 + 'px'; f.style.height = b.height + 8 + 'px'; } go(0); if (document.fonts) document.fonts.ready.then(function () { go(i); }); s.words.forEach(function (w, k) { S.on(off, w, 'pointerenter', function () { go(k); }); }); var tm = S.still ? (s.hold.classList.remove('t-focus'), 0) : setInterval(function () { if (!el.matches(':hover')) go((i + 1) % s.words.length); }, o.hold || 1400);
  });
  S.reg('count-up', function (el, o, off) { var f = el.textContent.trim(), m = f.match(/[\d.,]+/), to = o.to === undefined ? parseFloat((m || ['0'])[0].replace(/,/g, '')) : o.to, dec = ((m || [''])[0].split('.')[1] || '').length, pre = f.slice(0, m ? m.index : 0), post = f.slice(m ? m.index + m[0].length : 0); S.view(off, el, function () { S.tween(o.duration || 1300, function (v) { el.textContent = v >= 1 ? f : pre + (to * v).toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post; }); }); off(function () { el.textContent = f; }); });
  S.reg('shiny-text', function (el, o, off) { S.place(el); el.classList.add('t-shiny'); el.dataset.t = el.textContent; el.style.setProperty('--shine', o.color || '#fff'); off(function () { el.classList.remove('t-shiny'); }); });
  function stagger(cls, by) { return function (el, o, off) { var s = S.split(off, el, o.by || by), L = (o.by || by) === 'words' ? s.words : s.chars; s.hold.classList.add(cls); L.forEach(function (c, i) { c.style.setProperty('--n', i); c.classList.add('st-item'); }); var play = function () { s.hold.classList.remove('is-in'); void el.offsetWidth; s.hold.classList.add('is-in'); }; S.view(off, el, play); return { play: play }; }; }
  S.reg('blur-text', stagger('t-blur', 'words')); S.reg('split-text', stagger('t-rise', 'chars'));

  /* warp text: the lettering becomes a picture that bends round the pointer */
  S.reg('warp-text', function (el, o, off) {
    S.place(el); var p = S.pointer(off, el), was = el.style.color; off(function () { el.style.color = was; });
    S.ready(el).then(function () { var g = S.shader(off, el, 'precision highp float;uniform vec2 R,M;uniform float t,k;uniform sampler2D X;void main(){vec2 s=gl_FragCoord.xy/R,a=vec2(R.x/R.y,1.),d=(s-M)*a;float r=length(d),f=exp(-r*r*9.)*k;s-=d/a*f*.55;s+=vec2(-d.y,d.x)/a*f*.5*sin(t*1.5);s.y+=sin(s.x*7.+t*1.4)*.028;s.x+=sin(s.y*5.-t)*.006;gl_FragColor=texture2D(X,s)*step(0.,s.x)*step(s.x,1.)*step(0.,s.y)*step(s.y,1.);}', { front: true, dpr: 2 }); if (!g) return; var L, m = [.5, .5], k = 0; function b() { el.style.color = was; L = S.lettering(el, g.cv.w, g.cv.h, g.cv.d); el.style.color = 'transparent'; } b(); var ro = new ResizeObserver(b); ro.observe(el); off(function () { ro.disconnect(); });
      S.loop(off, el, function (t) { k = S.lerp(k, p.on ? 1 : .45, .08); var u = p.on ? p.u : .5 + .35 * Math.sin(t * .8), v = p.on ? 1 - p.v : .5; m = [S.lerp(m[0], u, .12), S.lerp(m[1], v, .12)]; g.draw({ t: S.still ? 0 : t, k: S.still ? 0 : k, M: m, X: { tex: L } }); }); });
  });
})(window.Studio);
