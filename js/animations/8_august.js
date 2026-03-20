/* AUGUST – HITZEFLIMMERN */
function startAugustHazeAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;
  var pa = animParams.august || {};
  var count = pa.count !== undefined ? pa.count : 180;

  for (var d = 0; d < count; d++) {
    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 2.5,
      xSpeed: 0.03 + Math.random() * 0.12,
      ySpeed: -0.03 + Math.random() * 0.06,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.005 + Math.random() * 0.01,
      opacity: 0.5 + Math.random() * 0.5,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      var glitter = p.opacity * (0.4 + 0.6 * Math.sin(p.pulse));
      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      animCtx.fillStyle = "rgba(255,220,140," + glitter + ")";
      animCtx.fill();

      p.x += p.xSpeed + Math.sin(p.wobble) * 0.1;
      p.y += p.ySpeed + Math.cos(p.wobble) * 0.08;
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

monthAnimationMap[8] = startAugustHazeAnimation;
