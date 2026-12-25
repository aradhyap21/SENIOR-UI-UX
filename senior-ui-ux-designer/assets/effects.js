/* effects.js: browser versions of ten After Effects looks. No dependencies.
 *
 *   <img src="hero.jpg" alt="..." data-fx="mosaic" data-fx-on="view">
 *   Effects.apply(el, 'stretch-wipe', { on: 'click', duration: 1100 })
 *
 * Names: ball-action, pixel-sorter, hotspots, mosaic, stretch-wipe, shake,
 *        dust, minimax, one-framer, particular
 * on:    load | view | hover | click | manual
 *
 * Every effect ends on the untouched element, so a script error, a printed
 * page or reduced motion always leaves the plain picture or text.
 * ball-action, pixel-sorter, hotspots and particular read pixels. Browsers
 * block that for file:// pictures and for other hosts without CORS, so inline
 * the pictures (scripts/inline.py) or serve them from the same site.
 */
(function (root) {
  'use strict';
  var still = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var outCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var inOut = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sheet(w, h) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  }

  /* A canvas laid exactly over the element, without changing layout. */
  function overlay(el, blend) {
    var parent = el.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    var st = c.style;
    st.position = 'absolute'; st.pointerEvents = 'none'; st.margin = '0';
    if (blend) st.mixBlendMode = blend;
    var api = {
      canvas: c, ctx: c.getContext('2d'), w: 0, h: 0,
      fit: function () {
        var w = el.offsetWidth, h = el.offsetHeight;
        var d = Math.min(root.devicePixelRatio || 1, 2);
        d = Math.min(d, Math.sqrt(1600000 / Math.max(1, w * h)));
        st.left = el.offsetLeft + 'px'; st.top = el.offsetTop + 'px';
        st.width = w + 'px'; st.height = h + 'px';
        st.borderRadius = getComputedStyle(el).borderRadius;
        c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d));
        api.w = c.width; api.h = c.height; api.d = d;
      },
      drop: function () { if (c.parentNode) c.parentNode.removeChild(c); }
    };
    api.fit();
    el.insertAdjacentElement('afterend', c);
    return api;
  }

  /* The picture as the page shows it, honouring object-fit and object-position. */
  function picture(img, w, h) {
    var c = sheet(w, h), x = c.getContext('2d');
    var iw = img.naturalWidth || img.videoWidth, ih = img.naturalHeight || img.videoHeight;
    var cs = getComputedStyle(img), fit = cs.objectFit;
    var pos = (cs.objectPosition || '50% 50%').split(' ').map(function (p) {
      return /%$/.test(p) ? parseFloat(p) / 100 : .5;
    });
    if (fit === 'cover' || fit === 'contain') {
      var s = Math[fit === 'cover' ? 'max' : 'min'](c.width / iw, c.height / ih);
      var dw = iw * s, dh = ih * s;
      x.drawImage(img, (c.width - dw) * pos[0], (c.height - dh) * (pos[1] === undefined ? .5 : pos[1]), dw, dh);
    } else x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }

  function pixels(c) { return c.getContext('2d').getImageData(0, 0, c.width, c.height); }
  var lum = function (d, i) { return (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; };

  /* Small working copy: keeps per-pixel work to a few milliseconds a frame. */
  function small(img, w, h, max) {
    var s = Math.min(1, max / w);
    return picture(img, w * s, h * s);
  }

  /* ---- reveals: each returns { duration, draw(t, ctx, w, h) } ------------- */
  var reveal = {};

  /* CC Ball Action: the picture is built from balls that fly together. */
  reveal['ball-action'] = function (img, o, w, h) {
    var cols = o.cols || clamp(Math.round(w / 22), 18, 64), g = w / cols, rows = Math.ceil(h / g);
    var d = pixels(picture(img, cols, rows)).data, r = rng(o.seed || 7), balls = [];
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var i = (y * cols + x) * 4;
      if (d[i + 3] < 20) continue;
      var a = r() * 6.283, s = (o.scatter || .55) * w * (.2 + r());
      balls.push({ x: (x + .5) * g, y: (y + .5) * g, dx: Math.cos(a) * s, dy: Math.sin(a) * s,
        c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', wait: r() * .3 });
    }
    var full = picture(img, w, h);
    return { duration: 1700, draw: function (t, c) {
      c.fillStyle = o.ground || '#fff'; c.fillRect(0, 0, w, h);
      balls.forEach(function (b) {
        var p = clamp((t / .8 - b.wait) / .7, 0, 1), e = 1 - outCubic(p);
        c.fillStyle = b.c; c.beginPath();
        c.arc(b.x + b.dx * e, b.y + b.dy * e, g * (.2 + .3 * p), 0, 6.284); c.fill();
      });
      if (t > .82) { c.globalAlpha = (t - .82) / .18; c.drawImage(full, 0, 0); c.globalAlpha = 1; }
    } };
  };

  /* Pixel Sorter: runs of pixels past a brightness limit, sorted. On a light
   * picture the dark subject is sorted, so the smear is always visible. */
  reveal['pixel-sorter'] = function (img, o, w, h) {
    var vertical = o.direction !== 'horizontal';
    var src = small(img, w, h, 460), sw = src.width, sh = src.height;
    var data = pixels(src), px = new Uint32Array(data.data.buffer), L = new Uint8Array(px.length);
    var sum = 0, i;
    for (i = 0; i < px.length; i++) { L[i] = lum(data.data, i * 4); sum += L[i]; }
    if (o.invert === undefined ? sum / px.length > 135 : o.invert) for (i = 0; i < px.length; i++) L[i] = 255 - L[i];
    var out = new ImageData(sw, sh), op = new Uint32Array(out.data.buffer), tmp = sheet(sw, sh), tx = tmp.getContext('2d');
    var lines = vertical ? sw : sh, len = vertical ? sh : sw, step = vertical ? sw : 1, jump = vertical ? 1 : sw;
    var keys = new Uint32Array(len), full = picture(img, w, h);
    return { duration: 1600, draw: function (t, c) {
      var lo = 20 + 235 * inOut(clamp(t / .9, 0, 1)), k, n, at, end;
      op.set(px);
      for (n = 0; n < lines; n++) {
        at = 0;
        while (at < len) {
          while (at < len && L[n * jump + at * step] < lo) at++;
          end = at;
          while (end < len && L[n * jump + end * step] >= lo) { keys[end] = (L[n * jump + end * step] << 20) | end; end++; }
          if (end - at > 1) {
            keys.subarray(at, end).sort();
            for (k = at; k < end; k++) op[n * jump + k * step] = px[n * jump + (keys[k] & 0xFFFFF) * step];
          }
          at = end + 1;
        }
      }
      tx.putImageData(out, 0, 0);
      c.drawImage(tmp, 0, 0, w, h);
      if (t > .8) { c.globalAlpha = (t - .8) / .2; c.drawImage(full, 0, 0); c.globalAlpha = 1; }
    } };
  };

  /* S_HotSpots: only areas brighter than a threshold; the threshold drops. */
  reveal.hotspots = function (img, o, w, h) {
    var src = small(img, w, h, 520), data = pixels(src), d = data.data, n = d.length / 4;
    var L = new Uint8Array(n), out = new ImageData(src.width, src.height), q = out.data;
    var hist = new Uint32Array(256), i;
    for (i = 0; i < n; i++) { L[i] = lum(d, i * 4); hist[L[i]]++; }
    /* brightness above which the given share of the picture lies */
    function level(share) { var sum = 0, v = 255; while (v > 0 && (sum += hist[v]) < share * n) v--; return v; }
    var tmp = sheet(src.width, src.height), tx = tmp.getContext('2d'), full = picture(img, w, h);
    var tint = o.tint ? hex(o.tint) : null;
    return { duration: 1500, draw: function (t, c) {
      var share = clamp(t / .8, 0, 1), th, i, j, a;
      th = level(o.hold ? (o.share || .22) * outCubic(t) : Math.min(1, .05 + share * .95)) - (share >= 1 ? 30 : 0);
      for (i = 0; i < n; i++) {
        j = i * 4; a = clamp((L[i] - th) * 14, 0, 255);
        q[j] = tint ? tint[0] : d[j]; q[j + 1] = tint ? tint[1] : d[j + 1]; q[j + 2] = tint ? tint[2] : d[j + 2];
        q[j + 3] = a;
      }
      tx.putImageData(out, 0, 0);
      c.fillStyle = o.ground || '#0b0b0b';
      if (o.hold) { c.clearRect(0, 0, w, h); c.globalAlpha = .82 * t; }
      c.fillRect(0, 0, w, h); c.globalAlpha = 1;
      c.drawImage(tmp, 0, 0, w, h);
      if (!o.hold && t > .75) { c.globalAlpha = (t - .75) / .25; c.drawImage(full, 0, 0); c.globalAlpha = 1; }
    } };
  };

  /* Mosaic: coarse blocks that halve until the picture is sharp. */
  reveal.mosaic = function (img, o, w, h) {
    var full = picture(img, w, h), from = o.blocks || 5, steps = o.steps || 7;
    return { duration: 1100, draw: function (t, c) {
      var s = Math.floor(t * steps);
      if (s >= steps) { c.drawImage(full, 0, 0); return; }
      var bw = from * Math.pow(2, s * 6 / steps), tiny = picture(img, bw, bw * h / w);
      c.imageSmoothingEnabled = false; c.drawImage(tiny, 0, 0, w, h); c.imageSmoothingEnabled = true;
    } };
  };

  /* Stretch Wipe: the leading edge is pulled across the rest of the frame. */
  reveal['stretch-wipe'] = function (img, o, w, h) {
    var full = picture(img, w, h), dir = o.direction || 'right';
    return { duration: 1200, draw: function (t, c) {
      var e = inOut(t), p;
      c.clearRect(0, 0, w, h);
      if (dir === 'right') { p = Math.max(1, w * e); c.drawImage(full, 0, 0, p, h, 0, 0, p, h); c.drawImage(full, p - 1, 0, 1, h, p - 1, 0, w - p + 1, h); }
      else if (dir === 'left') { p = Math.min(w - 1, w * (1 - e)); c.drawImage(full, p, 0, w - p, h, p, 0, w - p, h); c.drawImage(full, p, 0, 1, h, 0, 0, p + 1, h); }
      else if (dir === 'down') { p = Math.max(1, h * e); c.drawImage(full, 0, 0, w, p, 0, 0, w, p); c.drawImage(full, 0, p - 1, w, 1, 0, p - 1, w, h - p + 1); }
      else { p = Math.min(h - 1, h * (1 - e)); c.drawImage(full, 0, p, w, h - p, 0, p, w, h - p); c.drawImage(full, 0, p, w, 1, 0, 0, w, p + 1); }
    } };
  };

  /* One Framer: a handful of single treated frames on a cut. The treatments
   * keep a similar brightness, because fast light/dark flashing can trigger
   * seizures (WCAG 2.3.1: never more than three flashes in a second). */
  reveal['one-framer'] = function (img, o, w, h) {
    var full = picture(img, w, h), ink = o.tint || '#e4572e', frames = [
      function (c) { c.drawImage(full, w * .3, h * .22, w * .34, h * .34, 0, 0, w, h); },
      function (c) { for (var i = 0; i < 9; i++) { var y = h * i / 9, s = ((i * 37) % 9 - 4) * w * .035; c.drawImage(full, 0, y, w, h / 9 + 1, s, y, w, h / 9 + 1); } },
      function (c) { c.drawImage(full, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = ink; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; },
      function (c) { for (var i = 0; i < 4; i++) c.drawImage(full, 0, 0, w, h, (i % 2) * w / 2, (i >> 1) * h / 2, w / 2, h / 2); },
      function (c) { c.save(); c.translate(w / 2, h / 2); c.rotate(-.07); c.scale(1.35, 1.35); c.drawImage(full, -w / 2, -h / 2); c.restore(); },
      function (c) { c.drawImage(full, 0, h * .4, w, h * .2, 0, 0, w, h); }
    ];
    var hold = o.hold || 70;
    return { duration: hold * frames.length, draw: function (t, c) {
      c.drawImage(full, 0, 0);
      var i = Math.floor(t * frames.length);
      if (i < frames.length) frames[i](c);
    } };
  };

  /* Trapcode Particular: particles that curl in and settle as the subject. */
  reveal.particular = function (el, o, w, h, d) {
    var src, isPic = 'naturalWidth' in el;
    if (isPic) src = picture(el, w, h);
    else src = lettering(el, w, h, d);
    var data = pixels(src).data, r = rng(o.seed || 3), want = o.count || (isPic ? 9000 : 5200), parts = [], tries = want * 14, bg = [data[0], data[1], data[2]];
    while (parts.length < want && tries--) {
      var x = (r() * w) | 0, y = (r() * h) | 0, i = (y * w + x) * 4;
      if (data[i + 3] < 120) continue;
      /* in a picture, spend particles on the subject and not on the backdrop */
      if (isPic && r() > .1 + (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2])) / 160) continue;
      parts.push({ x: x, y: y, c: 'rgb(' + data[i] + ',' + data[i + 1] + ',' + data[i + 2] + ')', wait: (x / w) * .35 + r() * .2, a: r() * 6.28, s: .6 + r() });
    }
    var dot = o.size ? o.size * d : isPic ? Math.max(2, w / 170) : 1.9 * d;
    return { duration: 2200, draw: function (t, c) {
      if (o.ground) { c.fillStyle = o.ground; c.fillRect(0, 0, w, h); } else c.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        var k = clamp((t / .84 - p.wait) / .45, 0, 1), e = 1 - outCubic(k);
        if (k <= 0) return;
        var swirl = p.a + e * 4, far = e * w * .22 * p.s;
        c.fillStyle = p.c; c.globalAlpha = Math.min(1, k * 3);
        c.fillRect(p.x + Math.cos(swirl) * far - e * w * .16, p.y + Math.sin(swirl) * far * .8, dot, dot);
      });
      c.globalAlpha = 1;
      if (t > .8) { c.globalAlpha = (t - .8) / .2; c.drawImage(src, 0, 0); c.globalAlpha = 1; }
    }, hideSubject: true };
  };

  /* Draws an element's own text line by line, where the browser placed it. */
  function lettering(el, w, h, d) {
    var c = sheet(w, h), x = c.getContext('2d'), cs = getComputedStyle(el), box = el.getBoundingClientRect();
    x.scale(d, d);
    x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    x.fillStyle = cs.color; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node, range = document.createRange(), m = x.measureText('Hg');
    while ((node = walk.nextNode())) {
      var re = /\S+/g, hit;
      while ((hit = re.exec(node.data))) {
        range.setStart(node, hit.index); range.setEnd(node, hit.index + hit[0].length);
        var b = range.getBoundingClientRect(), asc = m.fontBoundingBoxAscent, dsc = m.fontBoundingBoxDescent;
        x.fillText(hit[0], b.left - box.left, b.top - box.top + (b.height + asc - dsc) / 2);
      }
    }
    return c;
  }

  function hex(s) {
    s = s.replace('#', ''); if (s.length === 3) s = s.replace(/./g, '$&$&');
    return [0, 2, 4].map(function (i) { return parseInt(s.substr(i, 2), 16); });
  }

  function tick(ms, draw) {
    var stop = false, raf, done = new Promise(function (ok) {
      var t0;
      (function f(now) {
        if (stop) return ok(false);
        if (now === undefined) { raf = requestAnimationFrame(f); return; }
        t0 = t0 || now;
        var t = clamp((now - t0) / ms, 0, 1);
        draw(t);
        if (t < 1) raf = requestAnimationFrame(f); else ok(true);
      })();
    });
    return { done: done, cancel: function () { stop = true; cancelAnimationFrame(raf); } };
  }

  /* ---- effects that are not reveals --------------------------------------- */

  /* S_Shake: a decaying camera shake. style: normal | twitchy | jumpy */
  function shake(el, o) {
    var amp = o.amount || 14, style = o.style || 'normal', n = 0, r = rng(o.seed || 11), a = [0, 0, 0], b = [0, 0, 0];
    var gap = style === 'jumpy' ? 110 : style === 'twitchy' ? 36 : 58, last = -1;
    var run = tick(o.duration || 620, function (t) {
      var ms = t * (o.duration || 620), i = Math.floor(ms / gap), f = (ms % gap) / gap;
      if (i !== last) { a = b; b = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; last = i; n++; }
      if (style === 'jumpy') f = Math.min(1, f * 5);
      var k = amp * Math.pow(1 - t, 1.6) * (style === 'twitchy' && n % 5 > 2 ? .1 : 1);
      var v = a.map(function (s, q) { return (s + (b[q] - s) * f) * k; });
      el.style.translate = v[0].toFixed(2) + 'px ' + v[1].toFixed(2) + 'px';
      el.style.rotate = (v[2] * .07).toFixed(3) + 'deg';
      if (t === 1) { el.style.translate = ''; el.style.rotate = ''; }
    });
    return run;
  }

  /* Minimax: the same maths as the plug-in. Each pixel takes the lowest or
   * highest value within a radius. op: 'erode' (min) or 'dilate' (max). */
  function minimax(el, o) {
    var id = 'fx-mm-' + (++uid), svg = document.createElementNS(NS, 'svg'), was = el.style.filter;
    svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML = '<filter id="' + id + '" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="' + (o.op || ('naturalWidth' in el ? 'erode' : 'dilate')) + '" radius="0"/></filter>';
    document.body.appendChild(svg);
    var fe = svg.querySelector('feMorphology'), max = o.radius || ('naturalWidth' in el ? 18 : 9);
    function set(t) { fe.setAttribute('radius', Math.round(max * (1 - outCubic(t)))); }
    set(0); el.style.filter = 'url(#' + id + ')';
    function end() { el.style.filter = was; svg.remove(); }
    return { start: function () {
      var run = tick(o.duration || 1000, set); run.done.then(end); return run;
    }, end: end };
  }

  /* Dust overlay: film dust, hairs and the odd scratch, at 12 frames a second. */
  function dust(el, o) {
    var lay = overlay(el, o.blend || 'screen'), c = lay.ctx, r = rng(o.seed || 5), on = false, timer, amount = o.amount || 1;
    lay.canvas.style.opacity = o.opacity || .7;
    function frame() {
      var w = lay.w, h = lay.h, u = lay.d, i, x, y, n;
      c.clearRect(0, 0, w, h); c.fillStyle = c.strokeStyle = o.color || '#fff';
      for (i = 0, n = amount * w * h / (26000 * u); i < n; i++) {
        c.globalAlpha = .25 + r() * .6; x = r() * w; y = r() * h;
        c.beginPath(); c.ellipse(x, y, (.3 + r() * r() * 1.8) * u, (.3 + r() * 1.1) * u, r() * 3, 0, 6.3); c.fill();
      }
      for (i = 0, n = r() * 3 * amount; i < n; i++) {
        c.globalAlpha = .3 + r() * .4; c.lineWidth = (.5 + r() * .7) * u; x = r() * w; y = r() * h;
        c.beginPath(); c.moveTo(x, y);
        c.bezierCurveTo(x + (r() - .5) * 60 * u, y + r() * 30 * u, x + (r() - .5) * 80 * u, y + (r() - .5) * 50 * u, x + (r() - .5) * 90 * u, y + (r() - .3) * 60 * u); c.stroke();
      }
      if (r() < .12 * amount) { c.globalAlpha = .22; c.fillRect(r() * w, 0, u, h); }
      c.globalAlpha = 1;
    }
    function set(run) { if (run === on) return; on = run; clearInterval(timer); if (on && !still.matches) timer = setInterval(frame, 83); }
    frame();
    var io = new IntersectionObserver(function (e) { set(e[0].isIntersecting && !document.hidden); });
    io.observe(el);
    var ro = new ResizeObserver(function () { lay.fit(); frame(); }); ro.observe(el);
    return { play: function () { set(true); }, stop: function () { set(false); io.disconnect(); ro.disconnect(); lay.drop(); } };
  }

  /* Particular as weather: a slow emitter drifting over a picture or panel. */
  function drift(el, o) {
    var lay = overlay(el, o.blend), c = lay.ctx, r = rng(o.seed || 9), parts = [], raf, on = false, n = o.count || 90, T = 0;
    function born(p) { p.x = r(); p.y = r(); p.z = .3 + r(); p.a = r() * 6.28; return p; }
    while (parts.length < n) parts.push(born({}));
    function frame() {
      T += .004; c.clearRect(0, 0, lay.w, lay.h); c.fillStyle = o.color || '#fff';
      parts.forEach(function (p) {
        p.x += Math.sin(p.a + T * 3 + p.y * 5) * .0006 * p.z + (o.wind || .0002);
        p.y -= .0007 * p.z * (o.speed || 1);
        if (p.y < -.02) { p.y = 1.02; p.x = r(); } if (p.x > 1.02) p.x = -.02;
        c.globalAlpha = .2 + .5 * p.z * Math.abs(Math.sin(p.a + T * 4));
        c.beginPath(); c.arc(p.x * lay.w, p.y * lay.h, p.z * (o.size || 1.6) * lay.d, 0, 6.3); c.fill();
      });
      if (on) raf = requestAnimationFrame(frame);
    }
    function set(run) { if (run === on) return; on = run; cancelAnimationFrame(raf); if (on && !still.matches) frame(); }
    on = false; frame();
    var io = new IntersectionObserver(function (e) { set(e[0].isIntersecting); }); io.observe(el);
    var ro = new ResizeObserver(function () { lay.fit(); if (!on || still.matches) { on = false; frame(); } }); ro.observe(el);
    return { play: function () { set(true); }, stop: function () { set(false); io.disconnect(); ro.disconnect(); lay.drop(); } };
  }

  /* ---- wiring --------------------------------------------------------------- */

  function apply(el, name, o) {
    o = Object.assign({ on: 'view' }, o || {});
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) return null;
    if (name === 'dust') return dust(el, o);
    if (name === 'particular' && o.mode === 'drift') return drift(el, o);
    if (still.matches || name === 'none') return { play: function () {}, stop: function () {} };

    var lay = null, fx = null, run = null, mm = null, ready;
    var isPic = 'naturalWidth' in el, held = name === 'hotspots' && o.on === 'hover';
    if (held) o.hold = true;
    /* waiting for scroll or load: show the first frame, not a flash of the end */
    var waits = o.on === 'view' || o.on === 'load';

    function clean() { if (lay) { lay.drop(); lay = null; } if (fx && fx.hideSubject) el.style.opacity = ''; if (mm) { mm.end(); mm = null; } }
    function prime() {
      clean();
      if (name === 'minimax') { mm = minimax(el, o); return true; }
      if (!reveal[name]) throw new Error('Unknown effect: ' + name);
      lay = overlay(el);
      try { fx = reveal[name](el, o, lay.w, lay.h, lay.d); fx.draw(0, lay.ctx); }
      catch (err) { console.warn('effects.js: ' + name + ' skipped (' + err.message + ')'); clean(); return false; }
      /* a picture blended into the page (multiply and so on) keeps that look */
      var mix = getComputedStyle(el).mixBlendMode;
      if (mix && mix !== 'normal') { lay.canvas.style.mixBlendMode = mix; fx.hideSubject = true; }
      if (fx.hideSubject) el.style.opacity = 0;
      return true;
    }
    function play() {
      if (run) run.cancel();
      if (name === 'shake') { run = shake(el, o); return run.done; }
      return ready.then(function () {
        if (name === 'minimax') { if (!mm) prime(); var m = mm; mm = null; run = m.start(); return run.done; }
        if ((!lay || !waits) && !prime()) return;
        waits = false;
        run = tick(o.duration || fx.duration, function (t) { if (lay) fx.draw(t, lay.ctx); });
        return run.done.then(function (ended) { if (ended && !held) clean(); });
      });
    }
    ready = Promise.all([isPic && el.decode ? el.decode().catch(function () {}) : null, document.fonts ? document.fonts.ready : null]);

    if (o.on === 'load') { ready.then(function () { if (name !== 'shake') prime(); play(); }); }
    else if (o.on === 'view') {
      ready.then(function () {
        if (name !== 'shake') prime();
        var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: o.threshold_view || .35 });
        io.observe(el);
      });
      root.addEventListener('beforeprint', clean);
    } else if (o.on === 'hover') {
      var host = el.closest('a,button,figure') || el;
      host.addEventListener('pointerenter', play);
      host.addEventListener('focusin', play);
      if (held) ['pointerleave', 'focusout'].forEach(function (k) { host.addEventListener(k, function () { if (run) run.cancel(); clean(); }); });
    } else if (o.on === 'click') (el.closest('a,button,figure') || el).addEventListener('click', play);

    return { play: play, stop: function () { if (run) run.cancel(); clean(); } };
  }

  function scan(scope) {
    (scope || document).querySelectorAll('[data-fx]').forEach(function (el) {
      if (el.__fx) return;
      var o = {}; try { o = JSON.parse(el.dataset.fxOpts || '{}'); } catch (e) { console.warn('effects.js: bad data-fx-opts', el); }
      if (el.dataset.fxOn) o.on = el.dataset.fxOn;
      el.__fx = apply(el, el.dataset.fx, o);
    });
  }

  root.Effects = { apply: apply, scan: scan, names: ['ball-action', 'pixel-sorter', 'hotspots', 'mosaic', 'stretch-wipe', 'shake', 'dust', 'minimax', 'one-framer', 'particular'] };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scan(); }); else scan();
})(window);
