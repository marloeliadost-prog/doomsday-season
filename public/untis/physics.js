/*
 * Untis – Ball-Physik.
 * Der Ball ist ein Kreis, Blöcke sind achsenparallele Rechtecke.
 *
 * Ecken-Regel (behebt das unkontrollierte Wegspringen): Ein Treffer benutzt nie eine schräge
 * Ecken-Normale. Jeder Abpraller spiegelt genau EINE Geschwindigkeitsachse, das Tempo bleibt
 * gleich, und eine Kante, die von einem Nachbarblock verdeckt ist, zählt nicht als Ecke –
 * die Naht zwischen zwei Blöcken verhält sich wie eine glatte Fläche.
 */
(function (root) {
  'use strict';
  var ALL = { left: true, right: true, top: true, bottom: true };
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function sign(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
  function open(ex, nx, ny) {
    if (nx < 0) return ex.left;
    if (nx > 0) return ex.right;
    if (ny < 0) return ex.top;
    return ex.bottom;
  }

  /** Liefert {nx, ny, depth, corner} oder null. Genau eine von nx/ny ist ungleich 0. */
  function collide(ball, rect, ex) {
    ex = ex || ALL;
    var right = rect.x + rect.w, bottom = rect.y + rect.h, r = ball.r;
    var cx = clamp(ball.x, rect.x, right), cy = clamp(ball.y, rect.y, bottom);
    var dx = ball.x - cx, dy = ball.y - cy;
    if (dx * dx + dy * dy >= r * r) return null;

    if (dx === 0 && dy === 0) {
      // Mittelpunkt steckt im Block: über die Seite hinaus, durch die der Ball kam.
      var best = null;
      function consider(ok, nx, ny, depth) {
        if (ok && (!best || depth < best.depth)) best = { nx: nx, ny: ny, depth: depth, corner: false };
      }
      consider(ball.dx > 0 && ex.left, -1, 0, ball.x - rect.x + r);
      consider(ball.dx < 0 && ex.right, 1, 0, right - ball.x + r);
      consider(ball.dy > 0 && ex.top, 0, -1, ball.y - rect.y + r);
      consider(ball.dy < 0 && ex.bottom, 0, 1, bottom - ball.y + r);
      return best;
    }
    if (dy === 0) {
      var nx = sign(dx);
      if (!open(ex, nx, 0) || ball.dx * nx >= 0) return null;
      return { nx: nx, ny: 0, depth: r - Math.abs(dx), corner: false };
    }
    if (dx === 0) {
      var ny = sign(dy);
      if (!open(ex, 0, ny) || ball.dy * ny >= 0) return null;
      return { nx: 0, ny: ny, depth: r - Math.abs(dy), corner: false };
    }
    // Ecke: EINE Achse wählen. Sie zählt nur, wenn die Seite frei ist und der Ball darauf zufliegt.
    var sx = sign(dx), sy = sign(dy);
    var xOk = open(ex, sx, 0) && ball.dx * sx < 0;
    var yOk = open(ex, 0, sy) && ball.dy * sy < 0;
    if (!xOk && !yOk) return null;
    var useX;
    if (xOk && yOk) {
      var ax = Math.abs(dx), ay = Math.abs(dy);
      useX = ax === ay ? Math.abs(ball.dx) > Math.abs(ball.dy) : ax > ay;
    } else useX = xOk;
    if (useX) return { nx: sx, ny: 0, depth: Math.sqrt(r * r - dy * dy) - Math.abs(dx), corner: true };
    return { nx: 0, ny: sy, depth: Math.sqrt(r * r - dx * dx) - Math.abs(dy), corner: true };
  }

  /** Spiegelt eine Achse und schiebt den Ball aus dem Block. Tempo bleibt gleich. */
  function applyHit(ball, hit) {
    if (hit.nx !== 0) { ball.dx = Math.abs(ball.dx) * hit.nx; ball.x += hit.nx * (hit.depth + 0.01); }
    else { ball.dy = Math.abs(ball.dy) * hit.ny; ball.y += hit.ny * (hit.depth + 0.01); }
  }

  /** Verhindert fast waagerechte Flugbahnen (mind. ~16° Steigung), Tempo bleibt gleich. */
  function keepAngle(ball) {
    var speed = Math.hypot(ball.dx, ball.dy);
    if (!speed) return;
    var minDy = speed * 0.28;
    if (Math.abs(ball.dy) < minDy) {
      ball.dy = (ball.dy < 0 ? -1 : 1) * minDy;
      ball.dx = (ball.dx < 0 ? -1 : 1) * Math.sqrt(speed * speed - minDy * minDy);
    }
  }

  /**
   * Bewegt den Ball um `scale` Frames in kleinen Teilschritten (kein Durchtunneln).
   * solids: Objekte mit x,y,w,h, optional ex (freie Seiten) und alive.
   * bounds: {left,right,top}. onHit(solid, hit) -> true = abprallen, false = durchfliegen.
   * onWall() wird bei Wandkontakt aufgerufen.
   */
  function stepBall(ball, scale, solids, bounds, onHit, onWall) {
    var dist = Math.hypot(ball.dx, ball.dy) * scale;
    var steps = Math.max(1, Math.ceil(dist / (ball.r * 0.5)));
    var h = scale / steps;
    for (var s = 0; s < steps; s++) {
      ball.x += ball.dx * h; ball.y += ball.dy * h;
      var wall = false;
      if (ball.x - ball.r < bounds.left) { ball.x = bounds.left + ball.r; ball.dx = Math.abs(ball.dx); wall = true; }
      else if (ball.x + ball.r > bounds.right) { ball.x = bounds.right - ball.r; ball.dx = -Math.abs(ball.dx); wall = true; }
      if (ball.y - ball.r < bounds.top) { ball.y = bounds.top + ball.r; ball.dy = Math.abs(ball.dy); wall = true; }
      if (wall && onWall) onWall();
      for (var k = 0; k < 2; k++) { // höchstens eine Korrektur pro Achse
        var best = null, bestSolid = null;
        for (var i = 0; i < solids.length; i++) {
          var b = solids[i];
          if (!b || b.alive === false) continue;
          if (ball.x + ball.r <= b.x || ball.x - ball.r >= b.x + b.w || ball.y + ball.r <= b.y || ball.y - ball.r >= b.y + b.h) continue;
          var hit = collide(ball, b, b.ex);
          if (hit && (!best || hit.depth > best.depth)) { best = hit; bestSolid = b; }
        }
        if (!best) break;
        if (onHit(bestSolid, best)) applyHit(ball, best); else break;
      }
    }
  }

  /** Setzt für Blöcke in einem Raster (Felder c, r) die freien Seiten. */
  function markExposed(bricks) {
    var map = Object.create(null), i, b;
    for (i = 0; i < bricks.length; i++) { b = bricks[i]; if (b.alive !== false) map[b.c + ':' + b.r] = true; }
    for (i = 0; i < bricks.length; i++) {
      b = bricks[i];
      b.ex = {
        left: !map[(b.c - 1) + ':' + b.r], right: !map[(b.c + 1) + ':' + b.r],
        top: !map[b.c + ':' + (b.r - 1)], bottom: !map[b.c + ':' + (b.r + 1)]
      };
    }
  }

  root.UntisPhysics = { collide: collide, applyHit: applyHit, keepAngle: keepAngle, stepBall: stepBall, markExposed: markExposed };
})(typeof globalThis !== 'undefined' ? globalThis : this);
