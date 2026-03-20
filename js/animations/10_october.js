/* OKTOBER – GEWITTER (REGEN + BLITZ) */
var stormLightning = [];
var stormLightTimer = 0;
var stormLightInterval = 200;

function startThunderstormAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;
  stormLightning = [];
  stormLightTimer = 0;
  var po = animParams.october || {};
  var rainCount = po.rainCount !== undefined ? po.rainCount : 300;

  // Regen-Partikel
  for (var i = 0; i < rainCount; i++) {
    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      length: 1,
      xs: -2 + Math.random() * 2,
      ys: 12 + Math.random() * 10,
      type: "rain"
    });
  }

  function createBolt() {
    var bx = 100 + Math.random() * (animCanvas.width - 200);
    var by = Math.random() * (animCanvas.height / 4);
    var path = [{ x: bx, y: by }];
    var steps = 40 + Math.floor(Math.random() * 20);

    for (var s = 0; s < steps; s++) {
      var last = path[path.length - 1];
      path.push({
        x: last.x + (Math.random() * 30 - 15),
        y: last.y + (Math.random() * 25)
      });
    }

    stormLightning.push({ path: path, alpha: 1 });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    // Regen zeichnen
    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      animCtx.beginPath();
      animCtx.moveTo(p.x, p.y);
      animCtx.lineTo(p.x + p.length * p.xs, p.y + p.length * p.ys);
      animCtx.strokeStyle = "rgba(174,194,224,0.4)";
      animCtx.lineWidth = 1;
      animCtx.lineCap = "round";
      animCtx.stroke();

      p.x += p.xs;
      p.y += p.ys;

      if (p.x > animCanvas.width || p.y > animCanvas.height) {
        p.x = Math.random() * animCanvas.width;
        p.y = -20;
      }
    }

    // Blitz erzeugen
    stormLightTimer++;
    if (stormLightTimer >= stormLightInterval) {
      createBolt();
      stormLightTimer = 0;
      stormLightInterval = 150 + Math.floor(Math.random() * 250);
    }

    // Blitze zeichnen und ausblenden
    for (var b = stormLightning.length - 1; b >= 0; b--) {
      var bolt = stormLightning[b];

      animCtx.beginPath();
      animCtx.moveTo(bolt.path[0].x, bolt.path[0].y);
      for (var s = 1; s < bolt.path.length; s++) {
        animCtx.lineTo(bolt.path[s].x, bolt.path[s].y);
      }
      animCtx.strokeStyle = "rgba(255,255,255," + bolt.alpha * 0.8 + ")";
      animCtx.lineWidth = 2;
      animCtx.stroke();

      if (bolt.alpha > 0.8) {
        animCtx.fillStyle = "rgba(255,255,255," + bolt.alpha * 0.03 + ")";
        animCtx.fillRect(0, 0, animCanvas.width, animCanvas.height);
      }

      bolt.alpha -= 0.02;
      if (bolt.alpha <= 0) {
        stormLightning.splice(b, 1);
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[10] = startThunderstormAnimation;
