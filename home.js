/* Home page: hero, statement, stacking cards, ticker, pinned sideways method, now list. */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$, $$ = PT.$$, rm = PT.rm, fine = PT.fine, root = PT.root, nav = PT.nav;

  var hero = $('#hero');
  var chars1 = PT.splitChars($('[data-chars]', $('.line:not(.line--r)')));
  var chars2 = PT.splitChars($('.line--r [data-chars]'));
  var words = PT.splitWords($('#stText'));
  var heroTitle = $('#heroTitle');

  /* ---------- hero background: a fan of simulated paths, one survives ---------- */
  var cv = $('#paths'), ctx = cv.getContext('2d');
  var N = 46, T = 170, gauss = PT.gaussFrom(PT.mulberry(7));
  var sims = [], winner = -1, best = -1e9;
  for (var i = 0; i < N; i++) {
    var y = [0], x = 0, dead = false;
    for (var t = 1; t <= T; t++) {
      x += 0.0011 + 0.034 * gauss();
      y.push(x);
      if (x < -0.26) { dead = true; break; }
    }
    sims.push({ y: y, dead: dead });
    if (!dead && x > best) { best = x; winner = i; }
  }
  var drawn = 0;
  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cv.clientWidth * dpr);
    cv.height = Math.round(cv.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawPaths(p) {
    drawn = p;
    var W = cv.clientWidth, H = cv.clientHeight;
    ctx.clearRect(0, 0, W, H);
    var S = Math.min(H, W * 1.1);
    var X = function (k) { return (k / T) * W; };
    var Y = function (v) { return H * 0.6 - v * S * 0.62; };
    function trace(s, lw, col) {
      var n = Math.max(1, Math.floor(p * (s.y.length - 1)));
      ctx.beginPath();
      for (var k = 0; k <= n; k++) { var px = X(k), py = Y(s.y[k]); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.stroke();
      return [X(n), Y(s.y[n])];
    }
    sims.forEach(function (s, idx) {
      if (idx === winner) return;
      trace(s, 1, s.dead ? 'rgba(239,234,224,.09)' : 'rgba(239,234,224,.2)');
    });
    if (winner >= 0) {
      var head = trace(sims[winner], 2.6, '#ff5b2e');
      ctx.beginPath(); ctx.arc(head[0], head[1], 5, 0, Math.PI * 2); ctx.fillStyle = '#ff5b2e'; ctx.fill();
    }
  }
  function fitAll() { PT.fitTitle(heroTitle); sizeCanvas(); drawPaths(drawn); }
  PT.fitTitle(heroTitle);
  sizeCanvas();
  drawPaths(rm ? 1 : 0);
  PT.onSettle.push(fitAll);
  PT.onResize.push(fitAll);

  /* ---------- intro: hero letters rise, paths get drawn ---------- */
  var introTl = null;
  if (!rm) {
    introTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    introTl
      .from(chars1.concat(chars2), { yPercent: 125, rotate: 5, duration: 1.4, stagger: 0.035 }, 0)
      .from('.hero__meta > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.7)
      .from(nav, { yPercent: -120, duration: 1.1 }, 0.6)
      .add(function () { hero.classList.add('is-ready'); }, '>-0.2');
  }
  function startHome() {
    if (rm) { hero.classList.add('is-ready'); drawPaths(1); return; }
    introTl.play();
    var o = { p: 0 };
    gsap.to(o, { p: 1, duration: 4.5, delay: 0.3, ease: 'power2.inOut', onUpdate: function () { drawPaths(o.p); } });
  }
  PT.run(startHome, { counter: true });

  /* ---------- scroll choreography (skipped for reduced motion) ---------- */
  PT.mm.add('(prefers-reduced-motion: no-preference)', function () {
    // hero: the two name lines slide apart as you leave
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .to($('.line:not(.line--r) .line__in'), { xPercent: -10, ease: 'none' }, 0)
      .to($('.line--r .line__in'), { xPercent: 10, ease: 'none' }, 0)
      .to('.hero__meta', { y: -70, opacity: 0, ease: 'none' }, 0)
      .to('#paths', { yPercent: 14, opacity: 0.25, ease: 'none' }, 0);

    // hero: paths drift with the mouse
    if (fine) {
      addEventListener('pointermove', function (e) {
        gsap.to(cv, { x: (e.clientX / innerWidth - 0.5) * -26, y: (e.clientY / innerHeight - 0.5) * -16, duration: 1.4, ease: 'power3.out', overwrite: 'auto' });
      });
    }

    // statement: each word lights up in turn
    gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '#stText', start: 'top 82%', end: 'bottom 48%', scrub: true } });

    // cards: each one sinks back and darkens as the next one slides over it
    var cards = $$('.card');
    var remPx = parseFloat(getComputedStyle(root).fontSize);
    cards.forEach(function (card, i) {
      var inner = $('.card__in', card), shade = $('.card__shade', card), img = $('.frame img', card);
      if (cards[i + 1]) {
        gsap.timeline({ scrollTrigger: {
          trigger: cards[i + 1], start: 'top 92%',
          end: function () { return 'top ' + (innerHeight * 0.09 + (i + 1) * 1.1 * remPx); },
          scrub: true
        } })
          .to(inner, { scale: 0.93, ease: 'none' }, 0)
          .to(shade, { opacity: 0.62, ease: 'none' }, 0);
      }
      if (img) {
        gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
      gsap.from($('.card__text', card).children, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: card, start: 'top 75%' } });
    });
    gsap.fromTo('.viz__line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.out', stagger: 0.25, scrollTrigger: { trigger: '.frame--viz', start: 'top 80%' } });

    // ticker: drifts on its own, speeds up and reverses with your scroll
    var rows = $$('.ticker__row').map(function (row, idx) {
      var inner = $('.ticker__in', row);
      inner.innerHTML += inner.innerHTML;
      var from = idx % 2 ? -50 : 0, to = idx % 2 ? 0 : -50;
      return gsap.fromTo(inner, { xPercent: from }, { xPercent: to, duration: 40, ease: 'none', repeat: -1 });
    });
    var vel = 0, dir = 1, boost = 0;
    ScrollTrigger.create({ onUpdate: function (self) { vel = self.getVelocity(); dir = self.direction || dir; } });
    gsap.ticker.add(function () {
      boost += (Math.min(Math.abs(vel) / 380, 7) - boost) * 0.08;
      rows.forEach(function (tw) { tw.timeScale(dir * (1 + boost)); });
      vel *= 0.92;
    });

    // now list
    gsap.from('.now__row', { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.now', start: 'top 80%' } });
  });

  /* method: pinned sideways scroll with a path that draws itself (desktop only) */
  PT.mm.add('(prefers-reduced-motion: no-preference) and (min-width: 800px)', function () {
    var pin = $('#methodPin'), track = $('#methodTrack'), svg = $('#methodSvg');
    var path = $('#mPath'), dot = $('#mDot'), bar = $('#mBar');
    var len = 1;

    function buildPath() {
      var w = track.scrollWidth, h = pin.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      var r = PT.mulberry(11), step = 110, n = Math.ceil(w / step), walk = 0, pts = [];
      for (var k = 0; k <= n; k++) {
        walk = walk * 0.7 + (r() - 0.5) * h * 0.2;
        var base = h * (0.74 - 0.42 * (k / n));
        pts.push([k * step, Math.max(h * 0.2, Math.min(h * 0.84, base + walk))]);
      }
      var d = 'M' + pts[0][0] + ' ' + pts[0][1];
      for (var j = 1; j < pts.length - 1; j++) {
        var mx = (pts[j][0] + pts[j + 1][0]) / 2, my = (pts[j][1] + pts[j + 1][1]) / 2;
        d += ' Q' + pts[j][0] + ' ' + pts[j][1] + ' ' + mx + ' ' + my;
      }
      path.setAttribute('d', d);
      len = path.getTotalLength();
    }
    function setProgress(p) {
      bar.style.transform = 'scaleX(' + p + ')';
      path.style.strokeDashoffset = 1 - p;
      var pt = path.getPointAtLength(len * p);
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
    }
    var dist = function () { return track.scrollWidth - innerWidth; };
    buildPath();
    var tween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: pin, pin: true, start: 'top top', end: function () { return '+=' + dist(); },
        scrub: 0.8, invalidateOnRefresh: true,
        onRefreshInit: buildPath,
        onUpdate: function (self) { setProgress(self.progress); }
      }
    });
    setProgress(0);
    return function () {
      tween.kill(); track.style.transform = '';
      path.style.strokeDashoffset = ''; bar.style.transform = '';
    };
  });
})();
