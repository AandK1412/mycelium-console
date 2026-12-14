// The word HYPHA on the home screen, grown out of fungal threads.
//
// It is drawn on the hero canvas exactly over the page's own <h1>, at the same
// size and place; the <h1> text stays in the page (transparent) for screen
// readers, and shows normally if this script doesn't run.
//
// HYPHA_WORD(getHeading, onBuild) returns:
//   draw(ctx, canvas, W, H, now)   draw one frame, growing the threads as it goes
//   nearest(x, y)                  closest point on the word
(function () {
  var FAMILY = '"Bricolage Grotesque", sans-serif', WORD = 'HYPHA', TRACK = -.05, LOOSE = .28, TIGHTEN = 1200;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  window.HYPHA_WORD = function (getHeading, onBuild) {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var layer = document.createElement('canvas'), lx = layer.getContext('2d');
    var W = 0, H = 0, fs = 0, theme = '', seen = '', changed = 0, fonts = false, born = 0, dpr = 1;
    var mask = new Uint8Array(0), used = new Uint8Array(0), inside = [], walkers = [], budget = 0, cuts = [], built = false, fg = '', accent = '';

    document.fonts.load('700 100px ' + FAMILY, WORD).catch(function () {}).then(function () { fonts = true; });

    function spawn() {
      // Prefer empty parts of the letters so the word fills in evenly.
      var p = inside[(Math.random() * inside.length) | 0];
      for (var i = 0; i < 14 && used[p.y * W + p.x]; i++) p = inside[(Math.random() * inside.length) | 0];
      return { x: p.x, y: p.y, a: rnd(0, Math.PI * 2), life: rnd(40, 150), age: 0, w: rnd(.7, 1.7), tint: Math.random() < .2 };
    }
    function step(w) {
      var a = w.a + rnd(-.32, .32), ok = false, nx = 0, ny = 0;
      for (var k = 0; k < 9; k++) {
        var t = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .42;
        nx = w.x + Math.cos(t) * 2; ny = w.y + Math.sin(t) * 2;
        if (mask[(ny | 0) * W + (nx | 0)] === 1) { a = t; ok = true; break; }
      }
      if (!ok || w.age++ > w.life) return false;
      lx.strokeStyle = w.tint ? accent : fg; lx.globalAlpha = w.tint ? .95 : .85;
      lx.lineWidth = w.w * (1 - .6 * Math.min(1, w.age / w.life));
      lx.beginPath(); lx.moveTo(w.x, w.y); lx.lineTo(nx, ny); lx.stroke();
      used[(ny | 0) * W + (nx | 0)] = 1; w.x = nx; w.y = ny; w.a = a; budget--;
      if (Math.random() < .012 && walkers.length < 320) walkers.push({ x: nx, y: ny, a: a + (Math.random() < .5 ? .9 : -.9), life: w.life * .6, age: 0, w: w.w * .75, tint: w.tint });
      return true;
    }
    function grow(n) {
      for (var i = 0; i < n && budget > 0; i++) for (var j = walkers.length - 1; j >= 0; j--) if (!step(walkers[j])) walkers[j] = spawn();
    }

    function build(h, r, w, hh, instant) {
      W = Math.round(w); H = Math.round(hh); dpr = Math.min(2, window.devicePixelRatio || 1);
      layer.width = W * dpr; layer.height = H * dpr; lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.lineCap = 'round';
      var css = getComputedStyle(document.documentElement);
      fg = css.getPropertyValue('--fg').trim(); accent = css.getPropertyValue('--accent').trim();

      // Set the letters where the browser sets the heading's own text
      var m = document.createElement('canvas'); m.width = W; m.height = H;
      var mx = m.getContext('2d', { willReadFrequently: true });
      fs = parseFloat(getComputedStyle(h).fontSize); mx.font = '700 ' + fs + 'px ' + FAMILY;
      var fm = mx.measureText(WORD), up = fm.fontBoundingBoxAscent || fs * .93, down = fm.fontBoundingBoxDescent || fs * .27;
      var x = r.left, base = r.top + (r.height - up - down) / 2 + up, right = x;
      cuts = [0];
      WORD.split('').forEach(function (ch, i) {
        mx.fillText(ch, x, base); right = x + mx.measureText(ch).width; x = right + TRACK * fs;
        if (i < WORD.length - 1) cuts.push(Math.round((right + x) / 2));
      });
      cuts.push(W);

      var px = mx.getImageData(0, 0, W, H).data, area = 0;
      mask = new Uint8Array(W * H); used = new Uint8Array(W * H); inside = [];
      for (var i = 0; i < W * H; i++) if (px[i * 4 + 3] > 128) {
        mask[i] = 1; area++;
        if (i % 7 === 0) inside.push({ x: i % W, y: (i / W) | 0 });
      }
      built = true;
      // A faint solid word underneath keeps it readable from the first frame, more so when it is small.
      mx.globalCompositeOperation = 'source-in'; mx.fillStyle = fg; mx.fillRect(0, 0, W, H);
      lx.globalAlpha = fs < 110 ? .34 : .2; lx.drawImage(m, 0, 0); lx.globalAlpha = 1;
      budget = area * .42; walkers = [];
      if (inside.length) for (var k = Math.max(40, Math.min(190, area / 220)); k > 0; k--) walkers.push(spawn());
      if (instant) grow(1e6);
      h.classList.add('grown');
      if (onBuild) onBuild(W, H);
    }

    return {
      ready: function () { return built; },
      nearest: function (x, y) {
        var best = null, bd = Infinity;
        for (var i = 0; i < inside.length; i++) {
          var p = inside[i];
          var d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = p; }
        }
        return best && { x: best.x, y: best.y };
      },
      draw: function (ctx, canvas, w, h, now) {
        var el = getHeading(); if (!el || !fonts || w < 50 || h < 50) return;
        var c = canvas.getBoundingClientRect(), b = el.getBoundingClientRect(), t = window.HYPHA_THEME.get();
        var r = { left: b.left - c.left, top: b.top - c.top, height: b.height };
        var key = [w, h, r.left, r.top, r.height].map(Math.round).join();
        if (!built) { build(el, r, w, h, still); born = now; theme = t; seen = key; }
        else if (t !== theme) { theme = t; build(el, r, w, h, true); seen = key; changed = 0; }
        else if (key !== seen) { seen = key; changed = now; }
        else if (changed && now - changed > 150) { changed = 0; build(el, r, w, h, true); } // once resizing settles

        if (budget > 0 && walkers.length) grow(6);
        // The letters start loose and draw together into one word.
        var p = still ? 1 : Math.min(1, (now - born) / TIGHTEN), gap = Math.pow(1 - p, 3) * LOOSE * fs;
        if (gap < .3) return ctx.drawImage(layer, 0, 0, W, H);
        for (var i = 0; i < WORD.length; i++) {
          var a = cuts[i], cw = cuts[i + 1] - a;
          ctx.drawImage(layer, a * dpr, 0, cw * dpr, H * dpr, a + i * gap, 0, cw, H);
        }
      }
    };
  };
})();
