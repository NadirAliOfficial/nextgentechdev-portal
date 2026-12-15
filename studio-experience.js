// Preserve native summary controls and anchor navigation without JavaScript.
(() => {
  const menu = document.querySelector('.ng-mobile-menu');
  if (!menu) return;
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
})();

(() => {
  const root = document.documentElement;
  const mode = document.querySelector('.mode');
  mode.hidden = false;
  function sync() {
    mode.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',root.dataset.mode === 'dark' ? '#181818' : '#fbf8f2');
  }
  mode.addEventListener('click', () => {
    const dark = root.dataset.mode !== 'dark';
    root.dataset.mode = dark ? 'dark' : 'light';
    try { localStorage.setItem('ng-dark',dark?'yes':'no'); } catch {}
    sync();
  });
  sync();
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.studio-section-head,.studio-service,.studio-project,.studio-tool-grid a,.steps-row article,.sf-service-card').forEach(el=>reveal.observe(el));
})();
