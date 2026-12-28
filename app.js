/* أ.د. أحمد سلامة — v5 */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- header ---- */
  var header = document.querySelector('.site-header');
  var lastY = -1;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-solid', y > 24);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- mobile nav ---- */
  var btn = document.querySelector('.menu-btn');
  var mnav = document.getElementById('mobileNav');
  if (btn && mnav) {
    var setNav = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mnav.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', function () {
      setNav(btn.getAttribute('aria-expanded') !== 'true');
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
  }

  /* ---- reveal ---- */
  var revealables = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- statement: words assemble ---- */
  document.querySelectorAll('[data-words]').forEach(function (block) {
    if (block.dataset.split === 'done') return;
    var html = block.innerHTML.trim();
    var parts = html.split(/\s+/);
    var out = '';
    parts.forEach(function (p, i) {
      var delay = (i * 55) + 'ms';
      out += '<span class="w"><i style="transition-delay:' + delay + '">' + p + '</i></span> ';
    });
    block.innerHTML = out;
    block.dataset.split = 'done';
  });
  var stmt = document.querySelector('.statement__text');
  if (stmt) {
    if ('IntersectionObserver' in window && !reduce) {
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { stmt.classList.add('is-in'); so.disconnect(); }
        });
      }, { threshold: 0.25 });
      so.observe(stmt);
    } else {
      stmt.classList.add('is-in');
    }
  }

  /* ---- portrait parallax ---- */
  var pimg = document.querySelector('.portrait__media img');
  if (pimg && !reduce) {
    var ticking = false;
    var parallax = function () {
      var r = pimg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        pimg.style.transform = 'translate3d(0,' + ((p - 0.5) * -9).toFixed(2) + '%,0)';
      }
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }
})();
