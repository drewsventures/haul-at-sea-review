/* HAUL at Sea — A05 Immersive Edition
   Staging behaviour only. Forms are design previews: nothing is submitted,
   stored or transmitted. Attribution is captured in-page for CRM mapping. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sticky header ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (window.scrollY > 40) header.classList.add('is-stuck');
    else header.classList.remove('is-stuck');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- "A day aboard" tabs (roving tabindex, full keyboard support) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.day-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.day-panel'));

  function selectTab(index, focusIt) {
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.classList.toggle('is-on', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      var panel = panels[i];
      if (!panel) return;
      panel.hidden = !on;
      panel.classList.toggle('is-on', on);
      if (on && !reduceMotion) {
        panel.classList.remove('is-fade');
        void panel.offsetWidth;
        panel.classList.add('is-fade');
      }
    });
    if (focusIt) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(i, false); });
    tab.addEventListener('keydown', function (e) {
      var last = tabs.length - 1, next = null;
      // Vertical list on desktop, so support both axes.
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i === last ? 0 : i + 1;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = i === 0 ? last : i - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = last;
      if (next !== null) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- scroll reveal (never hides content without JS or with reduced motion) ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      '.pillar, .exp-card, .sig-list li, .founding-card, .founding-story, .creators-inner > *, .path, .families-copy, .families-media, .day-ui'
    );
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  /* ---------- attribution capture (held in-page for CRM mapping; not transmitted) ---------- */
  function captureAttribution() {
    var params = new URLSearchParams(window.location.search);
    var utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    var utm = {};
    utmKeys.forEach(function (k) { if (params.get(k)) utm[k] = params.get(k); });
    var ref = params.get('ref') || params.get('referral') || '';

    try {
      if (Object.keys(utm).length) sessionStorage.setItem('haul_utm', JSON.stringify(utm));
      else { var s = sessionStorage.getItem('haul_utm'); if (s) utm = JSON.parse(s); }
      if (ref) sessionStorage.setItem('haul_ref', ref);
      else ref = sessionStorage.getItem('haul_ref') || '';
    } catch (err) { /* private mode: attribution simply does not persist */ }

    if (!utm.referrer && document.referrer) utm.referrer = document.referrer;
    var utmString = JSON.stringify(utm);
    ['w-ref', 'b-ref'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ref; });
    ['w-utm', 'b-utm'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = utmString; });
  }
  captureAttribution();

  /* ---------- inquiry deep links preselect the role ---------- */
  var roleSelect = document.getElementById('b-role');
  document.querySelectorAll('[data-inquiry]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!roleSelect) return;
      var want = link.getAttribute('data-inquiry');
      var match = Array.prototype.find.call(roleSelect.options, function (o) { return o.value === want; });
      if (match) roleSelect.value = match.value;
    });
  });

  /* ---------- forms: validate and acknowledge, never submit ---------- */
  function wireForm(form, successMessage) {
    if (!form) return;
    var status = form.querySelector('.form-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';

      var firstBad = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'hidden') return;
        if (el.required && !el.checkValidity() && !firstBad) firstBad = el;
      });

      if (firstBad) {
        status.textContent = firstBad.type === 'checkbox'
          ? 'Please confirm the checkbox before continuing.'
          : 'Please complete the highlighted field.';
        status.classList.add('err');
        firstBad.focus();
        return;
      }

      status.textContent = successMessage;
      status.classList.add('ok');
      form.querySelector('button[type=submit]').disabled = true;
    });
  }

  wireForm(
    document.getElementById('waitlist-form'),
    'Looks good. This is a design preview, so nothing was sent. On the live site this would join the waitlist.'
  );
  wireForm(
    document.getElementById('business-form'),
    'Looks good. This is a design preview, so nothing was sent. On the live site this would reach the HAUL team.'
  );
})();
