/* Monats-Animationen – Core (Globals, Overlay, Switch) */

/* Mobile-Parameter (von animations-mobile.js gesetzt) */
var animParams = (typeof window !== "undefined" && window.animParams) || {};

/* GLOBALE VARIABLEN */
var animCanvas = null;
var animCtx = null;

// Frame/Monat damit ich nicht bei jedem render neu starte
var animFrameId = null;
var animCurrentMonth = 0;
var animParticles = [];

// Nebel-Overlay (CSS)
var animFogContainer = null;

// Monat → Animations-Funktion (wird von Monats-Dateien befüllt)
var monthAnimationMap = {};

/* OVERLAY INITIALISIEREN */
function initAnimationOverlay() {
  if (animCanvas) return;

  animCanvas = document.createElement("canvas");
  animCanvas.id = "animation-canvas";
  animCanvas.style.cssText =
    "position:fixed; top:0; left:0; width:100%; height:100%;" +
    "z-index:5; pointer-events:none;";

  document.body.appendChild(animCanvas);
  animCtx = animCanvas.getContext("2d");

  resizeAnimCanvas();
  window.addEventListener("resize", resizeAnimCanvas);
}

function resizeAnimCanvas() {
  if (!animCanvas) return;
  animCanvas.width = window.innerWidth;
  animCanvas.height = window.innerHeight;
}

/* ANIMATION WECHSELN */
function switchMonthAnimation(monthNumber) {
  if (monthNumber === animCurrentMonth) return;
  animCurrentMonth = monthNumber;

  initAnimationOverlay();
  stopCurrentAnimation();

  var startFn = monthAnimationMap[monthNumber];
  if (startFn) {
    startFn();
  }
}

/* ANIMATION STOPPEN */
function stopCurrentAnimation() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }

  animParticles = [];

  if (animCtx && animCanvas) {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);
    animCanvas.style.zIndex = "5";
  }

  // Nebel entfernen
  if (animFogContainer && animFogContainer.parentNode) {
    animFogContainer.parentNode.removeChild(animFogContainer);
    animFogContainer = null;
  }
}

/* Monats-Animationen laden (1–12) */
(function() {
  var base = "js/animations/";
  var files = [
    "1_january.js", "2_february.js", "3_march.js", "4_april.js",
    "5_may.js", "6_june.js", "7_july.js", "8_august.js",
    "9_september.js", "10_october.js", "11_november.js", "12_december.js"
  ];
  for (var i = 0; i < files.length; i++) {
    document.write("<script src=\"" + base + files[i] + "\"><\/script>");
  }
})();
