(() => {
  const key = 'chaosung-reading-size';
  let size = 18;
  try { const saved = Number(localStorage.getItem(key)); if (saved >= 14 && saved <= 40) size = saved; } catch (_) {}
  const apply = (value) => {
    size = Math.max(14, Math.min(40, Math.round(value)));
    document.documentElement.style.setProperty('--reading-size', size + 'px');
    try { localStorage.setItem(key, String(size)); } catch (_) {}
  };
  apply(size);
  const controls = document.createElement('div');
  controls.className = 'reading-controls';
  controls.setAttribute('aria-label', '文字大小');
  controls.innerHTML = '<span>文字大小</span><button type="button" aria-label="縮小文字">A−</button><button type="button" aria-label="放大文字">A＋</button>';
  const buttons = controls.querySelectorAll('button');
  buttons[0].addEventListener('click', () => apply(size - 2));
  buttons[1].addEventListener('click', () => apply(size + 2));
  document.body.prepend(controls);
  let initialDistance = 0, initialSize = size;
  function distance(touches) { return Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY); }
  document.addEventListener('touchstart', e => {
    if (e.touches.length === 2) { initialDistance = distance(e.touches); initialSize = size; }
  }, {passive: true});
  document.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && initialDistance > 0) {
      if (e.cancelable) e.preventDefault();
      apply(initialSize * distance(e.touches) / initialDistance);
    }
  }, {passive: false});
  document.addEventListener('touchend', e => { if (e.touches.length < 2) initialDistance = 0; });
  document.addEventListener('touchcancel', () => { initialDistance = 0; });
  document.addEventListener('gesturestart', e => e.preventDefault(), {passive: false});
  document.addEventListener('gesturechange', e => e.preventDefault(), {passive: false});
})();
