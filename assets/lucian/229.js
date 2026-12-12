/* Lucian UX/UI Prompt #229 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#229 */
(function () {
  var root = document.getElementById('terminal');
  if (!root) return;
  var bd = root.querySelector('.u229-bd'), re = root.querySelector('.u229-re');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NEW = 'https://xiezao1225.github.io/shenrentech.github.io/';
  var STEP = ['打包 44 个文件', '推送 121 次提交', '校验新地址'];
  var SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏', gen = 0, started = false;
  function line(html) { var d = document.createElement('div'); d.className = 'u229-l'; d.innerHTML = html || ''; bd.appendChild(d); return d; }
  function wait(g, ms) { return new Promise(function (res, rej) { setTimeout(function () { if (g === gen && root.isConnected) res(); else rej(); }, rm ? 0 : ms); }); }
  function type(g, el, text) {
    return new Promise(function (res, rej) {
      var cu = document.createElement('span'); cu.className = 'u229-cu'; el.appendChild(cu); var i = 0;
      (function step() { if (g !== gen) { rej(); return; } if (i >= text.length || rm) { if (rm) cu.insertAdjacentText('beforebegin', text); cu.remove(); res(); return; } cu.insertAdjacentText('beforebegin', text[i++]); setTimeout(step, 28 + Math.random() * 50); })();
    });
  }
  function spin(g, el, label, ms) {
    return new Promise(function (res, rej) {
      el.innerHTML = '<span class="sp"></span> '; el.appendChild(document.createTextNode(label)); var sp = el.firstChild, k = 0, t0 = performance.now();
      (function f() { if (g !== gen) { rej(); return; } sp.textContent = SPIN[k++ % SPIN.length]; if (rm || performance.now() - t0 > ms) { el.innerHTML = '<span class="ok">✔</span> '; el.appendChild(document.createTextNode(label)); res(); return; } setTimeout(f, 80); })();
    });
  }
  function run() {
    var g = ++gen; bd.innerHTML = ''; started = true;
    var l1 = line('<span class="p">❯</span> ');
    wait(g, 300).then(function () { return type(g, l1, 'git push shenrentech main'); })
      .then(function () { return wait(g, 250); })
      .then(function () {
        var pl = line('<span class="d">  </span><span class="u229-pb"><i></i></span><span class="d">0%</span>'), pi = pl.querySelector('i'), pt = pl.querySelectorAll('.d')[1];
        var chain = Promise.resolve();
        STEP.forEach(function (s, i) { chain = chain.then(function () { var l = line(); bd.insertBefore(l, pl); return spin(g, l, s, 520 + i * 160); }).then(function () { var p = Math.round((i + 1) / STEP.length * 100); pi.style.width = p + '%'; pt.textContent = p + '%'; }); });
        return chain.then(function () { pl.remove(); var d = line('<span class="d"></span>'); d.firstChild.textContent = '  完成 · 已推送'; });
      })
      .then(function () { return wait(g, 350); })
      .then(function () { var l = line('<span class="p">❯</span> '); return type(g, l, 'open shenrentech.github.io'); })
      .then(function () { return wait(g, 450); })
      .then(function () {
        var l = line('<span class="ok">▲</span> ');
        l.appendChild(document.createTextNode('Ready on '));
        var a = document.createElement('button');
        a.type = 'button'; a.className = 'u229-lk'; a.textContent = NEW;
        a.addEventListener('click', function () { window.open(NEW, '_blank', 'noopener'); });
        l.appendChild(a);
      })
      .catch(function () {});
  }
  re.addEventListener('click', run);
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !started) { io.disconnect(); run(); } }); io.observe(root); } else run();
})();
