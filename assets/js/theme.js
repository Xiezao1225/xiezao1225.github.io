/* 主题引导：在首帧前决定明暗，避免闪烁。
   优先级：URL 参数 ?theme=dark|light > 本地存储 > 系统偏好 */
(function(){
  var root = document.documentElement;
  root.classList.add("js");
  var theme = null;
  try {
    var q = /[?&]theme=(dark|light)\b/.exec(location.search);
    if (q) theme = q[1];
    if (!theme) theme = localStorage.getItem("sr-theme");
    if (!theme) theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch (e) {
    theme = "light";
  }
  root.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#13140d" : "#fbfaee");
})();
