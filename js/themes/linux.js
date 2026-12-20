/* ==========================================================================
   js/themes/linux.js — Décor propre au thème LINUX
   Ajoute le contenu de la barre du haut : bouton « Activités » (il ouvre
   l'écran de choix d'OS), horloge au centre, icônes d'état à droite.
   Le fond noir de la barre est en CSS (css/themes/linux.css).
   Ce décor n'est pas du contenu : il est retiré quand on change de thème.
   Module piloté par main.js / boot.js : init(), fx(on), destroy().
   ========================================================================== */
(function () {
  'use strict';

  var bar = null;
  var clockTimer = null;

  function ico(name) {
    return '<span class="lx-ico" style="--i: var(--i-' + name + ')"></span>';
  }

  /** Date courte et heure au format français (« sam. 20 déc. 14:05 »). */
  function tick() {
    if (!bar) return;
    var now = new Date();
    bar.querySelector('.lx-date').textContent =
      now.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ';
    bar.querySelector('.lx-time').textContent =
      now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  function init() {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'lx-topbar';
    bar.innerHTML =
      '<button type="button" class="lx-activities" title="Changer de système (thème du site)">Activités</button>' +
      '<span class="lx-clock" aria-hidden="true"><span class="lx-date"></span><span class="lx-time"></span></span>' +
      '<span class="lx-tray" aria-hidden="true">' + ico('wifi') + ico('vol') + ico('bat') + ico('power') + '</span>';
    document.body.appendChild(bar);

    bar.querySelector('.lx-activities').addEventListener('click', function () {
      if (window.SiteOS) window.SiteOS.open();
    });

    tick();
    clockTimer = setInterval(tick, 30000);
  }

  function destroy() {
    clearInterval(clockTimer);
    if (bar) bar.remove();
    bar = null;
  }

  window.ThemeModules = window.ThemeModules || {};
  window.ThemeModules.linux = { init: init, fx: function () {}, destroy: destroy };
})();
