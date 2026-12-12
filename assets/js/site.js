(function () {
  'use strict';

  var doc = document.documentElement;
  var NEW_SITE = 'https://xiezao1225.github.io/shenrentech.github.io/';
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(reduceMQ && reduceMQ.matches);
  var hoverMQ = window.matchMedia ? window.matchMedia('(hover: hover)') : null;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (n, min, max) { return Math.min(max, Math.max(min, n)); };

  function readStore(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  /* ======================================================================
     theme + dynamic color
     ====================================================================== */
  var themeMeta = $('meta[name="theme-color"]');
  var PALETTES = ['lime', 'iris', 'coral'];
  var PALETTE_NAMES = { lime: '青柠', iris: '鸢尾', coral: '珊瑚' };

  function syncThemeColor() {
    if (!themeMeta) return;
    var c = getComputedStyle(doc).getPropertyValue('--surface').trim();
    if (c) themeMeta.setAttribute('content', c);
  }

  function applyTheme(theme, persist) {
    if (theme !== 'light' && theme !== 'dark') return;
    doc.dataset.theme = theme;
    if (persist) writeStore('xiezao-theme', theme);

    var dark = theme === 'dark';
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      btn.setAttribute('title', dark ? '浅色模式' : '深色模式');
    });
    $$('[data-theme-label]').forEach(function (el) {
      el.textContent = dark ? '切换到浅色' : '切换到深色';
    });
    syncThemeColor();
  }

  function applyPalette(name, persist) {
    if (PALETTES.indexOf(name) < 0) name = 'lime';
    doc.dataset.palette = name;
    if (persist) writeStore('xiezao-palette', name);

    $$('button[data-palette]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.palette === name));
    });
    var out = $('#paletteOut');
    if (out) out.textContent = PALETTE_NAMES[name];
    syncThemeColor();
  }

  function cyclePalette() {
    var i = PALETTES.indexOf(doc.dataset.palette);
    applyPalette(PALETTES[(i + 1) % PALETTES.length], true);
    showSnack('配色已换成「' + PALETTE_NAMES[doc.dataset.palette] + '」');
  }

  $$('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(doc.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  });
  $$('button[data-palette]').forEach(function (btn) {
    btn.addEventListener('click', function () { applyPalette(btn.dataset.palette, true); });
  });
  $$('[data-action="palette-cycle"]').forEach(function (btn) {
    btn.addEventListener('click', cyclePalette);
  });

  applyTheme(doc.dataset.theme || 'light', false);
  applyPalette(doc.dataset.palette || 'lime', false);

  if (reduceMQ && reduceMQ.addEventListener) {
    reduceMQ.addEventListener('change', function (e) {
      reduced = e.matches;
      if (reduced) {
        setAuto(false);
        if (heroCtl) heroCtl.snap();
        if (labCtl) labCtl.snap();
      }
    });
  }

  /* follow the system only while the visitor hasn't chosen a theme */
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (darkMQ && darkMQ.addEventListener) {
    darkMQ.addEventListener('change', function (e) {
      if (new URLSearchParams(location.search).get('theme')) return;
      if (!readStore('xiezao-theme')) applyTheme(e.matches ? 'dark' : 'light', false);
    });
  }

  /* ======================================================================
     palette popover / menus / mobile sheet
     ====================================================================== */
  var paletteBtn = $('#paletteBtn');
  var palettePop = $('#palettePop');
  var menus = [];

  function setPalettePop(open) {
    if (!palettePop || !paletteBtn) return;
    palettePop.hidden = !open;
    paletteBtn.setAttribute('aria-expanded', String(open));
  }

  if (paletteBtn && palettePop) {
    paletteBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setPalettePop(palettePop.hidden);
    });
    document.addEventListener('click', function (e) {
      if (!palettePop.hidden && !palettePop.contains(e.target) && !paletteBtn.contains(e.target)) {
        setPalettePop(false);
      }
    });
  }

  function closeAllMenus() {
    menus.forEach(function (m) { m.close(); });
  }
  function setupMenu(root) {
    var btn = $('[data-menu-btn]', root);
    var menu = $('.menu', root);
    if (!btn || !menu) return;
    function close() {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
    function open() {
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var wasHidden = menu.hidden;
      closeAllMenus();
      if (wasHidden) open(); else close();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a,button')) close();
    });
    menus.push({ root: root, close: close });
  }
  $$('[data-menu]').forEach(setupMenu);
  document.addEventListener('click', function (e) {
    menus.forEach(function (m) {
      if (!m.root.contains(e.target)) m.close();
    });
  });

  var menuBtn = $('#menuBtn');
  var mobileMenu = $('#mobileMenu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      doc.classList.add('sheet-open');
      if (typeof mobileMenu.showModal === 'function') mobileMenu.showModal();
      else mobileMenu.setAttribute('open', '');
    });
    $$('[data-close]', mobileMenu).forEach(function (el) {
      el.addEventListener('click', function () {
        if (typeof mobileMenu.close === 'function') mobileMenu.close();
        else { mobileMenu.removeAttribute('open'); doc.classList.remove('sheet-open'); }
      });
    });
    mobileMenu.addEventListener('close', function () { doc.classList.remove('sheet-open'); });
    mobileMenu.addEventListener('click', function (e) {
      var inner = $('.sheet__inner', mobileMenu);
      if (!inner) return;
      var r = inner.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        if (typeof mobileMenu.close === 'function') mobileMenu.close();
        else { mobileMenu.removeAttribute('open'); doc.classList.remove('sheet-open'); }
      }
    });
  }

  /* ======================================================================
     snackbar + copy
     ====================================================================== */
  var snack = $('#snackbar');
  var snackText = $('#snackText');
  var snackAction = $('#snackAction');
  var snackClose = $('#snackClose');
  var snackTimer = null;

  function hideSnack() {
    if (!snack) return;
    snack.classList.remove('is-open');
    if (snackTimer) { clearTimeout(snackTimer); snackTimer = null; }
  }
  function showSnack(message, action) {
    if (!snack || !snackText) return;
    snackText.textContent = message;
    if (snackAction) {
      if (action && action.label) {
        snackAction.hidden = false;
        snackAction.textContent = action.label;
        snackAction.href = action.href || '#';
      } else {
        snackAction.hidden = true;
        snackAction.removeAttribute('href');
      }
    }
    snack.classList.add('is-open');
    if (snackTimer) clearTimeout(snackTimer);
    snackTimer = setTimeout(hideSnack, 4600);
  }
  if (snackClose) snackClose.addEventListener('click', hideSnack);
  if (snackAction) snackAction.addEventListener('click', hideSnack);

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return Promise.resolve(legacyCopy(text));
      });
    }
    return Promise.resolve(legacyCopy(text));
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    e.preventDefault();
    copyText(NEW_SITE).then(function (ok) {
      if (ok) showSnack('新地址已复制', { label: '打开', href: NEW_SITE });
      else showSnack('复制失败，请手动选中地址');
    });
  });

  /* ======================================================================
     header + nav highlight
     ====================================================================== */
  var appBar = $('#appBar');
  function onScroll() {
    if (appBar) appBar.classList.toggle('is-scrolled', window.scrollY > 10);
    if (navLinks && window.scrollY < 160) {
      navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = $$('.nav a[href^="#"]');
  var sections = navLinks.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
        var active = navLinks.filter(function (a) {
          return a.getAttribute('href') === '#' + entry.target.id;
        })[0];
        if (active) active.setAttribute('aria-current', 'page');
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ======================================================================
     reveal
     ====================================================================== */
  doc.classList.add('js-ready');
  var revealEls = $$('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduced) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ======================================================================
     seats archive card
     ====================================================================== */
  var seatGrid = $('#seatGrid');
  var seatReadout = $('#seatReadout');
  function setSeat(btn) {
    if (!btn || !seatGrid) return;
    $$('.seat-btn', seatGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    if (seatReadout) {
      var bEl = document.createElement('b');
      bEl.textContent = btn.dataset.zone + ' · ' + btn.dataset.name;
      var span = document.createElement('span');
      span.textContent = ' — ' + btn.dataset.desc;
      seatReadout.replaceChildren(bEl, span);
    }
  }
  if (seatGrid) {
    seatGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.seat-btn');
      if (btn) setSeat(btn);
    });
    seatGrid.addEventListener('focusin', function (e) {
      var btn = e.target.closest('.seat-btn');
      if (btn) setSeat(btn);
    });
    var firstSeat = $('.seat-btn', seatGrid);
    if (firstSeat) setSeat(firstSeat);
  }

  /* ======================================================================
     shape morph engine
     ====================================================================== */
  var TAU = Math.PI * 2;
  var N = 300;
  var SHAPES = ['organic', 'cookie', 'clover', 'sunny', 'burst'];
  var SHAPE_NAMES = { organic: '有机', cookie: '饼干', clover: '四叶', sunny: '太阳', burst: '爆炸' };
  var cache = {};

  var shapeFns = {
    organic: function (t) {
      return 1 + 0.06 * Math.cos(3 * t + 0.7) + 0.026 * Math.sin(5 * t + 1.4) + 0.012 * Math.cos(7 * t);
    },
    cookie: function (t) {
      return 1 + 0.075 * Math.cos(9 * t);
    },
    clover: function (t) {
      return 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(2 * t)), 0.7);
    },
    sunny: function (t) {
      return 0.68 + 0.32 * Math.pow(Math.abs(Math.cos(5 * t)), 0.55);
    },
    burst: function (t) {
      return 0.58 + 0.42 * Math.pow(Math.abs(Math.cos(4 * t)), 2.2);
    }
  };

  function radiiFor(name) {
    if (cache[name]) return cache[name];
    var arr = new Float32Array(N);
    var sum = 0;
    for (var i = 0; i < N; i++) {
      var t = (i / N) * TAU;
      var r = Math.max(0.32, shapeFns[name](t));
      arr[i] = r;
      sum += r;
    }
    var mean = sum / N;
    for (var j = 0; j < N; j++) arr[j] /= mean;
    cache[name] = arr;
    return arr;
  }

  function buildPath(radii, cx, cy, base) {
    var d = '';
    for (var i = 0; i < N; i++) {
      var a = (i / N) * TAU;
      var r = radii[i] * base;
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d + 'Z';
  }

  function ShapeController(opts) {
    this.path = opts.path;
    this.gloss = opts.gloss;
    this.cx = opts.cx;
    this.cy = opts.cy;
    this.base = opts.base;
    this.face = opts.face || null;
    this.current = new Float32Array(radiiFor(state.shape));
    this.target = new Float32Array(radiiFor(state.shape));
    this.velocity = new Float32Array(N);
    this.raf = 0;
    this.last = 0;
    this.settled = true;
    this.tick = this.tick.bind(this);
    this.draw();
  }
  ShapeController.prototype.draw = function () {
    if (!this.path) return;
    var d = buildPath(this.current, this.cx, this.cy, this.base);
    this.path.setAttribute('d', d);
    if (this.gloss) this.gloss.setAttribute('d', d);
  };
  ShapeController.prototype.start = function () {
    if (this.raf || reduced) return;
    this.settled = false;
    this.last = 0;
    this.raf = requestAnimationFrame(this.tick);
  };
  ShapeController.prototype.stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.settled = true;
  };
  ShapeController.prototype.setShape = function (name) {
    var target = radiiFor(name);
    this.target.set(target);
    if (reduced) {
      this.current.set(target);
      this.velocity.fill(0);
      this.draw();
      this.stop();
      return;
    }
    this.start();
  };
  ShapeController.prototype.snap = function () {
    this.current.set(this.target);
    this.velocity.fill(0);
    this.draw();
    this.stop();
  };
  ShapeController.prototype.pulse = function (strength) {
    if (reduced || !this.path) return;
    var s = strength || 1;
    for (var i = 0; i < N; i++) {
      this.velocity[i] += (0.05 + 0.035 * Math.sin((i / N) * TAU * 3)) * s;
    }
    this.start();
  };
  ShapeController.prototype.tick = function (now) {
    if (!this.last) this.last = now;
    var dt = Math.min((now - this.last) / 1000, 0.032);
    this.last = now;
    var p = state.spring / 100;
    var k = 120 + p * 520;
    var damping = 0.9 - p * 0.44;
    var c = 2 * Math.sqrt(k) * damping;
    var maxV = 0;
    var maxD = 0;
    for (var i = 0; i < N; i++) {
      var diff = this.target[i] - this.current[i];
      this.velocity[i] += diff * k * dt;
      this.velocity[i] *= Math.exp(-c * dt);
      this.current[i] += this.velocity[i] * dt;
      var av = Math.abs(this.velocity[i]);
      var ad = Math.abs(this.target[i] - this.current[i]);
      if (av > maxV) maxV = av;
      if (ad > maxD) maxD = ad;
    }
    this.draw();
    if (maxV < 0.004 && maxD < 0.0008) {
      this.current.set(this.target);
      this.velocity.fill(0);
      this.draw();
      this.stop();
      return;
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  var state = {
    shape: 'organic',
    spring: 62,
    auto: false
  };

  var heroCtl = null;
  var labCtl = null;
  var heroPath = $('#heroShapePath');
  if (heroPath) {
    heroCtl = new ShapeController({
      path: heroPath,
      gloss: $('#heroShapeGloss'),
      cx: 320, cy: 320, base: 192,
      face: $('#heroFace')
    });
  }
  var labPath = $('#labShapePath');
  if (labPath) {
    labCtl = new ShapeController({
      path: labPath,
      gloss: $('#labShapeGloss'),
      cx: 200, cy: 200, base: 122
    });
  }

  function setShape(name, opts) {
    if (SHAPES.indexOf(name) < 0) return;
    state.shape = name;
    if (heroCtl) heroCtl.setShape(name);
    if (labCtl) labCtl.setShape(name);

    $$('.segmented__item').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.shape === name));
    });
    var out = $('#shapeOut');
    if (out) out.textContent = SHAPE_NAMES[name];
    var tag = $('#heroShapeTag');
    if (tag) tag.textContent = 'shape / ' + name;
    var heroBtn = $('#heroShapeBtn');
    if (heroBtn) heroBtn.setAttribute('aria-label', '换一个形状，当前：' + SHAPE_NAMES[name]);

    if (opts && opts.kick && heroCtl) heroCtl.pulse(0.8);
  }

  function nextShape() {
    var i = SHAPES.indexOf(state.shape);
    setShape(SHAPES[(i + 1) % SHAPES.length]);
  }
  function randomShape() {
    var pool = SHAPES.filter(function (s) { return s !== state.shape; });
    setShape(pool[Math.floor(Math.random() * pool.length)]);
  }

  var heroShapeBtn = $('#heroShapeBtn');
  if (heroShapeBtn) {
    heroShapeBtn.addEventListener('click', function () {
      nextShape();
      if (heroCtl) heroCtl.pulse(0.7);
    });
  }
  $$('.segmented__item').forEach(function (btn) {
    btn.addEventListener('click', function () { setShape(btn.dataset.shape); });
  });
  var randomBtn = $('#randomShape');
  if (randomBtn) randomBtn.addEventListener('click', randomShape);

  /* spring slider */
  var springSlider = $('#springSlider');
  function setSpring(value) {
    state.spring = clamp(Number(value) || 0, 0, 100);
    if (springSlider) {
      springSlider.value = String(state.spring);
      springSlider.style.setProperty('--p', String(state.spring));
    }
    var out = $('#springOut');
    if (out) out.textContent = state.spring < 34 ? '稳' : state.spring < 68 ? '弹' : '飞';
    var mood = $('#labMood');
    if (mood) mood.textContent = 'spring / ' + (state.spring / 100).toFixed(2);
  }
  if (springSlider) {
    springSlider.addEventListener('input', function () { setSpring(springSlider.value); });
    springSlider.addEventListener('change', function () {
      setSpring(springSlider.value);
      if (heroCtl) heroCtl.pulse(1);
      if (labCtl) labCtl.pulse(1);
    });
  }

  /* auto morph */
  var autoSwitch = $('#autoMorph');
  var autoTimer = null;
  function setAuto(on) {
    state.auto = !!on && !reduced;
    if (autoSwitch) autoSwitch.checked = state.auto;
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (state.auto) {
      autoTimer = setInterval(nextShape, 4200);
    }
  }
  if (autoSwitch) {
    autoSwitch.addEventListener('change', function () { setAuto(autoSwitch.checked); });
    if (reduced) {
      autoSwitch.disabled = true;
      var row = autoSwitch.closest('.control');
      if (row) row.setAttribute('title', '系统已开启减少动效');
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (!document.hidden && state.auto) autoTimer = setInterval(nextShape, 4200);
  });

  /* pointer: face eyes + stage tilt */
  var heroStage = $('#heroStage');
  if (heroStage && heroCtl && !reduced && (!hoverMQ || hoverMQ.matches)) {
    heroStage.addEventListener('pointermove', function (e) {
      var r = heroStage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      heroStage.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
      heroStage.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      if (heroCtl.face) {
        heroCtl.face.style.setProperty('--eye-x', (x * 16).toFixed(1) + 'px');
        heroCtl.face.style.setProperty('--eye-y', (y * 10).toFixed(1) + 'px');
      }
    });
    heroStage.addEventListener('pointerleave', function () {
      heroStage.style.setProperty('--rx', '0deg');
      heroStage.style.setProperty('--ry', '0deg');
      if (heroCtl.face) {
        heroCtl.face.style.setProperty('--eye-x', '0px');
        heroCtl.face.style.setProperty('--eye-y', '0px');
      }
    });
  }

  /* ======================================================================
     FAB menu
     ====================================================================== */
  var fabMenu = $('#fabMenu');
  var fabToggle = $('#fabToggle');
  function setFab(open) {
    if (!fabMenu || !fabToggle) return;
    fabMenu.classList.toggle('is-open', open);
    fabToggle.setAttribute('aria-expanded', String(open));
  }
  if (fabMenu && fabToggle) {
    fabToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setFab(!fabMenu.classList.contains('is-open'));
    });
    document.addEventListener('click', function (e) {
      if (!fabMenu.contains(e.target)) setFab(false);
    });
    $$('[data-fab]', fabMenu).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = btn.dataset.fab;
        if (action === 'shape') {
          nextShape();
        } else if (action === 'palette') {
          cyclePalette();
        } else if (action === 'copy') {
          copyText(NEW_SITE).then(function (ok) {
            if (ok) showSnack('新地址已复制', { label: '打开', href: NEW_SITE });
            else showSnack('复制失败，请手动选中地址');
          });
        }
        setFab(false);
      });
    });
  }

  /* ======================================================================
     loading indicator demo
     ====================================================================== */
  var loadBtn = $('#loadBtn');
  var loadCard = $('#loadCard');
  var loadText = $('#loadText');
  if (loadBtn && loadCard && loadText) {
    loadBtn.addEventListener('click', function () {
      if (loadCard.classList.contains('is-loading')) return;
      loadCard.classList.add('is-loading');
      loadText.textContent = '正在加载灵感…';
      loadBtn.disabled = true;
      setTimeout(function () {
        loadCard.classList.remove('is-loading');
        loadText.textContent = '灵感已就绪（大概）';
        loadBtn.disabled = false;
        showSnack('灵感加载完成：还是一堆想法。');
      }, 1800);
    });
  }

  /* ======================================================================
     keyboard escape
     ====================================================================== */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    setPalettePop(false);
    closeAllMenus();
    setFab(false);
  });

  /* ======================================================================
     boot
     ====================================================================== */
  setShape(state.shape);
  setSpring(62);
  setAuto(false);
  syncThemeColor();
})();
