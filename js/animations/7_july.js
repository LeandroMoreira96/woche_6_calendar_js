/* JULI – GLÜHENDE ASCHE/FUNKEN */
function startEmberAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;

  var defaultLayers = [
    { count: 20, rMin: 2,   rMax: 4,   sMin: 0.15, sMax: 0.5,  oMin: 0.15, oMax: 0.35, glowMult: 5 },
    { count: 80, rMin: 1,   rMax: 2.5, sMin: 0.3,  sMax: 0.8,  oMin: 0.3,  oMax: 0.6,  glowMult: 3 },
    { count: 60, rMin: 0.5, rMax: 1.5, sMin: 0.4,  sMax: 1.0,  oMin: 0.4,  oMax: 0.8,  glowMult: 2 }
  ];
  var layers = (animParams.july && animParams.july.layers) || defaultLayers;

  for (var l = 0; l < layers.length; l++) {
    var cfg = layers[l];
    for (var i = 0; i < cfg.count; i++) {
      animParticles.push({
        x: Math.random() * w,
        y: h * 0.3 + Math.random() * h * 0.7,
        r: cfg.rMin + Math.random() * (cfg.rMax - cfg.rMin),
        speed: cfg.sMin + Math.random() * (cfg.sMax - cfg.sMin),
        drift: -0.3 + Math.random() * 0.6,
        opacity: cfg.oMin + Math.random() * (cfg.oMax - cfg.oMin),
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.04,
        glowMult: cfg.glowMult
      });
    }
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];
      var glow = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));

      var gradient = animCtx.createRadialGradient(
        p.x, p.y, 0, p.x, p.y, p.r * p.glowMult
      );
      gradient.addColorStop(0, "rgba(255,140,50," + glow * 0.6 + ")");
      gradient.addColorStop(0.5, "rgba(255,100,30," + glow * 0.2 + ")");
      gradient.addColorStop(1, "rgba(255,80,20,0)");
      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.r * p.glowMult, 0, Math.PI * 2);
      animCtx.fillStyle = gradient;
      animCtx.fill();

      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      animCtx.fillStyle = "rgba(255,200,100," + glow + ")";
      animCtx.fill();

      p.y -= p.speed;
      p.x += p.drift + Math.sin(p.pulse) * 0.3;
      p.pulse += p.pulseSpeed;

      if (p.y < -p.r * p.glowMult) {
        p.y = animCanvas.height + p.r * p.glowMult;
        p.x = Math.random() * animCanvas.width;
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[7] = startEmberAnimation;
