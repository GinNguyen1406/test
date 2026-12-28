/* Footer wordmark made of dots.
   Reads the logo text and its colours from the page, redraws it as a cloud of small squares.
   The dots fly in once when the footer scrolls into view, then step aside from the pointer and drift back.
   Costs: one canvas, no library; draws only while something moves.
   Remove: delete this file and its <script> line; the plain text logo is still in the page. */
(function () {
  'use strict';
  var targets = document.querySelectorAll('.foot .logo, .foot .flog');
  if (!targets.length || !window.requestAnimationFrame) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = window.matchMedia('(max-width: 767px)').matches;

  function build(el) {
    var cs = getComputedStyle(el);
    var parts = [];
    el.childNodes.forEach(function (n) {
      var txt = n.textContent;
      if (!txt) return;
      var color = n.nodeType === 1 ? getComputedStyle(n).color : cs.color;
      parts.push({ text: txt, color: color });
    });
    var label = el.textContent;
    var family = cs.fontFamily;
    var weight = cs.fontWeight;

    /* keep the text for screen readers and search; hide it visually */
    var sr = document.createElement('span');
    sr.textContent = label;
    sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    el.textContent = '';
    el.appendChild(sr);
    el.classList.add('dots-on');
    el.style.position = 'relative';
    el.style.display = 'block';
    el.style.lineHeight = '0';

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'display:block;max-width:100%;touch-action:pan-y';
    el.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var dots = [], W = 0, H = 0, dpr = 1, size = 2;
    var pointer = { x: -999, y: -999, on: false };
    var raf = 0, visible = false, entered = false, enterAt = 0;

    function layout() {
      var maxW = Math.min(el.parentElement.clientWidth || 360, 460);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      /* measure the text at a reference size, then scale to fit maxW */
      var m = document.createElement('canvas').getContext('2d');
      var ref = 200;
      m.font = weight + ' ' + ref + 'px ' + family;
      var total = 0;
      parts.forEach(function (p) { p.w = m.measureText(p.text).width; total += p.w; });
      var fs = ref * (maxW / total);
      W = Math.round(maxW);
      H = Math.round(fs * 1.25);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';

      /* draw the text once, offscreen, to find which pixels are inside the letters */
      var off = document.createElement('canvas');
      off.width = W; off.height = H;
      var o = off.getContext('2d', { willReadFrequently: true });
      o.font = weight + ' ' + fs + 'px ' + family;
      o.textBaseline = 'alphabetic';
      var baseline = H * 0.84, x = 0, k = fs / ref;
      parts.forEach(function (p) {
        o.fillStyle = p.color;
        o.fillText(p.text, x * k, baseline);
        x += p.w;
      });

      var img = o.getImageData(0, 0, W, H).data;
      var target = isSmall ? 1500 : 2800;
      var area = 0, i;
      for (i = 3; i < img.length; i += 4) if (img[i] > 128) area++;
      var density = Math.min(1, target / Math.max(area, 1));
      size = Math.max(1.6, Math.min(3.2, W / 150));

      dots = [];
      for (var py = 0; py < H; py++) {
        for (var px = 0; px < W; px++) {
          var idx = (py * W + px) * 4;
          if (img[idx + 3] > 128 && Math.random() < density) {
            var hx = px + Math.random() - 0.5, hy = py + Math.random() - 0.5;
            dots.push({
              hx: hx, hy: hy,
              x: reduce || entered ? hx : Math.random() * W,
              y: reduce || entered ? hy : Math.random() * H * 1.6 - H * 0.3,
              vx: 0, vy: 0,
              c: 'rgb(' + img[idx] + ',' + img[idx + 1] + ',' + img[idx + 2] + ')',
              d: Math.random() * 500
            });
          }
        }
      }
      dots.sort(function (a, b) { return a.c < b.c ? -1 : a.c > b.c ? 1 : 0; });
      draw();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var last = '';
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (d.c !== last) { ctx.fillStyle = d.c; last = d.c; }
        ctx.fillRect(d.x, d.y, size, size);
      }
    }

    function step(t) {
      var moving = false, R = Math.max(36, W * 0.11), R2 = R * R;
      var elapsed = t - enterAt;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (elapsed < d.d) { moving = true; continue; }
        var ax = (d.hx - d.x) * 0.06, ay = (d.hy - d.y) * 0.06;
        if (pointer.on) {
          var dx = d.x - pointer.x, dy = d.y - pointer.y, q = dx * dx + dy * dy;
          if (q < R2 && q > 0.01) {
            var f = (1 - q / R2) * 2.2, inv = 1 / Math.sqrt(q);
            ax += dx * inv * f; ay += dy * inv * f;
          }
        }
        d.vx = (d.vx + ax) * 0.84;
        d.vy = (d.vy + ay) * 0.84;
        d.x += d.vx; d.y += d.vy;
        if (Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02 || Math.abs(d.hx - d.x) > 0.3 || Math.abs(d.hy - d.y) > 0.3) moving = true;
        else { d.x = d.hx; d.y = d.hy; }
      }
      draw();
      raf = (moving || pointer.on) ? requestAnimationFrame(step) : 0;
    }

    function kick() {
      if (!raf && visible && !reduce) raf = requestAnimationFrame(step);
    }

    function setPointer(e, on) {
      var r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = on;
      kick();
    }
    canvas.addEventListener('pointermove', function (e) { setPointer(e, true); });
    canvas.addEventListener('pointerleave', function () { pointer.on = false; kick(); });
    canvas.addEventListener('pointerdown', function (e) { setPointer(e, true); });
    canvas.addEventListener('pointerup', function () { pointer.on = false; kick(); });

    var io = new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !entered) {
        entered = true;
        enterAt = performance.now();
        if (!reduce) kick();
      } else if (visible) kick();
    }, { threshold: 0.25 });

    function start() {
      layout();
      if (reduce) { dots.forEach(function (d) { d.x = d.hx; d.y = d.hy; }); draw(); }
      io.observe(canvas);
    }
    var rt = 0, lastW = 0;
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        var w = el.parentElement.clientWidth;
        if (w === lastW) return;
        lastW = w;
        clearTimeout(rt);
        rt = setTimeout(function () { if (dots.length) { layout(); kick(); } }, 150);
      }).observe(el.parentElement);
    }
    start();
  }

  function go() {
    targets.forEach(function (el) { try { build(el); } catch (e) { /* keep the plain text logo */ } });
  }
  var ready = document.fonts && document.fonts.load ? document.fonts.load('400 40px "Tenor Sans"') : Promise.resolve();
  Promise.resolve(ready).then(function () { return document.fonts && document.fonts.ready; }).then(go, go);
})();
