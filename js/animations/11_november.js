/* NOVEMBER – BODENNEBEL */
function startNovemberFogAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;

  var defaultLayers = [
    { count: 5, rMin: 500, rMax: 800, sMin: 0.3, sMax: 0.6, oMin: 0.25, oMax: 0.40 },
    { count: 7, rMin: 300, rMax: 600, sMin: 0.5, sMax: 0.9, oMin: 0.20, oMax: 0.35 }
  ];
  var layers = (animParams.november && animParams.november.layers) || defaultLayers;

  for (var l = 0; l < layers.length; l++) {
    var cfg = layers[l];
    for (var i = 0; i < cfg.count; i++) {
      animParticles.push({
        x: Math.random() * w * 2 - w * 0.5,
        y: h * 0.35 + Math.random() * h * 0.75,
        radius: cfg.rMin + Math.random() * (cfg.rMax - cfg.rMin),
        speed: cfg.sMin + Math.random() * (cfg.sMax - cfg.sMin),
        opacity: cfg.oMin + Math.random() * (cfg.oMax - cfg.oMin),
        drift: -0.05 + Math.random() * 0.1
      });
    }
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      var gradient = animCtx.createRadialGradient(
        p.x, p.y, p.radius * 0.15,
        p.x, p.y, p.radius
      );
      gradient.addColorStop(0, "rgba(200,195,185," + p.opacity + ")");
      gradient.addColorStop(0.4, "rgba(180,175,165," + p.opacity * 0.6 + ")");
      gradient.addColorStop(1, "rgba(150,145,135,0)");

      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      animCtx.fillStyle = gradient;
      animCtx.fill();

      p.x += p.speed;
      p.y += p.drift;

      if (p.x - p.radius > animCanvas.width) {
        p.x = -p.radius;
        p.y = animCanvas.height * 0.35 + Math.random() * animCanvas.height * 0.75;
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[11] = startNovemberFogAnimation;
