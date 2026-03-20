/* FEBRUAR – WINTERNEBEL */
function startFebruaryFogAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;

  var defaultLayers = [
    { count: 6, rMin: 450, rMax: 800, sMin: 0.6, sMax: 1.2, oMin: 0.30, oMax: 0.50 },
    { count: 8, rMin: 300, rMax: 550, sMin: 0.8, sMax: 1.5, oMin: 0.25, oMax: 0.40 }
  ];
  var layers = (animParams.february && animParams.february.layers) || defaultLayers;

  for (var l = 0; l < layers.length; l++) {
    var cfg = layers[l];
    for (var i = 0; i < cfg.count; i++) {
      animParticles.push({
        x: Math.random() * w * 2 - w * 0.5,
        y: h * 0.4 + Math.random() * h * 0.7,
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
      gradient.addColorStop(0, "rgba(210,220,240," + p.opacity + ")");
      gradient.addColorStop(0.4, "rgba(195,205,230," + p.opacity * 0.65 + ")");
      gradient.addColorStop(1, "rgba(160,180,210,0)");

      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      animCtx.fillStyle = gradient;
      animCtx.fill();

      p.x += p.speed;
      p.y += p.drift;

      if (p.x - p.radius > animCanvas.width) {
        p.x = -p.radius;
        p.y = animCanvas.height * 0.4 + Math.random() * animCanvas.height * 0.7;
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[2] = startFebruaryFogAnimation;
