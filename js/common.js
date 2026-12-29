// Theme, shared by both pages
(() => {
  const K = 'scadaTheme', root = document.documentElement;
  const meta = document.querySelector('meta[name=theme-color]');
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem(K) } catch { return null } };
  const apply = () => {
    const dark = (saved() || (mq.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    meta.content = dark ? '#2b1310' : '#8e1b17';
    const b = document.getElementById('theme');
    if (b) b.setAttribute('aria-label', dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
  };
  apply();
  mq.addEventListener('change', apply);
  document.getElementById('theme').onclick = () => {
    try { localStorage.setItem(K, root.dataset.theme === 'dark' ? 'light' : 'dark') } catch {}
    apply();
  };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
