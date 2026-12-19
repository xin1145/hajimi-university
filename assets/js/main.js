/* 哈基米弓背大学 · 官网交互脚本 */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- sticky header shadow ---------- */
  var header = document.getElementById('siteHeader');
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 8) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- mobile nav ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  function closeNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '打开导航菜单');
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    });
    mainNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('open')) return;
      if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counters ---------- */
  var statNums = Array.prototype.slice.call(document.querySelectorAll('.stat-num[data-count]'));
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    var dur = 1300;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.floor(target * eased);
      el.textContent = val.toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('en-US') + suffix;
    }
    if (window.requestAnimationFrame && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target.toLocaleString('en-US') + suffix;
    }
  }
  if ('IntersectionObserver' in window && statNums.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    statNums.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- active nav link on scroll ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a'));
  var sections = navLinks
    .map(function (a) {
      var id = a.getAttribute('href');
      if (!id || id.charAt(0) !== '#') return null;
      return document.querySelector(id);
    })
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach(function (a) {
      var is = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', is);
      if (is) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var sectionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      // pick the topmost intersecting section in document order
      for (var i = 0; i < sections.length; i++) {
        var s = sections[i];
        if (visible[s.id]) {
          var id = s.id === 'top' ? 'top' : s.id;
          setActiveLink(id);
          break;
        }
      }
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { sectionIO.observe(s); });
  }

  /* ---------- notice category filter (academics.html) ---------- */
  var filterChips = Array.prototype.slice.call(document.querySelectorAll('.filter-chip'));
  var noticeCards = Array.prototype.slice.call(document.querySelectorAll('.notice-card[data-category]'));
  if (filterChips.length && noticeCards.length) {
    filterChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-filter');
        filterChips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        noticeCards.forEach(function (card) {
          var show = cat === 'all' || card.getAttribute('data-category') === cat;
          if (show) card.removeAttribute('hidden');
          else card.setAttribute('hidden', '');
        });
      });
    });
  }

  /* ---------- back to top ---------- */
  var toTop = document.getElementById('toTop');
  function onScrollTop() {
    if (!toTop) return;
    if (window.scrollY > 480) toTop.classList.add('show');
    else toTop.classList.remove('show');
  }
  window.addEventListener('scroll', onScrollTop, { passive: true });
  onScrollTop();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
