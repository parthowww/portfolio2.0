/* About and project pages: big title intro and scroll reveals. */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$, $$ = PT.$$, rm = PT.rm;

  var phero = $('#pheroS'), title = $('#pageTitle');
  var chars = PT.splitChars($('[data-chars]', title));
  var stText = $('#stText');
  var words = stText ? PT.splitWords(stText) : [];

  function fit() { PT.fitTitle(title, 34); }
  fit();
  PT.onSettle.push(fit);
  PT.onResize.push(fit);

  var introTl = null;
  if (!rm) {
    introTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    introTl
      .from(chars, { yPercent: 125, rotate: 5, duration: 1.4, stagger: 0.04 }, 0)
      .from('.phero__row > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
      .from(PT.nav, { yPercent: -120, duration: 1.1 }, 0.4)
      .add(function () { phero.classList.add('is-ready'); }, '>-0.2');
  }
  PT.run(function () {
    if (rm) { phero.classList.add('is-ready'); return; }
    introTl.play();
  });

  PT.mm.add('(prefers-reduced-motion: no-preference)', function () {
    // title drifts and fades as you leave the top
    gsap.to('.phero__title', { xPercent: -6, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: phero, start: 'top top', end: 'bottom top', scrub: true } });

    if (words.length) {
      gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '#stText', start: 'top 82%', end: 'bottom 48%', scrub: true } });
    }

    // rows, numbers and columns rise in as they arrive
    var items = $$('.facts__row, .stats > div, .cols2 > div');
    if (items.length) {
      gsap.set(items, { y: 50, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: 'top 92%', once: true,
        onEnter: function (batch) { gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09 }); }
      });
    }

    // screenshots open up from a smaller window as you scroll to them
    $$('.shot .frame').forEach(function (f) {
      gsap.fromTo(f, { clipPath: 'inset(14% 10% 14% 10% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 96%', end: 'top 38%', scrub: true } });
    });

    gsap.from('.next__name', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.next', start: 'top 85%' } });
  });
})();
