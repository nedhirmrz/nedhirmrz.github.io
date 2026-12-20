/* ==========================================================================
   boot.js — Écran de démarrage et changement d'OS (commun à tous les thèmes)
   1. Description des thèmes (nom, sous-titre)
   2. Changement de thème à chaud : charge la feuille de style du thème,
      bascule data-theme, arrête les effets de l'ancien thème, démarre ceux
      du nouveau, mémorise le choix et met à jour l'URL (?theme=…)
   3. Fenêtre de choix (4 tuiles) : à la première visite avec une courte
      animation de démarrage, ou à tout moment depuis le menu
   API : window.SiteOS.open(), window.SiteOS.setTheme('win11')
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var AVAILABLE = window.SITE_THEMES || ['matrix'];   // thèmes construits (voir <head>)

  /* ---------- 1. Description des thèmes (ordre d'affichage des tuiles) ---------- */
  var THEMES = [
    { id: 'matrix', name: 'Matrix',     desc: 'Terminal néon' },
    { id: 'win11',  name: 'Windows 11', desc: 'Fluent, clair ou sombre' },
    { id: 'linux',  name: 'Linux',      desc: 'GNOME et terminal' },
    { id: 'xp',     name: 'Windows XP', desc: 'Luna, la nostalgie' }
  ];
  var byId = {};
  THEMES.forEach(function (t) { byId[t.id] = t; });

  var fxOn = function () { return root.classList.contains('fx-on'); };
  var current = function () { return root.getAttribute('data-theme'); };
  var store = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  // Région lue par les lecteurs d'écran pour annoncer le changement de thème
  var announcer = document.createElement('div');
  announcer.className = 'sr-only';
  announcer.setAttribute('aria-live', 'polite');
  document.body.appendChild(announcer);

  /* ---------- 2. Changement de thème ---------- */
  function themeModule(id) {
    return (window.ThemeModules || {})[id] || null;
  }

  /** Démarre les effets du thème actif (machine à écrire, pluie, horloge…). */
  function startTheme(id) {
    var mod = themeModule(id);
    if (!mod) return;
    if (mod.init) mod.init();
    if (mod.fx) mod.fx(fxOn());
  }

  /** Charge un script une seule fois, puis appelle done(). */
  var loadedScripts = {};
  function loadScript(id, done) {
    if (themeModule(id) || loadedScripts[id]) return done();
    var s = document.createElement('script');
    s.src = 'js/themes/' + id + '.js';
    s.onload = function () { loadedScripts[id] = true; done(); };
    s.onerror = done;
    document.head.appendChild(s);
  }

  /** Met à jour le libellé du bouton d'OS dans le menu. */
  function updateMenuLabel() {
    var label = document.querySelector('.os-toggle__name');
    if (label) label.textContent = byId[current()] ? byId[current()].name : current();
  }

  function setTheme(id, done) {
    done = done || function () {};
    if (AVAILABLE.indexOf(id) === -1) return done();

    store('theme', id);
    var url = new URL(location.href);
    url.searchParams.set('theme', id);
    history.replaceState(null, '', url);

    if (id === current()) { updateMenuLabel(); return done(); }

    var oldLink = document.getElementById('theme-css');
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/themes/' + id + '.css';

    // On ne bascule qu'une fois la nouvelle feuille prête : pas de flash
    link.onload = function () {
      var old = themeModule(current());
      if (old && old.destroy) old.destroy();

      if (oldLink) oldLink.remove();
      link.id = 'theme-css';
      root.setAttribute('data-theme', id);
      updateMenuLabel();

      loadScript(id, function () {
        startTheme(id);
        announcer.textContent = 'Thème ' + byId[id].name + ' activé';
        done();
      });
    };
    link.onerror = done;
    document.head.appendChild(link);
  }

  /* ---------- 3. Fenêtre de choix ---------- */
  var BOOT_LINES = [
    // 40 caractères maximum par ligne : tient sur un écran de téléphone
    'NADIROO BIOS v2.6 — Nedhir Merzoug',
    'Mémoire ........ 3 ans d\'expérience  OK',
    'M365 .......... Entra ID · Intune    OK',
    'Réseau ........ Windows · Linux      OK',
    'Recherche des systèmes…'
  ];

  var overlay = null;
  var lastFocus = null;
  var timers = [];

  function tileHTML(t) {
    var ready = AVAILABLE.indexOf(t.id) !== -1;
    return '<li><button type="button" class="os-tile" data-os="' + t.id + '"' +
      (ready ? '' : ' disabled aria-disabled="true"') +
      (t.id === current() ? ' aria-current="true"' : '') + '>' +
      '<span class="os-tile__preview os-tile__preview--' + t.id + '" aria-hidden="true"><i></i><b></b></span>' +
      '<span class="os-tile__name">' + t.name + '</span>' +
      '<span class="os-tile__desc">' + (ready ? t.desc : 'bientôt') + '</span>' +
      '</button></li>';
  }

  function build(intro) {
    overlay = document.createElement('div');
    overlay.className = 'os-picker' + (intro && fxOn() ? ' is-booting' : '');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'os-picker-title');
    overlay.innerHTML =
      '<div class="os-picker__inner">' +
        '<button type="button" class="os-picker__skip">' + (intro ? 'Passer ›' : 'Fermer ✕') + '</button>' +
        '<pre class="os-picker__boot" aria-hidden="true"></pre>' +
        '<div class="os-picker__choose">' +
          '<h2 class="os-picker__title" id="os-picker-title">Choisissez votre système</h2>' +
          '<p class="os-picker__hint">Le même CV, quatre ambiances. Vous pourrez changer à tout moment depuis le menu.</p>' +
          '<ul class="os-picker__tiles">' + THEMES.map(tileHTML).join('') + '</ul>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (e) {
      var tile = e.target.closest('.os-tile');
      if (tile && !tile.disabled) return choose(tile.getAttribute('data-os'));
      if (e.target.closest('.os-picker__skip')) return skip(intro);
    });
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); skip(intro); }
      if (e.key === 'Tab') trapFocus(e);
    });
  }

  /** Garde le focus clavier dans la fenêtre. */
  function trapFocus(e) {
    var items = overlay.querySelectorAll('button:not([disabled])');
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /** Animation de démarrage : quelques lignes façon BIOS + barre de chargement. */
  function playBoot(then) {
    var pre = overlay.querySelector('.os-picker__boot');
    var i = 0;
    (function next() {
      if (i < BOOT_LINES.length) {
        pre.textContent += BOOT_LINES[i++] + '\n';
        timers.push(setTimeout(next, 320));
      } else {
        var n = 0;
        (function bar() {
          var full = Math.round(n / 10 * 24);
          pre.textContent = pre.textContent.replace(/\[[█░]*\] \d+ %\n?$/, '') +
            '[' + new Array(full + 1).join('█') + new Array(24 - full + 1).join('░') + '] ' + (n * 10) + ' %\n';
          if (n++ < 10) timers.push(setTimeout(bar, 70));
          else timers.push(setTimeout(then, 250));
        })();
      }
    })();
  }

  function showTiles() {
    timers.forEach(clearTimeout); timers = [];
    overlay.classList.remove('is-booting');
    overlay.classList.add('is-choosing');
    var target = overlay.querySelector('.os-tile[aria-current="true"]') || overlay.querySelector('.os-tile:not([disabled])');
    if (target) target.focus();
  }

  function close() {
    timers.forEach(clearTimeout); timers = [];
    if (overlay) overlay.remove();
    overlay = null;
    root.classList.remove('os-intro');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function choose(id) {
    var wasIntro = root.classList.contains('os-intro');
    setTheme(id, function () {
      close();
      // À la première visite, les effets du thème démarrent seulement maintenant
      if (wasIntro && id === current()) startTheme(id);
    });
  }

  /** "Passer" / Échap : pendant l'intro, va au site (Matrix) ; sinon ferme. */
  function skip(intro) {
    if (intro) choose(current());
    else close();
  }

  function open(intro) {
    if (overlay) return;
    lastFocus = document.activeElement;
    build(intro);
    overlay.querySelector('.os-picker__skip').focus();
    if (intro && fxOn()) playBoot(showTiles);
    else showTiles();
  }

  /* ---------- Démarrage ---------- */
  var toggle = document.querySelector('.os-toggle');
  if (toggle) toggle.addEventListener('click', function () { open(false); });
  updateMenuLabel();

  window.SiteOS = { open: function () { open(false); }, setTheme: setTheme };

  // Première visite (ni ?theme= ni choix mémorisé) : intro
  if (root.classList.contains('os-intro')) open(true);
})();
