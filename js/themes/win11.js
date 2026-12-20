/* ==========================================================================
   js/themes/win11.js — Décor propre au thème WINDOWS 11
   Ajoute la barre de titre de la fenêtre et la barre des tâches (avec
   l'horloge). Ce décor n'est pas du contenu : il est retiré quand on change
   de thème. Le bouton Démarrer ouvre l'écran de choix d'OS.
   Module piloté par main.js / boot.js : init(), fx(on), destroy().
   ========================================================================== */
(function () {
  'use strict';

  var els = [];
  var clockTimer = null;

  function ico(name) {
    return '<span class="w11-ico" style="--i: var(--i-' + name + ')" aria-hidden="true"></span>';
  }

  function add(html) {
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    var el = wrap.firstElementChild;
    document.body.appendChild(el);
    els.push(el);
    return el;
  }

  /** Heure et date au format français, mises à jour chaque minute. */
  function tick() {
    var clock = document.querySelector('.w11-clock');
    if (!clock) return;
    var now = new Date();
    clock.innerHTML = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) +
      '<br>' + now.toLocaleDateString('fr-FR');
  }

  function init() {
    if (els.length) return;

    add('<div class="w11-titlebar" aria-hidden="true">' +
          '<span class="w11-titlebar__app">N</span>Nedhir Merzoug — Portfolio' +
          '<span class="w11-titlebar__caps"><span>' + ico('min') + '</span><span>' + ico('max') + '</span><span>' + ico('close') + '</span></span>' +
        '</div>');

    var bar = add('<div class="w11-taskbar">' +
          '<button type="button" class="w11-taskbar__item" title="Changer de système (thème du site)">' +
            '<span class="w11-start" aria-hidden="true"></span><span class="sr-only">Changer de système</span></button>' +
          '<span class="w11-taskbar__item" aria-hidden="true">' + ico('search') + '</span>' +
          '<span class="w11-taskbar__item is-open" aria-hidden="true" style="color:#c8901e">' + ico('folder') + '</span>' +
          '<span class="w11-taskbar__item is-open" aria-hidden="true" style="color:#0a84ff">' + ico('globe') + '</span>' +
          '<span class="w11-taskbar__item" aria-hidden="true">' + ico('term') + '</span>' +
          '<span class="w11-taskbar__item is-active" aria-hidden="true"><span class="w11-appicon">N</span></span>' +
          '<span class="w11-tray" aria-hidden="true">FR ' + ico('wifi') + ico('vol') + ico('bat') + '<span class="w11-clock"></span></span>' +
        '</div>');

    bar.querySelector('button').addEventListener('click', function () {
      if (window.SiteOS) window.SiteOS.open();
    });

    tick();
    clockTimer = setInterval(tick, 30000);
  }

  function destroy() {
    clearInterval(clockTimer);
    els.forEach(function (el) { el.remove(); });
    els = [];
  }

  window.ThemeModules = window.ThemeModules || {};
  window.ThemeModules.win11 = { init: init, fx: function () {}, destroy: destroy };
})();
