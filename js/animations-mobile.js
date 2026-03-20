/* Mobile: angepasste Monats-Animationen (weniger Partikel)
   Muss vor animations/core.js geladen werden – sonst fehlen die Mobile-Parameter */

(function() {
  window.animParams = {
    /* Januar – Schnee: weniger */
    january: { count: 70 },

    /* Februar – Winternebel: weniger, leichter */
    february: {
      layers: [
        { count: 3, rMin: 280, rMax: 480, sMin: 0.5, sMax: 1.0, oMin: 0.15, oMax: 0.28 },
        { count: 4, rMin: 180, rMax: 350, sMin: 0.6, sMax: 1.2, oMin: 0.12, oMax: 0.25 }
      ]
    },

    /* März – Kirschblüten: leicht kleiner, weniger (Größe OK, nur etwas weniger) */
    march: {
      count: 45,
      wMin: 22, wMax: 12,
      hMin: 18, hMax: 8
    },

    /* April – grüne Blätter: VIEL kleiner, weniger */
    april: {
      count: 18,
      sizeMin: 14,
      sizeMax: 26
    },

    /* Mai – Frühlingswind: leicht weniger */
    may: {
      lightCount: 8,
      mainSplashMin: 6, mainSplashMax: 10,
      mistCountMin: 3, mistCountMax: 6
    },

    /* Juni – Wolken + Pollen: weniger */
    june: {
      cloudCount: 4,
      pollenCount: 60
    },

    /* Juli – Glühende Asche: etwas weniger */
    july: {
      layers: [
        { count: 12, rMin: 2, rMax: 4, sMin: 0.15, sMax: 0.5, oMin: 0.15, oMax: 0.35, glowMult: 5 },
        { count: 45, rMin: 1, rMax: 2.5, sMin: 0.3, sMax: 0.8, oMin: 0.3, oMax: 0.6, glowMult: 3 },
        { count: 35, rMin: 0.5, rMax: 1.5, sMin: 0.4, sMax: 1.0, oMin: 0.4, oMax: 0.8, glowMult: 2 }
      ]
    },

    /* August – Hitzeflimmern: weniger */
    august: { count: 110 },

    /* September – Herbstblätter: VIEL kleiner, weniger */
    september: {
      count: 20,
      sizeMin: 14,
      sizeMax: 28
    },

    /* Oktober – Gewitter: weniger Regen */
    october: {
      rainCount: 180
    },

    /* November – Bodennebel: weniger, leichter */
    november: {
      layers: [
        { count: 2, rMin: 280, rMax: 450, sMin: 0.25, sMax: 0.5, oMin: 0.12, oMax: 0.25 },
        { count: 4, rMin: 180, rMax: 350, sMin: 0.4, sMax: 0.7, oMin: 0.10, oMax: 0.22 }
      ]
    },

    /* Dezember – starker Schnee: weniger */
    december: { count: 150 }
  };
})();
