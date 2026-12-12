(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Material Symbols: fill in ligatures once the font is confirmed ---- */
  function hydrateIcons(){
    var nodes = document.querySelectorAll(".icon[data-icon]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = nodes[i].getAttribute("data-icon");
    if (document.fonts && document.fonts.load) {
      document.fonts.load('24px "Material Symbols Rounded"').then(function(){
        document.documentElement.classList.add("icons-ready");
      }).catch(function(){});
    } else {
      document.documentElement.classList.add("icons-ready");
    }
  }
  hydrateIcons();

  /* ---- app bar + fab ---- */
  var chrome = document.getElementById("chrome");
  var fab = document.getElementById("fab");
  var joinEl = document.getElementById("join");
  var boardEl = document.getElementById("board");
  function onScroll(){
    var y = window.scrollY;
    chrome.classList.toggle("scrolled", y > 4);
    var nearJoin = joinEl ? joinEl.getBoundingClientRect().top < window.innerHeight - 80 : false;
    fab.classList.toggle("show", y > 560 && !nearJoin);
    /* above the first section the document tab is always 01 */
    if (boardEl && y < boardEl.offsetTop - 220) setTab("board");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  fab.addEventListener("click", function(){
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---- navigation: primary tabs + navigation bar share one target set ---- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item"));
  function setTab(id){
    tabs.forEach(function(t){
      t.setAttribute("aria-current", t.getAttribute("data-target") === id ? "true" : "false");
    });
    navItems.forEach(function(n){
      n.setAttribute("aria-current", n.getAttribute("data-target") === id ? "true" : "false");
    });
  }
  function goTo(id){
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setTab(id);
    if (history.replaceState) {
      try { history.replaceState(null, "", "#" + id); } catch (err) {}
    }
  }
  tabs.concat(navItems).forEach(function(el){
    el.addEventListener("click", function(e){
      e.preventDefault();
      goTo(el.getAttribute("data-target"));
    });
  });
  var spy = ["board","seats","works","join"]
    .map(function(id){ return document.getElementById(id); })
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) setTab(entry.target.id);
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
    spy.forEach(function(s){ io.observe(s); });
  }
  onScroll();

  /* ---- board ---- */
  var readout = document.getElementById("readout");
  var cells = Array.prototype.slice.call(document.querySelectorAll(".cell"));
  var defaultReadout = readout.innerHTML;
  var selectedCell = null;

  function paint(cell){
    var zone = cell.getAttribute("data-zone");
    var title = cell.getAttribute("data-title");
    var code = cell.getAttribute("data-code");
    var hue = cell.getAttribute("data-hue");
    var glyph = cell.querySelector(".cell__glyph").textContent;
    readout.innerHTML = "<span><b>" + zone + "</b> · " + glyph + " · " + code + " · " + title + "</span>" +
                        '<span class="readout__hue">' + hue + "°</span>";
  }
  function preview(cell){ paint(cell); }
  function select(cell){
    selectedCell = cell;
    cells.forEach(function(c){ c.setAttribute("aria-pressed", c === cell ? "true" : "false"); });
    paint(cell);
  }
  function restore(){
    if (selectedCell) paint(selectedCell);
    else readout.innerHTML = defaultReadout;
  }

  cells.forEach(function(cell, index){
    cell.addEventListener("mouseenter", function(){ preview(cell); });
    cell.addEventListener("mouseleave", restore);
    cell.addEventListener("focus", function(){ preview(cell); });
    cell.addEventListener("blur", restore);
    cell.addEventListener("click", function(){ select(cell); });
    cell.addEventListener("keydown", function(e){
      var next = null;
      if (e.key === "ArrowRight") next = cells[index + 1];
      else if (e.key === "ArrowLeft") next = cells[index - 1];
      else if (e.key === "ArrowDown") next = cells[index + 4];
      else if (e.key === "ArrowUp") next = cells[index - 4];
      else if (e.key === "Home") next = cells[0];
      else if (e.key === "End") next = cells[cells.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });
  });

  /* ---- works rail ---- */
  var rail = document.getElementById("workRail");
  function step(dir){
    if (!rail) return;
    var card = rail.querySelector(".work");
    var amount = card ? card.getBoundingClientRect().width + 12 : 320;
    rail.scrollBy({ left: amount * dir, behavior: reduced ? "auto" : "smooth" });
  }
  var prev = document.getElementById("railPrev");
  var next = document.getElementById("railNext");
  if (prev) prev.addEventListener("click", function(){ step(-1); });
  if (next) next.addEventListener("click", function(){ step(1); });

  /* ---- reveal ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io2 = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io2.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: .05 });
    Array.prototype.forEach.call(reveals, function(el){ io2.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function(el){ el.classList.add("in"); });
  }

  /* ---- join form ---- */
  var form = document.getElementById("sign");
  var code = document.getElementById("code");
  var fine = document.getElementById("fine");
  var snack = document.getElementById("snackbar");
  var snackText = document.getElementById("snackText");
  var snackAction = document.getElementById("snackAction");
  var signed = false;
  var snackTimer = null;

  function toast(msg){
    snackText.textContent = msg;
    snack.classList.add("show");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(function(){ snack.classList.remove("show"); }, 5000);
  }
  snackAction.addEventListener("click", function(){
    clearTimeout(snackTimer);
    snack.classList.remove("show");
  });

  form.addEventListener("submit", function(e){
    e.preventDefault();
    if (signed) return;
    var value = (code.value || "").trim().slice(0, 16);
    if (!value) {
      code.focus();
      fine.textContent = "还需要至少 1 个字符";
      return;
    }
    signed = true;
    code.value = value;
    code.disabled = true;
    form.querySelector('button[type="submit"]').disabled = true;
    document.getElementById("clearBtn").disabled = true;
    form.classList.add("done");
    fine.textContent = "ACK · D4 已登记 · " + value + " · 十六格已满";
    toast("已登记 · " + value);
  });

  document.getElementById("clearBtn").addEventListener("click", function(){
    if (signed) return;
    code.value = "";
    code.focus();
    fine.textContent = "未占用 · 尚未登记";
  });

  document.getElementById("printBtn").addEventListener("click", function(){ window.print(); });

  /* ---- theme ---- */
  var themeBtn = document.getElementById("themeBtn");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme, persist){
    document.documentElement.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#13140d" : "#fbfaee");
    if (themeBtn) themeBtn.setAttribute("aria-label", theme === "dark" ? "切换为亮色主题" : "切换为暗色主题");
    if (!persist) return;
    try { localStorage.setItem("sr-theme", theme); } catch (err) {}
    /* if the URL carries a theme override, keep it in step with the toggle
       so a reload shows what the user just chose */
    if (history.replaceState && /[?&]theme=/.test(location.search)) {
      try {
        var url = new URL(location.href);
        url.searchParams.set("theme", theme);
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (err) {}
    }
  }
  if (themeBtn) {
    applyTheme(document.documentElement.dataset.theme || "light", false);
    themeBtn.addEventListener("click", function(){
      var nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme, true);
    });
  }
})();
