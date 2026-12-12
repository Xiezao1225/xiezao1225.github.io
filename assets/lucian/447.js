/* Lucian UX/UI Prompt #447 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#447 */
(function () {
  var root = document.getElementById('themeSwitch');
  if (!root) return;
  var b = root.querySelector('.u447-b');
  var KEY = 'xiezao-theme';
  function paint(theme) {
    var dark = theme === 'dark';
    b.setAttribute('aria-checked', String(dark));
    b.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到暗色模式');
  }
  // 移植调整：元素自带的开关状态改为驱动整页 data-theme，并记住选择
  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    paint(theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
  }
  paint(document.documentElement.dataset.theme || 'dark');
  b.addEventListener('click', function () {
    apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
})();
