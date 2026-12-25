/* core.js: the shared engine for the studio library. Load it first.
 *
 *   <h1 data-studio="split-flap" data-opts='{"phrases":["Pune","Goa"]}'>Pune</h1>
 *   const fx = Studio.apply('#hero', 'silk', { colors: ['#101214', '#e4572e'] }); fx.stop();
 *
 * Every item is registered by name and works the same way. Loops run only while
 * the element is on screen, and with reduced motion each item draws one still frame.
 * All code here was written for this skill; it is not a copy or port of any library. */
(function (root) {
  'use strict';
  var mq = matchMedia('(prefers-reduced-motion: reduce)');
  var S = root.Studio = { items: {}, NS: 'http://www.w3.org/2000/svg' };
  Object.defineProperty(S, 'still', { get: function () { return mq.matches; } });
  S.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  S.lerp = function (a, b, t) { return a + (b - a) * t; };
  S.ease = function (t) { return 1 - Math.pow(1 - t, 4); };
  S.rng = function (s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  S.el = function (q) { return typeof q === 'string' ? document.querySelector(q) : q; };
  S.all = function (q, c) { return [].slice.call((c || document).querySelectorAll(q)); };
  S.h = function (tag, cls, html, parent) { var n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; if (parent) parent.appendChild(n); return n; };
  S.svg = function (tag, a, parent) { var n = document.createElementNS(S.NS, tag); for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  S.hex = function (s) { s = s.replace('#', ''); if (s.length === 3) s = s.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(s.substr(i, 2), 16) / 255; }); };
  /* the site's own colours, when system.py made its tokens: ground, second colour, accent, ink. Null otherwise */
  S.site = function (el) {
    var c = getComputedStyle(document.documentElement), v = function (k) { return c.getPropertyValue('--' + k).trim(); }; if (!v('ground') || !v('accent-soft')) return null;
    if (el) el.__site = true; return [v('ground'), v('second') || v('chart-2'), v('accent'), v('ink')];
  };
  S.place = function (el) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; return el; };

  S.reg = function (names, fn) { [].concat(names).forEach(function (n) { S.items[n] = fn; }); if (S.booted) { clearTimeout(S.again); S.again = setTimeout(function () { S.scan(); }, 0); } };
  S.apply = function (q, name, o) {
    var el = S.el(q); if (!el) return null;
    if (!S.items[name]) throw new Error('Studio: unknown item "' + name + '"');
    if (el.__studio) el.__studio.stop();
    var bag = [], ctl = { stop: function () { bag.splice(0).forEach(function (f) { f(); }); el.__studio = null; } };
    /* the item receives (element, options, off): off(fn) registers clean-up */
    var api = S.items[name](el, o || {}, function (f) { bag.push(f); return f; }) || {};
    Object.assign(ctl, api); if (api.stop) { var s = api.stop, all = ctl; bag.push(s); all.stop = function () { bag.splice(0).forEach(function (f) { f(); }); el.__studio = null; }; }
    el.__studio = ctl; return ctl;
  };
  S.scan = function (scope) {
    S.all('[data-studio]', scope).forEach(function (el) {
      if (el.__studio) return; var o = {}; try { o = JSON.parse(el.dataset.opts || '{}'); } catch (e) { console.warn('Studio: bad data-opts', el); }
      el.dataset.studio.split(' ').forEach(function (n) { if (S.items[n]) S.apply(el, n, o); else S.waiting = true; });
    });
  };

  /* events that clean up after themselves */
  S.on = function (off, target, types, fn, opt) { types.split(' ').forEach(function (t) { target.addEventListener(t, fn, opt); off(function () { target.removeEventListener(t, fn, opt); }); }); };

  /* animation loop: fn(seconds, delta). Pauses off screen */
  S.loop = function (off, el, fn) {
    var raf = 0, on = false, t0 = 0, T = 0, dead = false;
    function f(now) { if (!on) return; var d = Math.min(.05, (now - (t0 || now)) / 1000); t0 = now; T += d; fn(T, d); raf = requestAnimationFrame(f); }
    function set(v) { if (dead || v === on) return; on = v; t0 = 0; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(f); }
    fn(1.7, 0);
    if (S.still) return { set: function () {} };
    var io = new IntersectionObserver(function (e) { set(e[e.length - 1].isIntersecting && !document.hidden); }, { rootMargin: '80px' }); io.observe(el);
    var vis = function () { if (document.hidden) set(false); else { io.unobserve(el); io.observe(el); } };
    document.addEventListener('visibilitychange', vis);
    off(function () { set(false); dead = true; io.disconnect(); document.removeEventListener('visibilitychange', vis); });
    return { set: set };
  };
  S.view = function (off, el, fn, threshold) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: threshold === undefined ? .3 : threshold }); io.observe(el); off(function () { io.disconnect(); }); };
  S.tween = function (ms, fn, done, ease) { if (S.still) { fn(1); if (done) done(); return function () {}; } var t0, raf, e = ease || S.ease; raf = requestAnimationFrame(function f(n) { t0 = t0 || n; var t = Math.min(1, (n - t0) / ms); fn(e(t)); if (t < 1) raf = requestAnimationFrame(f); else if (done) done(); }); return function () { cancelAnimationFrame(raf); }; };
  /* spring value: s.to = 1; s.step(dt) */
  S.spring = function (v, k, c) { return { x: v, to: v, v: 0, step: function (d) { d = Math.min(d, .033); this.v += ((this.to - this.x) * (k || 170) - this.v * (c || 16)) * d; this.x += this.v * d; return this.x; }, get idle() { return Math.abs(this.v) + Math.abs(this.to - this.x) < .002; } }; };

  /* pointer relative to an element: x, y in px, u, v in 0..1 */
  S.pointer = function (off, el, target) {
    var p = { x: -9999, y: -9999, u: .5, v: .5, vx: 0, vy: 0, on: false, down: false, click: -99 };
    S.on(off, target || el, 'pointermove pointerdown', function (e) { var b = el.getBoundingClientRect(), nx = e.clientX - b.left, ny = e.clientY - b.top; if (p.on) { p.vx = nx - p.x; p.vy = ny - p.y; } p.x = nx; p.y = ny; p.u = p.x / b.width; p.v = p.y / b.height; p.on = true; if (e.type === 'pointerdown') { p.down = true; p.click = performance.now(); } }, { passive: true });
    S.on(off, root, 'pointerup pointercancel', function () { p.down = false; });
    S.on(off, target || el, 'pointerleave', function () { p.on = false; p.x = p.y = -9999; p.vx = p.vy = 0; });
    return p;
  };
  /* drag helper: start(e), move(dx, dy, e), end(vx, vy, e) in px and px per frame */
  S.drag = function (off, el, h) {
    var id = null, x0, y0, lx, ly, vx = 0, vy = 0, moved = false;
    el.style.touchAction = h.axis === 'x' ? 'pan-y' : h.axis === 'y' ? 'pan-x' : 'none';
    S.on(off, el, 'pointerdown', function (e) { if (e.button) return; if (h.start && h.start(e) === false) return; id = e.pointerId; x0 = lx = e.clientX; y0 = ly = e.clientY; vx = vy = 0; moved = false; });
    S.on(off, root, 'pointermove', function (e) { if (e.pointerId !== id) return; if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) > 4) { moved = true; el.classList.add('is-drag'); } vx = S.lerp(vx, e.clientX - lx, .5); vy = S.lerp(vy, e.clientY - ly, .5); lx = e.clientX; ly = e.clientY; if (moved) h.move(lx - x0, ly - y0, e); });
    S.on(off, root, 'pointerup pointercancel', function (e) { if (e.pointerId !== id) return; id = null; el.classList.remove('is-drag'); if (h.end) h.end(vx, vy, e, moved); });
    S.on(off, el, 'click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    S.on(off, el, 'dragstart', function (e) { e.preventDefault(); });
  };

  /* a canvas that fills the element, behind (default) or in front of its content */
  S.canvas = function (off, el, o) {
    o = o || {}; S.place(el); var c = S.h('canvas', 'st-canvas'), st = c.style, api = { c: c, w: 0, h: 0, d: 1 };
    c.setAttribute('aria-hidden', 'true'); st.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit;pointer-events:none;' + (o.front ? 'z-index:3;' : 'z-index:0;');
    if (o.front) el.appendChild(c); else el.prepend(c);
    function fit() { var w = c.clientWidth || 1, h = c.clientHeight || 1, d = Math.min(devicePixelRatio || 1, o.dpr || 1.5) * (o.scale || 1); d = Math.min(d, Math.sqrt((o.max || 1400000) / (w * h))); api.w = w; api.h = h; api.d = d; c.width = Math.max(2, Math.round(w * d)); c.height = Math.max(2, Math.round(h * d)); if (o.fit) o.fit(api); }
    fit(); var ro = new ResizeObserver(function () { if (c.clientWidth !== api.w || c.clientHeight !== api.h) fit(); }); ro.observe(el);
    off(function () { ro.disconnect(); var g = api.gl; if (g) { var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } c.remove(); });
    if (o.ctx !== false) api.x = c.getContext('2d'); return api;
  };

  /* fragment-shader surface. u: uniforms as numbers, arrays or { tex: source } */
  S.shader = function (off, el, frag, o) {
    o = o || {}; var cv = S.canvas(off, el, Object.assign({ ctx: false, dpr: 1, max: 900000 }, o)), g = cv.c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) { cv.c.remove(); return null; } cv.gl = g;
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error('Studio shader: ' + g.getShaderInfoLog(x)); return x; }
    var p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(p, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(p); g.useProgram(p);
    var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    var loc = {}, tex = {}, n = 0;
    return { cv: cv, gl: g, draw: function (u) {
      g.viewport(0, 0, cv.c.width, cv.c.height); u.R = [cv.c.width, cv.c.height];
      for (var k in u) { if (!(k in loc)) loc[k] = g.getUniformLocation(p, k); var l = loc[k], v = u[k]; if (l === null || v === undefined || v === null) continue;
        if (v.tex) { var t = tex[k]; if (!t) { t = tex[k] = { i: n++, t: g.createTexture(), s: null }; g.activeTexture(g.TEXTURE0 + t.i); g.bindTexture(g.TEXTURE_2D, t.t);[g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(function (w) { g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE); }); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); }
          if (t.s !== v.tex || v.live) { g.activeTexture(g.TEXTURE0 + t.i); g.bindTexture(g.TEXTURE_2D, t.t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, v.tex); t.s = v.tex; } g.uniform1i(l, t.i);
        } else if (v.length === undefined) g.uniform1f(l, v); else g['uniform' + v.length + 'fv'](l, v); }
      g.drawArrays(g.TRIANGLES, 0, 3);
    } };
  };
  /* where the pointer has been, as a small fading picture */
  S.trail = function (o) {
    var c = document.createElement('canvas'), n = (o && o.size) || 128; c.width = c.height = n; var x = c.getContext('2d'), r = ((o && o.radius) || .16) * n; x.fillStyle = '#000'; x.fillRect(0, 0, n, n);
    return { c: c, step: function (p, aspect, fade) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(0,0,0,' + (fade || .03) + ')'; x.fillRect(0, 0, n, n); if (!p.on) return; x.globalCompositeOperation = 'lighter'; x.save(); x.translate(p.u * n, p.v * n); x.scale(1 / (aspect || 1), 1); for (var i = 6; i; i--) { x.fillStyle = 'rgba(255,255,255,.055)'; x.beginPath(); x.arc(0, 0, r * i / 6, 0, 6.3); x.fill(); } x.restore(); } };
  };

  /* the picture as shown (object-fit) or an element's own lettering, as a canvas */
  S.cover = function (img, w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); var iw = img.naturalWidth || img.width || 1, ih = img.naturalHeight || img.height || 1, s = Math.max(c.width / iw, c.height / ih); c.getContext('2d').drawImage(img, (c.width - iw * s) / 2, (c.height - ih * s) / 2, iw * s, ih * s); return c; };
  S.lettering = function (el, w, h, d, color) {
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d)); var x = c.getContext('2d'), cs = getComputedStyle(el), box = el.getBoundingClientRect(), k = box.width / (el.offsetWidth || box.width) || 1;
    x.scale(d, d); x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; x.fillStyle = color || cs.color; if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node, r = document.createRange(), m = x.measureText('Hg');
    while ((node = walk.nextNode())) { var re = /\S+/g, hit; while ((hit = re.exec(node.data))) { r.setStart(node, hit.index); r.setEnd(node, hit.index + hit[0].length); var b = r.getBoundingClientRect(); x.fillText(hit[0], (b.left - box.left) / k, (b.top - box.top) / k + (b.height / k + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); } }
    return c;
  };
  S.ready = function (el) { var im = el.tagName === 'IMG' ? [el] : S.all('img', el); return Promise.all([document.fonts ? document.fonts.ready : 0].concat(im.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; }))); };

  /* split text into letters or words. Screen readers still get the whole line */
  S.split = function (off, el, by) {
    var html = el.innerHTML, text = el.textContent.trim().replace(/\s+/g, ' '), label = el.getAttribute('aria-label'), chars = [], words = [];
    if (!el.getAttribute('role') && !/^(H\d|A|BUTTON)$/.test(el.tagName)) el.setAttribute('role', 'text');
    el.setAttribute('aria-label', label || text); el.innerHTML = ''; var hold = S.h('span', 'st-split', '', el); hold.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach(function (w, i, a) { var s = S.h('span', 'st-word', '', hold); words.push(s); if (by === 'words') s.textContent = w; else Array.from(w).forEach(function (ch) { var c = S.h('span', 'st-char', '', s); c.textContent = ch; chars.push(c); }); if (i < a.length - 1) hold.appendChild(document.createTextNode(' ')); });
    off(function () { el.innerHTML = html; if (label) el.setAttribute('aria-label', label); else el.removeAttribute('aria-label'); if (el.getAttribute('role') === 'text') el.removeAttribute('role'); });
    return { chars: chars, words: words, hold: hold, text: text };
  };
  /* 0 when the element enters at the bottom, 1 when it leaves at the top */
  S.progress = function (el, a, b) { var r = el.getBoundingClientRect(), H = innerHeight, t = (H - r.top) / (H + r.height); return a === undefined ? S.clamp(t, 0, 1) : S.clamp((t - a) / (b - a), 0, 1); };
  S.onScroll = function (off, fn) { var q = 0, f = function () { if (!q) q = requestAnimationFrame(function () { q = 0; fn(); }); }; S.on(off, root, 'scroll', f, { passive: true, capture: true }); S.on(off, root, 'resize', f); fn(); };

  /* the theme changed: items that took the site's colours start again in the new ones */
  function retheme() { S.all('[data-studio]').forEach(function (el) { if (!el.__site || !el.__studio) return; el.__studio.stop(); el.__site = false; }); S.scan(); }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* start once every deferred file has run; a file that arrives later starts its own items */
  function boot() { if (S.booted) return; S.booted = true; S.scan(); }
  document.addEventListener('DOMContentLoaded', boot); if (document.readyState === 'complete') setTimeout(boot, 0); else root.addEventListener('load', boot);
})(window);
