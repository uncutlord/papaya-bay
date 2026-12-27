// Only on the website: installing, an offline copy, and updates that arrive by themselves. The game itself does not depend on any of it.
const ua = navigator.userAgent, pad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ios = pad || /iPhone|iPod/.test(ua), inapp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|Pinterest|LinkedInApp|GSA\//.test(ua);
const app = () => navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches), KEY = 'papaya-install';
let ask = null, done = false; /** The game's own state, once the game has started. */ const store = async () => { const m = await import('./store.js'); while (!m.get?.()?.ready) await new Promise(r => setTimeout(r, 150)); return m; };
const seen = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } }, asked = () => { try { localStorage.setItem(KEY, '1'); } catch { /* private window */ } store().then(({ set, get }) => set({ web: { ...get().web, first: false } })).catch(() => {}); };
/** Tell the game what this browser can do, so that the menu shows Install app only where it works. */
const tell = () => store().then(({ set }) => { const kind = app() || done ? null : ios ? (inapp ? 'inapp' : 'ios') : ask ? 'prompt' : /Macintosh/.test(ua) && /Version\/\d+.*Safari/.test(ua) ? 'mac' : /Firefox\//.test(ua) && !/Android/.test(ua) ? null : 'menu'; set({ web: { kind, top: pad, icon: 'icons/icon-192.png', first: ios && kind === 'ios' && !seen(), asked, go: async () => { if (!ask) return 'none'; const e = ask; ask = null; await e.prompt(); const r = (await e.userChoice).outcome; tell(); return r; } } }); }).catch(() => {});
if (!window.claude) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; tell(); }); addEventListener('appinstalled', () => { done = true; ask = null; tell(); store().then(({ toast }) => toast('Papaya Bay is installed')).catch(() => {}); });
  tell(); if (app()) navigator.storage?.persist?.().catch(() => {});
}
if ('serviceWorker' in navigator && !window.claude) addEventListener('load', async () => {
  try {
    const reg = await navigator.serviceWorker.register('sw.js'), had = !!navigator.serviceWorker.controller; let going = false; const now = w => { going = true; w.postMessage('update'); };
    // on the main menu, with nothing open, a new version simply comes in; in the middle of something it waits for a tap
    const offer = async w => { if (!had || going) return; const s = await store().then(m => m.get(), () => null); if (s?.screen === 'home' && !document.querySelector('.veil')) return now(w); if (document.getElementById('fresh')) return; const b = document.createElement('button'); b.id = 'fresh'; b.type = 'button'; b.textContent = 'New version ready. Tap to update'; b.onclick = () => now(w); document.body.append(b); };
    if (reg.waiting) offer(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); }); });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (going) location.reload(); }); const look = () => reg.update().catch(() => {}); setInterval(look, 30 * 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
  } catch (e) { console.warn('No offline copy this time:', e.message); }
});
const css = document.createElement('style'); css.textContent = '#fresh{position:fixed;z-index:99;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);min-height:44px;padding:0 20px;border:0;border-radius:22px;background:#241226;color:#fff;font:700 15px "M PLUS Rounded 1c",system-ui,sans-serif;cursor:pointer}'; document.head.append(css);
