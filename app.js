/* ============================================================
   أ.د. أحمد سلامة — interaction layer
   Scroll-linked motion, no libraries.
   ============================================================ */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) docEl.classList.add('no-motion');

  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.progress');
  var mobileBar = document.querySelector('.mobile-bar');
  var menuBtn = document.querySelector('.menu-btn');
  var mobileNav = document.querySelector('.mobile-nav');
  var rail = document.querySelector('[data-rail]');
  var railTrack = document.querySelector('[data-rail-track]');
  var railPin = document.querySelector('[data-rail-pin]');
  var railBar = document.querySelector('[data-rail-bar]');
  var hero = document.querySelector('.hero');
  var parallaxItems = [].slice.call(document.querySelectorAll('[data-parallax]'));

  /* ---- entrance ---- */
  window.requestAnimationFrame(function () {
    document.body.classList.add('is-ready');
  });

  /* ---- header + progress ---- */
  var lastY = -1;
  function onScrollChrome(y) {
    if (header) {
      if (y > 40) header.classList.add('is-solid');
      else header.classList.remove('is-solid');
    }
    if (progress) {
      var h = docEl.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
      progress.style.transform = 'scaleX(' + p + ')';
    }
    if (mobileBar) {
      var show = y > (hero ? hero.offsetHeight * 0.75 : 600);
      mobileBar.classList.toggle('is-visible', show);
    }
  }

  /* ---- parallax ---- */
  function updateParallax(y) {
    var vh = window.innerHeight;
    for (var i = 0; i < parallaxItems.length; i++) {
      var el = parallaxItems[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var mid = r.top + r.height / 2 - vh / 2;
      var shift = -(mid / vh) * speed * 100;
      el.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
    }
  }

  /* ---- horizontal rail ---- */
  function sizeRail() {
    if (!rail || !railTrack || !railPin) return;
    if (window.innerWidth < 861) {
      railPin.style.height = '';
      railTrack.style.transform = '';
      return;
    }
    var overflow = Math.max(0, railTrack.scrollWidth - window.innerWidth + 24);
    railPin.style.height = (window.innerHeight + overflow) + 'px';
  }

  function updateRail(y) {
    if (!rail || !railTrack || !railPin || window.innerWidth < 861) return;
    var rect = railPin.getBoundingClientRect();
    var total = railPin.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(1, Math.max(0, -rect.top / total));
    var overflow = Math.max(0, railTrack.scrollWidth - window.innerWidth + 24);
    var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    railTrack.style.transform = 'translate3d(' + ((rtl ? 1 : -1) * overflow * p).toFixed(1) + 'px,0,0)';
    if (railBar) railBar.style.width = (p * 100).toFixed(1) + '%';
  }

  /* ---- rAF loop ---- */
  var ticking = false;
  function frame() {
    ticking = false;
    var y = window.pageYOffset || docEl.scrollTop;
    if (y !== lastY) {
      lastY = y;
      onScrollChrome(y);
    }
    if (!reduce) updateParallax(y);
    updateRail(y);
  }
  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    sizeRail();
    requestTick();
  });

  /* ---- reveals ---- */
  var revealEls = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- mobile menu ---- */
  function closeMenu() {
    if (!mobileNav) return;
    mobileNav.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeMenu();
    });
  }

  /* ---- boot ---- */
  sizeRail();
  onScrollChrome(window.pageYOffset || 0);
  requestTick();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { sizeRail(); requestTick(); });
  }
  window.addEventListener('load', function () { sizeRail(); requestTick(); });
})();
