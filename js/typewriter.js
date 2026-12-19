/* ==========================================================================
   typewriter.js — Effet "machine à écrire" sur les éléments .js-type.
   Le texte est déjà présent dans le HTML (référencement et lecteurs d'écran) :
   le script l'efface visuellement puis le retape lettre par lettre quand
   l'élément arrive à l'écran. L'option data-delay="300" ajoute un délai (ms).
   Piloté par main.js via window.Typewriter.init() / .finishAll().
   ========================================================================== */
(function () {
  'use strict';

  var SPEED_MS = 55;   // délai entre deux caractères
  var items = [];      // { el, text, timer, done }
  var observer = null;

  /** Tape le texte d'un élément. */
  function type(item) {
    if (item.done || item.started) return;
    item.started = true;

    var i = 0;
    var delay = parseInt(item.el.getAttribute('data-delay'), 10) || 0;

    item.timer = setTimeout(function step() {
      i++;
      item.el.textContent = item.text.slice(0, i);
      if (i < item.text.length) {
        item.timer = setTimeout(step, SPEED_MS + Math.random() * 40);
      } else {
        item.done = true;
      }
    }, delay);
  }

  /** Prépare tous les éléments .js-type et attend qu'ils soient visibles. */
  function init() {
    var els = document.querySelectorAll('.js-type');

    items = Array.prototype.map.call(els, function (el) {
      var text = el.textContent;
      // Le parent garde le texte complet pour les lecteurs d'écran
      el.setAttribute('aria-hidden', 'true');
      var holder = el.parentNode;
      if (!holder.querySelector('.sr-only[data-tw]')) {
        var sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.setAttribute('data-tw', '');
        sr.textContent = text;
        holder.insertBefore(sr, el);
      }
      el.textContent = '';
      return { el: el, text: text, timer: null, done: false, started: false };
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach(type);
      return;
    }

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var item = items.filter(function (it) { return it.el === entry.target; })[0];
        if (item) type(item);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    items.forEach(function (item) { observer.observe(item.el); });
  }

  /** Affiche immédiatement tous les textes (quand les animations sont coupées). */
  function finishAll() {
    if (observer) observer.disconnect();
    items.forEach(function (item) {
      clearTimeout(item.timer);
      item.el.textContent = item.text;
      item.done = true;
    });
  }

  window.Typewriter = { init: init, finishAll: finishAll };
})();
