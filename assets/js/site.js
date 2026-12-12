(function () {
  var NEW = 'https://xiezao1225.github.io/shenrentech.github.io/';

  function toast(msg) {
    if (window.uxToast) window.uxToast(msg);
  }

  function fallbackCopy() {
    var ta = document.createElement('textarea');
    ta.value = NEW;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    toast(ok ? '新地址已复制' : '复制失败，请手动选中');
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(NEW).then(function () { toast('新地址已复制'); }, fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  });
})();
