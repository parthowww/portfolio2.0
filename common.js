/* Shared behaviour for every page: smooth scrolling, page transitions, menu,
   nav, cursor, progress bar and the curtain footer.
   Libraries: GSAP + ScrollTrigger (animation) and Lenis (smooth scrolling), both in /vendor.
   Everything animated is skipped for visitors who ask for reduced motion. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  if (rm) root.classList.add('rm');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  gsap.registerPlugin(ScrollTrigger);
  var PT = window.PT = { $: $, $$: $$, rm: rm, fine: fine, root: root, clamp: gsap.utils.clamp, onSettle: [], onResize: [] };
  PT.mm = gsap.matchMedia();

  /* ---------- seeded random so drawn paths are the same every visit ---------- */
  PT.mulberry = function (a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  PT.gaussFrom = function (rnd) {
    return function () {
      var u = 1 - rnd();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
    };
  };

  /* ---------- splitting text into pieces we can animate ---------- */
  PT.splitChars = function (el) {
    var txt = el.textContent, out = [];
    el.textContent = '';
    Array.prototype.forEach.call(txt, function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? '\u00a0' : c;
      el.appendChild(s);
      out.push(s);
    });
    return out;
  };
  PT.splitWords = function (el) {
    var frag = document.createDocumentFragment();
    (function walk(node, acc) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'w' + (acc ? ' w--acc' : '');
            s.textContent = part;
            frag.appendChild(s);
          });
        } else if (n.nodeType === 1) {
          walk(n, acc || n.tagName === 'EM');
        }
      });
    })(el, false);
    el.textContent = '';
    el.appendChild(frag);
    return $$('.w', el);
  };

  /* make a big title exactly as wide as its box (optionally capped by viewport height) */
  PT.fitTitle = function (title, maxVh) {
    title.style.fontSize = '100px';
    var widest = 0;
    $$('.line__in', title).forEach(function (l) { widest = Math.max(widest, l.getBoundingClientRect().width); });
    var avail = title.clientWidth;
    if (widest > 0 && avail > 0) {
      var fs = 100 * avail / widest * 0.995;
      if (maxVh) fs = Math.min(fs, innerHeight * maxVh / 100);
      title.style.fontSize = fs + 'px';
    }
  };

  /* ---------- smooth scrolling ---------- */
  var lenis = null;
  if (!rm) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // held until the intro finishes
  }
  PT.lenis = lenis;
  PT.goTo = function (target, immediate) {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, immediate: !!immediate, force: !!immediate, easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
    else if (typeof target === 'number') scrollTo({ top: target });
    else target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  };

  /* ---------- curtain: page transitions and first-load intro ---------- */
  var curtain = $('.curtain');
  PT.arrived = root.classList.contains('is-transition');
  try { sessionStorage.removeItem('pt'); } catch (e) {}
  if (curtain && !rm) gsap.set(curtain, { yPercent: PT.arrived ? 0 : 100 });

  function leave(url) {
    if (rm || !curtain) { location.href = url; return; }
    try { sessionStorage.setItem('pt', '1'); } catch (e) {}
    if (lenis) lenis.stop();
    gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.85, ease: 'expo.inOut', onComplete: function () { location.href = url; } });
  }

  /* start(fn): run fn when the page is revealed.
     Home, first visit of a session: counter, then the orange loader lifts.
     Arriving from another page: the orange curtain lifts.
     Otherwise: start straight away. */
  PT.run = function (start, opts) {
    opts = opts || {};
    var loader = $('.loader');
    var seen = false;
    try { seen = sessionStorage.getItem('seen') === '1'; } catch (e) {}
    if (rm) { if (loader) loader.remove(); if (curtain) curtain.remove(); start(); return; }
    if (PT.arrived) {
      if (loader) loader.remove();
      gsap.to(curtain, { yPercent: -100, duration: 1, ease: 'expo.inOut', delay: 0.1, onStart: function () { if (lenis) lenis.start(); } });
      gsap.delayedCall(0.55, start);
    } else if (opts.counter && loader && !seen) {
      var counter = { v: 0 }, count = $('#count');
      gsap.timeline()
        .to(counter, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { count.textContent = String(Math.round(counter.v)).padStart(3, '0'); } })
        .to('.loader__in', { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.15')
        .to(loader, { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, '<0.1')
        .add(function () { if (lenis) lenis.start(); start(); }, '<0.35')
        .add(function () { loader.remove(); try { sessionStorage.setItem('seen', '1'); } catch (e) {} });
    } else {
      if (loader) loader.remove();
      if (lenis) lenis.start();
      start();
    }
  };

  /* coming back with the browser's Back button: undo the curtain */
  addEventListener('pageshow', function (e) {
    if (e.persisted) {
      if (curtain && !rm) gsap.set(curtain, { yPercent: 100 });
      if (lenis) lenis.start();
    }
  });

  /* ---------- menu ---------- */
  var nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menuBtn'), menuTxt = $('#menuTxt'), menuOpen = false;
  PT.nav = nav;
  var CLOSED = 'circle(0% at calc(100% - 4.5rem) 2.4rem)', OPENED = 'circle(150% at calc(100% - 4.5rem) 2.4rem)';
  gsap.set(menu, { clipPath: CLOSED });
  function setMenu(open) {
    if (open === menuOpen) return;
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    menuTxt.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-menu', open);
    if (open) {
      if (lenis) lenis.stop();
      hideNav(false);
      menu.style.visibility = 'visible';
      gsap.to(menu, { clipPath: OPENED, duration: rm ? 0 : 1, ease: 'expo.inOut' });
      gsap.fromTo('.menu a b', { yPercent: 110 }, { yPercent: 0, duration: rm ? 0 : 1.1, ease: 'expo.out', stagger: 0.07, delay: rm ? 0 : 0.3 });
      var first = $('.menu a'); if (first) first.focus({ preventScroll: true });
    } else {
      if (lenis) lenis.start();
      gsap.to(menu, { clipPath: CLOSED, duration: rm ? 0 : 0.8, ease: 'expo.inOut', onComplete: function () { menu.style.visibility = 'hidden'; } });
      menuBtn.focus({ preventScroll: true });
    }
  }
  menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- links: in-page scrolling and page transitions ---------- */
  function norm(p) { return p.replace(/index\.html$/, ''); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.protocol !== location.protocol || a.host !== location.host) return;   // mailto, external
    if (/\.pdf$/i.test(a.pathname)) return;
    var same = norm(a.pathname) === norm(location.pathname) && a.search === location.search;
    if (same && a.hash) {
      e.preventDefault();
      var wasOpen = menuOpen;
      setMenu(false);
      var target = a.hash === '#top' ? 0 : document.querySelector(a.hash);
      if (target === null) return;
      setTimeout(function () { PT.goTo(target); }, wasOpen && !rm ? 350 : 0);
      return;
    }
    if (same) { e.preventDefault(); return; }
    e.preventDefault();
    leave(a.href);
  });

  /* the nav hides while scrolling down and returns when scrolling up */
  var navHidden = false, lastY = 0;
  function hideNav(hide) {
    if (hide === navHidden) return;
    navHidden = hide;
    gsap.to(nav, { yPercent: hide ? -120 : 0, duration: 0.7, ease: 'expo.out', overwrite: 'auto' });
  }
  function navScroll(y, dir) {
    if (menuOpen) return;
    hideNav(dir > 0 && y > 320);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (e) { navScroll(e.scroll, e.direction); });
  else addEventListener('scroll', function () { var y = scrollY; navScroll(y, y > lastY ? 1 : -1); }, { passive: true });

  /* ---------- cursor + magnetic buttons (mouse only) ---------- */
  if (fine && !rm) {
    var cur = $('.cursor'), lab = $('.cursor__label');
    var cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' });
    var cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
    addEventListener('pointermove', function (e) { cur.classList.add('is-on'); cx(e.clientX); cy(e.clientY); });
    document.addEventListener('mouseover', function (e) {
      var v = e.target.closest && e.target.closest('[data-cursor]');
      var l = e.target.closest && e.target.closest('a,button');
      cur.classList.toggle('is-view', !!v);
      cur.classList.toggle('is-link', !!l && !v);
      lab.textContent = v ? v.getAttribute('data-cursor') : '';
    });
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' }); });
    });
  }

  /* ---------- curtain footer: shown only once the page has slid up ---------- */
  var footer = $('#footer');
  function showFooter(on) {
    footer.style.visibility = on ? 'visible' : 'hidden';
    nav.classList.toggle('is-dark', on);
  }
  ScrollTrigger.create({
    trigger: '#contact', start: 'top bottom',
    onEnter: function () { showFooter(true); },
    onLeaveBack: function () { showFooter(false); }
  });
  if (rm) footer.style.visibility = 'visible';

  /* ---------- shared scroll animations ---------- */
  PT.mm.add('(prefers-reduced-motion: no-preference)', function () {
    gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
    $$('.sec-head h2, .block__title').forEach(function (h) {
      gsap.from($$('.up', h), { yPercent: 112, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    gsap.from('#footerIn', { yPercent: -22, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });

  /* ---------- refit and refresh when fonts and images settle ---------- */
  var jumped = false;
  function jumpToHash() {
    if (jumped || !location.hash) return;
    jumped = true;
    var t = document.querySelector(location.hash);
    if (!t) return;
    function top() { return t.getBoundingClientRect().top + window.scrollY; }
    function go() { PT.goTo(top(), true); }
    // ScrollTrigger refreshes after load and can undo an early jump, so wait, check, and retry once.
    setTimeout(function () {
      go();
      setTimeout(function () { if (Math.abs(window.scrollY - top()) > 40) go(); }, 1400);
    }, 300);
  }
  function settle() { PT.onSettle.forEach(function (f) { f(); }); ScrollTrigger.refresh(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  addEventListener('load', function () { settle(); jumpToHash(); });
  var rz;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { PT.onResize.forEach(function (f) { f(); }); }, 120); });
})();
