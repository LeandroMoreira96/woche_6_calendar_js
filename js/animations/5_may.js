/* MAI – SUBTILE WELLEN & VEREINZELTE TROPFEN AUF DER LINSE */
function startMayBreezeAnimation() {
  var w = animCanvas.width;
  var h = animCanvas.height;
  var pm = animParams.may || {};

  var splashTimer = 0;
  var splashInterval = 40 + Math.floor(Math.random() * 90);
  
  // Array für die Verzögerung der Linse-Tropfen
  var pendingScreenDrops = [];

  function spawnSplash() {
    // Aufprallpunkt der Welle (untere Bildhälfte)
    var cx = w * 0.15 + Math.random() * w * 0.7; 
    var cy = h * 0.75 + Math.random() * h * 0.10;

    // A) Haupspritzer der Welle
    var mainCount = 8 + Math.floor(Math.random() * 8); 
    for (var s = 0; s < mainCount; s++) {
      animParticles.push({
        type: "splash",
        x: cx + (-15 + Math.random() * 30),
        y: cy,
        r: 1.5 + Math.random() * 2.5,
        vx: -2 + Math.random() * 4,
        vy: -(4 + Math.random() * 7),
        gravity: 0.1 + Math.random() * 0.04,
        opacity: 0.4 + Math.random() * 0.4,
        life: 1.0,
        decay: 0.008 + Math.random() * 0.007
      });
    }

    // B) Gischt (Nebel)
    var mistCount = 4 + Math.floor(Math.random() * 4);
    for (var m = 0; m < mistCount; m++) {
      animParticles.push({
        type: "splash",
        x: cx + (-20 + Math.random() * 40),
        y: cy + Math.random() * 5,
        r: 0.5 + Math.random() * 1.0,
        vx: -1.0 + Math.random() * 2.0,
        vy: -(1.5 + Math.random() * 3),
        gravity: 0.03 + Math.random() * 0.02,
        opacity: 0.2 + Math.random() * 0.2,
        life: 1.0,
        decay: 0.005 + Math.random() * 0.005
      });
    }

    // C) Timer für Tropfen auf dem Bildschirm starten
    // 20 bis 60 Frames Verzögerung (ca. 0.3 bis 1 Sekunde nach der Welle)
    pendingScreenDrops.push({
      delay: 20 + Math.floor(Math.random() * 40),
      count: 1 + Math.floor(Math.random() * 2) // Selten: Nur 1 bis 2 Tropfen pro Welle
    });
  }

  function loop() {
    animCtx.clearRect(0, 0, w, h);

    // 1. Wartende Bildschirm-Tropfen prüfen und spawnen
    for (var k = pendingScreenDrops.length - 1; k >= 0; k--) {
      pendingScreenDrops[k].delay--;
      if (pendingScreenDrops[k].delay <= 0) {
        var dropsToSpawn = pendingScreenDrops[k].count;
        for (var d = 0; d < dropsToSpawn; d++) {
          animParticles.push({
            type: "screendrop",
            x: Math.random() * w, // Überall auf dem Bildschirm
            y: Math.random() * h * 0.7, // Eher im oberen oder mittleren Bereich starten
            r: 2 + Math.random() * 3, // Tropfengröße
            vy: 0.3 + Math.random() * 0.8, // Langsames, stetiges Herabgleiten
            opacity: 0,
            maxOpacity: 0.2 + Math.random() * 0.3, // Sehr dezent transparent
            state: "fadeIn"
          });
        }
        pendingScreenDrops.splice(k, 1);
      }
    }

    // 2. Alle Partikel zeichnen und bewegen
    for (var i = 0; i < animParticles.length; i++) {
      var p = animParticles[i];

      if (p.type === "splash") {
        // Wellen-Spritzer zeichnen
        animCtx.globalAlpha = Math.max(0, p.opacity * p.life);
        
        animCtx.beginPath();
        animCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        animCtx.fillStyle = "rgba(230, 245, 255, " + (p.opacity * p.life) + ")";
        animCtx.fill();

        var sg = animCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
        sg.addColorStop(0, "rgba(240, 250, 255, " + (p.opacity * p.life * 0.2) + ")");
        sg.addColorStop(1, "rgba(220, 240, 255, 0)");
        animCtx.beginPath();
        animCtx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);
        animCtx.fillStyle = sg;
        animCtx.fill();

        animCtx.globalAlpha = 1;

        // Spritzer bewegen
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life -= p.decay;

        if (p.life <= 0 || p.y > h + 10) {
          animParticles.splice(i, 1);
          i--;
        }

      } else if (p.type === "screendrop") {
        // Bildschirm-Tropfen Lebenszyklus
        if (p.state === "fadeIn") {
          p.opacity += 0.02;
          if (p.opacity >= p.maxOpacity) p.state = "slide";
        } else if (p.state === "slide") {
          p.y += p.vy; // Langsam gleiten
          p.r -= 0.003; // Verdunstet extrem langsam beim Rutschen
          if (p.r < 0.5 || p.y > h + 10) p.state = "fadeOut";
        } else if (p.state === "fadeOut") {
          p.y += p.vy;
          p.opacity -= 0.02;
        }

        if (p.opacity <= 0) {
          animParticles.splice(i, 1);
          i--;
          continue;
        }

        // Bildschirm-Tropfen zeichnen (Glas-Effekt)
        animCtx.save();
        animCtx.globalAlpha = Math.max(0, p.opacity);
        animCtx.translate(p.x, p.y);
        
        // Leicht vertikal strecken für die Gleit-Optik
        animCtx.scale(1, 1 + (p.vy * 0.15));

        // Nasse Wischspur hinter dem Tropfen
        var trailLen = 8 + p.vy * 10;
        var trailGrad = animCtx.createLinearGradient(0, 0, 0, -trailLen);
        trailGrad.addColorStop(0, "rgba(255, 255, 255, 0.1)");
        trailGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        
        animCtx.beginPath();
        animCtx.moveTo(0, 0);
        animCtx.lineTo(0, -trailLen);
        animCtx.lineWidth = p.r * 1.2;
        animCtx.lineCap = "round";
        animCtx.strokeStyle = trailGrad;
        animCtx.stroke();

        // Tropfen-Körper
        animCtx.beginPath();
        animCtx.arc(0, 0, p.r, 0, Math.PI * 2);
        var bgGrad = animCtx.createLinearGradient(0, -p.r, 0, p.r);
        bgGrad.addColorStop(0, "rgba(0,0,0,0.05)");
        bgGrad.addColorStop(1, "rgba(255,255,255,0.2)");
        animCtx.fillStyle = bgGrad;
        animCtx.fill();

        // Winziger Glanzpunkt
        animCtx.beginPath();
        animCtx.arc(-p.r * 0.3, -p.r * 0.3, Math.max(0.5, p.r * 0.2), 0, Math.PI * 2);
        animCtx.fillStyle = "rgba(255,255,255,0.8)";
        animCtx.fill();

        animCtx.restore();
      }
    }

    // Gischt Spawner Logik
    splashTimer++;
    if (splashTimer >= splashInterval) {
      spawnSplash();
      splashTimer = 0;
      splashInterval = 50 + Math.floor(Math.random() * 110); 
    }

    animFrameId = requestAnimationFrame(loop);
  }

  loop();
}

monthAnimationMap[5] = startMayBreezeAnimation;