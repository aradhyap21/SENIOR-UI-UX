/* interactions.js: behaviour for interactions.css. No dependencies.
 * Markup it looks for on load:
 *   [data-roll] letter roll      .trace tracing line       .tilt lift and tilt
 *   .pen pen underline           .hop selection hop        .tabs sliding tabs
 *   .field instant form tick     [data-count] count up     [data-reveal] scroll reveal
 *   [data-ring] on <body>        [data-bookbar="#cta"] on the bar
 * Called by the page: Interact.send(button, promise), Interact.basketFly(img, basket) */
(function (root) {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var all = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* Letter roll: the text is read once, as a whole word, by screen readers */
  function roll(el) {
    var text = el.textContent.trim(), box = document.createElement('span');
    box.className = 'roll'; box.setAttribute('aria-hidden', 'true');
    Array.from(text).forEach(function (ch, i) {
      var s = document.createElement('i'); s.textContent = s.dataset.c = ch; s.style.setProperty('--n', i); box.appendChild(s);
    });
    el.setAttribute('aria-label', text); el.textContent = ''; el.appendChild(box);
  }

  function trace(el) {
    var r = parseFloat(getComputedStyle(el).borderRadius) || 0;
    var s = svg('svg', { 'class': 'trace-line', 'aria-hidden': 'true' });
    svg('rect', { x: 0, y: 0, width: '100%', height: '100%', rx: r, pathLength: 1 }, s);
    el.appendChild(s);
  }

  function tilt(el) {
    if (!matchMedia('(hover: hover)').matches || still.matches) return;
    var max = +el.dataset.tilt || 7;
    el.addEventListener('pointermove', function (e) {
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      el.classList.add('is-over');
      el.style.setProperty('--ry', (x * max * 2).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * max * 2).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('is-over'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  }

  var strokes = ['M2 7 C40 2 70 10 104 5 S170 3 198 7', 'M2 5 C30 9 66 2 98 6 S160 9 198 4', 'M3 8 C50 3 120 3 197 5 C150 6 110 8 84 10'];
  function pen(el, i) {
    var s = svg('svg', { viewBox: '0 0 200 12', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    svg('path', { d: strokes[i % strokes.length], pathLength: 1 }, s);
    el.appendChild(s);
  }

  function hop(group) {
    var mark = document.createElement('span'), was = null;
    mark.className = 'hop-mark'; mark.setAttribute('aria-hidden', 'true'); group.prepend(mark);
    function go(jump) {
      var inp = group.querySelector('input:checked'); if (!inp) { mark.style.width = 0; return; }
      var g = group.getBoundingClientRect(), l = inp.closest('label').getBoundingClientRect(), to = { x: l.left - g.left, y: l.top - g.top, w: l.width, h: l.height };
      mark.style.width = to.w + 'px'; mark.style.height = to.h + 'px';
      mark.style.transform = 'translate(' + to.x + 'px,' + to.y + 'px)';
      if (jump && was && !still.matches) {
        var mx = (was.x + to.x) / 2, my = Math.min(was.y, to.y) - 16;
        mark.animate([
          { transform: 'translate(' + was.x + 'px,' + was.y + 'px)', easing: 'cubic-bezier(.3,0,.6,1)' },
          { transform: 'translate(' + mx + 'px,' + my + 'px) scale(.92,1.04)', easing: 'cubic-bezier(.4,0,.7,1)' },
          { transform: 'translate(' + to.x + 'px,' + to.y + 'px) scale(1.06,.92)', offset: .86 },
          { transform: 'translate(' + to.x + 'px,' + to.y + 'px)' }], { duration: 340 });
      }
      was = to;
    }
    group.addEventListener('change', function () { go(true); });
    var ro = new ResizeObserver(function () { go(false); }); ro.observe(group); all('label', group).forEach(function (l) { ro.observe(l); });
    go(false);
  }

  /* <div class="tabs" role="tablist"><button role="tab" aria-controls="id">... */
  function tabs(list) {
    var btns = all('[role=tab]', list), line = document.createElement('span');
    line.className = 'tab-line'; line.setAttribute('aria-hidden', 'true'); list.appendChild(line);
    function pick(b, focus) {
      btns.forEach(function (x) {
        var on = x === b, panel = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; if (panel) panel.hidden = !on;
      });
      line.style.transform = 'translateX(' + b.offsetLeft + 'px) scaleX(' + b.offsetWidth + ')';
      if (focus) b.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
        e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length], true);
      });
    });
    var cur = function () { return btns.find(function (b) { return b.getAttribute('aria-selected') === 'true'; }) || btns[0]; };
    pick(cur());
    /* watch the labels too: they change width when the web font arrives */
    var ro = new ResizeObserver(function () { pick(cur()); }); ro.observe(list); btns.forEach(function (b) { ro.observe(b); });
  }

  /* Instant form tick: praise early, complain only after the person leaves the box */
  function field(f) {
    var inp = f.querySelector('input,textarea,select'), box = inp.closest('.field-box') || inp.parentElement;
    var s = svg('svg', { 'class': 'field-tick', viewBox: '0 0 20 20', 'aria-hidden': 'true' });
    svg('path', { d: 'M3 10.5 8 15.5 17 5' }, s); box.appendChild(s);
    var err = f.querySelector('.field-error'), touched = false;
    if (err) { err.id = err.id || inp.id + '-error'; inp.setAttribute('aria-describedby', err.id); err.setAttribute('aria-live', 'polite'); }
    function check() {
      var ok = inp.checkValidity(), full = inp.value.trim() !== '';
      f.classList.toggle('is-good', ok && full);
      var bad = touched && !ok; f.classList.toggle('is-bad', bad); inp.setAttribute('aria-invalid', bad);
      if (err) err.textContent = bad ? (inp.dataset.error || inp.validationMessage) : '';
    }
    inp.addEventListener('input', check);
    inp.addEventListener('blur', function () { if (inp.value) { touched = true; check(); } });
    inp.addEventListener('invalid', function (e) { e.preventDefault(); touched = true; check(); var first = inp.form && inp.form.querySelector(':invalid'); if (first === inp) inp.focus(); });
  }

  /* Count up: the true figure is in the HTML, so it is right without scripts */
  function count(el) {
    var end = parseFloat(el.dataset.count), final = el.textContent, dec = (el.dataset.count.split('.')[1] || '').length;
    if (isNaN(end) || still.matches) return;
    var pre = final.match(/^[^\d]*/)[0], post = final.match(/[^\d]*$/)[0], fmt = new Intl.NumberFormat(document.documentElement.lang || undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    seen(el, function () {
      var t0 = performance.now();
      (function f(now) {
        var t = Math.min(1, Math.max(0, (now - t0) / 1100)), e = 1 - Math.pow(1 - t, 4);
        el.textContent = t < 1 ? pre + fmt.format(end * e) + post : final;
        if (t < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  function seen(el, fn, opt) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, opt || { threshold: .4 });
    io.observe(el);
  }

  function reveals() {
    var els = all('[data-reveal]'); if (!els.length || still.matches) return;
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    /* watch the box, which clip-path does not shrink */
    els.forEach(function (el) { io.observe(el); });
  }

  function ring() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || still.matches) return;
    var r = document.createElement('div'), x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    r.className = 'ring'; r.setAttribute('aria-hidden', 'true'); document.body.appendChild(r);
    function step() { cx += (x - cx) * .22; cy += (y - cy) * .22; r.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)'; raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(step) : 0; }
    addEventListener('pointermove', function (e) {
      if (!r.classList.contains('is-on')) { cx = e.clientX; cy = e.clientY; r.classList.add('is-on'); }
      x = e.clientX; y = e.clientY; r.classList.toggle('is-hot', !!(e.target.closest && e.target.closest('a,button,label,summary')));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { r.classList.remove('is-on'); });
  }

  function bookbar(bar) {
    var cta = document.querySelector(bar.dataset.bookbar); if (!cta) return;
    new IntersectionObserver(function (e) { bar.classList.toggle('is-up', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe(cta);
  }

  /* Send to sent. Pass the actual request, so "Sent" is only shown when it is true. */
  function send(btn, job, words) {
    var w = Object.assign({ sending: 'Sending', sent: 'Sent', idle: null }, words || {});
    var label = btn.querySelector('.send-label') || btn, idle = w.idle || label.textContent;
    if (!btn.querySelector('.send-tick') && label !== btn) { var s = svg('svg', { 'class': 'send-tick', viewBox: '0 0 20 20', 'aria-hidden': 'true' }, btn); svg('path', { d: 'M3 10.5 8 15.5 17 5' }, s); }
    btn.dataset.state = 'sending'; btn.setAttribute('aria-disabled', 'true'); label.setAttribute('aria-live', 'polite'); label.textContent = w.sending;
    return Promise.resolve(job).then(function (v) { btn.dataset.state = 'sent'; label.textContent = w.sent; return v; },
      function (e) { btn.dataset.state = 'idle'; btn.removeAttribute('aria-disabled'); label.textContent = idle; throw e; });
  }

  /* Basket fly: a copy of the product picture arcs into the basket */
  function basketFly(from, basket) {
    var c = basket.querySelector('.basket-count');
    function land() { if (!c) return; c.textContent = (+c.textContent || 0) + 1; c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); }
    if (still.matches) { land(); return Promise.resolve(); }
    var a = from.getBoundingClientRect(), b = basket.getBoundingClientRect(), g = from.cloneNode(true), w = Math.min(a.width, 160), h = w * a.height / a.width;
    g.removeAttribute('id'); g.removeAttribute('data-fx'); g.alt = '';
    g.style.cssText = 'position:fixed;z-index:200;margin:0;pointer-events:none;object-fit:cover;left:0;top:0;width:' + w + 'px;height:' + h + 'px';
    document.body.appendChild(g);
    var x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2, k = [], i, t;
    for (i = 0; i <= 16; i++) { t = i / 16; k.push({ transform: 'translate(' + (x0 + (x1 - x0) * t) + 'px,' + (y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 90) + 'px) rotate(' + (t * 14) + 'deg) scale(' + (1 - t * .86) + ')' }); }
    return g.animate(k, { duration: 680, easing: 'cubic-bezier(.4,0,.7,1)' }).finished.then(function () { g.remove(); land(); });
  }

  function start(scope) {
    all('[data-roll]', scope).forEach(roll); all('.trace', scope).forEach(trace); all('.tilt', scope).forEach(tilt);
    all('.pen', scope).forEach(pen); all('.hop', scope).forEach(hop); all('.tabs', scope).forEach(tabs);
    all('.field', scope).forEach(field); all('[data-count]', scope).forEach(count);
    all('[data-bookbar]', scope).forEach(bookbar); reveals();
    if (document.body.hasAttribute('data-ring')) ring();
  }
  root.Interact = { start: start, send: send, basketFly: basketFly };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(); }); else start();
})(window);
