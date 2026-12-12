(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // Mobile menu closes after choosing a link or pressing Escape.
  var mobileMenu = document.querySelector('.menu');
  if (mobileMenu) {
    mobileMenu.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () { mobileMenu.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.open) {
        mobileMenu.open = false;
      }
    });
  }

  // Before / after toggle for Odborne tepovanie.
  var tepImg = $('tepImg');
  document.querySelectorAll('.toggle button').forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      if (!tepImg) return;
      tepImg.src = b.dataset.src;
      tepImg.alt = b.dataset.alt;
      tepImg.style.objectPosition = b.dataset.pos || 'top center';
      all.forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
    });
  });

  // Video topic filter.
  var vbtn = document.querySelectorAll('.vtools button');
  var cards = document.querySelectorAll('#video-strip .vf');
  var vEmpty = $('video-empty');
  vbtn.forEach(function (b) {
    b.addEventListener('click', function () {
      var topic = b.dataset.topic;
      var shown = 0;
      vbtn.forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        var ok = topic === 'all' || c.dataset.topics.split(' ').indexOf(topic) > -1;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (vEmpty) vEmpty.hidden = shown > 0;
    });
  });

})();


// Skeptik fix 2026-12-10: mobile - hide .wa-float (injected by lead-form.js) while the hero is visible.
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var hero = document.querySelector('section.hero, header.hero');
  if (!hero) return;
  var mq = window.matchMedia('(max-width: 820px)');
  var heroVisible = true;
  function update() {
    document.body.classList.toggle('hero-in-view', heroVisible && mq.matches);
  }
  new IntersectionObserver(function (entries) {
    heroVisible = entries[entries.length - 1].isIntersecting;
    update();
  }, { threshold: 0 }).observe(hero);
  if (mq.addEventListener) mq.addEventListener('change', update); else mq.addListener(update);
  update();
})();

