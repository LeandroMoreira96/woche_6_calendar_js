/* JUNI – POLLEN */
function startJuneCloudAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;
  var pj = animParams.june || {};
  var pollenCount = pj.pollenCount !== undefined ? pj.pollenCount : 105;

  for (var i = 0; i < pollenCount; i++) {
    animParticles.push({
      type: "pollen",
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 1.5,
      xSpeed: 0.1 + Math.random() * 0.3,
      ySpeed: -0.05 + Math.random() * 0.1,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.008 + Math.random() * 0.015,
      opacity: 0.2 + Math.random() * 0.4,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.015 + Math.random() * 0.02
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      var glitter = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));

      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      animCtx.fillStyle = "rgba(255,240,180," + glitter + ")";
      animCtx.fill();

      p.x += p.xSpeed + Math.sin(p.wobble) * 0.2;
      p.y += p.ySpeed + Math.cos(p.wobble) * 0.15;
      p.wobble += p.wobbleSpeed;
      p.pulse += p.pulseSpeed;

      if (p.x > animCanvas.width + p.r) {
        p.x = -p.r;
        p.y = Math.random() * animCanvas.height;
      }
      if (p.y < -p.r) p.y = animCanvas.height + p.r;
      if (p.y > animCanvas.height + p.r) p.y = -p.r;
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[6] = startJuneCloudAnimation;
