/* MÄRZ – KIRSCHBLÜTEN */
var marchPetalImg = null;
var marchPetalLoaded = false;

function loadMarchPetal() {
  if (marchPetalImg) return;
  marchPetalImg = new Image();
  marchPetalImg.src = "layout_pictures/animation_pictures/petal.png";
  marchPetalImg.onload = function() { marchPetalLoaded = true; };
}

function startMarchBlossomAnimation() {
  loadMarchPetal();

  var p = animParams.march || {};
  var count = p.count !== undefined ? p.count : 80;
  var wMin = p.wMin !== undefined ? p.wMin : 25;
  var wMax = p.wMax !== undefined ? p.wMax : 15;
  var hMin = p.hMin !== undefined ? p.hMin : 20;
  var hMax = p.hMax !== undefined ? p.hMax : 10;
  var w = animCanvas.width;
  var h = animCanvas.height;

  for (var i = 0; i < count; i++) {
    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      w: wMin + Math.random() * wMax,
      h: hMin + Math.random() * hMax,
      opacity: (25 + Math.random() * 15) / 40,
      flip: Math.random(),
      xSpeed: -(1.5 + Math.random() * 2),
      ySpeed: 1 + Math.random() * 1.5,
      flipSpeed: Math.random() * 0.03
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      animCtx.globalAlpha = p.opacity;

      var drawW = p.w * (0.6 + Math.abs(Math.cos(p.flip)) / 3);
      var drawH = p.h * (0.8 + Math.abs(Math.sin(p.flip)) / 5);

      if (marchPetalLoaded) {
        animCtx.drawImage(marchPetalImg, p.x, p.y, drawW, drawH);
      } else {
        animCtx.beginPath();
        animCtx.ellipse(
          p.x + drawW / 2, p.y + drawH / 2,
          drawW / 2, drawH / 2, p.flip, 0, Math.PI * 2
        );
        animCtx.fillStyle = "#ffb7c5";
        animCtx.fill();
      }

      animCtx.globalAlpha = 1;

      p.x += p.xSpeed;
      p.y += p.ySpeed;
      p.flip += p.flipSpeed;

      if (p.y > animCanvas.height + 50 || p.x < -50) {
        if (Math.random() < 0.5) {
          p.x = Math.random() * animCanvas.width * 1.2;
          p.y = -30 - Math.random() * 60;
        } else {
          p.x = animCanvas.width + Math.random() * 80;
          p.y = -50 + Math.random() * animCanvas.height * 0.8;
        }
        p.xSpeed = -(1.5 + Math.random() * 2);
        p.ySpeed = 1 + Math.random() * 1.5;
        p.flip = Math.random();
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[3] = startMarchBlossomAnimation;
