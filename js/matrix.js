/* ==========================================================================
   matrix.js — Pluie de caractères façon Matrix, dessinée dans un <canvas>.
   - Plafonnée à ~24 images/seconde pour économiser la batterie.
   - Colonnes moins denses sur mobile.
   - Se met en pause quand l'onglet n'est pas visible.
   - Pilotée par main.js via window.MatrixRain.start() / .stop().
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('matrix');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');

  // Caractères affichés : katakana, chiffres et quelques symboles "tech"
  var CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789$#{}<>/=+*';
  var FPS = 24;
  var FRAME_MS = 1000 / FPS;

  var fontSize = 16;
  var columns = 0;
  var drops = [];      // position verticale (en lignes) de chaque colonne
  var running = false;
  var rafId = null;
  var lastTime = 0;

  /** Adapte le canvas à la taille de la fenêtre (et à la densité de pixels). */
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Plus gros caractères (donc moins de colonnes) sur petit écran
    fontSize = w < 640 ? 18 : 16;
    var spacing = w < 640 ? 1.6 : 1.2;
    var newColumns = Math.ceil(w / (fontSize * spacing));

    // Conserve les gouttes existantes, initialise les nouvelles au hasard
    for (var i = 0; i < newColumns; i++) {
      if (drops[i] === undefined) drops[i] = Math.random() * -(h / fontSize);
    }
    drops.length = newColumns;
    columns = newColumns;
    canvas.dataset.spacing = spacing;

    ctx.fillStyle = '#0a0e0a';
    ctx.fillRect(0, 0, w, h);
  }

  /** Dessine une image de l'animation. */
  function draw() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var spacing = parseFloat(canvas.dataset.spacing) || 1.2;

    // Voile semi-transparent : crée la traînée derrière chaque caractère
    ctx.fillStyle = 'rgba(10, 14, 10, 0.12)';
    ctx.fillRect(0, 0, w, h);

    ctx.font = fontSize + 'px "JetBrains Mono", monospace';

    for (var i = 0; i < columns; i++) {
      var ch = CHARS.charAt(Math.floor(Math.random() * CHARS.length));
      var x = i * fontSize * spacing;
      var y = drops[i] * fontSize;

      // Tête de la goutte plus claire, le reste en vert
      ctx.fillStyle = Math.random() > 0.975 ? '#d8ffe0' : '#00ff41';
      ctx.fillText(ch, x, y);

      // Repart en haut au hasard une fois sortie de l'écran
      if (y > h && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 1;
    }
  }

  /** Boucle d'animation limitée à FPS images/seconde. */
  function loop(time) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);
    if (time - lastTime < FRAME_MS) return;
    lastTime = time;
    draw();
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  // Redimensionnement (avec un petit délai pour ne pas recalculer en rafale)
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { if (running) resize(); }, 150);
  });

  // Pause quand l'onglet est caché, reprise au retour
  var wasRunning = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      wasRunning = running;
      stop();
    } else if (wasRunning) {
      start();
    }
  });

  window.MatrixRain = { start: start, stop: stop };
})();
