/* styles.js: generators for the style treatments. No dependencies.
 * Every picture is made from a seed, so the same seed gives the same art. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)');
  function rng(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function add(p, tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; }
  function el(q) { return typeof q === 'string' ? document.querySelector(q) : q; }
  function defs(html) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.setAttribute('aria-hidden', 'true'); s.style.position = 'absolute'; s.innerHTML = html; document.body.prepend(s); }

  /* Tissue paper. sheets: [{ color, box: [left, top, width, height] in %, turn }] */
  function tissue(host, o) {
    host = el(host); host.classList.add('tissue');
    (o.sheets || []).forEach(function (s, n) {
      var r = rng((o.seed || 1) * 97 + n * 13), d = document.createElement('span'), c = document.createElement('canvas'), i;
      d.className = 'tissue-sheet'; d.setAttribute('aria-hidden', 'true');
      d.style.cssText += ';--sheet:' + s.color + ';left:' + s.box[0] + '%;top:' + s.box[1] + '%;width:' + s.box[2] + '%;height:' + s.box[3] + '%;rotate:' + (s.turn || 0) + 'deg';
      var edge = [], N = 26;
      for (i = 0; i < N; i++) edge.push((i / N * 100) + '% ' + (r() * 1.6) + '%');
      for (i = 0; i < N; i++) edge.push((100 - r() * 1.4) + '% ' + (i / N * 100) + '%');
      for (i = 0; i < N; i++) edge.push((100 - i / N * 100) + '% ' + (100 - r() * 1.6) + '%');
      for (i = 0; i < N; i++) edge.push((r() * 1.4) + '% ' + (100 - i / N * 100) + '%');
      d.style.clipPath = 'polygon(' + edge.join(',') + ')';
      /* creases: flat facets, each a slightly different grey, blended softly */
      c.width = 700; c.height = 520; var x = c.getContext('2d'), pts = [];
      x.fillStyle = '#808080'; x.fillRect(0, 0, 700, 520);
      for (i = 0; i < 150; i++) {
        var px = r() * 700, py = r() * 520, a = r() * 6.3, l = 30 + r() * 170, b = a + .25 + r() * .8, m = 20 + r() * 150;
        x.globalAlpha = .1 + r() * .24; x.fillStyle = r() < .5 ? '#fff' : '#000';
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.lineTo(px + Math.cos(b) * m, py + Math.sin(b) * m); x.fill();
        x.globalAlpha = .5; x.strokeStyle = r() < .6 ? '#fff' : '#333'; x.lineWidth = .7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      }
      d.appendChild(c); host.prepend(d);
    });
  }

  /* Motion blur while something moves fast. from: distance in px, axis: x | y */
  var made = false;
  function whip(q, o) {
    var n = el(q); o = Object.assign({ from: -260, axis: 'x', duration: 620, blur: 26 }, o || {});
    if (still.matches) return Promise.resolve();
    if (!made) { defs('<filter id="whip-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="0 0"/></filter>'); made = true; }
    var g = document.querySelector('#whip-blur feGaussianBlur'), t0, was = 0;
    n.style.filter = 'url(#whip-blur)';
    return new Promise(function (ok) {
      requestAnimationFrame(function f(now) {
        t0 = t0 || now; var t = Math.min(1, (now - t0) / o.duration), e = 1 - Math.pow(1 - t, 4), v = Math.pow(1 - t, 3) * o.blur;
        n.style.translate = o.axis === 'x' ? o.from * (1 - e) + 'px 0' : '0 ' + o.from * (1 - e) + 'px';
        g.setAttribute('stdDeviation', o.axis === 'x' ? v + ' 0' : '0 ' + v);
        if (t < 1) requestAnimationFrame(f); else { n.style.filter = n.style.translate = ''; ok(); }
      });
    });
  }

  /* Spring blooms. flowers: [{ x, y, size, petals, color, heart }] in viewBox units */
  function bloom(q, o) {
    var s = el(q), vb = s.viewBox.baseVal, r = rng(o.seed || 2); s.classList.add('bloom');
    (o.flowers || []).forEach(function (f) {
      var base = f.root === undefined ? f.x + (r() - .5) * 60 : f.root, foot = vb.y + vb.height;
      if (f.stem !== null) {
        add(s, 'path', { d: 'M' + base + ' ' + foot + ' C' + base + ' ' + (foot - (foot - f.y) * .5) + ' ' + f.x + ' ' + (f.y + (foot - f.y) * .45) + ' ' + f.x + ' ' + f.y, fill: 'none', stroke: f.stem || '#2f5d3a', 'stroke-width': f.size * .055, 'stroke-linecap': 'round', pathLength: 1, 'class': 'stem' });
      }
      var g = add(s, 'g', { transform: 'translate(' + f.x + ' ' + f.y + ')' }), n = f.petals || 9, k = 0;
      [[1, n, f.color], [.66, n, f.inner || f.color]].forEach(function (ringOf, j) {
        for (var i = 0; i < ringOf[1]; i++) {
          var L = f.size * .5 * ringOf[0] * (.92 + r() * .16), W = L * (f.width || .46), a = 360 / ringOf[1] * (i + j * .5) + (r() - .5) * 6;
          var h = add(g, 'g', { transform: 'rotate(' + a.toFixed(1) + ')' });
          var p = add(h, 'path', { d: 'M0 0 C' + (-W) + ' ' + (-L * .35) + ' ' + (-W * .8) + ' ' + (-L) + ' ' + (-W * .1) + ' ' + (-L * .97) + ' L0 ' + (-L * .9) + ' L' + (W * .1) + ' ' + (-L * .97) + ' C' + (W * .8) + ' ' + (-L) + ' ' + W + ' ' + (-L * .35) + ' 0 0Z', fill: ringOf[2], stroke: f.vein || 'rgb(0 0 0 / .16)', 'stroke-width': f.size * .006, 'class': 'petal' });
          p.style.setProperty('--n', 8 + k++);
        }
      });
      for (var i = 0; i < 22; i++) { var a = i * 2.4, d = Math.sqrt(i / 22) * f.size * .085; add(g, 'circle', { cx: Math.cos(a) * d, cy: Math.sin(a) * d, r: f.size * .013, fill: f.heart || '#f2b632' }); }
    });
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); s.classList.add('is-open'); } }, { threshold: .25 }); io.observe(s);
  }

  /* Elemental folk: a mirrored tree-of-life band in flat colour.
   * colors: [stem, flower, flower 2, bird] ; repeat: how many motifs across */
  function folk(q, o) {
    var s = el(q), n = o.repeat || 3, c = o.colors || ['#1f4d3a', '#c8402f', '#e0a32e', '#23456b'], W = 240, H = 200;
    s.classList.add('folk'); s.setAttribute('viewBox', '0 0 ' + W * n + ' ' + H);
    function leaf(g, x, y, l, a, f) { add(g, 'path', { d: 'M0 0C' + l * .3 + ' ' + -l * .34 + ' ' + l * .8 + ' ' + -l * .28 + ' ' + l + ' 0C' + l * .8 + ' ' + l * .28 + ' ' + l * .3 + ' ' + l * .34 + ' 0 0Z', fill: f, transform: 'translate(' + x + ' ' + y + ') rotate(' + a + ')' }); }
    function flower(g, x, y, r, f, h) {
      for (var i = 0; i < 8; i++) add(g, 'ellipse', { cx: 0, cy: -r * .62, rx: r * .24, ry: r * .4, fill: f, transform: 'translate(' + x + ' ' + y + ') rotate(' + i * 45 + ')' });
      add(g, 'circle', { cx: x, cy: y, r: r * .26, fill: h });
    }
    function tulip(g, x, y, r, f, h, a) {
      var t = add(g, 'g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + a + ')' });
      add(t, 'path', { d: 'M0 0C' + -r + ' ' + -r * .2 + ' ' + -r + ' ' + -r + ' ' + -r * .8 + ' ' + -r * 1.4 + 'L' + -r * .35 + ' ' + -r * .9 + 'L0 ' + -r * 1.55 + 'L' + r * .35 + ' ' + -r * .9 + 'L' + r * .8 + ' ' + -r * 1.4 + 'C' + r + ' ' + -r + ' ' + r + ' ' + -r * .2 + ' 0 0Z', fill: f });
      add(t, 'circle', { cx: 0, cy: -r * .5, r: r * .17, fill: h });
    }
    function half(g, k) {
      add(g, 'path', { d: 'M0 150C26 146 62 138 66 104M0 118C18 114 34 100 36 74', fill: 'none', stroke: c[0], 'stroke-width': 5, 'stroke-linecap': 'round' });
      leaf(g, 22, 146, 30, 28, c[0]); leaf(g, 50, 132, 26, -8, c[0]); leaf(g, 14, 114, 24, 26, c[0]); leaf(g, 0, 172, 40, -14, c[0]);
      tulip(g, 66, 106, 17, c[1], c[2], 14); flower(g, 37, 64, 19, c[2], c[1]);
      if (k % 2 === 0) { /* a bird facing the stem */
        add(g, 'path', { d: 'M74 52C70 36 82 26 94 30C110 34 114 48 108 58L118 76L100 70C88 74 76 66 74 52Z', fill: c[3] });
        add(g, 'path', { d: 'M86 48C94 46 102 52 100 62C92 64 86 58 86 48Z', fill: c[2] }); add(g, 'path', { d: 'M75 44L64 47L74 51Z', fill: c[1] }); add(g, 'circle', { cx: 83, cy: 41, r: 2.4, fill: '#fff' });
      } else { leaf(g, 92, 60, 26, -60, c[3]); leaf(g, 92, 60, 26, -120, c[3]); leaf(g, 92, 60, 26, -90, c[1]); }
      flower(g, 104, 164, 13, c[1], c[2]);
    }
    for (var i = 0; i < n; i++) {
      var g = add(s, 'g', { transform: 'translate(' + (W * i + W / 2) + ' 0)' });
      add(g, 'path', { d: 'M0 184V44', stroke: c[0], 'stroke-width': 7, 'stroke-linecap': 'round' });
      half(add(g, 'g', {}), i); half(add(g, 'g', { transform: 'scale(-1 1)' }), i);
      flower(g, 0, 32, 28, c[1], c[2]);
    }
  }

  /* Torn paper edge. sides: any of 'top right bottom left' */
  function tear(q, o) {
    var n = el(q); o = Object.assign({ sides: 'bottom', depth: 12, seed: 4 }, o || {});
    function cut() {
      var r = rng(o.seed), w = n.offsetWidth, h = n.offsetHeight, p = [], step = 9, x, d = o.depth, j = 0;
      var bite = function () { j = j * .72 + (r() - .5) * d * .7; return Math.min(d, Math.max(0, d * .5 + j)); }, on = function (s) { return o.sides.indexOf(s) > -1; };
      for (x = 0; x <= w; x += step) p.push([x, on('top') ? bite() : 0]);
      for (x = 0; x <= h; x += step) p.push([w - (on('right') ? bite() : 0), x]);
      for (x = w; x >= 0; x -= step) p.push([x, h - (on('bottom') ? bite() : 0)]);
      for (x = h; x >= 0; x -= step) p.push([on('left') ? bite() : 0, x]);
      n.style.clipPath = 'polygon(' + p.map(function (a) { return a[0].toFixed(1) + 'px ' + a[1].toFixed(1) + 'px'; }).join(',') + ')';
    }
    new ResizeObserver(cut).observe(n);
  }

  /* Acidwave: liquid contour bands with hard edges. colors: 3 to 6 flat colours */
  function acid(q, o) {
    var c = el(q), x = c.getContext('2d'), cols = o.colors || ['#0a0a0a', '#c6ff00', '#0a0a0a', '#ff3df2', '#f4f4f0'], t = o.seed || 0, raf, on = false, w, h, img, last = 0;
    var rgb = cols.map(function (s) { return parseInt(s.slice(5, 7) + s.slice(3, 5) + s.slice(1, 3), 16) | 0xFF000000; });
    function size() { var b = c.getBoundingClientRect(), k = Math.min(1, 640 / Math.max(1, b.width)); w = c.width = Math.max(2, b.width * k | 0); h = c.height = Math.max(2, b.height * k | 0); img = x.createImageData(w, h); }
    function draw() {
      var d = new Uint32Array(img.data.buffer), z = (o.zoom || 1) * 5 / w, i = 0, X, Y, u, v, a, b, f, bands = o.bands || 9;
      for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
        u = X * z; v = Y * z;
        a = Math.sin(u * 1.3 + t + 1.6 * Math.sin(v * .9 + t * .6)); b = Math.sin(v * 1.7 - t * .7 + 1.8 * Math.sin(u * .8 - t * .4 + a));
        f = (a + b + 2) * .25 * bands; d[i++] = rgb[(f | 0) % rgb.length];
      }
      x.putImageData(img, 0, 0);
    }
    function loop(now) { if (!on) return; if (now - last > 40) { last = now; t += .012 * (o.speed || 1); draw(); } raf = requestAnimationFrame(loop); }
    size(); draw();
    new ResizeObserver(function () { size(); draw(); }).observe(c);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting && !still.matches; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(c);
  }

  function rough(o) { o = o || {}; if (document.getElementById('rough')) return; defs('<filter id="rough" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="' + (o.frequency || .022) + '" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="' + (o.amount || 6) + '"/></filter>'); }

  root.Styles = { tissue: tissue, whip: whip, bloom: bloom, folk: folk, tear: tear, acid: acid, rough: rough };
})(window);
