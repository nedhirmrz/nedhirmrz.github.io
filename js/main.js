/* ==========================================================================
   main.js — Comportements du site :
   1. Bouton [fx] : active / coupe les animations (choix mémorisé)
   2. Menu mobile (burger)
   3. Lien actif dans le menu selon la section visible
   4. Apparitions au scroll
   5. Formulaire de contact (envoi via Formspree, sans recharger la page)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var fxOn = function () { return root.classList.contains('fx-on'); };

  // Module JS du thème actif (défini dans js/themes/<thème>.js), s'il existe
  function themeModule() {
    var mods = window.ThemeModules || {};
    return mods[root.getAttribute('data-theme')] || null;
  }

  /* ---------- 1. Animations on / off ---------- */
  var fxButton = document.querySelector('.fx-toggle');
  var fxState = document.querySelector('.fx-toggle__state');

  function applyFx(on, save) {
    root.classList.toggle('fx-on', on);
    root.classList.toggle('fx-off', !on);

    if (fxButton) fxButton.setAttribute('aria-pressed', String(on));
    if (fxState) fxState.textContent = on ? 'on' : 'off';

    if (save) {
      try { localStorage.setItem('fx', on ? 'on' : 'off'); } catch (e) {}
    }

    var mod = themeModule();
    if (mod && mod.fx) mod.fx(on);
    if (!on) revealAll();
  }

  if (fxButton) {
    fxButton.addEventListener('click', function () { applyFx(!fxOn(), true); });
  }

  /* ---------- 2. Menu mobile ---------- */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('nav-menu');

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    // Ferme le menu après un clic sur un lien
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    // Touche Échap
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- 3. Lien actif dans le menu ---------- */
  var links = document.querySelectorAll('.nav__menu a[href^="#"]');
  if ('IntersectionObserver' in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- 4. Apparitions au scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');

  function revealAll() {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealAll();
  }

  /* ---------- 5. Formulaire de contact ---------- */
  var form = document.getElementById('contact-form');

  if (form) {
    var status = form.querySelector('.form__status');
    var submit = form.querySelector('button[type="submit"]');

    var setStatus = function (msg, kind) {
      status.textContent = msg;
      status.className = 'form__status' + (kind ? ' is-' + kind : '');
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      submit.disabled = true;
      setStatus('> envoi en cours…');

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            setStatus('✔ message transmis. Merci, je reviens vers vous rapidement.', 'ok');
            return;
          }
          // Formspree renvoie le détail des erreurs en JSON : { errors: [{ message }] }
          return res.json().then(function (data) {
            var detail = data && data.errors
              ? data.errors.map(function (err) { return err.message; }).join(', ')
              : 'HTTP ' + res.status;
            throw new Error(detail);
          }, function () {
            throw new Error('HTTP ' + res.status);
          });
        })
        .catch(function (err) {
          setStatus('✘ échec de l\'envoi (' + err.message + '). Réessayez ou écrivez-moi sur LinkedIn.', 'error');
        })
        .then(function () { submit.disabled = false; });
    });
  }

  /* ---------- Divers ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Démarrage ---------- */
  // Pendant l'intro de première visite, boot.js démarre le thème après le choix
  var mod = themeModule();
  if (mod && mod.init && !root.classList.contains('os-intro')) mod.init();
  applyFx(fxOn(), false);
})();
