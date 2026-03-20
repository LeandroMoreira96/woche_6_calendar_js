/* DEZEMBER – STARKER SCHNEEFALL */
function startHeavySnowAnimation() {
  var p = animParams.december || {};
  var count = p.count !== undefined ? p.count : 250;
  var w = animCanvas.width;
  var h = animCanvas.height;

  for (var i = 0; i < count; i++) {
    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 3.5,
      speed: 1.5 + Math.random() * 3,
      wind: -0.5 + Math.random() * 2.5,
      opacity: 0.3 + Math.random() * 0.7
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      animCtx.beginPath();
      animCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      animCtx.fillStyle = "rgba(255,255,255," + p.opacity + ")";
      animCtx.fill();

      p.y += p.speed;
      p.x += p.wind;

      if (p.y > animCanvas.height + p.r) {
        p.y = -p.r;
        p.x = Math.random() * animCanvas.width;
      }
      if (p.x > animCanvas.width) p.x = 0;
      if (p.x < 0) p.x = animCanvas.width;
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[12] = startHeavySnowAnimation;
