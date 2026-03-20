/* APRIL – BLÄTTER */
var aprilLeafImages = [];
var aprilLeafImagesLoaded = 0;
var aprilLeafPaths = [
  "layout_pictures/animation_pictures/green_leaves.png",
  "layout_pictures/animation_pictures/green_leaves_2.png"
];

function loadAprilLeafImages() {
  if (aprilLeafImages.length > 0) return;
  for (var i = 0; i < aprilLeafPaths.length; i++) {
    var img = new Image();
    img.src = aprilLeafPaths[i];
    (function(image) {
      image.onload = function() { aprilLeafImagesLoaded++; };
    })(img);
    aprilLeafImages.push(img);
  }
}

function startAprilBlossomAnimation() {
  loadAprilLeafImages();

  var p = animParams.april || {};
  var count = p.count !== undefined ? p.count : 35;
  var sizeMin = p.sizeMin !== undefined ? p.sizeMin : 35;
  var sizeMax = p.sizeMax !== undefined ? p.sizeMax : 40;
  var w = animCanvas.width;
  var h = animCanvas.height;

  for (var i = 0; i < count; i++) {
    var doesFlip = Math.random() < 0.4;
    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: sizeMin + Math.random() * sizeMax,
      leafIdx: Math.floor(Math.random() * aprilLeafPaths.length),
      ySpeed: 0.6 + Math.random() * 1.0,
      xDrift: -0.3 + Math.random() * 0.6,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: -0.012 + Math.random() * 0.024,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      opacity: 0.6 + Math.random() * 0.4,
      doesFlip: doesFlip,
      flipAngle: Math.random() * Math.PI * 2,
      flipSpeed: doesFlip ? (0.012 + Math.random() * 0.02) : 0
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      animCtx.save();
      animCtx.translate(p.x, p.y);
      animCtx.rotate(p.rotation);
      if (p.doesFlip) {
        animCtx.scale(Math.cos(p.flipAngle), 1);
      }
      animCtx.globalAlpha = p.opacity;

      var img = aprilLeafImages[p.leafIdx];
      if (img && img.complete && img.naturalWidth > 0) {
        animCtx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
      }

      animCtx.restore();

      p.y += p.ySpeed;
      p.x += p.xDrift + Math.sin(p.wobble) * 0.4;
      p.rotation += p.rotSpeed;
      p.wobble += p.wobbleSpeed;
      if (p.doesFlip) p.flipAngle += p.flipSpeed;

      if (p.y > animCanvas.height + p.size) {
        p.y = -p.size * 2;
        p.x = Math.random() * animCanvas.width;
        p.ySpeed = 0.6 + Math.random() * 1.0;
        p.size = sizeMin + Math.random() * sizeMax;
        p.leafIdx = Math.floor(Math.random() * aprilLeafPaths.length);
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[4] = startAprilBlossomAnimation;
