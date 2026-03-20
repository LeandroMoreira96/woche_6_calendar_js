/* SEPTEMBER – HERBSTBLÄTTER */
var leafImages = [];
var leafImagesLoaded = 0;
var leafImagePaths = [
  "layout_pictures/animation_pictures/autumn_leaf.png",
  "layout_pictures/animation_pictures/autumn_leaf_2.png",
  "layout_pictures/animation_pictures/autumn_leaf_3.png",
  "layout_pictures/animation_pictures/autumn_leaf_4.png"
];

function loadAllLeafImages() {
  if (leafImages.length > 0) return;

  for (var i = 0; i < leafImagePaths.length; i++) {
    var img = new Image();
    img.src = leafImagePaths[i];
    (function(image) {
      image.onload = function() { leafImagesLoaded++; };
    })(img);
    leafImages.push(img);
  }
}

function startLeavesAnimation() {
  loadAllLeafImages();

  var p = animParams.september || {};
  var count = p.count !== undefined ? p.count : 40;
  var sizeMin = p.sizeMin !== undefined ? p.sizeMin : 30;
  var sizeMax = p.sizeMax !== undefined ? p.sizeMax : 50;
  var w = animCanvas.width;
  var h = animCanvas.height;

  for (var i = 0; i < count; i++) {
    var doesFlip = Math.random() < 0.5;

    animParticles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: sizeMin + Math.random() * sizeMax,
      leafIdx: Math.floor(Math.random() * leafImagePaths.length),
      ySpeed: 0.8 + Math.random() * 1.8,
      xDrift: 0.5 - Math.random(),
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: -0.015 + Math.random() * 0.03,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.012 + Math.random() * 0.018,
      opacity: 0.75 + Math.random() * 0.25,
      doesFlip: doesFlip,
      flipAngle: Math.random() * Math.PI * 2,
      flipSpeed: doesFlip ? (0.015 + Math.random() * 0.03) : 0
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, animCanvas.width, animCanvas.height);

    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      animCtx.save();
      animCtx.translate(p.x, p.y);
      animCtx.rotate(p.rotation);

      // Blatt dreht sich im Wind (scaleX hin und her)
      if (p.doesFlip) {
        animCtx.scale(Math.cos(p.flipAngle), 1);
      }

      animCtx.globalAlpha = p.opacity;

      var img = leafImages[p.leafIdx];
      if (img && img.complete && img.naturalWidth > 0) {
        animCtx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
      }

      animCtx.restore();

      p.y += p.ySpeed;
      p.x += p.xDrift + Math.sin(p.wobble) * 0.8;
      p.rotation += p.rotSpeed;
      p.flipAngle += p.flipSpeed;
      p.wobble += p.wobbleSpeed;

      if (p.y > animCanvas.height + p.size) {
        p.y = -p.size * 2;
        p.x = Math.random() * animCanvas.width;
        p.size = sizeMin + Math.random() * sizeMax;
        p.ySpeed = 0.8 + Math.random() * 1.8;
        p.leafIdx = Math.floor(Math.random() * leafImagePaths.length);
        p.doesFlip = Math.random() < 0.5;
        p.flipAngle = Math.random() * Math.PI * 2;
        p.flipSpeed = p.doesFlip ? (0.015 + Math.random() * 0.03) : 0;
      }
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[9] = startLeavesAnimation;
