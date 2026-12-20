/* ==========================================================================
   js/themes/xp.js — Décor propre au thème WINDOWS XP
   - Zone de notification de la barre des tâches : icônes et horloge.
   - Menu Démarrer : le bouton « démarrer » est le bouton de menu commun
     (main.js gère ouverture, Échap et clic sur un lien) ; ici on ajoute
     seulement la fermeture par un clic en dehors du menu.
   Le décor est retiré quand on change de thème.
   Module piloté par main.js / boot.js : init(), fx(on), destroy().
   ========================================================================== */
(function () {
  'use strict';

  var tray = null;
  var clockTimer = null;

  function ico(name) {
    return '<span class="xp-ico" style="--i: var(--i-' + name + ')"></span>';
  }

  function tick() {
    if (!tray) return;
    tray.querySelector('.xp-clock').textContent =
      new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  /** Ferme le menu Démarrer si l'on clique ailleurs. */
  function onDocClick(e) {
    var menu = document.getElementById('nav-menu');
    var toggle = document.querySelector('.nav__toggle');
    if (!menu || !menu.classList.contains('is-open')) return;
    if (menu.contains(e.target) || toggle.contains(e.target)) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  function init() {
    if (tray) return;
    tray = document.createElement('div');
    tray.className = 'xp-tray';
    tray.setAttribute('aria-hidden', 'true');
    tray.innerHTML = ico('net') + ico('vol') + '<span class="xp-clock"></span>';
    document.body.appendChild(tray);
    document.addEventListener('click', onDocClick);
    tick();
    clockTimer = setInterval(tick, 30000);
  }

  function destroy() {
    clearInterval(clockTimer);
    document.removeEventListener('click', onDocClick);
    if (tray) tray.remove();
    tray = null;
    // Referme le menu pour que le thème suivant parte d'un état propre
    var menu = document.getElementById('nav-menu');
    var toggle = document.querySelector('.nav__toggle');
    if (menu) menu.classList.remove('is-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  window.ThemeModules = window.ThemeModules || {};
  window.ThemeModules.xp = { init: init, fx: function () {}, destroy: destroy };
})();
