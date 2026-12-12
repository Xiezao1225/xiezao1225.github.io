/* Lucian UX/UI Prompt #245 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#245 */
(function () {
  var root = document.getElementById('decode');
  if (!root) return;
  var h = root.querySelector('.u245-h'), st = root.querySelector('.u245-st');
  var ps = Array.prototype.slice.call(root.querySelectorAll('.u245-p'));
  var sps = Array.prototype.slice.call(root.querySelectorAll('.u245-sp'));
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LINES = ['神人工业已迁至新地址', 'SHENREN HAS MOVED', '点下面的按钮过去'];
  var GLYPH = '!<>-_/[]{}=+~^?#%&@$01';
  var SPEED = [1800, 1100, 640];
  var cur = 0, dur = SPEED[1], raf = 0, cells = [], running = false;
  function build(text) {
    h.setAttribute('aria-label', text);
    h.textContent = '';
    cells = [];
    text.split(' ').forEach(function (word, wi) {
      if (wi) h.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');
      w.className = 'u245-w';
      w.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach(function (ch) {
        var c = document.createElement('span'), b = document.createElement('b'), g = document.createElement('i');
        c.className = 'u245-c z';
        b.textContent = ch;
        c.appendChild(b); c.appendChild(g); w.appendChild(c);
        cells.push({ el: c, g: g });
      });
      h.appendChild(w);
    });
  }
  function run() {
    cancelAnimationFrame(raf);
    var n = cells.length, t0 = performance.now();
    if (rm) { cells.forEach(function (c) { c.el.className = 'u245-c'; }); st.textContent = 'Decoded'; return; }
    cells.forEach(function (c, i) {
      c.a = Math.random() * dur * 0.3;
      c.r = dur * (0.32 + 0.68 * i / Math.max(1, n - 1)) + Math.random() * 90;
      c.n = 0; c.done = false; c.el.className = 'u245-c z';
    });
    running = true;
    root.classList.add('is-run');
    st.textContent = 'Decoding';
    (function f(now) {
      if (!root.isConnected) return;
      var t = now - t0, left = 0;
      cells.forEach(function (c) {
        if (c.done) return;
        if (t >= c.r) {
          c.done = true; c.el.className = 'u245-c f';
          setTimeout(function () { c.el.classList.remove('f'); }, 40);
          return;
        }
        left += 1;
        if (t >= c.a) {
          if (c.el.classList.contains('z')) c.el.className = 'u245-c s';
          if (now - c.n > 55) { c.n = now; c.g.textContent = GLYPH.charAt(Math.random() * GLYPH.length | 0); }
        }
      });
      if (left) { raf = requestAnimationFrame(f); return; }
      running = false;
      root.classList.remove('is-run');
      st.textContent = 'Decoded';
    })(t0);
  }
  function pick(i) {
    cur = i;
    ps.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    build(LINES[i]);
    run();
  }
  ps.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
  sps.forEach(function (b, i) {
    b.addEventListener('click', function () {
      dur = SPEED[i];
      sps.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); });
    });
  });
  h.addEventListener('pointerenter', function () { if (!running) run(); });
  build(LINES[0]);
  run();
})();
