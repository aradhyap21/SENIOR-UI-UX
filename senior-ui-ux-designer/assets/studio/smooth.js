/* smooth.js: smooth scrolling and scroll-linked motion. Needs core.js and studio.css.
 *   Smooth.start({ ease: .11 })      eased wheel scrolling, on by default for a mouse wheel
 *   <img data-parallax="0.15">       drifts against the scroll (-0.4 to 0.4)
 *   <section data-pin="2">           holds its first child on screen for 2 extra screens; --p goes 0 to 1
 *   <body data-progress>             reading progress line
 *   [data-reveal] from interactions.js still works for mask reveals
 * It moves the page's own scroll position, so find-in-page, the keyboard, links, sticky
 * parts and screen readers keep working. Touch and trackpads keep the system's own feel. */
(function (root, S) {
  'use strict';
  var on = false, to = 0, at = 0, raf = 0, k = .11, was = 0, off = [];
  var reg = function (f) { off.push(f); return f; };
  function max() { return document.documentElement.scrollHeight - innerHeight; }
  /* eased by time, so it feels the same on a slow phone and a fast screen */
  function run(now) { var d = Math.min(.1, was ? (now - was) / 1000 : .016); was = now; at = S.lerp(at, to, 1 - Math.pow(1 - k, d * 60)); if (Math.abs(to - at) < .4) at = to; root.scrollTo({ top: at, behavior: 'instant' }); raf = at === to ? 0 : requestAnimationFrame(run); }
  function go(y) { to = S.clamp(y, 0, max()); if (S.still) { root.scrollTo(0, to); at = to; return; } if (!raf) { at = scrollY; was = 0; raf = requestAnimationFrame(run); } }
  function inner(n, d) { for (; n && n !== document.body && n.nodeType === 1; n = n.parentElement) { if (n.hasAttribute('data-native-scroll')) return true; if (n.scrollHeight > n.clientHeight + 1) { var o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && (d > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true; } } return false; }
  function start(o) {
    o = o || {}; if (on) return; on = true; k = o.ease || .11;
    if (!S.still) S.on(reg, root, 'wheel', function (e) {
      if (e.ctrlKey || e.shiftKey || e.defaultPrevented || inner(e.target, e.deltaY)) return;
      /* small, frequent steps come from a trackpad, which is smooth already */
      if (e.deltaMode === 0 && Math.abs(e.deltaY) < 50 && !raf) return;
      e.preventDefault(); if (!raf) to = scrollY; go(to + e.deltaY * (e.deltaMode === 1 ? 32 : 1) * (o.speed || 1));
    }, { passive: false });
    S.on(reg, root, 'keydown pointerdown touchstart', function () { if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { passive: true });
    S.on(reg, document, 'click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2 || e.metaKey || e.ctrlKey) return; var t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (!t) return; e.preventDefault(); var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; go(t.getBoundingClientRect().top + scrollY - pad); if (location.hash !== a.hash) try { history.pushState(null, '', a.hash); } catch (x) {} if (!t.hasAttribute('tabindex')) t.tabIndex = -1; t.focus({ preventScroll: true }); });
  }
  function link(scope) {
    var P = S.all('[data-parallax]', scope), N = S.all('[data-pin]', scope), bar = document.body.hasAttribute('data-progress') ? S.h('div', 'st-progress', '', document.body) : null; if (bar) bar.setAttribute('aria-hidden', 'true');
    N.forEach(function (n) { n.style.height = (1 + (+n.dataset.pin || 1)) * 100 + 'vh'; });
    if (!P.length && !N.length && !bar) return;
    S.onScroll(reg, function () { var H = innerHeight; P.forEach(function (n) { if (S.still) return; var r = n.getBoundingClientRect(), y0 = r.top - (n.__y || 0), v = (y0 + r.height / 2 - H / 2) * -(+n.dataset.parallax); if (r.bottom < -H || r.top > H * 2) return; n.__y = v; n.style.translate = '0 ' + v.toFixed(1) + 'px'; }); N.forEach(function (n) { var r = n.getBoundingClientRect(); n.style.setProperty('--p', S.clamp(-r.top / Math.max(1, r.height - H), 0, 1).toFixed(4)); }); if (bar) bar.style.transform = 'scaleX(' + (scrollY / Math.max(1, max())).toFixed(4) + ')'; });
  }
  root.Smooth = { start: start, to: function (q) { var n = typeof q === 'number' ? null : S.el(q); go(n ? n.getBoundingClientRect().top + scrollY : q); }, stop: function () { cancelAnimationFrame(raf); raf = 0; off.splice(0).forEach(function (f) { f(); }); on = false; } };
  function boot() { if (!document.documentElement.hasAttribute('data-no-smooth')) start(); link(); }
  var up = false; function once() { if (!up) { up = true; boot(); } }
  document.addEventListener('DOMContentLoaded', once); if (document.readyState === 'complete') once(); else root.addEventListener('load', once);
})(window, window.Studio);
