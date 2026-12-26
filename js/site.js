// Only on the website: offline copy, updates, and nothing else. The game itself does not depend on it.
if ('serviceWorker' in navigator && !window.claude) addEventListener('load', async () => {
  try {
    const reg = await navigator.serviceWorker.register('sw.js'), had = !!navigator.serviceWorker.controller; let going = false;
    const offer = w => { if (!had || document.getElementById('fresh')) return; const b = document.createElement('button'); b.id = 'fresh'; b.type = 'button'; b.textContent = 'New version ready. Tap to update'; b.onclick = () => { going = true; w.postMessage('update'); }; document.body.append(b); };
    if (reg.waiting) offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (going) location.reload(); }); setInterval(() => reg.update().catch(() => {}), 30 * 60e3);
  } catch (e) { console.warn('No offline copy this time:', e.message); }
});
const css = document.createElement('style'); css.textContent = '#fresh{position:fixed;z-index:99;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);min-height:44px;padding:0 20px;border:0;border-radius:22px;background:#241226;color:#fff;font:700 15px "M PLUS Rounded 1c",system-ui,sans-serif;cursor:pointer}'; document.head.append(css);
