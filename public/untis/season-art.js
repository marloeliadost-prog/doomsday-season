/* Untis – Zeichnet Season-Hintergründe, schwebende Partikel, Block-Rahmen und den Doomsday-Boss. */
(function (root) {
  'use strict';
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

  var images = Object.create(null);
  /** Lädt ein Season-Bild einmal; onReady wird nach dem Laden aufgerufen. */
  function seasonImage(season, onReady) {
    if (!season.image) return null;
    var entry = images[season.key];
    if (!entry) {
      entry = images[season.key] = { img: new Image(), ready: false, waiters: [] };
      entry.img.onload = function () { entry.ready = true; entry.waiters.splice(0).forEach(function (fn) { fn(); }); };
      entry.img.src = season.image;
    }
    if (entry.ready) return entry.img;
    if (onReady) entry.waiters.push(onReady);
    return null;
  }

  function scene(ctx, w, h, s, seed) {
    var i, x, y;
    ctx.save();
    if (s.scene === 'peaks') {
      for (var layer = 0; layer < 3; layer++) {
        ctx.fillStyle = rgba(layer === 2 ? '#000000' : s.bg[1], .35 + layer * .2);
        ctx.beginPath(); ctx.moveTo(0, h);
        var n = 5 + layer * 2, base = h * (.62 + layer * .11);
        for (i = 0; i <= n; i++) {
          x = w * i / n; y = base - h * (.08 + rnd(seed + layer * 31 + i) * .2);
          ctx.lineTo(x - w / n / 2, base); ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      }
    } else if (s.scene === 'grid') {
      ctx.strokeStyle = rgba(s.accent, .28); ctx.lineWidth = 1;
      var horizon = h * .6;
      for (i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + (i - 7) * w * .03, horizon); ctx.lineTo(w / 2 + (i - 7) * w * .16, h); ctx.stroke(); }
      for (i = 0; i < 9; i++) { y = horizon + (h - horizon) * Math.pow(i / 9, 1.8); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      var sun = ctx.createRadialGradient(w / 2, horizon, 2, w / 2, horizon, w * .28);
      sun.addColorStop(0, rgba(s.accent, .55)); sun.addColorStop(1, rgba(s.accent, 0));
      ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h);
    } else if (s.scene === 'canopy') {
      for (i = 0; i < 16; i++) {
        ctx.fillStyle = rgba(i % 2 ? s.bg[1] : '#000000', .5);
        x = rnd(seed + i) * w; var r = w * (.08 + rnd(seed + i * 3) * .1);
        ctx.beginPath(); ctx.arc(x, i % 3 ? h + r * .2 : -r * .2, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (s.scene === 'clouds') {
      for (i = 0; i < 9; i++) {
        ctx.fillStyle = rgba('#000000', .3);
        x = rnd(seed + i * 7) * w; y = h * (.1 + rnd(seed + i) * .3);
        ctx.beginPath(); ctx.ellipse(x, y, w * .2, h * .045, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = rgba(s.accent, .35); ctx.lineWidth = 2; ctx.beginPath();
      x = w * (.25 + rnd(seed) * .5); y = h * .2; ctx.moveTo(x, y);
      for (i = 0; i < 5; i++) { x += (rnd(seed + i * 5) - .5) * w * .12; y += h * .09; ctx.lineTo(x, y); }
      ctx.stroke();
    } else if (s.scene === 'rays') {
      ctx.translate(w / 2, -h * .05);
      for (i = 0; i < 12; i++) {
        ctx.fillStyle = rgba(s.accent, i % 2 ? .1 : .05);
        ctx.beginPath(); ctx.moveTo(0, 0);
        var a = Math.PI * (.1 + i * .8 / 12);
        ctx.lineTo(Math.cos(a) * h * 1.6, Math.sin(a) * h * 1.6); ctx.lineTo(Math.cos(a + .05) * h * 1.6, Math.sin(a + .05) * h * 1.6);
        ctx.closePath(); ctx.fill();
      }
    } else if (s.scene === 'waves') {
      for (i = 0; i < 4; i++) {
        ctx.fillStyle = rgba(i % 2 ? s.accent : '#000000', .1 + i * .04);
        ctx.beginPath(); ctx.moveTo(0, h);
        for (x = 0; x <= w; x += 12) ctx.lineTo(x, h * (.66 + i * .08) + Math.sin(x / w * 9 + i * 1.7 + seed) * h * .02);
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      }
    } else if (s.scene === 'stars') {
      for (i = 0; i < 70; i++) {
        ctx.fillStyle = rgba(i % 5 ? '#ffffff' : s.accent2, .35 + rnd(seed + i) * .5);
        ctx.beginPath(); ctx.arc(rnd(seed + i * 2) * w, rnd(seed + i * 3) * h, .6 + rnd(i) * 1.4, 0, Math.PI * 2); ctx.fill();
      }
      var neb = ctx.createRadialGradient(w * .7, h * .35, 4, w * .7, h * .35, w * .5);
      neb.addColorStop(0, rgba(s.accent, .25)); neb.addColorStop(1, rgba(s.accent, 0));
      ctx.fillStyle = neb; ctx.fillRect(0, 0, w, h);
    } else if (s.scene === 'crypt') {
      ctx.fillStyle = rgba('#000000', .55);
      for (i = 0; i < 7; i++) {
        x = w * (i + .5) / 7; var th = h * (.12 + rnd(seed + i) * .12), tw = w * .07;
        ctx.beginPath(); ctx.moveTo(x - tw / 2, h); ctx.lineTo(x - tw / 2, h - th); ctx.arc(x, h - th, tw / 2, Math.PI, 0); ctx.lineTo(x + tw / 2, h); ctx.closePath(); ctx.fill();
      }
      var moon = ctx.createRadialGradient(w * .78, h * .2, 2, w * .78, h * .2, w * .16);
      moon.addColorStop(0, rgba(s.accent2, .5)); moon.addColorStop(1, rgba(s.accent2, 0));
      ctx.fillStyle = moon; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  /** Statischer Level-Hintergrund der Season. onImage wird aufgerufen, sobald ein Bild nachgeladen ist. */
  function drawBackground(ctx, w, h, s, level, onImage) {
    var img = seasonImage(s, onImage);
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, s.bg[0]); grad.addColorStop(.6, s.bg[1]); grad.addColorStop(1, '#07070d');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    if (img) {
      // Bild füllt die Fläche (cover), darüber ein dunkler Schleier, damit Blöcke und Ball lesbar bleiben.
      var scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      var veil = ctx.createLinearGradient(0, 0, 0, h);
      veil.addColorStop(0, 'rgba(2,8,5,.62)'); veil.addColorStop(.5, 'rgba(2,8,5,.38)'); veil.addColorStop(1, 'rgba(2,8,5,.72)');
      ctx.fillStyle = veil; ctx.fillRect(0, 0, w, h);
    } else scene(ctx, w, h, s, level * 13 + s.month);
    var glow = ctx.createRadialGradient(w / 2, h * .1, 4, w / 2, h * .1, Math.max(w, h) * .7);
    glow.addColorStop(0, rgba(s.accent, .14)); glow.addColorStop(1, rgba(s.accent, 0));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = .1; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.font = '700 ' + Math.max(34, Math.min(88, w * .17)) + 'px "Chakra Petch",sans-serif';
    ctx.fillText(String(level).padStart(2, '0'), w / 2, h * .78);
    ctx.restore();
  }

  /** Schwebende Season-Partikel (ohne eigenen Zustand, nur von der Zeit abhängig). */
  function drawAmbient(ctx, w, h, s, t) {
    var kind = s.ambient, count = kind === 'rain' ? 34 : 22;
    ctx.save();
    for (var i = 0; i < count; i++) {
      var speed = 14 + rnd(i) * 26, size = 1.5 + rnd(i * 3) * 2.5;
      var up = kind === 'bubble' || kind === 'ember' || kind === 'spark' || kind === 'doom' || kind === 'wisp';
      if (kind === 'rain') speed *= 9;
      var travel = (rnd(i * 7) * h + t * speed) % (h + 20);
      var y = up ? h + 10 - travel : travel - 10;
      var x = (rnd(i * 11) * w + Math.sin(t * .6 + i) * 14 + (kind === 'rain' ? travel * .18 : 0)) % w;
      ctx.globalAlpha = .25 + rnd(i * 5) * .45;
      ctx.fillStyle = i % 3 ? s.accent : s.accent2; ctx.strokeStyle = ctx.fillStyle;
      if (kind === 'rain') { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y + 10); ctx.stroke(); }
      else if (kind === 'heart') {
        ctx.beginPath(); ctx.moveTo(x, y + size); ctx.bezierCurveTo(x - size * 2, y - size, x - size * .5, y - size * 2, x, y - size * .6);
        ctx.bezierCurveTo(x + size * .5, y - size * 2, x + size * 2, y - size, x, y + size); ctx.fill();
      } else if (kind === 'petal' || kind === 'leaf') {
        ctx.translate(x, y); ctx.rotate(t * .8 + i); ctx.beginPath(); ctx.ellipse(0, 0, size * 1.6, size * .7, 0, 0, Math.PI * 2); ctx.fill(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else if (kind === 'bubble') { ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, size * 1.4, 0, Math.PI * 2); ctx.stroke(); }
      else if (kind === 'star') { ctx.globalAlpha *= .5 + .5 * Math.abs(Math.sin(t * 2 + i)); ctx.fillRect(x, y, size * .8, size * .8); }
      else if (kind === 'doom') {
        // grüne Energie-Splitter, die langsam aufsteigen
        ctx.shadowColor = s.accent; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.moveTo(x, y - size * 2); ctx.lineTo(x + size * .7, y); ctx.lineTo(x, y + size * 2); ctx.lineTo(x - size * .7, y); ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
      } else { ctx.beginPath(); ctx.arc(x, y, size * (kind === 'snow' ? .9 : .7), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  /** Season-Rahmen über einem Block (das Bild-Kachelmotiv liegt bereits darunter). */
  function drawBlockFrame(ctx, x, y, w, h, style, s, id) {
    ctx.save();
    if (style === 'frost') {
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x, y, w, h * .28);
      ctx.strokeStyle = s.accent; ctx.lineWidth = 1.2; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    } else if (style === 'glow') {
      ctx.shadowColor = s.accent; ctx.shadowBlur = 6; ctx.strokeStyle = s.accent; ctx.lineWidth = 1.4; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    } else if (style === 'bevel') {
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 2, y, 2, h);
    } else if (style === 'pixel') {
      ctx.fillStyle = s.accent; var q = Math.max(2, Math.min(w, h) * .16);
      ctx.fillRect(x, y, q, q); ctx.fillRect(x + w - q, y, q, q); ctx.fillRect(x, y + h - q, q, q); ctx.fillRect(x + w - q, y + h - q, q, q);
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    } else if (style === 'crack' || style === 'doom') {
      var shade = ctx.createLinearGradient(x, y, x, y + h);
      shade.addColorStop(0, style === 'doom' ? 'rgba(4,24,12,.2)' : 'rgba(40,8,0,.15)'); shade.addColorStop(1, 'rgba(0,0,0,.5)');
      ctx.fillStyle = shade; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.beginPath();
      var px = x + w * (.2 + rnd(id) * .6); ctx.moveTo(px, y);
      ctx.lineTo(px + w * (rnd(id * 3) - .5) * .3, y + h * .5); ctx.lineTo(px + w * (rnd(id * 7) - .5) * .4, y + h); ctx.stroke();
      ctx.strokeStyle = rgba(s.accent, style === 'doom' ? .85 : .7); ctx.lineWidth = 1.2;
      if (style === 'doom') { ctx.shadowColor = s.accent; ctx.shadowBlur = 5; }
      ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    } else { // soft
      ctx.fillStyle = rgba(s.accent, .1); ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
    }
    ctx.restore();
  }

  /** Doomsday-Boss: gepanzerte Kapuzengestalt mit grün glühender Maske. */
  function drawDoomBoss(ctx, boss, t, s) {
    var x = boss.x, y = boss.y, w = boss.w, h = boss.h;
    ctx.save();
    var aura = ctx.createRadialGradient(x, y, 4, x, y, w * .8);
    aura.addColorStop(0, rgba(s.accent, boss.enraged ? .45 : .28)); aura.addColorStop(1, rgba(s.accent, 0));
    ctx.fillStyle = aura; ctx.fillRect(x - w, y - h * 1.6, w * 2, h * 3.2);
    // Umhang
    ctx.fillStyle = '#07140c'; ctx.strokeStyle = rgba(s.accent, .7); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - h * .78);
    ctx.quadraticCurveTo(x + w * .3, y - h * .7, x + w * .34, y - h * .1);
    ctx.lineTo(x + w * .5, y + h * .5); ctx.lineTo(x + w * .2, y + h * .36); ctx.lineTo(x, y + h * .56);
    ctx.lineTo(x - w * .2, y + h * .36); ctx.lineTo(x - w * .5, y + h * .5); ctx.lineTo(x - w * .34, y - h * .1);
    ctx.quadraticCurveTo(x - w * .3, y - h * .7, x, y - h * .78); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Maske
    var mw = w * .3, mh = h * .78, mx = x - mw / 2, my = y - h * .5;
    var metal = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
    metal.addColorStop(0, '#e2ebe0'); metal.addColorStop(.5, '#8d9a8e'); metal.addColorStop(1, '#3d4840');
    ctx.fillStyle = metal; ctx.beginPath();
    ctx.moveTo(mx, my + mh * .1); ctx.quadraticCurveTo(x, my - mh * .12, mx + mw, my + mh * .1);
    ctx.lineTo(mx + mw * .86, my + mh * .8); ctx.lineTo(x, my + mh); ctx.lineTo(mx + mw * .14, my + mh * .8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1b241d'; ctx.lineWidth = 1.2; ctx.stroke();
    // Augenschlitze
    ctx.shadowColor = s.accent; ctx.shadowBlur = 10; ctx.fillStyle = s.accent;
    var blink = .7 + .3 * Math.sin(t * 5);
    ctx.globalAlpha = blink;
    ctx.fillRect(mx + mw * .16, my + mh * .34, mw * .26, mh * .09); ctx.fillRect(mx + mw * .58, my + mh * .34, mw * .26, mh * .09);
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    ctx.fillStyle = '#1b241d';
    for (var i = 0; i < 4; i++) ctx.fillRect(mx + mw * (.3 + i * .12), my + mh * .62, mw * .05, mh * .2);
    if (boss.shieldUntil > boss.now) {
      ctx.strokeStyle = s.accent; ctx.lineWidth = 3; ctx.shadowColor = s.accent; ctx.shadowBlur = 14;
      ctx.globalAlpha = .6 + .4 * Math.sin(t * 12);
      ctx.beginPath(); ctx.ellipse(x, y, w * .62, h * .95, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  root.UntisArt = { drawBackground: drawBackground, drawAmbient: drawAmbient, drawBlockFrame: drawBlockFrame, drawDoomBoss: drawDoomBoss, seasonImage: seasonImage, rgba: rgba };
})(typeof globalThis !== 'undefined' ? globalThis : this);
